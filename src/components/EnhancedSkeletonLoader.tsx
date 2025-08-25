import React from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import clsx from 'clsx';

interface EnhancedSkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'rectangular' | 'circular' | 'rounded' | 'avatar' | 'card' | 'button';
  animation?: 'pulse' | 'wave' | 'shimmer' | 'breathing' | 'glow' | 'none';
  lines?: number;
  speed?: 'slow' | 'normal' | 'fast';
  intensity?: 'subtle' | 'medium' | 'strong';
  gradient?: boolean;
  children?: React.ReactNode;
}

const EnhancedSkeleton: React.FC<EnhancedSkeletonProps> = ({
  className,
  width,
  height,
  variant = 'text',
  animation = 'shimmer',
  lines = 1,
  speed = 'normal',
  intensity = 'medium',
  gradient = true,
  children,
}) => {
  const baseClasses = 'bg-neutral-200 dark:bg-neutral-700';
  
  const speedConfig = {
    slow: { duration: 2.5, ease: 'linear' },
    normal: { duration: 1.8, ease: 'linear' },
    fast: { duration: 1.2, ease: 'linear' },
  };

  const intensityConfig = {
    subtle: { opacity: [0.6, 0.8, 0.6], scale: [1, 1.01, 1] },
    medium: { opacity: [0.4, 1, 0.4], scale: [1, 1.02, 1] },
    strong: { opacity: [0.2, 1, 0.2], scale: [1, 1.05, 1] },
  };

  const variantClasses = {
    text: 'rounded h-4',
    rectangular: 'rounded',
    circular: 'rounded-full',
    rounded: 'rounded-lg',
    avatar: 'rounded-full w-12 h-12',
    card: 'rounded-xl min-h-[200px]',
    button: 'rounded-lg h-10 px-6',
  };

  const getAnimationComponent = () => {
    const config = speedConfig[speed];
    const intensityValues = intensityConfig[intensity];

    switch (animation) {
      case 'pulse':
        return (
          <motion.div
            className={clsx(baseClasses, variantClasses[variant], className)}
            style={{ width, height }}
            animate={{ opacity: intensityValues.opacity }}
            transition={{
              ...config,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          >
            {children}
          </motion.div>
        );

      case 'wave':
        return (
          <motion.div
            className={clsx(
              'relative overflow-hidden',
              variantClasses[variant],
              className
            )}
            style={{ width, height }}
          >
            <div className={clsx(baseClasses, 'absolute inset-0')} />
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent"
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                ...config,
                repeat: Infinity,
              }}
              style={{
                width: '50%',
                height: '100%',
              }}
            />
            {children}
          </motion.div>
        );

      case 'shimmer':
        return (
          <motion.div
            className={clsx(
              'relative overflow-hidden',
              variantClasses[variant],
              className
            )}
            style={{ width, height }}
          >
            {gradient ? (
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-600 dark:to-neutral-700"
                animate={{
                  backgroundPosition: ['200% 0%', '-200% 0%'],
                }}
                transition={{
                  ...config,
                  repeat: Infinity,
                }}
                style={{
                  backgroundSize: '400% 400%',
                }}
              />
            ) : (
              <div className={clsx(baseClasses, 'absolute inset-0')} />
            )}
            
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 dark:via-white/8 to-transparent"
              animate={{
                x: ['-100%', '100%'],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: config.duration * 1.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                transform: 'skewX(-20deg)',
                width: '30%',
                height: '100%',
              }}
            />
            {children}
          </motion.div>
        );

      case 'breathing':
        return (
          <motion.div
            className={clsx(baseClasses, variantClasses[variant], className)}
            style={{ width, height }}
            animate={{ 
              scale: intensityValues.scale,
              opacity: intensityValues.opacity,
            }}
            transition={{
              duration: config.duration,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          >
            {children}
          </motion.div>
        );

      case 'glow':
        return (
          <motion.div
            className={clsx(
              'relative',
              variantClasses[variant],
              className
            )}
            style={{ width, height }}
          >
            <div className={clsx(baseClasses, 'absolute inset-0')} />
            <motion.div
              className="absolute inset-0 bg-primary-400/20 dark:bg-primary-500/20 blur-sm"
              animate={{
                opacity: [0, 0.8, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                ...config,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            {children}
          </motion.div>
        );

      case 'none':
      default:
        return (
          <div
            className={clsx(baseClasses, variantClasses[variant], className)}
            style={{ width, height }}
          >
            {children}
          </div>
        );
    }
  };

  if (lines > 1 && variant === 'text') {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <EnhancedSkeleton
            key={index}
            variant="text"
            animation={animation}
            speed={speed}
            intensity={intensity}
            gradient={gradient}
            width={index === lines - 1 ? '80%' : '100%'}
            className={className}
          />
        ))}
      </div>
    );
  }

  return getAnimationComponent();
};

// Predefined skeleton layouts
interface SkeletonCardProps {
  hasAvatar?: boolean;
  hasImage?: boolean;
  lines?: number;
  animation?: EnhancedSkeletonProps['animation'];
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  hasAvatar = true,
  hasImage = false,
  lines = 3,
  animation = 'shimmer',
  className,
}) => (
  <div className={clsx('p-6 space-y-4', className)}>
    {hasImage && (
      <EnhancedSkeleton 
        variant="rectangular" 
        height="200px" 
        animation={animation}
        className="rounded-lg"
      />
    )}
    
    <div className="flex items-center gap-4">
      {hasAvatar && (
        <EnhancedSkeleton variant="avatar" animation={animation} />
      )}
      <div className="flex-1 space-y-2">
        <EnhancedSkeleton variant="text" height="20px" animation={animation} />
        <EnhancedSkeleton variant="text" width="60%" height="16px" animation={animation} />
      </div>
    </div>

    <div className="space-y-2">
      <EnhancedSkeleton variant="text" lines={lines} animation={animation} />
    </div>

    <div className="flex gap-2">
      <EnhancedSkeleton variant="button" width="80px" animation={animation} />
      <EnhancedSkeleton variant="button" width="100px" animation={animation} />
    </div>
  </div>
);

export const SkeletonTable: React.FC<{
  rows?: number;
  cols?: number;
  hasHeader?: boolean;
  animation?: EnhancedSkeletonProps['animation'];
  className?: string;
}> = ({
  rows = 5,
  cols = 4,
  hasHeader = true,
  animation = 'shimmer',
  className,
}) => (
  <div className={clsx('w-full', className)}>
    {hasHeader && (
      <div className="grid gap-4 p-4 border-b border-neutral-200 dark:border-neutral-700" 
           style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, index) => (
          <EnhancedSkeleton 
            key={index}
            variant="text" 
            height="20px" 
            animation={animation}
            intensity="strong"
          />
        ))}
      </div>
    )}
    
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div 
        key={rowIndex}
        className="grid gap-4 p-4 border-b border-neutral-100 dark:border-neutral-800"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {Array.from({ length: cols }).map((_, colIndex) => (
          <EnhancedSkeleton 
            key={colIndex}
            variant="text" 
            height="16px" 
            animation={animation}
          />
        ))}
      </div>
    ))}
  </div>
);

export const SkeletonList: React.FC<{
  items?: number;
  hasAvatar?: boolean;
  hasActions?: boolean;
  animation?: EnhancedSkeletonProps['animation'];
  className?: string;
}> = ({
  items = 6,
  hasAvatar = true,
  hasActions = true,
  animation = 'shimmer',
  className,
}) => (
  <div className={clsx('space-y-4', className)}>
    {Array.from({ length: items }).map((_, index) => (
      <div key={index} className="flex items-center gap-4 p-4">
        {hasAvatar && (
          <EnhancedSkeleton variant="avatar" animation={animation} />
        )}
        
        <div className="flex-1 space-y-2">
          <EnhancedSkeleton variant="text" height="18px" animation={animation} />
          <EnhancedSkeleton variant="text" width="70%" height="14px" animation={animation} />
        </div>

        {hasActions && (
          <div className="flex gap-2">
            <EnhancedSkeleton variant="circular" width="32px" height="32px" animation={animation} />
            <EnhancedSkeleton variant="circular" width="32px" height="32px" animation={animation} />
          </div>
        )}
      </div>
    ))}
  </div>
);

export const SkeletonForm: React.FC<{
  fields?: number;
  hasSubmit?: boolean;
  animation?: EnhancedSkeletonProps['animation'];
  className?: string;
}> = ({
  fields = 4,
  hasSubmit = true,
  animation = 'shimmer',
  className,
}) => (
  <div className={clsx('space-y-6', className)}>
    {Array.from({ length: fields }).map((_, index) => (
      <div key={index} className="space-y-2">
        <EnhancedSkeleton variant="text" width="25%" height="16px" animation={animation} />
        <EnhancedSkeleton variant="rectangular" height="44px" animation={animation} className="rounded-lg" />
      </div>
    ))}
    
    {hasSubmit && (
      <div className="flex gap-3 pt-4">
        <EnhancedSkeleton variant="button" width="120px" animation={animation} />
        <EnhancedSkeleton variant="button" width="80px" animation={animation} />
      </div>
    )}
  </div>
);

// Advanced skeleton with stagger animation
export const SkeletonStagger: React.FC<{
  children: React.ReactNode[];
  staggerDelay?: number;
  animation?: EnhancedSkeletonProps['animation'];
}> = ({
  children,
  staggerDelay = 0.1,
  animation = 'shimmer',
}) => {
  return (
    <>
      {children.map((child, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: index * staggerDelay,
          }}
        >
          {child}
        </motion.div>
      ))}
    </>
  );
};

export { EnhancedSkeleton };