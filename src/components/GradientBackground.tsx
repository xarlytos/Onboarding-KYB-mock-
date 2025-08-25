import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface GradientBackgroundProps {
  variant?: 'primary' | 'secondary' | 'accent' | 'aurora' | 'mesh' | 'radial';
  children?: React.ReactNode;
  className?: string;
  animated?: boolean;
  intensity?: 'light' | 'medium' | 'strong';
  overlay?: boolean;
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  variant = 'primary',
  children,
  className,
  animated = true,
  intensity = 'medium',
  overlay = true,
}) => {
  const baseClasses = 'relative min-h-screen overflow-hidden';

  const gradientVariants = {
    primary: {
      light: 'bg-gradient-to-br from-primary-50 via-white to-primary-100',
      medium: 'bg-gradient-to-br from-primary-100 via-primary-50 to-secondary-50',
      strong: 'bg-gradient-to-br from-primary-200 via-primary-100 to-secondary-100',
    },
    secondary: {
      light: 'bg-gradient-to-br from-secondary-50 via-white to-secondary-100',
      medium: 'bg-gradient-to-br from-secondary-100 via-secondary-50 to-primary-50',
      strong: 'bg-gradient-to-br from-secondary-200 via-secondary-100 to-primary-100',
    },
    accent: {
      light: 'bg-gradient-to-br from-accent-50 via-white to-accent-100',
      medium: 'bg-gradient-to-br from-accent-100 via-accent-50 to-warning-50',
      strong: 'bg-gradient-to-br from-accent-200 via-accent-100 to-warning-100',
    },
    aurora: {
      light: 'bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-50',
      medium: 'bg-gradient-to-br from-primary-100 via-secondary-100 to-accent-100',
      strong: 'bg-gradient-to-br from-primary-200 via-secondary-200 to-accent-200',
    },
    mesh: {
      light: 'bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-primary-50 via-secondary-50 to-accent-50',
      medium: 'bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-primary-100 via-secondary-100 to-accent-100',
      strong: 'bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-primary-200 via-secondary-200 to-accent-200',
    },
    radial: {
      light: 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-50 via-white to-secondary-50',
      medium: 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-100 via-primary-50 to-secondary-100',
      strong: 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-200 via-primary-100 to-secondary-200',
    },
  };

  return (
    <div className={clsx(baseClasses, gradientVariants[variant][intensity], className)}>
      {/* Animated gradient overlay */}
      {animated && (
        <>
          <motion.div
            className="absolute inset-0 opacity-30"
            style={{
              background: `
                radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), 
                rgba(79, 70, 229, 0.15), 
                transparent 40%),
                radial-gradient(800px circle at calc(var(--mouse-x, 50%) * 0.8) calc(var(--mouse-y, 50%) * 1.2), 
                rgba(16, 185, 129, 0.1), 
                transparent 40%)
              `
            }}
            animate={{
              background: [
                `radial-gradient(600px circle at 20% 30%, rgba(79, 70, 229, 0.15), transparent 40%),
                 radial-gradient(800px circle at 80% 70%, rgba(16, 185, 129, 0.1), transparent 40%)`,
                `radial-gradient(600px circle at 80% 20%, rgba(79, 70, 229, 0.15), transparent 40%),
                 radial-gradient(800px circle at 20% 80%, rgba(16, 185, 129, 0.1), transparent 40%)`,
                `radial-gradient(600px circle at 20% 30%, rgba(79, 70, 229, 0.15), transparent 40%),
                 radial-gradient(800px circle at 80% 70%, rgba(16, 185, 129, 0.1), transparent 40%)`,
              ]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          />

          {/* Floating orbs */}
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-300/20 rounded-full blur-3xl"
            animate={{
              x: [0, 50, -30, 0],
              y: [0, -30, 20, 0],
              scale: [1, 1.1, 0.9, 1],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary-300/20 rounded-full blur-3xl"
            animate={{
              x: [0, -40, 60, 0],
              y: [0, 40, -20, 0],
              scale: [1, 0.8, 1.2, 1],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />
          <motion.div
            className="absolute top-1/2 right-1/3 w-64 h-64 bg-accent-300/15 rounded-full blur-3xl"
            animate={{
              x: [0, 30, -50, 0],
              y: [0, -50, 30, 0],
              scale: [1, 1.3, 0.7, 1],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          />
        </>
      )}

      {/* Glass overlay */}
      {overlay && (
        <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Specialized background variants
export const AuroraBackground: React.FC<Omit<GradientBackgroundProps, 'variant'>> = (props) => (
  <GradientBackground {...props} variant="aurora" />
);

export const MeshBackground: React.FC<Omit<GradientBackgroundProps, 'variant'>> = (props) => (
  <GradientBackground {...props} variant="mesh" />
);

export const RadialBackground: React.FC<Omit<GradientBackgroundProps, 'variant'>> = (props) => (
  <GradientBackground {...props} variant="radial" />
);

// Hero section with gradient background
interface GradientHeroProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  variant?: GradientBackgroundProps['variant'];
  className?: string;
}

export const GradientHero: React.FC<GradientHeroProps> = ({
  title,
  subtitle,
  children,
  variant = 'aurora',
  className,
}) => (
  <GradientBackground variant={variant} intensity="medium" className={className}>
    <div className="container mx-auto px-4 py-24 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="font-display text-display-1 md:text-display-2 text-gradient-primary mb-6">
          {title}
        </h1>
        {subtitle && (
          <p className="text-body-lg md:text-h3 text-neutral-600 dark:text-neutral-300 mb-8 max-w-3xl mx-auto">
            {subtitle}
          </p>
        )}
        {children}
      </motion.div>
    </div>
  </GradientBackground>
);

// Animated gradient text component
interface GradientTextProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent';
  animated?: boolean;
  className?: string;
}

export const GradientText: React.FC<GradientTextProps> = ({
  children,
  variant = 'primary',
  animated = false,
  className,
}) => {
  const gradientClasses = {
    primary: 'text-gradient-primary',
    secondary: 'text-gradient-secondary',
    accent: 'text-gradient-accent',
  };

  const animatedClasses = animated 
    ? 'bg-[length:200%_100%] animate-gradient' 
    : '';

  return (
    <span className={clsx(gradientClasses[variant], animatedClasses, className)}>
      {children}
    </span>
  );
};

// Glassmorphism card with gradient border
interface GlassCardWithGradientBorderProps {
  children: React.ReactNode;
  className?: string;
  borderGradient?: 'primary' | 'secondary' | 'accent' | 'rainbow';
}

export const GlassCardWithGradientBorder: React.FC<GlassCardWithGradientBorderProps> = ({
  children,
  className,
  borderGradient = 'primary',
}) => {
  const borderGradients = {
    primary: 'from-primary-500 via-primary-400 to-primary-600',
    secondary: 'from-secondary-500 via-secondary-400 to-secondary-600',
    accent: 'from-accent-500 via-accent-400 to-accent-600',
    rainbow: 'from-primary-500 via-secondary-500 to-accent-500',
  };

  return (
    <div className={clsx('relative p-[2px] rounded-2xl', className)}>
      {/* Gradient border */}
      <div className={clsx(
        'absolute inset-0 rounded-2xl bg-gradient-to-r',
        borderGradients[borderGradient]
      )} />
      
      {/* Glass content */}
      <div className="relative glass rounded-2xl p-6 h-full">
        {children}
      </div>
    </div>
  );
};