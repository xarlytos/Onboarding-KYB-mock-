import React from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { usePageTransition, easeCurves } from '@/hooks/useAdvancedAnimations';

// Page transition variants
export const pageTransitionVariants = {
  // Slide transitions
  slideLeft: {
    initial: { x: '100%', opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '-100%', opacity: 0 },
  },
  slideRight: {
    initial: { x: '-100%', opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '100%', opacity: 0 },
  },
  slideUp: {
    initial: { y: '100%', opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: '-100%', opacity: 0 },
  },
  slideDown: {
    initial: { y: '-100%', opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: '100%', opacity: 0 },
  },

  // Fade transitions
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  fadeScale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.05 },
  },

  // Scale transitions
  scaleCenter: {
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0, opacity: 0 },
  },
  scaleCorner: {
    initial: { scale: 0, opacity: 0, transformOrigin: 'top left' },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0, opacity: 0 },
  },

  // Rotation transitions
  rotateX: {
    initial: { rotateX: 90, opacity: 0 },
    animate: { rotateX: 0, opacity: 1 },
    exit: { rotateX: -90, opacity: 0 },
  },
  rotateY: {
    initial: { rotateY: 90, opacity: 0 },
    animate: { rotateY: 0, opacity: 1 },
    exit: { rotateY: -90, opacity: 0 },
  },

  // Complex transitions
  flipHorizontal: {
    initial: { rotateY: -90, opacity: 0 },
    animate: { rotateY: 0, opacity: 1 },
    exit: { rotateY: 90, opacity: 0 },
  },
  flipVertical: {
    initial: { rotateX: -90, opacity: 0 },
    animate: { rotateX: 0, opacity: 1 },
    exit: { rotateX: 90, opacity: 0 },
  },
  
  // Creative transitions
  blur: {
    initial: { filter: 'blur(10px)', opacity: 0 },
    animate: { filter: 'blur(0px)', opacity: 1 },
    exit: { filter: 'blur(10px)', opacity: 0 },
  },
  zoom: {
    initial: { scale: 2, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.5, opacity: 0 },
  },
};

// Main page transition component
interface PageTransitionProps {
  children: React.ReactNode;
  variant?: keyof typeof pageTransitionVariants;
  duration?: number;
  ease?: keyof typeof easeCurves;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  variant = 'slideLeft',
  duration = 0.4,
  ease = 'smooth',
  className,
}) => {
  const variants = pageTransitionVariants[variant];
  const transition = {
    duration,
    ease: easeCurves[ease],
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants}
      transition={transition}
      className={className}
      style={{ 
        transformStyle: 'preserve-3d',
        perspective: '1000px' 
      }}
    >
      {children}
    </motion.div>
  );
};

// Route transition wrapper
interface RouteTransitionProps {
  children: React.ReactNode;
  routeKey: string;
  variant?: keyof typeof pageTransitionVariants;
  duration?: number;
  className?: string;
}

export const RouteTransition: React.FC<RouteTransitionProps> = ({
  children,
  routeKey,
  variant = 'slideLeft',
  duration = 0.4,
  className,
}) => {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition
        key={routeKey}
        variant={variant}
        duration={duration}
        className={className}
      >
        {children}
      </PageTransition>
    </AnimatePresence>
  );
};

// Step-by-step transition for forms/wizards
interface StepTransitionProps {
  children: React.ReactNode;
  currentStep: number;
  direction?: 'forward' | 'backward';
  className?: string;
}

export const StepTransition: React.FC<StepTransitionProps> = ({
  children,
  currentStep,
  direction = 'forward',
  className,
}) => {
  const { variants, transition } = usePageTransition(direction);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={currentStep}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Modal transition
interface ModalTransitionProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose?: () => void;
  variant?: 'scale' | 'slide' | 'fade' | 'blur';
  className?: string;
  overlayClassName?: string;
}

export const ModalTransition: React.FC<ModalTransitionProps> = ({
  children,
  isOpen,
  onClose,
  variant = 'scale',
  className,
  overlayClassName,
}) => {
  const modalVariants: Record<string, Variants> = {
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 },
    },
    slide: {
      hidden: { opacity: 0, y: 50 },
      visible: { opacity: 1, y: 0 },
    },
    fade: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 },
    },
    blur: {
      hidden: { opacity: 0, filter: 'blur(10px)' },
      visible: { opacity: 1, filter: 'blur(0px)' },
    },
  };

  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 ${overlayClassName || ''}`}
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
            transition={{ duration: 0.2 }}
          />
          
          {/* Modal content */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className={`relative max-w-lg w-full max-h-[90vh] overflow-auto ${className || ''}`}
              variants={modalVariants[variant]}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 30,
                duration: 0.4,
              }}
            >
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

// Tab transition
interface TabTransitionProps {
  children: React.ReactNode;
  activeTab: string;
  direction?: 'left' | 'right';
  className?: string;
}

export const TabTransition: React.FC<TabTransitionProps> = ({
  children,
  activeTab,
  direction = 'left',
  className,
}) => {
  const variants: Variants = {
    enter: {
      x: direction === 'left' ? 20 : -20,
      opacity: 0,
    },
    center: {
      x: 0,
      opacity: 1,
    },
    exit: {
      x: direction === 'left' ? -20 : 20,
      opacity: 0,
    },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={activeTab}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{
          duration: 0.3,
          ease: easeCurves.smooth,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// List item transitions for add/remove
interface ListTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const ListTransition: React.FC<ListTransitionProps> = ({
  children,
  className,
}) => {
  const listVariants: Variants = {
    hidden: {
      opacity: 0,
      height: 0,
      marginBottom: 0,
      paddingTop: 0,
      paddingBottom: 0,
    },
    visible: {
      opacity: 1,
      height: 'auto',
      marginBottom: 'auto',
      paddingTop: 'auto',
      paddingBottom: 'auto',
    },
    exit: {
      opacity: 0,
      height: 0,
      marginBottom: 0,
      paddingTop: 0,
      paddingBottom: 0,
    },
  };

  return (
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{
        duration: 0.3,
        ease: easeCurves.smooth,
      }}
      className={className}
      layout
    >
      {children}
    </motion.div>
  );
};

// Accordion transition
interface AccordionTransitionProps {
  children: React.ReactNode;
  isOpen: boolean;
  className?: string;
}

export const AccordionTransition: React.FC<AccordionTransitionProps> = ({
  children,
  isOpen,
  className,
}) => {
  return (
    <motion.div
      className={`overflow-hidden ${className || ''}`}
      initial={false}
      animate={{
        height: isOpen ? 'auto' : 0,
        opacity: isOpen ? 1 : 0,
      }}
      transition={{
        duration: 0.3,
        ease: easeCurves.smooth,
      }}
    >
      <div className="pb-4">
        {children}
      </div>
    </motion.div>
  );
};

// Drawer transition
interface DrawerTransitionProps {
  children: React.ReactNode;
  isOpen: boolean;
  position?: 'left' | 'right' | 'top' | 'bottom';
  onClose?: () => void;
  className?: string;
}

export const DrawerTransition: React.FC<DrawerTransitionProps> = ({
  children,
  isOpen,
  position = 'right',
  onClose,
  className,
}) => {
  const drawerVariants: Record<string, Variants> = {
    left: {
      hidden: { x: '-100%' },
      visible: { x: 0 },
    },
    right: {
      hidden: { x: '100%' },
      visible: { x: 0 },
    },
    top: {
      hidden: { y: '-100%' },
      visible: { y: 0 },
    },
    bottom: {
      hidden: { y: '100%' },
      visible: { y: 0 },
    },
  };

  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const positionStyles = {
    left: 'left-0 top-0 h-full',
    right: 'right-0 top-0 h-full',
    top: 'top-0 left-0 w-full',
    bottom: 'bottom-0 left-0 w-full',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
            transition={{ duration: 0.2 }}
          />
          
          {/* Drawer */}
          <motion.div
            className={`fixed z-50 bg-white dark:bg-neutral-800 shadow-2xl ${positionStyles[position]} ${className || ''}`}
            variants={drawerVariants[position]}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
              duration: 0.4,
            }}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Notification toast transition
interface ToastTransitionProps {
  children: React.ReactNode;
  isVisible: boolean;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  className?: string;
}

export const ToastTransition: React.FC<ToastTransitionProps> = ({
  children,
  isVisible,
  position = 'top-right',
  className,
}) => {
  const getToastVariants = (): Variants => {
    const variants: Record<string, Variants> = {
      'top-right': {
        hidden: { x: 400, opacity: 0, scale: 0.8 },
        visible: { x: 0, opacity: 1, scale: 1 },
      },
      'top-left': {
        hidden: { x: -400, opacity: 0, scale: 0.8 },
        visible: { x: 0, opacity: 1, scale: 1 },
      },
      'bottom-right': {
        hidden: { x: 400, opacity: 0, scale: 0.8 },
        visible: { x: 0, opacity: 1, scale: 1 },
      },
      'bottom-left': {
        hidden: { x: -400, opacity: 0, scale: 0.8 },
        visible: { x: 0, opacity: 1, scale: 1 },
      },
      'top-center': {
        hidden: { y: -100, opacity: 0, scale: 0.8 },
        visible: { y: 0, opacity: 1, scale: 1 },
      },
      'bottom-center': {
        hidden: { y: 100, opacity: 0, scale: 0.8 },
        visible: { y: 0, opacity: 1, scale: 1 },
      },
    };

    return variants[position];
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          variants={getToastVariants()}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{
            type: 'spring',
            stiffness: 500,
            damping: 30,
            duration: 0.4,
          }}
          className={className}
          layout
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};