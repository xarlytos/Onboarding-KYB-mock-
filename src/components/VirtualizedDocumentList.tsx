import React, { memo, useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { FixedSizeList as List, ListChildComponentProps } from 'react-window';
import { DocItem } from '@/features/kyb/components/DocItem';
import type { DocItem as DocItemType } from '@/features/kyb/schemas/kyb';

interface VirtualizedDocumentListProps {
  documents: DocItemType[];
  onRemove?: (index: number) => void;
  onDownload?: (document: DocItemType, index: number) => void;
  itemHeight?: number;
  height?: number;
  className?: string;
  showActions?: boolean;
}

interface DocumentItemProps extends ListChildComponentProps {
  data: {
    documents: DocItemType[];
    onRemove?: (index: number) => void;
    onDownload?: (document: DocItemType, index: number) => void;
    showActions?: boolean;
  };
}

const DocumentItem = memo<DocumentItemProps>(({ index, style, data }) => {
  const { documents, onRemove, onDownload, showActions } = data;
  const document = documents[index];

  const handleRemove = useCallback(() => {
    onRemove?.(index);
  }, [onRemove, index]);

  const handleDownload = useCallback(() => {
    onDownload?.(document, index);
  }, [onDownload, document, index]);

  return (
    <div style={style}>
      <div className="p-2">
        <DocItem
          document={document}
          onRemove={onRemove ? handleRemove : undefined}
          onDownload={onDownload ? handleDownload : undefined}
          showActions={showActions}
        />
      </div>
    </div>
  );
});

DocumentItem.displayName = 'DocumentItem';

const VirtualizedDocumentListComponent: React.FC<VirtualizedDocumentListProps> = ({
  documents,
  onRemove,
  onDownload,
  itemHeight = 120, // Approximate height for each document item
  height = 400, // Default container height
  className,
  showActions = true,
}) => {
  const listRef = useRef<List>(null);
  const [containerHeight, setContainerHeight] = useState(height);

  // Optimize data object to prevent unnecessary re-renders
  const itemData = useMemo(() => ({
    documents,
    onRemove,
    onDownload,
    showActions,
  }), [documents, onRemove, onDownload, showActions]);

  // Auto-adjust height based on available space
  useEffect(() => {
    const handleResize = () => {
      const maxHeight = Math.min(window.innerHeight * 0.6, documents.length * itemHeight);
      setContainerHeight(Math.max(200, maxHeight));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [documents.length, itemHeight]);

  // Scroll to top when documents change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollToItem(0, 'start');
    }
  }, [documents.length]);

  if (documents.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <List
        ref={listRef}
        height={Math.min(containerHeight, documents.length * itemHeight)}
        itemCount={documents.length}
        itemSize={itemHeight}
        itemData={itemData}
        overscanCount={3} // Render 3 extra items above and below visible area
        className="scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent"
      >
        {DocumentItem}
      </List>
    </div>
  );
};

VirtualizedDocumentListComponent.displayName = 'VirtualizedDocumentList';

export const VirtualizedDocumentList = memo(VirtualizedDocumentListComponent, (prevProps, nextProps) => {
  return (
    prevProps.documents.length === nextProps.documents.length &&
    prevProps.documents.every((doc, index) => 
      doc.id === nextProps.documents[index]?.id &&
      doc.name === nextProps.documents[index]?.name &&
      doc.size === nextProps.documents[index]?.size &&
      doc.type === nextProps.documents[index]?.type &&
      doc.hash === nextProps.documents[index]?.hash
    ) &&
    prevProps.itemHeight === nextProps.itemHeight &&
    prevProps.height === nextProps.height &&
    prevProps.showActions === nextProps.showActions &&
    prevProps.className === nextProps.className &&
    prevProps.onRemove === nextProps.onRemove &&
    prevProps.onDownload === nextProps.onDownload
  );
});

// Hook for managing large document lists with search and filtering
export const useDocumentListOptimizations = (documents: DocItemType[]) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const filteredDocuments = useMemo(() => {
    let filtered = documents;

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(doc =>
        doc.name.toLowerCase().includes(searchLower) ||
        doc.type.toLowerCase().includes(searchLower)
      );
    }

    // Filter by selected types
    if (selectedTypes.length > 0) {
      filtered = filtered.filter(doc => selectedTypes.includes(doc.type));
    }

    return filtered;
  }, [documents, searchTerm, selectedTypes]);

  const documentTypes = useMemo(() => {
    const types = new Set(documents.map(doc => doc.type));
    return Array.from(types);
  }, [documents]);

  const stats = useMemo(() => ({
    total: documents.length,
    filtered: filteredDocuments.length,
    totalSize: documents.reduce((sum, doc) => sum + doc.size, 0),
    filteredSize: filteredDocuments.reduce((sum, doc) => sum + doc.size, 0),
  }), [documents, filteredDocuments]);

  return {
    filteredDocuments,
    searchTerm,
    setSearchTerm,
    selectedTypes,
    setSelectedTypes,
    documentTypes,
    stats,
  };
};