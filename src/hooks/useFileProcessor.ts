import { useState, useCallback, useRef } from 'react';

interface FileProcessingOptions {
  chunkSize?: number;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

interface ProcessingProgress {
  percent: number;
  processedBytes: number;
  totalBytes: number;
}

interface ProcessingResult {
  hash?: string;
  compressedBlob?: Blob;
  preview?: string;
  duplicateHash?: string;
}

interface UseFileProcessorReturn {
  processFile: (
    file: File,
    type: 'hash' | 'compress' | 'preview',
    options?: FileProcessingOptions
  ) => Promise<ProcessingResult>;
  progress: ProcessingProgress | null;
  isProcessing: boolean;
  error: string | null;
  cancelProcessing: () => void;
}

export function useFileProcessor(): UseFileProcessorReturn {
  const [progress, setProgress] = useState<ProcessingProgress | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelProcessing = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsProcessing(false);
    setProgress(null);
    setError('Processing cancelled');
  }, []);

  const processFile = useCallback(
    async (
      file: File,
      type: 'hash' | 'compress' | 'preview',
      options?: FileProcessingOptions
    ): Promise<ProcessingResult> => {
      return new Promise((resolve, reject) => {
        // Reset state
        setError(null);
        setProgress(null);
        setIsProcessing(true);

        // Create abort controller for cancellation
        abortControllerRef.current = new AbortController();

        // Create worker
        workerRef.current = new Worker(
          new URL('../workers/hashWorker.ts', import.meta.url),
          { type: 'module' }
        );

        // Set up message handler
        workerRef.current.onmessage = (e: MessageEvent) => {
          const message = e.data;

          switch (message.type) {
            case 'progress':
              setProgress(message.data);
              break;

            case 'complete':
              setIsProcessing(false);
              setProgress(null);
              if (workerRef.current) {
                workerRef.current.terminate();
                workerRef.current = null;
              }
              resolve(message.data);
              break;

            case 'error':
              setIsProcessing(false);
              setProgress(null);
              setError(message.data.error);
              if (workerRef.current) {
                workerRef.current.terminate();
                workerRef.current = null;
              }
              reject(new Error(message.data.error));
              break;
          }
        };

        // Set up error handler
        workerRef.current.onerror = (error) => {
          setIsProcessing(false);
          setProgress(null);
          setError('Worker error: ' + error.message);
          if (workerRef.current) {
            workerRef.current.terminate();
            workerRef.current = null;
          }
          reject(error);
        };

        // Send message to worker
        workerRef.current.postMessage({
          type,
          file,
          options
        });

        // Handle abort
        abortControllerRef.current.signal.addEventListener('abort', () => {
          reject(new Error('Processing cancelled'));
        });
      });
    },
    []
  );

  return {
    processFile,
    progress,
    isProcessing,
    error,
    cancelProcessing
  };
}

// Hook for managing multiple file processing with batch operations
interface BatchProcessingResult {
  file: File;
  result?: ProcessingResult;
  error?: string;
}

interface UseBatchFileProcessorReturn {
  processFiles: (
    files: File[],
    type: 'hash' | 'compress' | 'preview',
    options?: FileProcessingOptions
  ) => Promise<BatchProcessingResult[]>;
  overallProgress: number;
  currentFile: string | null;
  isProcessing: boolean;
  results: BatchProcessingResult[];
  cancelProcessing: () => void;
}

export function useBatchFileProcessor(): UseBatchFileProcessorReturn {
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<BatchProcessingResult[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsProcessing(false);
    setOverallProgress(0);
    setCurrentFile(null);
  }, []);

  const processFiles = useCallback(
    async (
      files: File[],
      type: 'hash' | 'compress' | 'preview',
      options?: FileProcessingOptions
    ): Promise<BatchProcessingResult[]> => {
      setIsProcessing(true);
      setOverallProgress(0);
      setResults([]);
      abortControllerRef.current = new AbortController();

      const batchResults: BatchProcessingResult[] = [];
      const totalFiles = files.length;

      for (let i = 0; i < files.length; i++) {
        if (abortControllerRef.current.signal.aborted) {
          break;
        }

        const file = files[i];
        setCurrentFile(file.name);
        setOverallProgress(Math.round((i / totalFiles) * 100));

        try {
          // Create a worker for each file
          const result = await new Promise<ProcessingResult>((resolve, reject) => {
            const worker = new Worker(
              new URL('../workers/hashWorker.ts', import.meta.url),
              { type: 'module' }
            );

            worker.onmessage = (e: MessageEvent) => {
              const message = e.data;
              
              if (message.type === 'complete') {
                worker.terminate();
                resolve(message.data);
              } else if (message.type === 'error') {
                worker.terminate();
                reject(new Error(message.data.error));
              }
            };

            worker.onerror = (error) => {
              worker.terminate();
              reject(error);
            };

            worker.postMessage({ type, file, options });

            // Handle abort
            abortControllerRef.current?.signal.addEventListener('abort', () => {
              worker.terminate();
              reject(new Error('Processing cancelled'));
            });
          });

          batchResults.push({ file, result });
          setResults([...batchResults]);
        } catch (error) {
          batchResults.push({
            file,
            error: error instanceof Error ? error.message : 'Processing failed'
          });
          setResults([...batchResults]);
        }
      }

      setIsProcessing(false);
      setOverallProgress(100);
      setCurrentFile(null);

      return batchResults;
    },
    []
  );

  return {
    processFiles,
    overallProgress,
    currentFile,
    isProcessing,
    results,
    cancelProcessing
  };
}