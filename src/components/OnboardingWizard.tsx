import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft, Check, FileText, Bell, Save, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { storage } from '@/lib/storage';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

interface OnboardingWizardProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  isOpen,
  onComplete,
  onSkip,
}) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: t('onboarding.welcome.title', 'Welcome to KYB Onboarding'),
      description: t('onboarding.welcome.description', 'Let\'s get you started with your business verification'),
      icon: <Sparkles className="w-6 h-6" />,
      content: (
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('onboarding.welcome.subtitle', 'Ready to verify your business?')}
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {t('onboarding.welcome.content', 'This wizard will guide you through the Know Your Business (KYB) process. We\'ll collect information about your company, representatives, and required documents.')}
          </p>
        </div>
      ),
    },
    {
      id: 'process',
      title: t('onboarding.process.title', 'The Process'),
      description: t('onboarding.process.description', 'Understanding what information you\'ll need'),
      icon: <FileText className="w-6 h-6" />,
      content: (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('onboarding.process.subtitle', 'What you\'ll need:')}
          </h3>
          <div className="space-y-4">
            {[
              {
                title: t('onboarding.process.company', 'Company Information'),
                description: t('onboarding.process.companyDesc', 'Business name, tax ID, address, and country'),
              },
              {
                title: t('onboarding.process.representatives', 'Representatives'),
                description: t('onboarding.process.representativesDesc', 'Details of authorized company representatives'),
              },
              {
                title: t('onboarding.process.documents', 'Documents'),
                description: t('onboarding.process.documentsDesc', 'Business registration, tax documents, and identification'),
              },
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary-600 dark:text-primary-400">
                    {index + 1}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">{item.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'features',
      title: t('onboarding.features.title', 'Helpful Features'),
      description: t('onboarding.features.description', 'Features to make your experience better'),
      icon: <Save className="w-6 h-6" />,
      content: (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('onboarding.features.subtitle', 'We\'ve got you covered:')}
          </h3>
          <div className="grid gap-4">
            {[
              {
                icon: <Save className="w-5 h-5 text-blue-500" />,
                title: t('onboarding.features.autoSave', 'Auto-Save'),
                description: t('onboarding.features.autoSaveDesc', 'Your progress is automatically saved every few seconds'),
              },
              {
                icon: <Bell className="w-5 h-5 text-green-500" />,
                title: t('onboarding.features.notifications', 'Notifications'),
                description: t('onboarding.features.notificationsDesc', 'Get updates on your application status (optional)'),
              },
              {
                icon: <FileText className="w-5 h-5 text-purple-500" />,
                title: t('onboarding.features.resume', 'Resume Later'),
                description: t('onboarding.features.resumeDesc', 'Start on one device and continue on another'),
              },
            ].map((feature, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex-shrink-0 p-1">
                  {feature.icon}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">{feature.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    storage.set(ONBOARDING_COMPLETED_KEY, true);
    onComplete();
  };

  const handleSkip = () => {
    storage.set(ONBOARDING_COMPLETED_KEY, true);
    onSkip();
  };

  if (!isOpen) return null;

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="card max-w-2xl mx-4 relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h1 id="onboarding-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {currentStepData.title}
            </h1>
            <button
              onClick={handleSkip}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 focus-ring"
            >
              {t('onboarding.skip', 'Skip')}
            </button>
          </div>
          
          {/* Progress indicator */}
          <div className="flex items-center space-x-2">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors',
                  {
                    'bg-primary-500 text-white': index === currentStep,
                    'bg-success-500 text-white': completedSteps.has(index),
                    'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400': 
                      index !== currentStep && !completedSteps.has(index),
                  }
                )}>
                  {completedSteps.has(index) ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className={clsx(
                    'w-8 h-0.5 transition-colors',
                    completedSteps.has(index) ? 'bg-success-500' : 'bg-gray-200 dark:bg-gray-700'
                  )} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4">
            <p className="text-gray-600 dark:text-gray-400">
              {currentStepData.description}
            </p>
          </div>
          
          <div className="mb-8">
            {currentStepData.content}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-6 pt-4">
          <div className="flex justify-between">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors focus-ring',
                currentStep === 0
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              <ChevronLeft className="w-4 h-4" />
              {t('onboarding.back', 'Back')}
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors focus-ring-primary"
            >
              {isLastStep ? (
                <>
                  {t('onboarding.getStarted', 'Get Started')}
                  <Check className="w-4 h-4" />
                </>
              ) : (
                <>
                  {t('onboarding.next', 'Next')}
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const useOnboarding = () => {
  const isCompleted = storage.get(ONBOARDING_COMPLETED_KEY, false);
  
  const markCompleted = () => {
    storage.set(ONBOARDING_COMPLETED_KEY, true);
  };
  
  const reset = () => {
    storage.remove(ONBOARDING_COMPLETED_KEY);
  };
  
  return {
    isCompleted,
    markCompleted,
    reset,
  };
};