export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
] as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const validateFile = (file: File): { valid: boolean; error?: string } => {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size exceeds 10MB limit' };
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type as any)) {
    return { valid: false, error: 'Only PDF, JPG, and PNG files are allowed' };
  }

  return { valid: true };
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const calculateFileHash = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!window.Worker) {
      reject(new Error('Web Workers not supported'));
      return;
    }

    const worker = new Worker('/src/workers/hashWorker.ts', { type: 'module' });
    
    worker.postMessage({ file, chunkSize: 64 * 1024 }); // 64KB chunks
    
    worker.onmessage = (e) => {
      const { type, data } = e.data;
      
      switch (type) {
        case 'progress':
          onProgress?.(data.progress);
          break;
        case 'complete':
          worker.terminate();
          resolve(data.hash);
          break;
        case 'error':
          worker.terminate();
          reject(new Error(data.error));
          break;
      }
    };

    worker.onerror = (error) => {
      worker.terminate();
      reject(error);
    };
  });
};