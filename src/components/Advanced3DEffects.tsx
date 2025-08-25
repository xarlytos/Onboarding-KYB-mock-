import React from 'react';
import { motion, useSpring, useMotionValue, useTransform, MotionValue } from 'framer-motion';
import { useHoverAnimation } from '@/hooks/useAdvancedAnimations';
import clsx from 'clsx';

// 3D Card with mouse tracking
interface Card3DProps {
  children: React.ReactNode;
  intensity?: number;
  perspective?: number;
  className?: string;
  glowEffect?: boolean;
  shadowIntensity?: number;
}

export const Card3D: React.FC<Card3DProps> = ({
  children,
  intensity = 0.1,
  perspective = 1000,
  className,
  glowEffect = false,
  shadowIntensity = 0.3,
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [15, -15]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [-15, 15]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const xPct = (mouseX / width - 0.5) * intensity;
    const yPct = (mouseY / height - 0.5) * intensity;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={clsx('relative cursor-pointer', className)}
      style={{
        perspective,
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={glowEffect ? {
        boxShadow: `0 25px 50px -12px rgba(79, 70, 229, ${shadowIntensity})`,
      } : {}}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="w-full h-full"
      >
        {children}
        
        {/* Subtle light reflection */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-xl opacity-0 pointer-events-none"
          style={{
            opacity: useTransform(
              [mouseXSpring, mouseYSpring],
              ([x, y]) => Math.abs(x) + Math.abs(y)
            ),
          }}
        />
      </motion.div>
    </motion.div>
  );
};

// 3D Button with depth effect
interface Button3DProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'accent';
  depth?: number;
  className?: string;
  disabled?: boolean;
}

export const Button3D: React.FC<Button3DProps> = ({
  children,
  onClick,
  variant = 'primary',
  depth = 4,
  className,
  disabled = false,
}) => {
  const [isPressed, setIsPressed] = React.useState(false);

  const variantStyles = {
    primary: {
      top: 'bg-gradient-primary',
      side: 'bg-primary-700',
      bottom: 'bg-primary-800',
    },
    secondary: {
      top: 'bg-gradient-secondary',
      side: 'bg-secondary-700',
      bottom: 'bg-secondary-800',
    },
    accent: {
      top: 'bg-gradient-accent',
      side: 'bg-accent-700',
      bottom: 'bg-accent-800',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div
      className={clsx('relative inline-block', className)}
      style={{ perspective: '1000px' }}
    >
      <motion.button
        className={clsx(
          'relative px-6 py-3 text-white font-medium rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        style={{
          transformStyle: 'preserve-3d',
        }}
        animate={{
          rotateX: isPressed ? 5 : 0,
          z: isPressed ? -depth/2 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 17,
        }}
        onMouseDown={() => !disabled && setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        onClick={onClick}
        disabled={disabled}
        whileHover={!disabled ? { scale: 1.02 } : {}}
      >
        {/* Button top face */}
        <div className={clsx('absolute inset-0 rounded-lg', styles.top)} />
        
        {/* Button right side */}
        <div
          className={clsx('absolute top-0 right-0 w-full h-full rounded-lg', styles.side)}
          style={{
            transform: `rotateY(90deg) translateZ(${depth/2}px)`,
            transformOrigin: 'right center',
          }}
        />
        
        {/* Button bottom side */}
        <div
          className={clsx('absolute top-0 left-0 w-full h-full rounded-lg', styles.bottom)}
          style={{
            transform: `rotateX(-90deg) translateZ(${depth}px)`,
            transformOrigin: 'bottom center',
          }}
        />
        
        {/* Button content */}
        <span className="relative z-10">{children}</span>
      </motion.button>
    </div>
  );
};

// Floating 3D elements
interface Floating3DProps {
  children: React.ReactNode;
  amplitude?: number;
  frequency?: number;
  rotationSpeed?: number;
  className?: string;
}

export const Floating3D: React.FC<Floating3DProps> = ({
  children,
  amplitude = 10,
  frequency = 2,
  rotationSpeed = 1,
  className,
}) => {
  return (
    <motion.div
      className={className}
      animate={{
        y: [-amplitude, amplitude, -amplitude],
        rotateY: [0, 360],
        rotateX: [-5, 5, -5],
      }}
      transition={{
        y: {
          duration: frequency,
          repeat: Infinity,
          ease: 'easeInOut',
        },
        rotateY: {
          duration: 20 / rotationSpeed,
          repeat: Infinity,
          ease: 'linear',
        },
        rotateX: {
          duration: frequency * 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      }}
      style={{
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </motion.div>
  );
};

// 3D Flip card
interface FlipCard3DProps {
  front: React.ReactNode;
  back: React.ReactNode;
  flipped?: boolean;
  onFlip?: () => void;
  direction?: 'horizontal' | 'vertical';
  className?: string;
}

export const FlipCard3D: React.FC<FlipCard3DProps> = ({
  front,
  back,
  flipped = false,
  onFlip,
  direction = 'horizontal',
  className,
}) => {
  const rotation = direction === 'horizontal' ? 'rotateY' : 'rotateX';

  return (
    <div
      className={clsx('relative w-full h-full cursor-pointer', className)}
      style={{ perspective: '1000px' }}
      onClick={onFlip}
    >
      <motion.div
        className="relative w-full h-full"
        animate={{
          [rotation]: flipped ? 180 : 0,
        }}
        transition={{
          duration: 0.6,
          type: 'spring',
          stiffness: 260,
          damping: 20,
        }}
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Front face */}
        <div
          className="absolute inset-0 w-full h-full backface-hidden"
          style={{
            backfaceVisibility: 'hidden',
          }}
        >
          {front}
        </div>
        
        {/* Back face */}
        <div
          className="absolute inset-0 w-full h-full backface-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: direction === 'horizontal' ? 'rotateY(180deg)' : 'rotateX(180deg)',
          }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
};

// 3D Cube loader
interface Cube3DProps {
  size?: number;
  colors?: [string, string, string, string, string, string];
  rotationSpeed?: number;
  className?: string;
}

export const Cube3D: React.FC<Cube3DProps> = ({
  size = 40,
  colors = ['#4F46E5', '#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'],
  rotationSpeed = 1,
  className,
}) => {
  const cubeSize = size;
  const halfSize = cubeSize / 2;

  const faceStyles = [
    { transform: `rotateY(0deg) translateZ(${halfSize}px)`, backgroundColor: colors[0] },
    { transform: `rotateY(90deg) translateZ(${halfSize}px)`, backgroundColor: colors[1] },
    { transform: `rotateY(180deg) translateZ(${halfSize}px)`, backgroundColor: colors[2] },
    { transform: `rotateY(-90deg) translateZ(${halfSize}px)`, backgroundColor: colors[3] },
    { transform: `rotateX(90deg) translateZ(${halfSize}px)`, backgroundColor: colors[4] },
    { transform: `rotateX(-90deg) translateZ(${halfSize}px)`, backgroundColor: colors[5] },
  ];

  return (
    <div className={clsx('inline-block', className)} style={{ perspective: '200px' }}>
      <motion.div
        className="relative"
        style={{
          width: cubeSize,
          height: cubeSize,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          rotateX: [0, 360],
          rotateY: [0, 360],
        }}
        transition={{
          duration: 4 / rotationSpeed,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {faceStyles.map((style, index) => (
          <div
            key={index}
            className="absolute border border-white/20"
            style={{
              width: cubeSize,
              height: cubeSize,
              ...style,
            }}
          />
        ))}
      </motion.div>
    </div>
  );
};

// Parallax layers with 3D effect
interface Parallax3DProps {
  children: React.ReactNode;
  depth?: number;
  className?: string;
}

export const Parallax3D: React.FC<Parallax3DProps> = ({
  children,
  depth = 0,
  className,
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const x = useTransform(mouseX, [-1, 1], [-depth * 10, depth * 10]);
  const y = useTransform(mouseY, [-1, 1], [-depth * 10, depth * 10]);

  const handleMouseMove = (event: React.MouseEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    mouseX.set((event.clientX - centerX) / (rect.width / 2));
    mouseY.set((event.clientY - centerY) / (rect.height / 2));
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
};

// 3D text effect
interface Text3DProps {
  children: string;
  depth?: number;
  color?: string;
  shadowColor?: string;
  className?: string;
}

export const Text3D: React.FC<Text3DProps> = ({
  children,
  depth = 3,
  color = '#4F46E5',
  shadowColor = '#1E1B4B',
  className,
}) => {
  const shadows = Array.from({ length: depth }, (_, i) => 
    `${i + 1}px ${i + 1}px 0 ${shadowColor}`
  ).join(', ');

  return (
    <span
      className={clsx('inline-block font-bold', className)}
      style={{
        color,
        textShadow: shadows,
        transform: 'perspective(500px) rotateX(15deg)',
      }}
    >
      {children}
    </span>
  );
};

// Isometric container
interface IsometricProps {
  children: React.ReactNode;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  className?: string;
}

export const Isometric: React.FC<IsometricProps> = ({
  children,
  rotateX = 60,
  rotateY = 0,
  rotateZ = 45,
  className,
}) => {
  return (
    <div
      className={clsx('inline-block', className)}
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
      }}
    >
      <motion.div
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{
          rotateY: rotateY + 15,
          transition: { type: 'spring', stiffness: 300, damping: 20 }
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

// 3D morphing shape
interface MorphingShape3DProps {
  shapes: string[];
  duration?: number;
  className?: string;
}

export const MorphingShape3D: React.FC<MorphingShape3DProps> = ({
  shapes,
  duration = 2,
  className,
}) => {
  return (
    <div className={clsx('relative', className)} style={{ perspective: '1000px' }}>
      <motion.div
        className="w-20 h-20 bg-gradient-primary"
        animate={{
          clipPath: shapes,
          rotateY: [0, 360],
        }}
        transition={{
          clipPath: {
            duration: duration * shapes.length,
            repeat: Infinity,
            ease: 'easeInOut',
          },
          rotateY: {
            duration: duration,
            repeat: Infinity,
            ease: 'linear',
          },
        }}
        style={{
          transformStyle: 'preserve-3d',
        }}
      />
    </div>
  );
};

// 3D hover lift effect
interface HoverLift3DProps {
  children: React.ReactNode;
  liftHeight?: number;
  shadowBlur?: number;
  className?: string;
}

export const HoverLift3D: React.FC<HoverLift3DProps> = ({
  children,
  liftHeight = 20,
  shadowBlur = 30,
  className,
}) => {
  return (
    <motion.div
      className={clsx('cursor-pointer', className)}
      whileHover={{
        z: liftHeight,
        boxShadow: `0 ${liftHeight}px ${shadowBlur}px rgba(0, 0, 0, 0.2)`,
        transition: {
          type: 'spring',
          stiffness: 300,
          damping: 20,
        },
      }}
      style={{
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </motion.div>
  );
};