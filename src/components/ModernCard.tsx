import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface ModernCardProps {
  variant?: 'default' | 'glass' | 'gradient' | 'elevated';
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const ModernCard: React.FC<ModernCardProps> = ({
  variant = 'default',
  children,
  className,
  hover = false,
  clickable = false,
  onClick,
  padding = 'lg',
  borderRadius = 'xl',
}) => {
  const baseClasses = 'relative overflow-hidden transition-all duration-300';

  const variantClasses = {
    default: 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-lg',
    glass: 'glass backdrop-blur-xl shadow-xl',
    gradient: 'bg-gradient-to-br from-white via-primary-50/50 to-secondary-50/30 dark:from-neutral-800 dark:via-primary-900/20 dark:to-secondary-900/10 border border-white/20 shadow-xl',
    elevated: 'bg-white dark:bg-neutral-800 shadow-2xl border border-neutral-100 dark:border-neutral-700',
  };

  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
    xl: 'p-8',
  };

  const borderRadiusClasses = {
    none: '',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
  };

  const hoverClasses = hover || clickable 
    ? 'hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-1' 
    : '';

  const clickableClasses = clickable 
    ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2' 
    : '';

  const CardComponent = clickable ? motion.button : motion.div;

  return (
    <CardComponent
      className={clsx(
        baseClasses,
        variantClasses[variant],
        paddingClasses[padding],
        borderRadiusClasses[borderRadius],
        hoverClasses,
        clickableClasses,
        className
      )}
      onClick={clickable ? onClick : undefined}
      whileHover={hover || clickable ? { y: -4 } : undefined}
      whileTap={clickable ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      {/* Gradient overlay for glass variant */}
      {variant === 'glass' && (
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 pointer-events-none" />
      )}

      {/* Shimmer effect for gradient variant */}
      {variant === 'gradient' && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          initial={{ x: '-100%', opacity: 0 }}
          animate={{ x: '100%', opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </CardComponent>
  );
};

// Specialized card variants
export const GlassCard: React.FC<Omit<ModernCardProps, 'variant'>> = (props) => (
  <ModernCard {...props} variant="glass" />
);

export const GradientCard: React.FC<Omit<ModernCardProps, 'variant'>> = (props) => (
  <ModernCard {...props} variant="gradient" />
);

export const FloatingCard: React.FC<ModernCardProps> = (props) => (
  <motion.div
    animate={{ y: [0, -5, 0] }}
    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
  >
    <ModernCard {...props} variant="elevated" hover={true} />
  </motion.div>
);

// Card with header and content sections
interface ModernCardWithHeaderProps extends Omit<ModernCardProps, 'children'> {
  header?: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const ModernCardWithHeader: React.FC<ModernCardWithHeaderProps> = ({
  header,
  title,
  subtitle,
  headerAction,
  children,
  footer,
  ...cardProps
}) => (
  <ModernCard {...cardProps} padding="none">
    {/* Header */}
    {(header || title || subtitle || headerAction) && (
      <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
        {header || (
          <div className="flex items-center justify-between">
            <div>
              {title && (
                <h3 className="font-sans text-h4 text-neutral-900 dark:text-white">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="font-sans text-body-sm text-neutral-500 dark:text-neutral-400 mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {headerAction && (
              <div className="flex-shrink-0">
                {headerAction}
              </div>
            )}
          </div>
        )}
      </div>
    )}

    {/* Content */}
    <div className="p-6">
      {children}
    </div>

    {/* Footer */}
    {footer && (
      <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50">
        {footer}
      </div>
    )}
  </ModernCard>
);

// Interactive card with stats or metrics
interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string | number;
    trend: 'up' | 'down' | 'neutral';
  };
  icon?: React.ReactNode;
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  className?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  change,
  icon,
  color = 'primary',
  className,
}) => {
  const colorClasses = {
    primary: 'from-primary-500 to-primary-600 text-primary-600',
    secondary: 'from-secondary-500 to-secondary-600 text-secondary-600',
    accent: 'from-accent-500 to-accent-600 text-accent-600',
    success: 'from-success-500 to-success-600 text-success-600',
    warning: 'from-warning-500 to-warning-600 text-warning-600',
    error: 'from-error-500 to-error-600 text-error-600',
  };

  const trendColors = {
    up: 'text-success-600',
    down: 'text-error-600',
    neutral: 'text-neutral-500',
  };

  return (
    <ModernCard 
      variant="gradient" 
      hover={true}
      className={clsx('group', className)}
      padding="lg"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="font-sans text-overline text-neutral-600 dark:text-neutral-400 mb-1">
            {title}
          </p>
          <p className="font-display text-display-3 text-neutral-900 dark:text-white mb-2">
            {value}
          </p>
          {change && (
            <div className={clsx('flex items-center font-sans text-body-sm font-medium', trendColors[change.trend])}>
              <span>{change.trend === 'up' ? '↗' : change.trend === 'down' ? '↘' : '→'}</span>
              <span className="ml-1">{change.value}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={clsx(
            'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-200',
            colorClasses[color].split(' ')[0] + ' ' + colorClasses[color].split(' ')[1]
          )}>
            {icon}
          </div>
        )}
      </div>
    </ModernCard>
  );
};