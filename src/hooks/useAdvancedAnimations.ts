import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

// Animation configuration types
export interface AnimationConfig {
  duration?: number;
  delay?: number;
  ease?: string | number[];
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  scale?: number;
  rotate?: number;
  opacity?: [number, number];
}

// Default animation configurations
export const animationPresets = {
  fadeSlideUp: {
    duration: 0.6,
    ease: [0.25, 0.46, 0.45, 0.94],
    direction: 'up' as const,
    distance: 20,
    opacity: [0, 1] as [number, number],
  },
  fadeSlideDown: {
    duration: 0.6,
    ease: [0.25, 0.46, 0.45, 0.94],
    direction: 'down' as const,
    distance: 20,
    opacity: [0, 1] as [number, number],
  },
  fadeSlideLeft: {
    duration: 0.6,
    ease: [0.25, 0.46, 0.45, 0.94],
    direction: 'left' as const,
    distance: 30,
    opacity: [0, 1] as [number, number],
  },
  fadeSlideRight: {
    duration: 0.6,
    ease: [0.25, 0.46, 0.45, 0.94],
    direction: 'right' as const,
    distance: 30,
    opacity: [0, 1] as [number, number],
  },
  scaleIn: {
    duration: 0.4,
    ease: [0.25, 0.46, 0.45, 0.94],
    scale: 0.8,
    opacity: [0, 1] as [number, number],
  },
  bounce: {
    duration: 0.6,
    ease: [0.68, -0.55, 0.265, 1.55],
    scale: 0.9,
  },
  elastic: {
    duration: 0.8,
    ease: [0.68, -0.6, 0.32, 1.6],
  },
  spring: {
    duration: 0.5,
    ease: [0.25, 0.46, 0.45, 0.94],
  }
};

// Hook for entrance animations with intersection observer
export const useEntranceAnimation = (
  preset: keyof typeof animationPresets = 'fadeSlideUp',
  customConfig?: Partial<AnimationConfig>,
  options?: { threshold?: number; triggerOnce?: boolean }
) => {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, {
    threshold: options?.threshold || 0.1,
    once: options?.triggerOnce !== false,
  });

  const config = { ...animationPresets[preset], ...customConfig };

  const getInitialState = () => {
    const initial: any = {
      opacity: config.opacity?.[0] || 0,
    };

    if (config.direction) {
      switch (config.direction) {
        case 'up':
          initial.y = config.distance || 20;
          break;
        case 'down':
          initial.y = -(config.distance || 20);
          break;
        case 'left':
          initial.x = config.distance || 30;
          break;
        case 'right':
          initial.x = -(config.distance || 30);
          break;
      }
    }

    if (config.scale !== undefined) {
      initial.scale = config.scale;
    }

    if (config.rotate !== undefined) {
      initial.rotate = config.rotate;
    }

    return initial;
  };

  const getAnimateState = () => {
    const animate: any = {
      opacity: config.opacity?.[1] || 1,
      x: 0,
      y: 0,
      scale: 1,
      rotate: 0,
    };

    return animate;
  };

  const transition = {
    duration: config.duration || 0.6,
    ease: config.ease || [0.25, 0.46, 0.45, 0.94],
    delay: config.delay || 0,
  };

  return {
    ref,
    initial: getInitialState(),
    animate: isInView ? getAnimateState() : getInitialState(),
    transition,
    isInView,
  };
};

// Hook for stagger animations
export const useStaggerAnimation = (
  itemCount: number,
  preset: keyof typeof animationPresets = 'fadeSlideUp',
  staggerDelay: number = 0.1,
  customConfig?: Partial<AnimationConfig>
) => {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { threshold: 0.1, once: true });
  const config = { ...animationPresets[preset], ...customConfig };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: config.delay || 0,
      },
    },
  };

  const getItemVariants = () => {
    const hidden: any = {
      opacity: config.opacity?.[0] || 0,
    };

    const visible: any = {
      opacity: config.opacity?.[1] || 1,
    };

    if (config.direction) {
      switch (config.direction) {
        case 'up':
          hidden.y = config.distance || 20;
          visible.y = 0;
          break;
        case 'down':
          hidden.y = -(config.distance || 20);
          visible.y = 0;
          break;
        case 'left':
          hidden.x = config.distance || 30;
          visible.x = 0;
          break;
        case 'right':
          hidden.x = -(config.distance || 30);
          visible.x = 0;
          break;
      }
    }

    if (config.scale !== undefined) {
      hidden.scale = config.scale;
      visible.scale = 1;
    }

    visible.transition = {
      duration: config.duration || 0.6,
      ease: config.ease || [0.25, 0.46, 0.45, 0.94],
    };

    return { hidden, visible };
  };

  return {
    ref,
    containerVariants,
    itemVariants: getItemVariants(),
    animate: isInView ? 'visible' : 'hidden',
    isInView,
  };
};

// Hook for hover animations
export const useHoverAnimation = (
  effect: '3d' | 'lift' | 'glow' | 'scale' | 'tilt' = '3d',
  intensity: 'subtle' | 'medium' | 'strong' = 'medium'
) => {
  const intensityMap = {
    subtle: { scale: 1.02, lift: 2, rotate: 1, glow: 0.3 },
    medium: { scale: 1.05, lift: 4, rotate: 2, glow: 0.5 },
    strong: { scale: 1.08, lift: 8, rotate: 3, glow: 0.8 },
  };

  const values = intensityMap[intensity];

  const effects = {
    '3d': {
      whileHover: {
        scale: values.scale,
        rotateX: values.rotate,
        rotateY: values.rotate,
        z: values.lift,
      },
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 20,
      },
    },
    lift: {
      whileHover: {
        y: -values.lift,
        scale: values.scale,
      },
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 17,
      },
    },
    glow: {
      whileHover: {
        boxShadow: `0 0 ${values.lift * 2}px rgba(79, 70, 229, ${values.glow})`,
        scale: values.scale,
      },
      transition: {
        duration: 0.3,
      },
    },
    scale: {
      whileHover: {
        scale: values.scale,
      },
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 17,
      },
    },
    tilt: {
      whileHover: {
        rotateZ: values.rotate,
        scale: values.scale,
      },
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 20,
      },
    },
  };

  return effects[effect];
};

// Hook for bounce button effect
export const useBounceClick = (intensity: 'subtle' | 'medium' | 'strong' = 'medium') => {
  const intensityMap = {
    subtle: { scale: 0.98, duration: 0.1 },
    medium: { scale: 0.95, duration: 0.15 },
    strong: { scale: 0.9, duration: 0.2 },
  };

  const values = intensityMap[intensity];

  return {
    whileTap: { scale: values.scale },
    transition: {
      type: 'spring',
      stiffness: 500,
      damping: 15,
      duration: values.duration,
    },
  };
};

// Hook for loading animation states
export const useLoadingAnimation = (isLoading: boolean) => {
  const [animationState, setAnimationState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (isLoading) {
      setAnimationState('loading');
    } else {
      setAnimationState('idle');
    }
  }, [isLoading]);

  const animations = {
    loading: {
      rotate: 360,
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: 'linear',
      },
    },
    success: {
      scale: [1, 1.2, 1],
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
    error: {
      x: [-2, 2, -2, 2, 0],
      transition: {
        duration: 0.4,
        ease: 'easeInOut',
      },
    },
    idle: {
      rotate: 0,
      scale: 1,
      x: 0,
    },
  };

  return {
    animationState,
    setAnimationState,
    animation: animations[animationState],
  };
};

// Hook for page transition animations
export const usePageTransition = (direction: 'forward' | 'backward' = 'forward') => {
  const variants = {
    initial: {
      x: direction === 'forward' ? 100 : -100,
      opacity: 0,
    },
    animate: {
      x: 0,
      opacity: 1,
    },
    exit: {
      x: direction === 'forward' ? -100 : 100,
      opacity: 0,
    },
  };

  const transition = {
    type: 'spring',
    stiffness: 300,
    damping: 30,
    duration: 0.4,
  };

  return { variants, transition };
};

// Hook for scroll-triggered animations
export const useScrollAnimation = (
  threshold: number = 0.1,
  triggerOnce: boolean = true
) => {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { threshold, once: triggerOnce });
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (isInView && !hasAnimated) {
      setHasAnimated(true);
    }
  }, [isInView, hasAnimated]);

  return {
    ref,
    isInView,
    hasAnimated,
    shouldAnimate: triggerOnce ? hasAnimated : isInView,
  };
};

// Hook for sequential animations
export const useSequentialAnimation = (steps: AnimationConfig[], autoStart: boolean = true) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoStart);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const reset = () => {
    setCurrentStep(0);
  };

  const play = () => setIsPlaying(true);
  const pause = () => setIsPlaying(false);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      if (currentStep < steps.length - 1) {
        nextStep();
      } else {
        setIsPlaying(false);
      }
    }, (steps[currentStep]?.duration || 0.6) * 1000 + (steps[currentStep]?.delay || 0) * 1000);

    return () => clearTimeout(timer);
  }, [currentStep, isPlaying, steps]);

  return {
    currentStep,
    isPlaying,
    nextStep,
    prevStep,
    reset,
    play,
    pause,
    currentConfig: steps[currentStep],
    isComplete: currentStep === steps.length - 1,
  };
};

// Utility function to create custom ease curves
export const createEaseCurve = (
  p1: number,
  p2: number,
  p3: number,
  p4: number
): [number, number, number, number] => {
  return [p1, p2, p3, p4];
};

// Common ease curves
export const easeCurves = {
  easeOutQuart: createEaseCurve(0.25, 1, 0.5, 1),
  easeOutExpo: createEaseCurve(0.19, 1, 0.22, 1),
  easeOutBack: createEaseCurve(0.175, 0.885, 0.32, 1.275),
  easeInOutCubic: createEaseCurve(0.645, 0.045, 0.355, 1),
  easeInOutQuint: createEaseCurve(0.86, 0, 0.07, 1),
  bouncy: createEaseCurve(0.68, -0.55, 0.265, 1.55),
  smooth: createEaseCurve(0.25, 0.46, 0.45, 0.94),
};