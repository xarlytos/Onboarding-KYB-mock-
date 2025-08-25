import React, { useState, useRef, useCallback, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, ArrowDown, GripVertical, Trash2, Plus } from 'lucide-react';
import clsx from 'clsx';
import { announceToScreenReader } from '@/lib/a11y';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';

interface DragDropItem {
  id: string;
  content: React.ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
}

interface AccessibleDragDropProps {
  items: DragDropItem[];
  onReorder: (items: DragDropItem[]) => void;
  onRemove?: (itemId: string) => void;
  onAdd?: () => void;
  className?: string;
  itemClassName?: string;
  dragHandleClassName?: string;
  orientation?: 'vertical' | 'horizontal';
  allowKeyboardReorder?: boolean;
  allowRemove?: boolean;
  allowAdd?: boolean;
  addButtonText?: string;
  dragInstructions?: string;
  keyboardInstructions?: string;
}

export const AccessibleDragDrop = memo<AccessibleDragDropProps>(({
  items,
  onReorder,
  onRemove,
  onAdd,
  className,
  itemClassName,
  dragHandleClassName,
  orientation = 'vertical',
  allowKeyboardReorder = true,
  allowRemove = false,
  allowAdd = false,
  addButtonText = 'Add item',
  dragInstructions = 'Press space or enter to start dragging, use arrow keys to reorder, press space or enter to drop, press escape to cancel',
  keyboardInstructions = 'Use arrow keys to navigate, space to start reordering, escape to cancel',
}) => {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [isDragMode, setIsDragMode] = useState(false);
  const [keyboardDragIndex, setKeyboardDragIndex] = useState<number | null>(null);
  const [dropIndicatorIndex, setDropIndicatorIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { focusableElements, currentIndex, moveFocus } = useKeyboardNavigation({
    enabled: true,
    enableArrowKeys: true,
    orientation,
  });

  // Handle mouse drag start
  const handleMouseDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', itemId);
    
    const item = items.find(i => i.id === itemId);
    announceToScreenReader(`Started dragging ${item?.ariaLabel || itemId}`);
  };

  // Handle mouse drag over
  const handleDragOver = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropIndicatorIndex(targetIndex);
  };

  // Handle mouse drop
  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    
    const draggedItemId = e.dataTransfer.getData('text/plain');
    const draggedIndex = items.findIndex(item => item.id === draggedItemId);
    
    if (draggedIndex !== -1 && draggedIndex !== targetIndex) {
      moveItem(draggedIndex, targetIndex);
      
      const draggedItem = items[draggedIndex];
      const targetItem = items[targetIndex];
      announceToScreenReader(
        `Moved ${draggedItem?.ariaLabel || draggedItemId} ${
          targetIndex > draggedIndex ? 'after' : 'before'
        } ${targetItem?.ariaLabel || 'item'}`
      );
    }
    
    setDraggedItem(null);
    setDropIndicatorIndex(null);
  };

  // Handle keyboard drag initiation
  const handleKeyboardDragStart = (index: number) => {
    setKeyboardDragIndex(index);
    setIsDragMode(true);
    
    const item = items[index];
    announceToScreenReader(
      `Started keyboard reordering ${item?.ariaLabel || `item ${index + 1}`}. ${keyboardInstructions}`
    );
  };

  // Handle keyboard reordering
  const handleKeyboardMove = useCallback((direction: 'up' | 'down') => {
    if (keyboardDragIndex === null) return;
    
    const newIndex = direction === 'up' 
      ? Math.max(0, keyboardDragIndex - 1)
      : Math.min(items.length - 1, keyboardDragIndex + 1);
    
    if (newIndex !== keyboardDragIndex) {
      moveItem(keyboardDragIndex, newIndex);
      setKeyboardDragIndex(newIndex);
      
      const item = items[keyboardDragIndex];
      announceToScreenReader(
        `Moved ${item?.ariaLabel || 'item'} to position ${newIndex + 1} of ${items.length}`
      );
    }
  }, [keyboardDragIndex, items]);

  // Complete keyboard reordering
  const handleKeyboardDrop = () => {
    if (keyboardDragIndex !== null) {
      const item = items[keyboardDragIndex];
      announceToScreenReader(
        `Finished reordering ${item?.ariaLabel || 'item'}. New position: ${keyboardDragIndex + 1} of ${items.length}`
      );
    }
    
    setKeyboardDragIndex(null);
    setIsDragMode(false);
  };

  // Cancel drag operation
  const handleCancelDrag = () => {
    setKeyboardDragIndex(null);
    setIsDragMode(false);
    setDraggedItem(null);
    setDropIndicatorIndex(null);
    announceToScreenReader('Reordering cancelled');
  };

  // Move item in array
  const moveItem = (fromIndex: number, toIndex: number) => {
    const newItems = [...items];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    onReorder(newItems);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (isDragMode && keyboardDragIndex === index) {
      switch (e.key) {
        case 'ArrowUp':
          if (orientation === 'vertical') {
            e.preventDefault();
            handleKeyboardMove('up');
          }
          break;
        case 'ArrowDown':
          if (orientation === 'vertical') {
            e.preventDefault();
            handleKeyboardMove('down');
          }
          break;
        case 'ArrowLeft':
          if (orientation === 'horizontal') {
            e.preventDefault();
            handleKeyboardMove('up');
          }
          break;
        case 'ArrowRight':
          if (orientation === 'horizontal') {
            e.preventDefault();
            handleKeyboardMove('down');
          }
          break;
        case ' ':
        case 'Enter':
          e.preventDefault();
          handleKeyboardDrop();
          break;
        case 'Escape':
          e.preventDefault();
          handleCancelDrag();
          break;
      }
    } else if (allowKeyboardReorder) {
      switch (e.key) {
        case ' ':
        case 'Enter':
          e.preventDefault();
          handleKeyboardDragStart(index);
          break;
      }
    }
  };

  // Handle item removal
  const handleRemove = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    onRemove?.(itemId);
    announceToScreenReader(`Removed ${item?.ariaLabel || 'item'}`);
  };

  // Handle add item
  const handleAdd = () => {
    onAdd?.();
    announceToScreenReader('New item added');
  };

  return (
    <div className={clsx('space-y-2', className)}>
      {/* Instructions for screen readers */}
      <div className="sr-only" aria-live="polite">
        {isDragMode ? dragInstructions : keyboardInstructions}
      </div>

      {/* Items list */}
      <div
        ref={containerRef}
        role="list"
        aria-label="Reorderable items"
        className={clsx(
          'space-y-2',
          orientation === 'horizontal' && 'flex space-x-2 space-y-0'
        )}
      >
        <AnimatePresence>
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              role="listitem"
              className={clsx(
                'group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg',
                'transition-all duration-200',
                {
                  'ring-2 ring-primary-500': keyboardDragIndex === index,
                  'opacity-50': draggedItem === item.id,
                  'shadow-lg scale-[1.02]': draggedItem === item.id || keyboardDragIndex === index,
                },
                itemClassName
              )}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ y: -1 }}
              draggable={!item.disabled}
              onDragStart={(e) => handleMouseDragStart(e, item.id)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={() => {
                setDraggedItem(null);
                setDropIndicatorIndex(null);
              }}
            >
              {/* Drop indicator */}
              {dropIndicatorIndex === index && (
                <div className={clsx(
                  'absolute z-10 bg-primary-500',
                  orientation === 'vertical' 
                    ? '-top-1 left-0 right-0 h-0.5' 
                    : '-left-1 top-0 bottom-0 w-0.5'
                )} />
              )}

              <div className="flex items-center gap-3 p-3">
                {/* Drag handle */}
                <button
                  type="button"
                  className={clsx(
                    'flex-shrink-0 p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300',
                    'focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-grab active:cursor-grabbing',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    dragHandleClassName
                  )}
                  disabled={item.disabled}
                  aria-label={`Drag to reorder ${item.ariaLabel || 'item'}`}
                  aria-describedby={`drag-instructions-${item.id}`}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                >
                  <GripVertical className="w-4 h-4" />
                </button>

                {/* Item content */}
                <div className="flex-1 min-w-0">
                  {item.content}
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  {allowKeyboardReorder && (
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
                        disabled={index === 0 || item.disabled}
                        onClick={() => moveItem(index, index - 1)}
                        aria-label={`Move ${item.ariaLabel || 'item'} up`}
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
                        disabled={index === items.length - 1 || item.disabled}
                        onClick={() => moveItem(index, index + 1)}
                        aria-label={`Move ${item.ariaLabel || 'item'} down`}
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {allowRemove && (
                    <button
                      type="button"
                      className="p-1 text-error-400 hover:text-error-600 dark:hover:text-error-300 focus:outline-none focus:ring-2 focus:ring-error-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleRemove(item.id)}
                      aria-label={`Remove ${item.ariaLabel || 'item'}`}
                      disabled={item.disabled}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Hidden instructions for screen readers */}
              <div id={`drag-instructions-${item.id}`} className="sr-only">
                {dragInstructions}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add button */}
      {allowAdd && onAdd && (
        <button
          type="button"
          className="flex items-center gap-2 w-full p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
          onClick={handleAdd}
        >
          <Plus className="w-4 h-4" />
          {addButtonText}
        </button>
      )}

      {/* Live region for drag and drop announcements */}
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {isDragMode && keyboardDragIndex !== null && (
          `Reordering mode active. Item at position ${keyboardDragIndex + 1} of ${items.length}. Use arrow keys to move, enter or space to drop, escape to cancel.`
        )}
      </div>
    </div>
  );
});

// File dropzone with accessibility enhancements
interface AccessibleFileDropzoneProps {
  onFilesAccepted: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  className?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const AccessibleFileDropzone = memo<AccessibleFileDropzoneProps>(({
  onFilesAccepted,
  accept,
  multiple = false,
  maxFiles,
  maxSize,
  className,
  disabled = false,
  children,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropzoneRef = useRef<HTMLDivElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Only set drag over to false if leaving the dropzone entirely
    if (!dropzoneRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  };

  const handleFiles = (files: File[]) => {
    let validFiles = files;
    let announcement = '';

    // Filter by file count
    if (maxFiles && files.length > maxFiles) {
      validFiles = files.slice(0, maxFiles);
      announcement += `Only first ${maxFiles} files selected. `;
    }

    // Filter by file size
    if (maxSize) {
      const oversizedFiles: string[] = [];
      validFiles = validFiles.filter(file => {
        if (file.size > maxSize) {
          oversizedFiles.push(file.name);
          return false;
        }
        return true;
      });
      
      if (oversizedFiles.length > 0) {
        announcement += `Files too large: ${oversizedFiles.join(', ')}. `;
      }
    }

    if (validFiles.length > 0) {
      onFilesAccepted(validFiles);
      announcement += `${validFiles.length} file${validFiles.length === 1 ? '' : 's'} selected: ${
        validFiles.map(f => f.name).join(', ')
      }`;
    } else {
      announcement = 'No valid files selected';
    }

    announceToScreenReader(announcement);
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      ref={dropzoneRef}
      className={clsx(
        'relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 cursor-pointer',
        'focus-within:outline-none focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent',
        {
          'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500': !isDragOver && !disabled,
          'border-primary-500 bg-primary-50 dark:bg-primary-900/10': isDragOver && !disabled,
          'border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-50': disabled,
        },
        className
      )}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={`File upload area. ${accept ? `Accepts: ${accept}` : ''} ${
        multiple ? 'Multiple files allowed' : 'Single file only'
      }. ${maxFiles ? `Maximum ${maxFiles} files` : ''}`}
      aria-describedby="dropzone-instructions"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        onChange={handleFileInput}
        disabled={disabled}
        aria-describedby="dropzone-instructions"
      />

      <div className="text-center">
        {children || (
          <>
            <div className="text-4xl mb-4">📁</div>
            <div className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              {isDragOver ? 'Drop files here' : 'Click to upload or drag and drop'}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {accept && <div>Accepts: {accept}</div>}
              {maxFiles && <div>Maximum {maxFiles} files</div>}
              {maxSize && <div>Maximum file size: {Math.round(maxSize / 1024 / 1024)}MB</div>}
            </div>
          </>
        )}
      </div>

      {/* Instructions for screen readers */}
      <div id="dropzone-instructions" className="sr-only">
        To upload files, press enter or space to open file picker, or drag and drop files onto this area.
        {accept && ` Accepted file types: ${accept}.`}
        {multiple ? ' Multiple files can be selected.' : ' Only one file can be selected.'}
        {maxFiles && ` Maximum ${maxFiles} files allowed.`}
        {maxSize && ` Maximum file size is ${Math.round(maxSize / 1024 / 1024)}MB.`}
      </div>

      {/* Live region for file drop feedback */}
      <div className="sr-only" aria-live="assertive">
        {isDragOver && 'Files ready to drop'}
      </div>
    </div>
  );
});

AccessibleDragDrop.displayName = 'AccessibleDragDrop';
AccessibleFileDropzone.displayName = 'AccessibleFileDropzone';