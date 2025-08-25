import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Sparkles, Zap, Heart, Star } from 'lucide-react';

// Import all animation components
import {
  FadeSlideUp,
  FadeSlideDown, 
  FadeSlideLeft,
  FadeSlideRight,
  ScaleIn,
  StaggerContainer,
  AdvancedEntrance,
  Cascade,
  Typewriter,
  Reveal,
  Parallax,
  Magnetic,
} from './AnimatedEntrance';

import {
  BounceButton,
  InteractiveCard,
  FloatingButton,
  Ripple,
  Breathing,
  Wiggle,
  Pulse,
  ElasticScale,
  AnimatedProgress,
  SkeletonShimmer,
  CountUp,
} from './MicroInteractions';

import {
  Card3D,
  Button3D,
  Floating3D,
  FlipCard3D,
  Cube3D,
  Text3D,
  HoverLift3D,
} from './Advanced3DEffects';

import { EnhancedSkeleton, SkeletonCard, SkeletonTable, SkeletonList, SkeletonForm } from './EnhancedSkeletonLoader';
import { ModernButton } from './ModernButton';
import { ModernCard } from './ModernCard';
import { Heading2, Heading3, Body } from './Typography';

interface ShowcaseSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

const ShowcaseSection: React.FC<ShowcaseSectionProps> = ({ title, description, children }) => (
  <div className="space-y-6">
    <div>
      <Heading2 gradient className="mb-2">{title}</Heading2>
      <Body color="muted">{description}</Body>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {children}
    </div>
  </div>
);

export const AnimationShowcase: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('entrance');
  const [flipCardState, setFlipCardState] = useState(false);
  const [wiggleTrigger, setWiggleTrigger] = useState(false);
  const [elasticTrigger, setElasticTrigger] = useState(false);
  const [progress, setProgress] = useState(65);

  const categories = [
    { id: 'entrance', name: 'Entrance Animations', icon: <Zap className="w-4 h-4" /> },
    { id: 'interactions', name: 'Micro Interactions', icon: <Sparkles className="w-4 h-4" /> },
    { id: '3d', name: '3D Effects', icon: <Star className="w-4 h-4" /> },
    { id: 'skeletons', name: 'Enhanced Skeletons', icon: <Heart className="w-4 h-4" /> },
  ];

  const renderEntranceAnimations = () => (
    <ShowcaseSection
      title="Entrance Animations"
      description="Smooth fade and slide effects with various directions and easing curves"
    >
      <ModernCard variant="glass" hover className="p-6 text-center">
        <Heading3 className="mb-4">Fade Slide Up</Heading3>
        <FadeSlideUp key={`fade-up-${isPlaying}`}>
          <div className="w-16 h-16 bg-gradient-primary rounded-xl mx-auto" />
        </FadeSlideUp>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center">
        <Heading3 className="mb-4">Fade Slide Left</Heading3>
        <FadeSlideLeft key={`fade-left-${isPlaying}`}>
          <div className="w-16 h-16 bg-gradient-secondary rounded-xl mx-auto" />
        </FadeSlideLeft>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center">
        <Heading3 className="mb-4">Scale In</Heading3>
        <ScaleIn key={`scale-${isPlaying}`}>
          <div className="w-16 h-16 bg-gradient-accent rounded-full mx-auto" />
        </ScaleIn>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6">
        <Heading3 className="mb-4">Stagger Animation</Heading3>
        <StaggerContainer key={`stagger-${isPlaying}`} className="space-y-2">
          <div className="h-3 bg-primary-200 rounded" />
          <div className="h-3 bg-primary-300 rounded" />
          <div className="h-3 bg-primary-400 rounded" />
          <div className="h-3 bg-primary-500 rounded" />
        </StaggerContainer>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6">
        <Heading3 className="mb-4">Cascade Effect</Heading3>
        <Cascade key={`cascade-${isPlaying}`} direction="vertical" className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-secondary-400 rounded-full" />
            <div className="h-2 bg-secondary-200 rounded flex-1" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-secondary-500 rounded-full" />
            <div className="h-2 bg-secondary-300 rounded flex-1" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-secondary-600 rounded-full" />
            <div className="h-2 bg-secondary-400 rounded flex-1" />
          </div>
        </Cascade>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6">
        <Heading3 className="mb-4">Typewriter Effect</Heading3>
        <Typewriter
          key={`typewriter-${isPlaying}`}
          text="Hello, World! This is a typewriter effect."
          speed={80}
          className="text-primary-600 font-mono"
        />
      </ModernCard>
    </ShowcaseSection>
  );

  const renderMicroInteractions = () => (
    <ShowcaseSection
      title="Micro Interactions"
      description="Delightful button effects, hovers, and feedback animations"
    >
      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Bounce Button</Heading3>
        <BounceButton variant="primary" intensity="medium">
          Click me!
        </BounceButton>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Ripple Effect</Heading3>
        <Ripple className="inline-block">
          <ModernButton variant="secondary" size="lg">
            Ripple Button
          </ModernButton>
        </Ripple>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Breathing Animation</Heading3>
        <Breathing>
          <div className="w-16 h-16 bg-gradient-accent rounded-full mx-auto" />
        </Breathing>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Wiggle</Heading3>
        <Wiggle trigger={wiggleTrigger}>
          <div className="w-16 h-16 bg-gradient-primary rounded-lg mx-auto" />
        </Wiggle>
        <ModernButton 
          size="sm" 
          onClick={() => setWiggleTrigger(!wiggleTrigger)}
        >
          Trigger Wiggle
        </ModernButton>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Pulse Effect</Heading3>
        <Pulse color="rgba(79, 70, 229, 0.3)">
          <div className="w-16 h-16 bg-primary-500 rounded-full mx-auto" />
        </Pulse>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Elastic Scale</Heading3>
        <ElasticScale trigger={elasticTrigger}>
          <div className="w-16 h-16 bg-gradient-secondary rounded-lg mx-auto" />
        </ElasticScale>
        <ModernButton 
          size="sm" 
          onClick={() => setElasticTrigger(!elasticTrigger)}
        >
          Trigger Scale
        </ModernButton>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 space-y-4">
        <Heading3>Animated Progress</Heading3>
        <AnimatedProgress progress={progress} showPercentage />
        <div className="flex gap-2">
          <ModernButton size="sm" onClick={() => setProgress(Math.max(0, progress - 20))}>
            -20%
          </ModernButton>
          <ModernButton size="sm" onClick={() => setProgress(Math.min(100, progress + 20))}>
            +20%
          </ModernButton>
        </div>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Count Up</Heading3>
        <CountUp 
          from={0} 
          to={1234} 
          format={(value) => `$${Math.round(value).toLocaleString()}`}
          className="text-2xl font-bold text-primary-600"
        />
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Magnetic Effect</Heading3>
        <Magnetic strength={0.4}>
          <div className="w-20 h-20 bg-gradient-accent rounded-xl mx-auto flex items-center justify-center text-white font-bold">
            Hover me
          </div>
        </Magnetic>
      </ModernCard>
    </ShowcaseSection>
  );

  const render3DEffects = () => (
    <ShowcaseSection
      title="3D Effects"
      description="Advanced 3D transformations and perspective effects"
    >
      <Card3D intensity={0.15} glowEffect className="h-48">
        <ModernCard variant="gradient" className="h-full flex items-center justify-center">
          <Heading3>3D Hover Card</Heading3>
        </ModernCard>
      </Card3D>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>3D Button</Heading3>
        <Button3D variant="primary" depth={6}>
          Press me!
        </Button3D>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Floating 3D</Heading3>
        <Floating3D amplitude={8} frequency={3}>
          <div className="w-16 h-16 bg-gradient-secondary rounded-xl mx-auto" />
        </Floating3D>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>Flip Card</Heading3>
        <FlipCard3D
          flipped={flipCardState}
          onFlip={() => setFlipCardState(!flipCardState)}
          front={
            <div className="w-32 h-20 bg-gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
              Front
            </div>
          }
          back={
            <div className="w-32 h-20 bg-gradient-accent rounded-lg flex items-center justify-center text-white font-semibold">
              Back
            </div>
          }
          className="h-20 w-32 mx-auto"
        />
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>3D Cube</Heading3>
        <Cube3D size={60} rotationSpeed={0.5} />
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 text-center space-y-4">
        <Heading3>3D Text</Heading3>
        <Text3D depth={4} className="text-xl">
          3D TEXT
        </Text3D>
      </ModernCard>

      <HoverLift3D liftHeight={15} className="h-32">
        <ModernCard variant="elevated" className="h-full flex items-center justify-center">
          <Heading3>Hover Lift</Heading3>
        </ModernCard>
      </HoverLift3D>
    </ShowcaseSection>
  );

  const renderEnhancedSkeletons = () => (
    <ShowcaseSection
      title="Enhanced Skeleton Loaders"
      description="Realistic loading states with advanced animations"
    >
      <ModernCard variant="glass" hover className="p-6 space-y-4">
        <Heading3>Shimmer Skeleton</Heading3>
        <div className="space-y-3">
          <EnhancedSkeleton variant="text" animation="shimmer" height="20px" />
          <EnhancedSkeleton variant="text" animation="shimmer" height="16px" width="80%" />
          <EnhancedSkeleton variant="text" animation="shimmer" height="16px" width="60%" />
        </div>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 space-y-4">
        <Heading3>Breathing Animation</Heading3>
        <div className="space-y-3">
          <EnhancedSkeleton variant="avatar" animation="breathing" />
          <EnhancedSkeleton variant="text" animation="breathing" lines={2} />
        </div>
      </ModernCard>

      <ModernCard variant="glass" hover className="p-6 space-y-4">
        <Heading3>Glow Effect</Heading3>
        <div className="space-y-3">
          <EnhancedSkeleton variant="rectangular" animation="glow" height="100px" />
          <EnhancedSkeleton variant="button" animation="glow" />
        </div>
      </ModernCard>

      <div className="lg:col-span-3">
        <ModernCard variant="glass" hover>
          <SkeletonCard hasAvatar hasImage lines={3} animation="shimmer" />
        </ModernCard>
      </div>

      <div className="lg:col-span-3">
        <ModernCard variant="glass" hover>
          <SkeletonTable rows={4} cols={3} animation="wave" />
        </ModernCard>
      </div>

      <div className="lg:col-span-3">
        <ModernCard variant="glass" hover>
          <SkeletonForm fields={3} animation="shimmer" />
        </ModernCard>
      </div>
    </ShowcaseSection>
  );

  const renderCategory = () => {
    switch (selectedCategory) {
      case 'entrance':
        return renderEntranceAnimations();
      case 'interactions':
        return renderMicroInteractions();
      case '3d':
        return render3DEffects();
      case 'skeletons':
        return renderEnhancedSkeletons();
      default:
        return renderEntranceAnimations();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <Heading2 gradient className="mb-4">
            Advanced Animation Showcase
          </Heading2>
          <Body className="max-w-2xl mx-auto mb-8">
            Explore our comprehensive collection of modern animations, micro-interactions, 
            and 3D effects powered by Framer Motion.
          </Body>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <ModernButton
              variant={isPlaying ? 'primary' : 'ghost'}
              onClick={() => setIsPlaying(!isPlaying)}
              icon={isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            >
              {isPlaying ? 'Pause' : 'Play'} Animations
            </ModernButton>
            
            <ModernButton
              variant="secondary"
              onClick={() => setIsPlaying(!isPlaying)}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              Restart
            </ModernButton>
          </div>
        </div>

        {/* Category Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((category) => (
            <ModernButton
              key={category.id}
              variant={selectedCategory === category.id ? 'primary' : 'ghost'}
              onClick={() => setSelectedCategory(category.id)}
              icon={category.icon}
              className="text-sm"
            >
              {category.name}
            </ModernButton>
          ))}
        </div>

        {/* Content */}
        <FadeSlideUp key={selectedCategory}>
          {renderCategory()}
        </FadeSlideUp>

        {/* Floating Action Button */}
        <FloatingButton position="bottom-right">
          <Sparkles className="w-6 h-6" />
        </FloatingButton>
      </div>
    </div>
  );
};