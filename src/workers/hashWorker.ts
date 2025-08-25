// Enhanced Web Worker for file processing with chunking and progress
interface FileProcessingMessage {
  type: 'hash' | 'compress' | 'preview';
  file: File;
  options?: {
    chunkSize?: number;
    quality?: number;
    maxWidth?: number;
    maxHeight?: number;
  };
}

interface ProgressMessage {
  type: 'progress';
  data: {
    percent: number;
    processedBytes: number;
    totalBytes: number;
  };
}

interface CompleteMessage {
  type: 'complete';
  data: {
    hash?: string;
    compressedBlob?: Blob;
    preview?: string;
    duplicateHash?: string;
  };
}

interface ErrorMessage {
  type: 'error';
  data: {
    error: string;
  };
}

type WorkerMessage = ProgressMessage | CompleteMessage | ErrorMessage;

// Store for tracking file hashes for duplicate detection
const fileHashStore = new Map<string, string>();

async function calculateHashWithProgress(
  file: File,
  chunkSize = 1024 * 1024 // 1MB chunks by default
): Promise<string> {
  const totalSize = file.size;
  let processedSize = 0;
  const chunks: ArrayBuffer[] = [];
  
  // Process file in chunks
  while (processedSize < totalSize) {
    const start = processedSize;
    const end = Math.min(start + chunkSize, totalSize);
    const chunk = file.slice(start, end);
    const arrayBuffer = await chunk.arrayBuffer();
    chunks.push(arrayBuffer);
    
    processedSize = end;
    
    // Send progress update
    const progress: ProgressMessage = {
      type: 'progress',
      data: {
        percent: Math.round((processedSize / totalSize) * 100),
        processedBytes: processedSize,
        totalBytes: totalSize
      }
    };
    self.postMessage(progress);
  }
  
  // Combine all chunks and calculate hash
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.byteLength, 0);
  const combinedBuffer = new Uint8Array(totalLength);
  let offset = 0;
  
  for (const chunk of chunks) {
    combinedBuffer.set(new Uint8Array(chunk), offset);
    offset += chunk.byteLength;
  }
  
  const hashBuffer = await crypto.subtle.digest('SHA-256', combinedBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  // Check for duplicates
  let duplicateHash: string | undefined;
  if (fileHashStore.has(hashHex)) {
    duplicateHash = hashHex;
  } else {
    fileHashStore.set(hashHex, file.name);
  }
  
  return hashHex;
}

async function compressImage(
  file: File,
  quality = 0.8,
  maxWidth = 1920,
  maxHeight = 1080
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = new OffscreenCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }
        
        // Calculate new dimensions while maintaining aspect ratio
        let { width, height } = img;
        
        if (width > maxWidth || height > maxHeight) {
          const aspectRatio = width / height;
          
          if (width > height) {
            width = maxWidth;
            height = width / aspectRatio;
          } else {
            height = maxHeight;
            width = height * aspectRatio;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.convertToBlob({
          type: file.type === 'image/png' ? 'image/png' : 'image/jpeg',
          quality: file.type === 'image/png' ? undefined : quality
        }).then(resolve).catch(reject);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

async function generatePreview(file: File): Promise<string> {
  const fileType = file.type;
  
  // For images, generate a thumbnail
  if (fileType.startsWith('image/')) {
    const compressed = await compressImage(file, 0.5, 200, 200);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(compressed);
    });
  }
  
  // For PDFs, return a placeholder (actual PDF preview would require pdf.js)
  if (fileType === 'application/pdf') {
    return 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24">
        <path fill="#dc2626" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
        <text x="12" y="16" text-anchor="middle" fill="#dc2626" font-size="6">PDF</text>
      </svg>
    `);
  }
  
  // For text files, return first 100 characters
  if (fileType.startsWith('text/')) {
    const text = await file.slice(0, 100).text();
    return `data:text/plain;base64,${btoa(text)}`;
  }
  
  // Default placeholder for other file types
  return 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24">
      <path fill="#666" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
    </svg>
  `);
}

// Main message handler
self.onmessage = async (e: MessageEvent<FileProcessingMessage>) => {
  const { type, file, options = {} } = e.data;
  
  try {
    switch (type) {
      case 'hash': {
        const hash = await calculateHashWithProgress(file, options.chunkSize);
        const duplicateHash = fileHashStore.has(hash) ? hash : undefined;
        
        const response: CompleteMessage = {
          type: 'complete',
          data: { hash, duplicateHash }
        };
        self.postMessage(response);
        break;
      }
      
      case 'compress': {
        if (!file.type.startsWith('image/')) {
          throw new Error('Only image files can be compressed');
        }
        
        const compressedBlob = await compressImage(
          file,
          options.quality,
          options.maxWidth,
          options.maxHeight
        );
        
        const response: CompleteMessage = {
          type: 'complete',
          data: { compressedBlob }
        };
        self.postMessage(response);
        break;
      }
      
      case 'preview': {
        const preview = await generatePreview(file);
        
        const response: CompleteMessage = {
          type: 'complete',
          data: { preview }
        };
        self.postMessage(response);
        break;
      }
      
      default:
        throw new Error(`Unknown operation type: ${type}`);
    }
  } catch (error) {
    const errorResponse: ErrorMessage = {
      type: 'error',
      data: {
        error: error instanceof Error ? error.message : 'Processing failed'
      }
    };
    self.postMessage(errorResponse);
  }
};

export {}; // Make this a module