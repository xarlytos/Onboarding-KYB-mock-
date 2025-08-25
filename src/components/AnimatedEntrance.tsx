import React from 'react';
import { motion, Variants } from 'framer-motion';
import { useEntranceAnimation, useStaggerAnimation, animationPresets, easeCurves } from '@/hooks/useAdvancedAnimations';
import clsx from 'clsx';

interface AnimatedEntranceProps {
  children: React.ReactNode;
  animation?: keyof typeof animationPresets;
  delay?: number;
  duration?: number;
  className?: string;
  threshold?: number;
  triggerOnce?: boolean;
}

// Basic entrance animation component
export const AnimatedEntrance: React.FC<AnimatedEntranceProps> = ({
  children,
  animation = 'fadeSlideUp',
  delay = 0,
  duration,
  className,
  threshold = 0.1,
  triggerOnce = true,
}) => {
  const { ref, initial, animate, transition } = useEntranceAnimation(
    animation,
    { delay, duration },
    { threshold, triggerOnce }
  );

  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={animate}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Fade + Slide variations
export const FadeSlideUp: React.FC<Omit<AnimatedEntranceProps, 'animation'>> = (props) => (
  <AnimatedEntrance {...props} animation="fadeSlideUp" />
);

export const FadeSlideDown: React.FC<Omit<AnimatedEntranceProps, 'animation'>> = (props) => (
  <AnimatedEntrance {...props} animation="fadeSlideDown" />
);

export const FadeSlideLeft: React.FC<Omit<AnimatedEntranceProps, 'animation'>> = (props) => (
  <AnimatedEntrance {...props} animation="fadeSlideLeft" />
);

export const FadeSlideRight: React.FC<Omit<AnimatedEntranceProps, 'animation'>> = (props) => (
  <AnimatedEntrance {...props} animation="fadeSlideRight" />
);

// Scale entrance animation
export const ScaleIn: React.FC<Omit<AnimatedEntranceProps, 'animation'>> = (props) => (
  <AnimatedEntrance {...props} animation="scaleIn" />
);

// Stagger animation container
interface StaggerContainerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  animation?: keyof typeof animationPresets;
  className?: string;
  itemClassName?: string;
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  staggerDelay = 0.1,
  animation = 'fadeSlideUp',
  className,
  itemClassName,
}) => {
  const childrenArray = React.Children.toArray(children);
  const { ref, containerVariants, itemVariants, animate } = useStaggerAnimation(
    childrenArray.length,
    animation,
    staggerDelay
  );

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={animate}
      className={className}
    >
      {childrenArray.map((child, index) => (
        <motion.div
          key={index}
          variants={itemVariants}
          className={itemClassName}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Advanced entrance animations with custom easing
interface AdvancedEntranceProps extends AnimatedEntranceProps {
  ease?: keyof typeof easeCurves;
  distance?: number;
  rotate?: number;
  scale?: number;
}

export const AdvancedEntrance: React.FC<AdvancedEntranceProps> = ({
  children,
  delay = 0,
  duration = 0.6,
  className,
  threshold = 0.1,
  triggerOnce = true,
  ease = 'smooth',
  distance = 20,
  rotate = 0,
  scale,
}) => {
  const { ref, isInView } = useEntranceAnimation('fadeSlideUp', {}, { threshold, triggerOnce });

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y: distance,
      rotate: rotate,
      scale: scale || 1,
    },
    visible: {
      opacity: 1,
      y: 0,
      rotate: 0,
      scale: 1,
      transition: {
        duration,
        delay,
        ease: easeCurves[ease],
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Cascade animation for sequential reveals
interface CascadeProps {
  children: React.ReactNode;
  direction?: 'horizontal' | 'vertical';
  staggerDelay?: number;
  className?: string;
}

export const Cascade: React.FC<CascadeProps> = ({
  children,
  direction = 'vertical',
  staggerDelay = 0.15,
  className,
}) => {
  const childrenArray = React.Children.toArray(children);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      x: direction === 'horizontal' ? -30 : 0,
      y: direction === 'vertical' ? 30 : 0,
      scale: 0.9,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: easeCurves.easeOutBack,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {childrenArray.map((child, index) => (
        <motion.div key={index} variants={itemVariants}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Typewriter effect for text
interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  cursor?: boolean;
  delay?: number;
}

export const Typewriter: React.FC<TypewriterProps> = ({
  text,
  speed = 50,
  className,
  cursor = true,
  delay = 0,
}) => {
  const [displayText, setDisplayText] = React.useState('');
  const [showCursor, setShowCursor] = React.useState(cursor);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      let index = 0;
      const interval = setInterval(() => {
        if (index < text.length) {
          setDisplayText(text.slice(0, index + 1));
          index++;
        } else {
          clearInterval(interval);
          if (cursor) {
            // Blinking cursor effect
            setInterval(() => {
              setShowCursor(prev => !prev);
            }, 530);
          }
        }
      }, speed);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timer);
  }, [text, speed, delay, cursor]);

  return (
    <span className={className}>
      {displayText}
      {cursor && (
        <motion.span
          animate={{ opacity: showCursor ? 1 : 0 }}
          transition={{ duration: 0 }}
          className="inline-block w-0.5 h-[1em] bg-current ml-1"
        />
      )}
    </span>
  );
};

// Reveal animation with mask effect
interface RevealProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  duration?: number;
  delay?: number;
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  direction = 'up',
  duration = 0.8,
  delay = 0,
  className,
}) => {
  const maskVariants: Variants = {
    hidden: {
      clipPath: {
        left: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
        right: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)',
        up: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)',
        down: 'polygon(0 0, 100% 0, 100% 0, 0 0)',
      }[direction],
    },
    visible: {
      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
      transition: {
        duration,
        delay,
        ease: easeCurves.easeOutQuart,
      },
    },
  };

  return (
    <motion.div
      variants={maskVariants}
      initial="hidden"
      animate="visible"
      className={clsx('overflow-hidden', className)}
    >
      {children}
    </motion.div>
  );
};

// Morphing shapes animation
interface MorphShapeProps {
  fromShape: string;
  toShape: string;
  duration?: number;
  className?: string;
  trigger?: boolean;
}

export const MorphShape: React.FC<MorphShapeProps> = ({
  fromShape,
  toShape,
  duration = 1,
  className,
  trigger = false,
}) => {
  return (
    <motion.div
      className={className}
      animate={{
        clipPath: trigger ? toShape : fromShape,
      }}
      transition={{
        duration,
        ease: easeCurves.easeInOutCubic,
      }}
    />
  );
};

// Parallax scroll effect
interface ParallaxProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

export const Parallax: React.FC<ParallaxProps> = ({
  children,
  speed = 0.5,
  className,
}) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [offsetY, setOffsetY] = React.useState(0);

  React.useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const scrolled = window.pageYOffset;
        const rate = scrolled * speed;
        setOffsetY(rate);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{
          transform: `translateY(${offsetY}px)`,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

// Magnetic effect for interactive elements
interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const Magnetic: React.FC<MagneticProps> = ({
  children,
  strength = 0.3,
  className,
}) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = (e.clientX - centerX) * strength;
      const deltaY = (e.clientY - centerY) * strength;
      
      setPosition({ x: deltaX, y: deltaY });
    }
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  );
};