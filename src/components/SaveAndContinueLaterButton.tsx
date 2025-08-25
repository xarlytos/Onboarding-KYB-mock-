import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pause, Check, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

interface SaveAndContinueLaterButtonProps {
  onSaveAndContinue: () => Promise<boolean>;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}

export const SaveAndContinueLaterButton: React.FC<SaveAndContinueLaterButtonProps> = ({
  onSaveAndContinue,
  className,
  variant = 'secondary',
  disabled = false,
}) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleClick = async () => {
    if (isLoading || disabled) return;
    
    setIsLoading(true);
    setStatus('idle');
    
    try {
      const success = await onSaveAndContinue();
      setStatus(success ? 'success' : 'error');
      
      if (success) {
        // Auto-hide success state after 2 seconds
        setTimeout(() => setStatus('idle'), 2000);
      }
    } catch (error) {
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const getVariantClasses = () => {
    const base = 'transition-colors focus-ring font-medium rounded-lg px-4 py-2';
    
    switch (variant) {
      case 'primary':
        return `${base} bg-primary-500 hover:bg-primary-600 text-white focus-ring-primary`;
      case 'ghost':
        return `${base} hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300`;
      default:
        return `${base} bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300`;
    }
  };

  const getIcon = () => {
    if (isLoading) return <Pause className="w-4 h-4 animate-pulse" />;
    if (status === 'success') return <Check className="w-4 h-4 text-success-500" />;
    if (status === 'error') return <AlertCircle className="w-4 h-4 text-error-500" />;
    return <Pause className="w-4 h-4" />;
  };

  const getText = () => {
    if (isLoading) return t('common.saving', 'Saving...');
    if (status === 'success') return t('common.saved', 'Saved!');
    if (status === 'error') return t('common.saveFailed', 'Save Failed');
    return t('common.saveAndContinueLater', 'Save & Continue Later');
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={clsx(
        getVariantClasses(),
        'flex items-center gap-2',
        {
          'opacity-50 cursor-not-allowed': disabled || isLoading,
          'cursor-not-allowed': status === 'success',
        },
        className
      )}
      aria-label={getText()}
    >
      {getIcon()}
      <span>{getText()}</span>
    </button>
  );
};