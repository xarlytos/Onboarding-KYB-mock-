import React, { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, AlertCircle, FileText, Users, Building2, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { AnimatedProgress } from '@/components/AnimatedComponents';
import type { KybDraft } from '@/features/kyb/schemas/kyb';

interface ProgressStep {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
  progress?: number;
  estimatedTime?: string;
  completedAt?: Date;
  details?: string[];
}

interface DetailedProgressProps {
  draft: KybDraft;
  currentStep?: number;
  className?: string;
  variant?: 'horizontal' | 'vertical' | 'compact';
  showEstimates?: boolean;
  showDetails?: boolean;
}

export const DetailedProgress = memo<DetailedProgressProps>(({
  draft,
  currentStep = 0,
  className,
  variant = 'horizontal',
  showEstimates = true,
  showDetails = true,
}) => {
  const steps = useMemo((): ProgressStep[] => {
    const companyComplete = !!(
      draft.company?.name &&
      draft.company?.taxId &&
      draft.company?.country &&
      draft.company?.address
    );

    const representativesComplete = draft.representatives && 
      draft.representatives.length > 0 && 
      draft.representatives.every(rep => 
        rep.fullName && rep.idType && rep.idNumber && rep.role
      );

    const documentsComplete = draft.documents && 
      draft.documents.length > 0 && 
      draft.documents.every(doc => doc.hash && doc.hash !== 'calculating...');

    return [
      {
        id: 'company',
        title: 'Company Information',
        description: 'Basic company details and registration information',
        icon: Building2,
        status: companyComplete ? 'completed' : (currentStep === 0 ? 'in-progress' : 'pending'),
        progress: companyComplete ? 100 : (currentStep === 0 ? calculateCompanyProgress(draft.company) : 0),
        estimatedTime: '5 minutes',
        completedAt: companyComplete ? new Date() : undefined,
        details: [
          `Company name: ${draft.company?.name ? '✓' : '○'}`,
          `Tax ID: ${draft.company?.taxId ? '✓' : '○'}`,
          `Country: ${draft.company?.country ? '✓' : '○'}`,
          `Address: ${draft.company?.address ? '✓' : '○'}`,
        ],
      },
      {
        id: 'representatives',
        title: 'Company Representatives',
        description: 'Authorized persons and ownership information',
        icon: Users,
        status: representativesComplete ? 'completed' : (currentStep === 1 ? 'in-progress' : 'pending'),
        progress: representativesComplete ? 100 : (currentStep === 1 ? calculateRepresentativesProgress(draft.representatives) : 0),
        estimatedTime: '8 minutes',
        completedAt: representativesComplete ? new Date() : undefined,
        details: [
          `Representatives added: ${draft.representatives?.length || 0}`,
          `Complete profiles: ${draft.representatives?.filter(rep => 
            rep.fullName && rep.idType && rep.idNumber && rep.role
          ).length || 0}`,
          `Ownership total: ${draft.representatives?.reduce((sum, rep) => 
            sum + (rep.ownershipPct || 0), 0
          ) || 0}%`,
        ],
      },
      {
        id: 'documents',
        title: 'Document Upload',
        description: 'Required documents and verification',
        icon: FileText,
        status: documentsComplete ? 'completed' : (currentStep === 2 ? 'in-progress' : 'pending'),
        progress: documentsComplete ? 100 : (currentStep === 2 ? calculateDocumentsProgress(draft.documents) : 0),
        estimatedTime: '10 minutes',
        completedAt: documentsComplete ? new Date() : undefined,
        details: [
          `Documents uploaded: ${draft.documents?.length || 0}`,
          `Verified documents: ${draft.documents?.filter(doc => 
            doc.hash && doc.hash !== 'calculating...'
          ).length || 0}`,
          `Processing: ${draft.documents?.filter(doc => 
            doc.hash === 'calculating...'
          ).length || 0}`,
        ],
      },
    ];
  }, [draft, currentStep]);

  const overallProgress = useMemo(() => {
    const totalSteps = steps.length;
    const completedSteps = steps.filter(step => step.status === 'completed').length;
    const inProgressSteps = steps.filter(step => step.status === 'in-progress');
    
    let progress = (completedSteps / totalSteps) * 100;
    
    if (inProgressSteps.length > 0) {
      const inProgressContribution = inProgressSteps.reduce((sum, step) => 
        sum + (step.progress || 0), 0
      ) / inProgressSteps.length;
      progress += (inProgressContribution / 100) * (1 / totalSteps) * 100;
    }
    
    return Math.round(Math.min(100, Math.max(0, progress)));
  }, [steps]);

  const estimatedTimeRemaining = useMemo(() => {
    const remainingSteps = steps.filter(step => 
      step.status === 'pending' || step.status === 'in-progress'
    );
    
    const totalMinutes = remainingSteps.reduce((sum, step) => {
      const timeStr = step.estimatedTime || '0 minutes';
      const minutes = parseInt(timeStr.match(/\d+/)?.[0] || '0');
      return sum + minutes;
    }, 0);
    
    if (totalMinutes < 60) {
      return `${totalMinutes} minutes`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return `${hours}h ${mins}m`;
    }
  }, [steps]);

  if (variant === 'compact') {
    return (
      <div className={clsx('bg-white dark:bg-gray-800 rounded-lg p-4 border', className)}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
            Application Progress
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {overallProgress}% complete
          </span>
        </div>
        <AnimatedProgress progress={overallProgress} showLabel={false} />
        {showEstimates && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Estimated time remaining: {estimatedTimeRemaining}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'vertical') {
    return (
      <div className={clsx('space-y-4', className)}>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Application Progress
            </h2>
            <span className="text-2xl font-bold text-primary-500">
              {overallProgress}%
            </span>
          </div>
          <AnimatedProgress progress={overallProgress} className="mb-4" />
          {showEstimates && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Estimated time remaining: {estimatedTimeRemaining}
            </p>
          )}
        </div>

        <div className="space-y-4">
          {steps.map((step, index) => (
            <ProgressStepCard
              key={step.id}
              step={step}
              index={index}
              showDetails={showDetails}
            />
          ))}
        </div>
      </div>
    );
  }

  // Horizontal variant (default)
  return (
    <div className={clsx('bg-white dark:bg-gray-800 rounded-lg p-6 border', className)}>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Application Progress
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {steps.filter(s => s.status === 'completed').length} of {steps.length} completed
          </span>
        </div>
        <AnimatedProgress progress={overallProgress} className="mb-2" />
        {showEstimates && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Estimated time remaining: {estimatedTimeRemaining}
          </p>
        )}
      </div>

      <div className="flex items-start justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <ProgressStepIndicator
              step={step}
              index={index}
              showDetails={showDetails}
            />
            {index < steps.length - 1 && (
              <div className="flex-1 mx-4 mt-6">
                <motion.div
                  className="h-0.5 bg-gray-200 dark:bg-gray-600 overflow-hidden rounded"
                  initial={{ width: '0%' }}
                  animate={{
                    width: step.status === 'completed' ? '100%' : '0%',
                  }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <div className="h-full bg-primary-500" />
                </motion.div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

const ProgressStepIndicator = memo<{
  step: ProgressStep;
  index: number;
  showDetails: boolean;
}>(({ step, index, showDetails }) => {
  const Icon = step.icon;
  
  const statusColors = {
    pending: 'text-gray-400 bg-gray-100 dark:bg-gray-700',
    'in-progress': 'text-primary-600 bg-primary-100 dark:bg-primary-900/20',
    completed: 'text-success-600 bg-success-100 dark:bg-success-900/20',
    error: 'text-error-600 bg-error-100 dark:bg-error-900/20',
  };

  return (
    <div className="flex flex-col items-center max-w-xs">
      <motion.div
        className={clsx(
          'w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all duration-300',
          statusColors[step.status]
        )}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: index * 0.1 }}
      >
        <AnimatePresence mode="wait">
          {step.status === 'in-progress' && step.progress !== undefined && step.progress < 100 ? (
            <motion.div key="loading">
              <Loader2 className="w-5 h-5 animate-spin" />
            </motion.div>
          ) : step.status === 'completed' ? (
            <motion.div
              key="completed"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Check className="w-5 h-5" />
            </motion.div>
          ) : step.status === 'error' ? (
            <motion.div
              key="error"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <AlertCircle className="w-5 h-5" />
            </motion.div>
          ) : (
            <motion.div key="pending">
              <Icon className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="text-center">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
          {step.title}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          {step.description}
        </p>
        
        {step.status === 'in-progress' && step.progress !== undefined && (
          <div className="w-full max-w-20 mb-2">
            <AnimatedProgress 
              progress={step.progress} 
              showLabel={false}
              className="h-1"
            />
            <span className="text-xs text-gray-500">{step.progress}%</span>
          </div>
        )}

        {showDetails && step.details && (
          <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
            {step.details.slice(0, 2).map((detail, idx) => (
              <div key={idx}>{detail}</div>
            ))}
          </div>
        )}
        
        {step.estimatedTime && step.status !== 'completed' && (
          <div className="flex items-center justify-center text-xs text-gray-500 dark:text-gray-400 mt-1">
            <Clock className="w-3 h-3 mr-1" />
            {step.estimatedTime}
          </div>
        )}
      </div>
    </div>
  );
});

const ProgressStepCard = memo<{
  step: ProgressStep;
  index: number;
  showDetails: boolean;
}>(({ step, index, showDetails }) => {
  const Icon = step.icon;
  
  const statusColors = {
    pending: 'border-gray-200 dark:border-gray-600',
    'in-progress': 'border-primary-300 bg-primary-50/50 dark:border-primary-600 dark:bg-primary-900/10',
    completed: 'border-success-300 bg-success-50/50 dark:border-success-600 dark:bg-success-900/10',
    error: 'border-error-300 bg-error-50/50 dark:border-error-600 dark:bg-error-900/10',
  };

  return (
    <motion.div
      className={clsx(
        'bg-white dark:bg-gray-800 rounded-lg p-4 border transition-all duration-300',
        statusColors[step.status]
      )}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <div className="flex items-start gap-4">
        <div className={clsx(
          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
          step.status === 'completed' && 'bg-success-500 text-white',
          step.status === 'in-progress' && 'bg-primary-500 text-white',
          step.status === 'error' && 'bg-error-500 text-white',
          step.status === 'pending' && 'bg-gray-200 dark:bg-gray-600 text-gray-500'
        )}>
          {step.status === 'completed' ? (
            <Check className="w-5 h-5" />
          ) : step.status === 'in-progress' ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Icon className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {step.title}
            </h3>
            {step.status === 'in-progress' && step.progress !== undefined && (
              <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                {step.progress}%
              </span>
            )}
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {step.description}
          </p>

          {step.status === 'in-progress' && step.progress !== undefined && (
            <div className="mb-3">
              <AnimatedProgress 
                progress={step.progress} 
                showLabel={false}
                className="h-1.5"
              />
            </div>
          )}

          {showDetails && step.details && (
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400 mb-3">
              {step.details.map((detail, idx) => (
                <div key={idx}>{detail}</div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            {step.estimatedTime && step.status !== 'completed' && (
              <div className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {step.estimatedTime}
              </div>
            )}
            {step.completedAt && (
              <div>
                Completed {step.completedAt.toLocaleString()}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

// Helper functions
function calculateCompanyProgress(company?: KybDraft['company']): number {
  if (!company) return 0;
  
  const fields = ['name', 'taxId', 'country', 'address'];
  const completedFields = fields.filter(field => company[field as keyof typeof company]);
  
  return (completedFields.length / fields.length) * 100;
}

function calculateRepresentativesProgress(representatives?: KybDraft['representatives']): number {
  if (!representatives || representatives.length === 0) return 0;
  
  const requiredFields = ['fullName', 'idType', 'idNumber', 'role'];
  let totalFields = representatives.length * requiredFields.length;
  let completedFields = 0;
  
  representatives.forEach(rep => {
    requiredFields.forEach(field => {
      if (rep[field as keyof typeof rep]) {
        completedFields++;
      }
    });
  });
  
  return (completedFields / totalFields) * 100;
}

function calculateDocumentsProgress(documents?: KybDraft['documents']): number {
  if (!documents || documents.length === 0) return 0;
  
  const verifiedDocs = documents.filter(doc => doc.hash && doc.hash !== 'calculating...');
  return (verifiedDocs.length / documents.length) * 100;
}

DetailedProgress.displayName = 'DetailedProgress';
ProgressStepIndicator.displayName = 'ProgressStepIndicator';
ProgressStepCard.displayName = 'ProgressStepCard';