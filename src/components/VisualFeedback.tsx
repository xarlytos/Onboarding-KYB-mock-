import React, { useState, useEffect, memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertTriangle, Info, Loader2, Zap } from 'lucide-react';
import clsx from 'clsx';
import { announceToScreenReader } from '@/lib/a11y';

// Success/Error/Warning indicators with animations
interface StatusIndicatorProps {
  status: 'success' | 'error' | 'warning' | 'info' | 'loading';
  message?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  autoHide?: boolean;
  duration?: number;
  onHide?: () => void;
}

export const StatusIndicator = memo<StatusIndicatorProps>(({
  status,
  message,
  className,
  size = 'md',
  autoHide = false,
  duration = 3000,
  onHide,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (autoHide) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onHide?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoHide, duration, onHide]);

  useEffect(() => {
    if (message) {
      announceToScreenReader(message);
    }
  }, [message]);

  const icons = {
    success: Check,
    error: X,
    warning: AlertTriangle,
    info: Info,
    loading: Loader2,
  };

  const colors = {
    success: 'text-success-600 bg-success-50 border-success-200 dark:text-success-400 dark:bg-success-900/20 dark:border-success-800',
    error: 'text-error-600 bg-error-50 border-error-200 dark:text-error-400 dark:bg-error-900/20 dark:border-error-800',
    warning: 'text-warning-600 bg-warning-50 border-warning-200 dark:text-warning-400 dark:bg-warning-900/20 dark:border-warning-800',
    info: 'text-primary-600 bg-primary-50 border-primary-200 dark:text-primary-400 dark:bg-primary-900/20 dark:border-primary-800',
    loading: 'text-gray-600 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-900/20 dark:border-gray-800',
  };

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const Icon = icons[status];

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={clsx(
        'flex items-center gap-2 px-3 py-2 border rounded-lg',
        colors[status],
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Icon 
        className={clsx(
          sizes[size],
          status === 'loading' && 'animate-spin'
        )} 
      />
      {message && (
        <span className="text-sm font-medium">{message}</span>
      )}
    </motion.div>
  );
});

// Interactive button with enhanced feedback
interface InteractiveButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loadingText?: string;
  successText?: string;
  errorText?: string;
  showSuccessFor?: number;
  children: React.ReactNode;
}

export const InteractiveButton = memo<InteractiveButtonProps>(({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  loadingText = 'Loading...',
  successText,
  errorText,
  showSuccessFor = 2000,
  children,
  className,
  disabled,
  onClick,
  ...props
}) => {
  const [buttonState, setButtonState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleClick = useCallback(async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || isLoading || buttonState !== 'idle') return;

    setButtonState('loading');

    try {
      await onClick?.(event);
      
      if (successText) {
        setButtonState('success');
        announceToScreenReader(successText);
        setTimeout(() => setButtonState('idle'), showSuccessFor);
      } else {
        setButtonState('idle');
      }
    } catch (error) {
      if (errorText) {
        setButtonState('error');
        announceToScreenReader(errorText);
        setTimeout(() => setButtonState('idle'), showSuccessFor);
      } else {
        setButtonState('idle');
      }
    }
  }, [disabled, isLoading, buttonState, onClick, successText, errorText, showSuccessFor]);

  const variants = {
    primary: 'bg-primary-500 hover:bg-primary-600 text-white focus-ring-primary',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100',
    danger: 'bg-error-500 hover:bg-error-600 text-white focus-ring-error',
    ghost: 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
  };

  const currentState = isLoading ? 'loading' : buttonState;

  return (
    <motion.button
      className={clsx(
        'relative inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden',
        variants[variant],
        sizes[size],
        {
          'bg-success-500 text-white': currentState === 'success',
          'bg-error-500 text-white': currentState === 'error',
        },
        className
      )}
      disabled={disabled || currentState !== 'idle'}
      onClick={handleClick}
      whileTap={{ scale: 0.98 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      {...props}
    >
      <AnimatePresence mode="wait">
        {currentState === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{loadingText}</span>
          </motion.div>
        )}
        
        {currentState === 'success' && successText && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{successText}</span>
          </motion.div>
        )}
        
        {currentState === 'error' && errorText && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            <span>{errorText}</span>
          </motion.div>
        )}
        
        {currentState === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ripple effect */}
      <motion.div
        className="absolute inset-0 rounded-lg"
        initial={false}
        animate={currentState === 'success' ? {
          background: [
            'radial-gradient(circle, transparent 0%, transparent 0%)',
            'radial-gradient(circle, rgba(34, 197, 94, 0.3) 0%, transparent 70%)',
            'radial-gradient(circle, transparent 0%, transparent 0%)',
          ]
        } : {}}
        transition={{ duration: 0.6 }}
      />
    </motion.button>
  );
});

// Pulse effect for indicating active/important elements
interface PulseIndicatorProps {
  active?: boolean;
  children: React.ReactNode;
  className?: string;
  color?: 'primary' | 'success' | 'warning' | 'error';
  intensity?: 'subtle' | 'medium' | 'strong';
}

export const PulseIndicator = memo<PulseIndicatorProps>(({
  active = true,
  children,
  className,
  color = 'primary',
  intensity = 'medium',
}) => {
  const colors = {
    primary: 'ring-primary-500/50',
    success: 'ring-success-500/50',
    warning: 'ring-warning-500/50',
    error: 'ring-error-500/50',
  };

  const intensities = {
    subtle: 'ring-2',
    medium: 'ring-4',
    strong: 'ring-6',
  };

  return (
    <motion.div
      className={clsx('relative', className)}
      animate={active ? {
        boxShadow: [
          '0 0 0 0 rgba(59, 130, 246, 0.7)',
          '0 0 0 10px rgba(59, 130, 246, 0)',
          '0 0 0 0 rgba(59, 130, 246, 0)',
        ]
      } : {}}
      transition={{
        duration: 2,
        repeat: active ? Infinity : 0,
        ease: 'easeOut',
      }}
    >
      {children}
      {active && (
        <motion.div
          className={clsx(
            'absolute inset-0 rounded-lg pointer-events-none',
            colors[color],
            intensities[intensity]
          )}
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.8, 0.4, 0.8],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.div>
  );
});

// Hover tooltip with enhanced positioning
interface HoverTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  delay?: number;
}

export const HoverTooltip = memo<HoverTooltipProps>(({
  content,
  children,
  position = 'top',
  className,
  delay = 500,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showTimeout, setShowTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleMouseEnter = useCallback(() => {
    const timeout = setTimeout(() => setIsVisible(true), delay);
    setShowTimeout(timeout);
  }, [delay]);

  const handleMouseLeave = useCallback(() => {
    if (showTimeout) {
      clearTimeout(showTimeout);
      setShowTimeout(null);
    }
    setIsVisible(false);
  }, [showTimeout]);

  const positions = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  };

  const arrows = {
    top: 'top-full left-1/2 transform -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800',
    bottom: 'bottom-full left-1/2 transform -translate-x-1/2 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-800',
    left: 'left-full top-1/2 transform -translate-y-1/2 border-t-4 border-b-4 border-l-4 border-transparent border-l-gray-800',
    right: 'right-full top-1/2 transform -translate-y-1/2 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800',
  };

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className={clsx(
              'absolute z-50 px-2 py-1 text-sm text-white bg-gray-800 rounded shadow-lg whitespace-nowrap',
              positions[position],
              className
            )}
            role="tooltip"
          >
            {content}
            <div className={clsx('absolute w-0 h-0', arrows[position])} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// Activity indicator for showing user interaction feedback
interface ActivityIndicatorProps {
  isActive: boolean;
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export const ActivityIndicator = memo<ActivityIndicatorProps>(({
  isActive,
  children,
  className,
  glowColor = 'rgb(59, 130, 246)',
}) => (
  <motion.div
    className={clsx('relative', className)}
    animate={{
      boxShadow: isActive
        ? `0 0 20px ${glowColor}40, 0 0 40px ${glowColor}20`
        : 'none',
    }}
    transition={{ duration: 0.3 }}
  >
    {children}
    {isActive && (
      <motion.div
        className="absolute -inset-0.5 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 rounded-lg opacity-30 blur-sm"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    )}
  </motion.div>
));

StatusIndicator.displayName = 'StatusIndicator';
InteractiveButton.displayName = 'InteractiveButton';
PulseIndicator.displayName = 'PulseIndicator';
HoverTooltip.displayName = 'HoverTooltip';
ActivityIndicator.displayName = 'ActivityIndicator';