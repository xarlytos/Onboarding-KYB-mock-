import React, { memo, forwardRef } from 'react';
import { motion, AnimatePresence, Variants, Transition } from 'framer-motion';
import clsx from 'clsx';

// Animation presets
export const fadeInVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const slideInVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export const slideInFromRightVariants: Variants = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 100 },
};

export const slideInFromLeftVariants: Variants = {
  initial: { opacity: 0, x: -100 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -100 },
};

export const scaleInVariants: Variants = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
};

export const staggerContainer: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// Default transition settings
export const defaultTransition: Transition = {
  type: 'tween',
  duration: 0.3,
  ease: 'easeOut',
};

export const springTransition: Transition = {
  type: 'spring',
  damping: 25,
  stiffness: 120,
};

export const slowTransition: Transition = {
  type: 'tween',
  duration: 0.5,
  ease: 'easeInOut',
};

// Animated container components
interface AnimatedContainerProps {
  children: React.ReactNode;
  className?: string;
  variants?: Variants;
  transition?: Transition;
  initial?: string;
  animate?: string;
  exit?: string;
  layout?: boolean;
}

export const FadeIn = memo<AnimatedContainerProps>(({ 
  children, 
  className, 
  variants = fadeInVariants,
  transition = defaultTransition,
  ...props 
}) => (
  <motion.div
    className={className}
    variants={variants}
    transition={transition}
    initial="initial"
    animate="animate"
    exit="exit"
    {...props}
  >
    {children}
  </motion.div>
));

export const SlideIn = memo<AnimatedContainerProps>(({ 
  children, 
  className, 
  variants = slideInVariants,
  transition = defaultTransition,
  ...props 
}) => (
  <motion.div
    className={className}
    variants={variants}
    transition={transition}
    initial="initial"
    animate="animate"
    exit="exit"
    {...props}
  >
    {children}
  </motion.div>
));

export const ScaleIn = memo<AnimatedContainerProps>(({ 
  children, 
  className, 
  variants = scaleInVariants,
  transition = springTransition,
  ...props 
}) => (
  <motion.div
    className={className}
    variants={variants}
    transition={transition}
    initial="initial"
    animate="animate"
    exit="exit"
    {...props}
  >
    {children}
  </motion.div>
));

// Animated list for staggered animations
interface AnimatedListProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const AnimatedList = memo<AnimatedListProps>(({ 
  children, 
  className,
  staggerDelay = 0.1 
}) => (
  <motion.div
    className={className}
    variants={staggerContainer}
    initial="initial"
    animate="animate"
    transition={{ staggerChildren: staggerDelay }}
  >
    {children}
  </motion.div>
));

export const AnimatedListItem = memo<{ children: React.ReactNode; className?: string }>(({ 
  children, 
  className 
}) => (
  <motion.div
    className={className}
    variants={staggerItem}
    transition={defaultTransition}
  >
    {children}
  </motion.div>
));

// Animated button with feedback
interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  success?: boolean;
  error?: boolean;
  children: React.ReactNode;
}

export const AnimatedButton = memo(forwardRef<HTMLButtonElement, AnimatedButtonProps>(({
  isLoading,
  success,
  error,
  children,
  className,
  disabled,
  ...props
}, ref) => {
  const buttonVariants: Variants = {
    idle: { scale: 1 },
    hover: { scale: 1.02 },
    tap: { scale: 0.98 },
    loading: { scale: 1 },
    success: { scale: 1.05 },
    error: { scale: 1.02 },
  };

  const getAnimateState = () => {
    if (isLoading) return 'loading';
    if (success) return 'success';
    if (error) return 'error';
    return 'idle';
  };

  return (
    <motion.button
      ref={ref}
      className={clsx(
        'relative overflow-hidden transition-colors',
        {
          'cursor-not-allowed': disabled || isLoading,
          'bg-success-500 text-white': success,
          'bg-error-500 text-white': error,
        },
        className
      )}
      variants={buttonVariants}
      initial="idle"
      animate={getAnimateState()}
      whileHover={!disabled && !isLoading ? 'hover' : undefined}
      whileTap={!disabled && !isLoading ? 'tap' : undefined}
      transition={springTransition}
      disabled={disabled || isLoading}
      {...props}
    >
      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div
            key="loading"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
        )}
        
        {success && (
          <motion.div
            key="success"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </motion.div>
        )}
        
        {error && (
          <motion.div
            key="error"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </motion.div>
        )}
        
        <motion.div
          key="content"
          initial={false}
          animate={{
            opacity: isLoading || success || error ? 0 : 1,
            y: isLoading || success || error ? 10 : 0,
          }}
          transition={defaultTransition}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}));

// Animated modal backdrop and container
interface AnimatedModalProps {
  isOpen: boolean;
  children: React.ReactNode;
  onClose: () => void;
  className?: string;
}

export const AnimatedModal = memo<AnimatedModalProps>(({
  isOpen,
  children,
  onClose,
  className,
}) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={defaultTransition}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        
        {/* Modal content */}
        <motion.div
          className={clsx('relative z-10 max-h-[90vh] overflow-y-auto', className)}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={springTransition}
        >
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
));

// Animated toast notification
interface AnimatedToastProps {
  isVisible: boolean;
  children: React.ReactNode;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  className?: string;
}

export const AnimatedToast = memo<AnimatedToastProps>(({
  isVisible,
  children,
  position = 'bottom-right',
  className,
}) => {
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  const slideVariants: Variants = {
    initial: {
      opacity: 0,
      x: position.includes('right') ? 100 : -100,
      y: position.includes('top') ? -20 : 20,
    },
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
    },
    exit: {
      opacity: 0,
      x: position.includes('right') ? 100 : -100,
      scale: 0.9,
    },
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={clsx('fixed z-50', positionClasses[position], className)}
          variants={slideVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={springTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
});

// Animated progress bar
interface AnimatedProgressProps {
  progress: number;
  className?: string;
  showLabel?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'error';
}

export const AnimatedProgress = memo<AnimatedProgressProps>(({
  progress,
  className,
  showLabel = true,
  color = 'primary',
}) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
  };

  return (
    <div className={clsx('relative', className)}>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
        <motion.div
          className={clsx('h-full rounded-full', colorClasses[color])}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      {showLabel && (
        <motion.div
          className="absolute -top-6 right-0 text-xs text-gray-600 dark:text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {Math.round(progress)}%
        </motion.div>
      )}
    </div>
  );
});

// Animated card with hover effects
interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
}

export const AnimatedCard = memo<AnimatedCardProps>(({
  children,
  className,
  hoverable = true,
  clickable = false,
  onClick,
}) => {
  const cardVariants: Variants = {
    initial: { scale: 1, y: 0 },
    hover: { 
      scale: hoverable ? 1.02 : 1, 
      y: hoverable ? -2 : 0,
      transition: { duration: 0.2 }
    },
    tap: { scale: clickable ? 0.98 : 1 },
  };

  const Component = clickable ? motion.button : motion.div;

  return (
    <Component
      className={clsx(
        'card transition-shadow duration-200',
        {
          'hover:shadow-lg': hoverable,
          'cursor-pointer': clickable,
        },
        className
      )}
      variants={cardVariants}
      initial="initial"
      whileHover="hover"
      whileTap={clickable ? "tap" : undefined}
      onClick={onClick}
    >
      {children}
    </Component>
  );
});

FadeIn.displayName = 'FadeIn';
SlideIn.displayName = 'SlideIn';
ScaleIn.displayName = 'ScaleIn';
AnimatedList.displayName = 'AnimatedList';
AnimatedListItem.displayName = 'AnimatedListItem';
AnimatedButton.displayName = 'AnimatedButton';
AnimatedModal.displayName = 'AnimatedModal';
AnimatedToast.displayName = 'AnimatedToast';
AnimatedProgress.displayName = 'AnimatedProgress';
AnimatedCard.displayName = 'AnimatedCard';