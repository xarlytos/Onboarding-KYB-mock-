import React, { memo, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { 
  FileText, 
  Image as ImageIcon, 
  Download, 
  Trash2, 
  CheckCircle,
  AlertCircle 
} from 'lucide-react';
import { formatFileSize } from '@/lib/files';
import type { DocItem } from '@/features/kyb/schemas/kyb';
import { mockData } from '@/mocks/data';

interface DocItemProps {
  document: DocItem;
  onRemove?: () => void;
  onDownload?: () => void;
  className?: string;
  showActions?: boolean;
}

const DocItemComponent: React.FC<DocItemProps> = ({
  document,
  onRemove,
  onDownload,
  className,
  showActions = true,
}) => {
  const { t } = useTranslation();

  const fileIcon = useMemo(() => {
    const extension = document.name.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'pdf':
        return <FileText className="text-error-500" size={24} />;
      case 'jpg':
      case 'jpeg':
      case 'png':
        return <ImageIcon className="text-primary-500" size={24} />;
      default:
        return <FileText className="text-gray-500" size={24} />;
    }
  }, [document.name]);

  const documentTypeName = useMemo(() => {
    const docType = mockData.documentTypes.find(type => type.value === document.type);
    return docType?.label || document.type;
  }, [document.type]);

  const statusIndicator = useMemo(() => {
    if (document.hash) {
      return (
        <div className="flex items-center text-success-600 dark:text-success-400">
          <CheckCircle size={16} className="mr-1" />
          <span className="text-xs">Verified</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center text-warning-600 dark:text-warning-400">
          <AlertCircle size={16} className="mr-1" />
          <span className="text-xs">Processing</span>
        </div>
      );
    }
  }, [document.hash]);

  const formattedFileSize = useMemo(() => formatFileSize(document.size), [document.size]);

  const handleRemove = useCallback(() => {
    onRemove?.();
  }, [onRemove]);

  const handleDownload = useCallback(() => {
    onDownload?.();
  }, [onDownload]);

  return (
    <div className={clsx(
      'flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-200',
      className
    )}>
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        {/* File Icon */}
        <div className="flex-shrink-0">
          {fileIcon}
        </div>

        {/* File Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {document.name}
            </h4>
            {statusIndicator}
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
              <span>{formattedFileSize}</span>
              <span>{documentTypeName}</span>
            </div>
            
            {document.hash && (
              <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                SHA-256: {document.hash.substring(0, 16)}...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex items-center space-x-2 ml-4">
          {onDownload && (
            <button
              onClick={handleDownload}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus-ring"
              aria-label={`Download ${document.name}`}
            >
              <Download size={16} />
            </button>
          )}
          
          {onRemove && (
            <button
              onClick={handleRemove}
              className="p-2 text-error-600 hover:text-error-800 dark:text-error-400 dark:hover:text-error-300 focus-ring"
              aria-label={`Remove ${document.name}`}
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const DocItem = memo(DocItemComponent, (prevProps, nextProps) => {
  return (
    prevProps.document.id === nextProps.document.id &&
    prevProps.document.name === nextProps.document.name &&
    prevProps.document.size === nextProps.document.size &&
    prevProps.document.type === nextProps.document.type &&
    prevProps.document.hash === nextProps.document.hash &&
    prevProps.showActions === nextProps.showActions &&
    prevProps.className === nextProps.className &&
    prevProps.onRemove === nextProps.onRemove &&
    prevProps.onDownload === nextProps.onDownload
  );
});