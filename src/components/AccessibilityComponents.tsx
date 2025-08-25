import React, { memo, forwardRef, useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Skip, ChevronDown, ChevronUp } from 'lucide-react';
import clsx from 'clsx';
import { announceToScreenReader } from '@/lib/a11y';
import { useKeyboardNavigation, useFocusManagement } from '@/hooks/useKeyboardNavigation';

// Skip navigation links
interface SkipLinksProps {
  links: Array<{
    href: string;
    label: string;
  }>;
  className?: string;
}

export const SkipLinks = memo<SkipLinksProps>(({ links, className }) => {
  const [isVisible, setIsVisible] = useState(false);

  const handleSkip = (href: string, label: string) => {
    const target = document.querySelector(href);
    if (target) {
      (target as HTMLElement).focus();
      target.scrollIntoView({ behavior: 'smooth' });
      announceToScreenReader(`Skipped to ${label}`);
    }
  };

  return (
    <nav 
      className={clsx('skip-links', className)}
      aria-label="Skip navigation"
      role="navigation"
    >
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className={clsx(
            'absolute left-0 top-0 z-[9999] px-4 py-2 bg-primary-500 text-white font-medium rounded-br-lg',
            'transform -translate-y-full focus:translate-y-0 transition-transform duration-200',
            'focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-primary-500'
          )}
          onFocus={() => setIsVisible(true)}
          onBlur={() => setIsVisible(false)}
          onClick={(e) => {
            e.preventDefault();
            handleSkip(link.href, link.label);
          }}
        >
          <Skip className="w-4 h-4 inline mr-2" />
          {link.label}
        </a>
      ))}
    </nav>
  );
});

// Landmark regions with proper ARIA
interface LandmarkProps {
  as?: keyof JSX.IntrinsicElements;
  role?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  children: React.ReactNode;
  className?: string;
}

export const Landmark = memo(forwardRef<HTMLElement, LandmarkProps>(({
  as: Component = 'div',
  role,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  children,
  className,
  ...props
}, ref) => {
  return (
    <Component
      ref={ref}
      role={role}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
}));

// Main content wrapper
export const MainContent = memo<{ children: React.ReactNode; className?: string }>(({ 
  children, 
  className 
}) => (
  <Landmark
    as="main"
    id="main-content"
    role="main"
    aria-label="Main content"
    className={className}
  >
    {children}
  </Landmark>
));

// Navigation wrapper
export const Navigation = memo<{ 
  children: React.ReactNode; 
  className?: string;
  'aria-label'?: string;
}>(({ children, className, 'aria-label': ariaLabel = 'Main navigation' }) => (
  <Landmark
    as="nav"
    id="main-navigation"
    role="navigation"
    aria-label={ariaLabel}
    className={className}
  >
    {children}
  </Landmark>
));

// Complementary content wrapper
export const Aside = memo<{ 
  children: React.ReactNode; 
  className?: string;
  'aria-label'?: string;
}>(({ children, className, 'aria-label': ariaLabel }) => (
  <Landmark
    as="aside"
    role="complementary"
    aria-label={ariaLabel}
    className={className}
  >
    {children}
  </Landmark>
));

// Content info (footer) wrapper
export const ContentInfo = memo<{ 
  children: React.ReactNode; 
  className?: string;
}>(({ children, className }) => (
  <Landmark
    as="footer"
    role="contentinfo"
    aria-label="Footer"
    className={className}
  >
    {children}
  </Landmark>
));

// Enhanced modal with focus management
interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  initialFocus?: React.RefObject<HTMLElement>;
}

export const AccessibleModal = memo<AccessibleModalProps>(({
  isOpen,
  onClose,
  title,
  children,
  className,
  size = 'md',
  closeOnBackdrop = true,
  closeOnEscape = true,
  initialFocus,
}) => {
  const { modalRef, focusFirst } = useFocusManagement(isOpen);
  const titleId = `modal-title-${React.useId()}`;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.setAttribute('aria-hidden', 'true');
      
      // Focus initial element or first focusable element
      if (initialFocus?.current) {
        initialFocus.current.focus();
      } else {
        setTimeout(() => focusFirst(), 100);
      }
    } else {
      document.body.style.overflow = '';
      document.body.removeAttribute('aria-hidden');
    }

    return () => {
      document.body.style.overflow = '';
      document.body.removeAttribute('aria-hidden');
    };
  }, [isOpen, focusFirst, initialFocus]);

  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        announceToScreenReader('Modal closed');
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, closeOnEscape, onClose]);

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  const handleBackdropClick = (event: React.MouseEvent) => {
    if (closeOnBackdrop && event.target === event.currentTarget) {
      onClose();
      announceToScreenReader('Modal closed');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby={titleId}>
          <div 
            className="flex min-h-full items-center justify-center p-4"
            onClick={handleBackdropClick}
          >
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Modal panel */}
            <motion.div
              ref={modalRef}
              className={clsx(
                'relative w-full bg-white dark:bg-gray-800 rounded-lg shadow-xl',
                sizeClasses[size],
                className
              )}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.3 }}
            >
              {/* Hidden title for screen readers */}
              <h2 id={titleId} className="sr-only">
                {title}
              </h2>
              
              {children}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
});

// Screen reader announcer component
interface ScreenReaderAnnouncerProps {
  message?: string;
  priority?: 'polite' | 'assertive';
  className?: string;
}

export const ScreenReaderAnnouncer = memo<ScreenReaderAnnouncerProps>(({
  message,
  priority = 'polite',
  className,
}) => {
  return (
    <div
      className={clsx('sr-only', className)}
      aria-live={priority}
      aria-atomic="true"
      role="status"
    >
      {message}
    </div>
  );
});

// Live region for dynamic content announcements
interface LiveRegionProps {
  children?: React.ReactNode;
  priority?: 'polite' | 'assertive';
  atomic?: boolean;
  className?: string;
}

export const LiveRegion = memo<LiveRegionProps>(({
  children,
  priority = 'polite',
  atomic = true,
  className,
}) => {
  return (
    <div
      className={clsx('sr-only', className)}
      aria-live={priority}
      aria-atomic={atomic}
      role="status"
    >
      {children}
    </div>
  );
});

// Accessible disclosure/collapsible component
interface DisclosureProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  buttonClassName?: string;
  contentClassName?: string;
  onToggle?: (isOpen: boolean) => void;
}

export const Disclosure = memo<DisclosureProps>(({
  title,
  children,
  defaultOpen = false,
  className,
  buttonClassName,
  contentClassName,
  onToggle,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const buttonId = `disclosure-button-${React.useId()}`;
  const panelId = `disclosure-panel-${React.useId()}`;

  const toggle = useCallback(() => {
    const newState = !isOpen;
    setIsOpen(newState);
    onToggle?.(newState);
    
    announceToScreenReader(
      `${title} ${newState ? 'expanded' : 'collapsed'}`
    );
  }, [isOpen, onToggle, title]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    }
  };

  return (
    <div className={className}>
      <button
        id={buttonId}
        type="button"
        className={clsx(
          'flex w-full items-center justify-between text-left',
          buttonClassName
        )}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        <span>{title}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className={contentClassName}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// Progress announcement component
interface ProgressAnnouncerProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  announceOnChange?: boolean;
  announceThreshold?: number; // Only announce when progress changes by this much
}

export const ProgressAnnouncer = memo<ProgressAnnouncerProps>(({
  value,
  max = 100,
  label = 'Progress',
  className,
  announceOnChange = true,
  announceThreshold = 5,
}) => {
  const previousValueRef = useRef(value);
  const percentage = Math.round((value / max) * 100);

  useEffect(() => {
    if (announceOnChange) {
      const previousPercentage = Math.round((previousValueRef.current / max) * 100);
      const difference = Math.abs(percentage - previousPercentage);

      if (difference >= announceThreshold) {
        announceToScreenReader(`${label}: ${percentage}% complete`);
      }
    }
    
    previousValueRef.current = value;
  }, [value, max, percentage, label, announceOnChange, announceThreshold]);

  return (
    <div
      className={clsx('sr-only', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${percentage}%`}
      aria-label={label}
    >
      {label}: {percentage}% complete
    </div>
  );
});

// Status announcement component for dynamic changes
interface StatusAnnouncerProps {
  status: string;
  priority?: 'polite' | 'assertive';
  delay?: number;
  className?: string;
}

export const StatusAnnouncer = memo<StatusAnnouncerProps>(({
  status,
  priority = 'polite',
  delay = 100,
  className,
}) => {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnouncement(status);
    }, delay);

    return () => clearTimeout(timer);
  }, [status, delay]);

  return (
    <LiveRegion
      priority={priority}
      className={className}
    >
      {announcement}
    </LiveRegion>
  );
});

// Form validation announcer
interface ValidationAnnouncerProps {
  errors: Record<string, string>;
  className?: string;
}

export const ValidationAnnouncer = memo<ValidationAnnouncerProps>(({
  errors,
  className,
}) => {
  const errorCount = Object.keys(errors).length;
  const previousErrorCount = useRef(0);

  useEffect(() => {
    if (errorCount > previousErrorCount.current) {
      const newErrors = errorCount - previousErrorCount.current;
      announceToScreenReader(
        `${newErrors} validation ${newErrors === 1 ? 'error' : 'errors'} found. Please review your form.`
      );
    } else if (errorCount === 0 && previousErrorCount.current > 0) {
      announceToScreenReader('All validation errors resolved');
    }
    
    previousErrorCount.current = errorCount;
  }, [errorCount]);

  if (errorCount === 0) return null;

  return (
    <LiveRegion priority="assertive" className={className}>
      {errorCount} validation {errorCount === 1 ? 'error' : 'errors'} in form
    </LiveRegion>
  );
});

// Component display names
SkipLinks.displayName = 'SkipLinks';
Landmark.displayName = 'Landmark';
MainContent.displayName = 'MainContent';
Navigation.displayName = 'Navigation';
Aside.displayName = 'Aside';
ContentInfo.displayName = 'ContentInfo';
AccessibleModal.displayName = 'AccessibleModal';
ScreenReaderAnnouncer.displayName = 'ScreenReaderAnnouncer';
LiveRegion.displayName = 'LiveRegion';
Disclosure.displayName = 'Disclosure';
ProgressAnnouncer.displayName = 'ProgressAnnouncer';
StatusAnnouncer.displayName = 'StatusAnnouncer';
ValidationAnnouncer.displayName = 'ValidationAnnouncer';