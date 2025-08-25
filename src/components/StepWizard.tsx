import React from 'react';
import clsx from 'clsx';
import { Check, ChevronRight } from 'lucide-react';

interface Step {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  current: boolean;
}

interface StepWizardProps {
  steps: Step[];
  className?: string;
}

export const StepWizard: React.FC<StepWizardProps> = ({ steps, className }) => {
  return (
    <nav aria-label="Progress" className={clsx('mb-8', className)}>
      <ol className="flex items-center justify-between md:justify-center space-x-4 md:space-x-8">
        {steps.map((step, stepIdx) => (
          <li key={step.id} className="flex items-center">
            <div className="flex items-center">
              <div
                className={clsx(
                  'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200',
                  {
                    'bg-primary-600 text-white': step.completed || step.current,
                    'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400': !step.completed && !step.current,
                  }
                )}
                aria-current={step.current ? 'step' : undefined}
              >
                {step.completed ? (
                  <Check size={16} />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>
              <div className="ml-3 hidden md:block">
                <div
                  className={clsx(
                    'text-sm font-medium transition-colors duration-200',
                    {
                      'text-primary-600 dark:text-primary-400': step.current,
                      'text-gray-500 dark:text-gray-400': !step.current,
                    }
                  )}
                >
                  {step.title}
                </div>
                {step.description && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {step.description}
                  </div>
                )}
              </div>
            </div>
            
            {stepIdx !== steps.length - 1 && (
              <ChevronRight
                className="ml-4 w-4 h-4 text-gray-400 dark:text-gray-500"
                aria-hidden="true"
              />
            )}
          </li>
        ))}
      </ol>
      
      {/* Mobile view - show only current step */}
      <div className="md:hidden mt-4 text-center">
        <div className="text-sm font-medium text-primary-600 dark:text-primary-400">
          {steps.find(step => step.current)?.title}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Step {steps.find(step => step.current)?.id} of {steps.length}
        </div>
      </div>
    </nav>
  );
};