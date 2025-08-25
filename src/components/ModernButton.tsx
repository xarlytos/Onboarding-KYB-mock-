import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface ModernButtonProps {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  disabled?: boolean;
  gradient?: boolean;
  glow?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const ModernButton: React.FC<ModernButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  gradient = false,
  glow = false,
  children,
  onClick,
  type = 'button',
  className,
  icon,
  iconPosition = 'left',
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden';

  const variantClasses = {
    primary: gradient 
      ? 'bg-gradient-primary text-white shadow-lg hover:shadow-xl focus:ring-primary-500' 
      : 'bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-500 shadow-lg hover:shadow-xl',
    secondary: gradient
      ? 'bg-gradient-secondary text-white shadow-lg hover:shadow-xl focus:ring-secondary-500'
      : 'bg-secondary-500 text-white hover:bg-secondary-600 focus:ring-secondary-500 shadow-lg hover:shadow-xl',
    accent: gradient
      ? 'bg-gradient-accent text-white shadow-lg hover:shadow-xl focus:ring-accent-500'
      : 'bg-accent-500 text-white hover:bg-accent-600 focus:ring-accent-500 shadow-lg hover:shadow-xl',
    ghost: 'bg-transparent text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:ring-neutral-500',
    glass: 'glass text-neutral-900 dark:text-white hover:glass-strong focus:ring-primary-500',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm gap-2',
    md: 'px-6 py-3 text-base gap-3',
    lg: 'px-8 py-4 text-lg gap-3',
    xl: 'px-10 py-5 text-xl gap-4',
  };

  const glowClasses = glow && variant !== 'ghost' && variant !== 'glass' ? 'animate-glow' : '';

  return (
    <motion.button
      type={type}
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        glowClasses,
        className
      )}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      {/* Background gradient animation overlay */}
      {gradient && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          initial={false}
          animate={{ x: ['0%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      )}

      {/* Loading state */}
      {loading && (
        <Loader2 className={clsx('animate-spin', {
          'w-4 h-4': size === 'sm',
          'w-5 h-5': size === 'md',
          'w-6 h-6': size === 'lg',
          'w-7 h-7': size === 'xl',
        })} />
      )}

      {/* Icon (left) */}
      {icon && iconPosition === 'left' && !loading && (
        <span className={clsx({
          'w-4 h-4': size === 'sm',
          'w-5 h-5': size === 'md',
          'w-6 h-6': size === 'lg',
          'w-7 h-7': size === 'xl',
        })}>
          {icon}
        </span>
      )}

      {/* Button text */}
      {!loading && children}

      {/* Icon (right) */}
      {icon && iconPosition === 'right' && !loading && (
        <span className={clsx({
          'w-4 h-4': size === 'sm',
          'w-5 h-5': size === 'md',
          'w-6 h-6': size === 'lg',
          'w-7 h-7': size === 'xl',
        })}>
          {icon}
        </span>
      )}

      {/* Ripple effect */}
      <motion.div
        className="absolute inset-0 rounded-xl"
        initial={{ scale: 0, opacity: 0.5 }}
        whileTap={{ scale: 4, opacity: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          background: variant === 'ghost' || variant === 'glass' 
            ? 'rgba(0, 0, 0, 0.1)' 
            : 'rgba(255, 255, 255, 0.3)',
          pointerEvents: 'none',
        }}
      />
    </motion.button>
  );
};

// Specialized button variants
export const GradientButton: React.FC<Omit<ModernButtonProps, 'gradient'>> = (props) => (
  <ModernButton {...props} gradient={true} />
);

export const GlassButton: React.FC<Omit<ModernButtonProps, 'variant'>> = (props) => (
  <ModernButton {...props} variant="glass" />
);

export const GlowButton: React.FC<Omit<ModernButtonProps, 'glow'>> = (props) => (
  <ModernButton {...props} glow={true} />
);

export const FloatingActionButton: React.FC<Omit<ModernButtonProps, 'variant' | 'size' | 'gradient' | 'glow'>> = (props) => (
  <motion.div
    className="fixed bottom-6 right-6 z-50"
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
    animate={{ y: [0, -5, 0] }}
    transition={{ 
      y: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
      scale: { type: 'spring', stiffness: 400, damping: 17 }
    }}
  >
    <ModernButton
      {...props}
      variant="primary"
      size="lg"
      gradient={true}
      glow={true}
      className={clsx('rounded-full w-16 h-16 shadow-2xl', props.className)}
    />
  </motion.div>
);