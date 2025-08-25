import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { Upload, File, X, AlertCircle, CheckCircle, Loader, Eye, Download } from 'lucide-react';
import { validateFile, formatFileSize } from '@/lib/files';
import { announceToScreenReader } from '@/lib/a11y';
import { useFileProcessor } from '@/hooks/useFileProcessor';

export interface FileWithProgress extends File {
  id: string;
  uploadProgress?: number;
  hash?: string;
  preview?: string;
  compressedSize?: number;
  isDuplicate?: boolean;
  status: 'pending' | 'processing' | 'uploading' | 'completed' | 'error';
  error?: string;
}

interface FileDropzoneProps {
  files: FileWithProgress[];
  onFilesChange: (files: FileWithProgress[]) => void;
  onFileUpload?: (file: File) => Promise<{ fileId: string; fileName: string; fileSize: number }>;
  maxFiles?: number;
  className?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  files,
  onFilesChange,
  onFileUpload,
  maxFiles = 10,
  className,
}) => {
  const { t } = useTranslation();
  const [isDragActive, setIsDragActive] = useState(false);

  const { processFile: workerProcessFile } = useFileProcessor();

  const processFile = useCallback(async (file: File) => {
    const fileId = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    let fileWithProgress: FileWithProgress = {
      ...file,
      id: fileId,
      status: 'pending',
    };

    // Add file to list immediately
    onFilesChange([...files, fileWithProgress]);

    try {
      // Start processing
      fileWithProgress.status = 'processing';
      onFilesChange([...files.filter(f => f.id !== fileId), fileWithProgress]);
      announceToScreenReader('Processing file...');

      // Process hash with duplicate detection
      const hashResult = await workerProcessFile(file, 'hash');
      fileWithProgress.hash = hashResult.hash;
      fileWithProgress.isDuplicate = !!hashResult.duplicateHash;
      
      if (fileWithProgress.isDuplicate) {
        announceToScreenReader(`Duplicate file detected: ${file.name}`);
      }

      // Generate preview
      const previewResult = await workerProcessFile(file, 'preview');
      fileWithProgress.preview = previewResult.preview;

      // Compress images if needed
      if (file.type.startsWith('image/') && file.size > 1024 * 1024) { // Only compress images > 1MB
        const compressResult = await workerProcessFile(file, 'compress', {
          quality: 0.8,
          maxWidth: 1920,
          maxHeight: 1080
        });
        if (compressResult.compressedBlob) {
          fileWithProgress.compressedSize = compressResult.compressedBlob.size;
        }
      }

      fileWithProgress.status = 'uploading';
      fileWithProgress.uploadProgress = 50;

      if (onFileUpload) {
        const result = await onFileUpload(file);
        fileWithProgress.status = 'completed';
        fileWithProgress.uploadProgress = 100;
        announceToScreenReader(`File ${file.name} processed successfully`);
      } else {
        fileWithProgress.status = 'completed';
        fileWithProgress.uploadProgress = 100;
      }
    } catch (error) {
      fileWithProgress.status = 'error';
      fileWithProgress.error = error instanceof Error ? error.message : 'Processing failed';
      announceToScreenReader(`File ${file.name} processing failed`);
    }

    onFilesChange([...files.filter(f => f.id !== fileId), fileWithProgress]);
  }, [files, onFilesChange, onFileUpload, workerProcessFile]);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setIsDragActive(false);
      
      rejectedFiles.forEach((rejection) => {
        const { file, errors } = rejection;
        announceToScreenReader(`File ${file.name} rejected: ${errors[0]?.message}`);
      });

      acceptedFiles.forEach((file) => {
        const validation = validateFile(file);
        if (!validation.valid) {
          announceToScreenReader(`File ${file.name} rejected: ${validation.error}`);
          return;
        }

        if (files.length + acceptedFiles.length > maxFiles) {
          announceToScreenReader(`Maximum ${maxFiles} files allowed`);
          return;
        }

        processFile(file);
      });
    },
    [files, maxFiles, processFile]
  );

  const { getRootProps, getInputProps, isDragReject } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
  });

  const removeFile = (fileId: string) => {
    const updatedFiles = files.filter((file) => file.id !== fileId);
    onFilesChange(updatedFiles);
    announceToScreenReader('File removed');
  };

  const retryFile = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (file) {
      removeFile(fileId);
      processFile(file);
    }
  };

  return (
    <div className={clsx('space-y-4', className)}>
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={clsx(
          'relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-200 focus-ring',
          {
            'border-primary-300 dark:border-primary-600 bg-primary-50 dark:bg-primary-900/20': isDragActive && !isDragReject,
            'border-error-300 dark:border-error-600 bg-error-50 dark:bg-error-900/20': isDragReject,
            'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500': !isDragActive && !isDragReject,
          }
        )}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-8 w-8 text-gray-400 dark:text-gray-500 mb-4" />
        <div className="space-y-2">
          <p className="text-gray-600 dark:text-gray-400">
            {t('kyb.documents.dropzone')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            {t('kyb.documents.supportedFormats')}
          </p>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-3">
          {files.map((file) => (
            <FileItem
              key={file.id}
              file={file}
              onRemove={() => removeFile(file.id)}
              onRetry={() => retryFile(file.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface FileItemProps {
  file: FileWithProgress;
  onRemove: () => void;
  onRetry: () => void;
}

const FileItem: React.FC<FileItemProps> = ({ file, onRemove, onRetry }) => {
  const { t } = useTranslation();

  const getStatusIcon = () => {
    switch (file.status) {
      case 'pending':
      case 'uploading':
      case 'processing':
        return <Loader className="animate-spin" size={16} />;
      case 'completed':
        return <CheckCircle className="text-success-500" size={16} />;
      case 'error':
        return <AlertCircle className="text-error-500" size={16} />;
    }
  };

  const getStatusText = () => {
    switch (file.status) {
      case 'pending':
        return 'Pending';
      case 'processing':
        return t('kyb.documents.processing');
      case 'uploading':
        return t('kyb.documents.uploading');
      case 'completed':
        return t('kyb.documents.completed');
      case 'error':
        return file.error || 'Error';
    }
  };

  const [showPreview, setShowPreview] = useState(false);

  const handlePreviewClick = () => {
    if (file.preview) {
      setShowPreview(true);
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
      <div className="flex items-center space-x-3 flex-1 min-w-0">
        <File className="flex-shrink-0 text-gray-400" size={20} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {file.name}
            </p>
            {getStatusIcon()}
          </div>
          <div className="flex items-center space-x-4 mt-1">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatFileSize(file.size)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {getStatusText()}
            </p>
          </div>
          
          {/* Progress bar */}
          {file.uploadProgress !== undefined && file.status !== 'completed' && file.status !== 'error' && (
            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1">
              <div
                className="bg-primary-600 h-1 rounded-full transition-all duration-300"
                style={{ width: `${file.uploadProgress}%` }}
              />
            </div>
          )}
          
          {/* Hash display */}
          {file.hash && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-mono">
              SHA-256: {file.hash.substring(0, 16)}...
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2">
        {file.status === 'error' && (
          <button
            onClick={onRetry}
            className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 focus-ring"
            aria-label={`Retry upload for ${file.name}`}
          >
            {t('kyb.documents.retry')}
          </button>
        )}
        <button
          onClick={onRemove}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus-ring"
          aria-label={`Remove ${file.name}`}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};