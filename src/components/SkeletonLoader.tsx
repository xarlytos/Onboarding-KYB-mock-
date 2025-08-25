import React, { memo } from 'react';
import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'rectangular' | 'circular' | 'rounded';
  animation?: 'pulse' | 'wave' | 'none';
  lines?: number;
  children?: React.ReactNode;
}

const SkeletonComponent: React.FC<SkeletonProps> = ({
  className,
  width,
  height,
  variant = 'text',
  animation = 'pulse',
  lines = 1,
  children,
}) => {
  const baseClasses = 'bg-gray-200 dark:bg-gray-700';
  
  const animationClasses = {
    pulse: 'animate-pulse',
    wave: 'animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700',
    none: '',
  };

  const variantClasses = {
    text: 'rounded',
    rectangular: '',
    circular: 'rounded-full',
    rounded: 'rounded-lg',
  };

  const skeletonClasses = clsx(
    baseClasses,
    animationClasses[animation],
    variantClasses[variant],
    className
  );

  const style = {
    width: width || (variant === 'text' ? '100%' : undefined),
    height: height || (variant === 'text' ? '1em' : undefined),
  };

  if (lines > 1 && variant === 'text') {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={clsx(skeletonClasses, {
              'w-full': index < lines - 1,
              'w-3/4': index === lines - 1, // Last line shorter
            })}
            style={{ height: height || '1em' }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={skeletonClasses} style={style}>
      {children}
    </div>
  );
};

export const Skeleton = memo(SkeletonComponent);

// Predefined skeleton components
export const DocumentItemSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={clsx('flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg', className)}>
    <Skeleton variant="rectangular" width={24} height={24} />
    <div className="flex-1 space-y-2">
      <Skeleton variant="text" width="60%" height={16} />
      <div className="flex space-x-4">
        <Skeleton variant="text" width={80} height={12} />
        <Skeleton variant="text" width={100} height={12} />
      </div>
    </div>
    <div className="flex space-x-2">
      <Skeleton variant="circular" width={32} height={32} />
      <Skeleton variant="circular" width={32} height={32} />
    </div>
  </div>
);

export const RepresentativeRowSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={clsx('grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg', className)}>
    <div className="md:col-span-2">
      <Skeleton variant="rounded" height={40} />
    </div>
    <Skeleton variant="rounded" height={40} />
    <Skeleton variant="rounded" height={40} />
    <Skeleton variant="rounded" height={40} />
    <div className="flex items-center gap-2">
      <Skeleton variant="rounded" height={40} className="flex-1" />
      <Skeleton variant="circular" width={40} height={40} />
    </div>
  </div>
);

export const FormSectionSkeleton: React.FC<{ className?: string; fields?: number }> = ({ 
  className, 
  fields = 3 
}) => (
  <div className={clsx('space-y-6', className)}>
    <div className="space-y-2">
      <Skeleton variant="text" width="40%" height={24} />
      <Skeleton variant="text" width="80%" height={16} lines={2} />
    </div>
    <div className="space-y-4">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton variant="text" width="30%" height={14} />
          <Skeleton variant="rounded" height={40} />
        </div>
      ))}
    </div>
  </div>
);

export const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={clsx('card p-6 space-y-4', className)}>
    <div className="flex items-center space-x-3">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="60%" height={18} />
        <Skeleton variant="text" width="40%" height={14} />
      </div>
    </div>
    <Skeleton variant="text" lines={3} />
    <div className="flex justify-between items-center">
      <Skeleton variant="rounded" width={80} height={32} />
      <Skeleton variant="rounded" width={100} height={32} />
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ 
  className?: string; 
  rows?: number; 
  columns?: number;
}> = ({ className, rows = 5, columns = 4 }) => (
  <div className={clsx('space-y-4', className)}>
    {/* Header */}
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {Array.from({ length: columns }).map((_, index) => (
        <Skeleton key={`header-${index}`} variant="text" height={16} width="80%" />
      ))}
    </div>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={`row-${rowIndex}`} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton key={`cell-${rowIndex}-${colIndex}`} variant="text" height={16} />
        ))}
      </div>
    ))}
  </div>
);

export const StepWizardSkeleton: React.FC<{ className?: string; steps?: number }> = ({ 
  className, 
  steps = 4 
}) => (
  <div className={clsx('space-y-6', className)}>
    {/* Progress indicator */}
    <div className="flex items-center justify-between">
      {Array.from({ length: steps }).map((_, index) => (
        <React.Fragment key={index}>
          <div className="flex flex-col items-center space-y-2">
            <Skeleton variant="circular" width={32} height={32} />
            <Skeleton variant="text" width={60} height={12} />
          </div>
          {index < steps - 1 && (
            <Skeleton variant="rectangular" width={60} height={2} className="flex-1 mx-4" />
          )}
        </React.Fragment>
      ))}
    </div>
    
    {/* Content */}
    <FormSectionSkeleton fields={4} />
    
    {/* Navigation */}
    <div className="flex justify-between">
      <Skeleton variant="rounded" width={80} height={40} />
      <Skeleton variant="rounded" width={100} height={40} />
    </div>
  </div>
);

// Loading states for specific components
export const KybStatusSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={clsx('space-y-6', className)}>
    {/* Status banner */}
    <div className="flex items-center space-x-4 p-4 border rounded-lg">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="40%" height={20} />
        <Skeleton variant="text" width="80%" height={16} />
      </div>
      <Skeleton variant="rounded" width={100} height={32} />
    </div>
    
    {/* Progress steps */}
    <div className="grid gap-4 md:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-center space-x-3">
            <Skeleton variant="circular" width={24} height={24} />
            <Skeleton variant="text" width="60%" height={16} />
          </div>
          <Skeleton variant="text" lines={2} />
          <Skeleton variant="text" width="40%" height={14} />
        </div>
      ))}
    </div>
  </div>
);

export const NotificationSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={clsx('flex items-start space-x-3 p-4 border rounded-lg', className)}>
    <Skeleton variant="circular" width={40} height={40} />
    <div className="flex-1 space-y-2">
      <div className="flex items-center justify-between">
        <Skeleton variant="text" width="60%" height={16} />
        <Skeleton variant="text" width={80} height={12} />
      </div>
      <Skeleton variant="text" lines={2} />
    </div>
  </div>
);