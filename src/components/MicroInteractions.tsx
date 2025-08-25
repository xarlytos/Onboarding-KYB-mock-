import React from 'react';
import { motion, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { useBounceClick, useHoverAnimation, useLoadingAnimation, easeCurves } from '@/hooks/useAdvancedAnimations';
import clsx from 'clsx';

// Bouncy button component
interface BounceButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  intensity?: 'subtle' | 'medium' | 'strong';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export const BounceButton: React.FC<BounceButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  intensity = 'medium',
  disabled = false,
  loading = false,
  className,
}) => {
  const bounceProps = useBounceClick(intensity);
  const { animation } = useLoadingAnimation(loading);

  const variantClasses = {
    primary: 'bg-gradient-primary text-white shadow-lg hover:shadow-xl',
    secondary: 'bg-gradient-secondary text-white shadow-lg hover:shadow-xl',
    accent: 'bg-gradient-accent text-white shadow-lg hover:shadow-xl',
    ghost: 'bg-transparent border-2 border-primary-500 text-primary-600 hover:bg-primary-50',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      className={clsx(
        'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      onClick={onClick}
      disabled={disabled || loading}
      {...bounceProps}
      whileHover={disabled ? {} : { scale: 1.05 }}
      animate={loading ? animation : {}}
    >
      {loading ? (
        <motion.div
          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      ) : (
        children
      )}
    </motion.button>
  );
};

// Interactive card with hover effects
interface InteractiveCardProps {
  children: React.ReactNode;
  effect?: '3d' | 'lift' | 'glow' | 'tilt';
  intensity?: 'subtle' | 'medium' | 'strong';
  onClick?: () => void;
  className?: string;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  children,
  effect = '3d',
  intensity = 'medium',
  onClick,
  className,
}) => {
  const hoverProps = useHoverAnimation(effect, intensity);

  return (
    <motion.div
      className={clsx(
        'cursor-pointer rounded-2xl bg-white dark:bg-neutral-800 p-6 shadow-lg',
        onClick ? 'cursor-pointer' : 'cursor-default',
        className
      )}
      onClick={onClick}
      {...hoverProps}
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
    >
      {children}
    </motion.div>
  );
};

// Floating action button with magnetic effect
interface FloatingButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  magnetic?: boolean;
  className?: string;
}

export const FloatingButton: React.FC<FloatingButtonProps> = ({
  children,
  onClick,
  position = 'bottom-right',
  magnetic = true,
  className,
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 300, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 300, damping: 20 });

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!magnetic) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    mouseX.set((e.clientX - centerX) * 0.3);
    mouseY.set((e.clientY - centerY) * 0.3);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      className={clsx(
        'fixed z-50 w-16 h-16 rounded-full bg-gradient-primary shadow-2xl cursor-pointer flex items-center justify-center text-white',
        positionClasses[position],
        className
      )}
      style={{
        x: springX,
        y: springY,
      }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={{
        y: [0, -5, 0],
      }}
      transition={{
        y: {
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      }}
    >
      {children}
    </motion.div>
  );
};

// Ripple effect component
interface RippleProps {
  onClick?: () => void;
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export const Ripple: React.FC<RippleProps> = ({
  onClick,
  children,
  color = 'rgba(255, 255, 255, 0.3)',
  className,
}) => {
  const [ripples, setRipples] = React.useState<Array<{ id: number; x: number; y: number }>>([]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newRipple = { id: Date.now(), x, y };
    setRipples(prev => [...prev, newRipple]);
    
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id));
    }, 600);
    
    onClick?.();
  };

  return (
    <div
      className={clsx('relative overflow-hidden', className)}
      onClick={handleClick}
    >
      {children}
      {ripples.map(ripple => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: ripple.x,
            top: ripple.y,
            backgroundColor: color,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.6, ease: easeCurves.easeOutQuart }}
        />
      ))}
    </div>
  );
};

// Breath animation for loading states
interface BreathingProps {
  children: React.ReactNode;
  scale?: [number, number];
  duration?: number;
  className?: string;
}

export const Breathing: React.FC<BreathingProps> = ({
  children,
  scale = [1, 1.05],
  duration = 2,
  className,
}) => {
  return (
    <motion.div
      className={className}
      animate={{
        scale: scale,
      }}
      transition={{
        duration,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
      }}
    >
      {children}
    </motion.div>
  );
};

// Wiggle animation for attention
interface WiggleProps {
  children: React.ReactNode;
  trigger?: boolean;
  intensity?: number;
  className?: string;
}

export const Wiggle: React.FC<WiggleProps> = ({
  children,
  trigger = false,
  intensity = 2,
  className,
}) => {
  return (
    <motion.div
      className={className}
      animate={
        trigger
          ? {
              x: [-intensity, intensity, -intensity, intensity, 0],
              transition: { duration: 0.4, ease: 'easeInOut' },
            }
          : {}
      }
    >
      {children}
    </motion.div>
  );
};

// Pulse animation
interface PulseProps {
  children: React.ReactNode;
  color?: string;
  size?: number;
  duration?: number;
  className?: string;
}

export const Pulse: React.FC<PulseProps> = ({
  children,
  color = 'rgba(79, 70, 229, 0.3)',
  size = 20,
  duration = 2,
  className,
}) => {
  return (
    <div className={clsx('relative inline-block', className)}>
      {children}
      <motion.div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          backgroundColor: color,
          filter: 'blur(1px)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.8, 0, 0.8],
        }}
        transition={{
          duration,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
};

// Elastic scale animation
interface ElasticScaleProps {
  children: React.ReactNode;
  trigger?: boolean;
  className?: string;
}

export const ElasticScale: React.FC<ElasticScaleProps> = ({
  children,
  trigger = false,
  className,
}) => {
  return (
    <motion.div
      className={className}
      animate={
        trigger
          ? {
              scale: [1, 1.3, 0.9, 1.1, 1],
              transition: {
                duration: 0.6,
                ease: easeCurves.bouncy,
              },
            }
          : { scale: 1 }
      }
    >
      {children}
    </motion.div>
  );
};

// Progress indicator with animation
interface AnimatedProgressProps {
  progress: number;
  color?: string;
  height?: number;
  showPercentage?: boolean;
  className?: string;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({
  progress,
  color = '#4F46E5',
  height = 8,
  showPercentage = false,
  className,
}) => {
  const progressSpring = useSpring(progress, { stiffness: 300, damping: 30 });

  return (
    <div className={clsx('relative', className)}>
      <div
        className="bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden"
        style={{ height }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            backgroundColor: color,
            width: useTransform(progressSpring, [0, 100], ['0%', '100%']),
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      </div>
      {showPercentage && (
        <motion.div
          className="absolute -top-6 text-xs font-medium text-neutral-600 dark:text-neutral-400"
          style={{
            left: useTransform(progressSpring, [0, 100], ['0%', '100%']),
            x: '-50%',
          }}
        >
          {Math.round(progress)}%
        </motion.div>
      )}
    </div>
  );
};

// Skeleton shimmer effect
interface SkeletonShimmerProps {
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  className?: string;
}

export const SkeletonShimmer: React.FC<SkeletonShimmerProps> = ({
  width = '100%',
  height = '1rem',
  rounded = false,
  className,
}) => {
  return (
    <motion.div
      className={clsx(
        'bg-gradient-to-r from-neutral-200 via-neutral-300 to-neutral-200 dark:from-neutral-700 dark:via-neutral-600 dark:to-neutral-700',
        rounded ? 'rounded-full' : 'rounded',
        className
      )}
      style={{ width, height }}
      animate={{
        backgroundPosition: ['200% 0', '-200% 0'],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'linear',
      }}
      initial={{
        backgroundSize: '200% 100%',
        backgroundPosition: '200% 0',
      }}
    />
  );
};

// Count up animation
interface CountUpProps {
  from: number;
  to: number;
  duration?: number;
  format?: (value: number) => string;
  className?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  from,
  to,
  duration = 2,
  format = (value) => Math.round(value).toString(),
  className,
}) => {
  const count = useSpring(from, { stiffness: 100, damping: 30 });

  React.useEffect(() => {
    count.set(to);
  }, [count, to]);

  return (
    <motion.span className={className}>
      {useTransform(count, format)}
    </motion.span>
  );
};