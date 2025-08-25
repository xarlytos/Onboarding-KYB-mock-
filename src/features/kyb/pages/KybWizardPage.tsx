import React, { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, Save, Trash2 } from 'lucide-react';
import { StepWizard } from '@/components/StepWizard';
import { SaveDraftToast } from '@/components/SaveDraftToast';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useKybDraft } from '@/features/kyb/hooks/useKybDraft';
import { KybDraftSchema, validateStep } from '@/features/kyb/schemas/kyb';
import type { KybDraft } from '@/features/kyb/schemas/kyb';
import { kybApi } from '@/features/kyb/services/kybMock';
import { announceToScreenReader } from '@/lib/a11y';

// Lazy load step components
const StepCompany = React.lazy(() => import('@/features/kyb/steps/StepCompany').then(m => ({ default: m.StepCompany })));
const StepRepresentatives = React.lazy(() => import('@/features/kyb/steps/StepRepresentatives').then(m => ({ default: m.StepRepresentatives })));
const StepDocuments = React.lazy(() => import('@/features/kyb/steps/StepDocuments').then(m => ({ default: m.StepDocuments })));

const TOTAL_STEPS = 3;

export const KybWizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  const {
    draft,
    updateDraft,
    saveDraft,
    discardDraft,
    hasUnsavedChanges,
    isAutoSaving,
    lastSavedAt,
  } = useKybDraft();

  const {
    control,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<KybDraft>({
    resolver: zodResolver(KybDraftSchema),
    defaultValues: draft,
    mode: 'onChange',
  });

  // Sync form with draft changes
  React.useEffect(() => {
    const values = getValues();
    updateDraft(values);
  }, [getValues, updateDraft]);

  const steps = [
    {
      id: 1,
      title: t('kyb.steps.company'),
      completed: currentStep > 1,
      current: currentStep === 1,
    },
    {
      id: 2,
      title: t('kyb.steps.representatives'),
      completed: currentStep > 2,
      current: currentStep === 2,
    },
    {
      id: 3,
      title: t('kyb.steps.documents'),
      completed: currentStep > 3,
      current: currentStep === 3,
    },
  ];

  const validateCurrentStep = async () => {
    const values = getValues();
    const validation = validateStep(currentStep, values);
    
    if (!validation.success) {
      // Trigger form validation for the current step
      await trigger();
      return false;
    }
    
    return true;
  };

  const nextStep = async () => {
    const isValid = await validateCurrentStep();
    
    if (isValid && currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
      announceToScreenReader(`Moved to step ${currentStep + 1} of ${TOTAL_STEPS}`);
    }
  };

  const previousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      announceToScreenReader(`Moved to step ${currentStep - 1} of ${TOTAL_STEPS}`);
    }
  };

  const onSubmit = async (data: KybDraft) => {
    try {
      setIsSubmitting(true);
      announceToScreenReader('Submitting KYB application...');
      
      const result = await kybApi.submitKyb(data);
      
      if (result.ok) {
        announceToScreenReader('KYB application submitted successfully');
        navigate('/kyb/status');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Submission failed';
      announceToScreenReader(`Submission failed: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDiscardDraft = () => {
    discardDraft();
    setShowDiscardDialog(false);
    navigate('/login');
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <StepCompany control={control} />;
      case 2:
        return <StepRepresentatives control={control} />;
      case 3:
        return <StepDocuments control={control} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {t('kyb.title')}
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {t('kyb.subtitle')}
              </p>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => saveDraft()}
                disabled={isAutoSaving}
                className="btn-secondary"
                aria-label="Save draft manually"
              >
                <Save size={16} className="mr-2" />
                {t('navigation.save')}
              </button>
              
              <button
                onClick={() => setShowDiscardDialog(true)}
                className="btn-secondary text-error-600 dark:text-error-400 hover:text-error-700 dark:hover:text-error-300"
                aria-label="Discard draft and start over"
              >
                <Trash2 size={16} className="mr-2" />
                {t('common.discard')}
              </button>
            </div>
          </div>
          
          <StepWizard steps={steps} />
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-8">
            <Suspense
              fallback={
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              }
            >
              {renderCurrentStep()}
            </Suspense>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
              <div>
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={previousStep}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 focus-ring"
                  >
                    <ArrowLeft size={16} className="mr-2" />
                    {t('navigation.back')}
                  </button>
                )}
              </div>

              <div className="flex space-x-3">
                {currentStep < TOTAL_STEPS ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="btn-primary"
                  >
                    {t('navigation.next')}
                    <ArrowRight size={16} className="ml-2" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={clsx(
                      'btn-primary',
                      isSubmitting && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        {t('common.loading')}
                      </>
                    ) : (
                      <>
                        {t('navigation.submit')}
                        <ArrowRight size={16} className="ml-2" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Auto-save Toast */}
        <SaveDraftToast
          isAutoSaving={isAutoSaving}
          lastSavedAt={lastSavedAt}
          hasUnsavedChanges={hasUnsavedChanges}
        />

        {/* Discard Confirmation Dialog */}
        <ConfirmDialog
          isOpen={showDiscardDialog}
          onClose={() => setShowDiscardDialog(false)}
          onConfirm={handleDiscardDraft}
          title="Discard Draft"
          message="Are you sure you want to discard your current draft? All unsaved changes will be lost."
          confirmText={t('common.discard')}
          cancelText={t('navigation.cancel')}
          type="danger"
        />
      </div>
    </div>
  );
};