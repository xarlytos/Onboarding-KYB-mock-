import React, { useEffect, useState, memo, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { Save, CheckCircle, X } from 'lucide-react';
import { format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';

interface SaveDraftToastProps {
  isAutoSaving: boolean;
  lastSavedAt: Date | null;
  hasUnsavedChanges: boolean;
  className?: string;
}

const SaveDraftToastComponent: React.FC<SaveDraftToastProps> = ({
  isAutoSaving,
  lastSavedAt,
  hasUnsavedChanges,
  className,
}) => {
  const { t, i18n } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [showSavedConfirmation, setShowSavedConfirmation] = useState(false);
  
  const locale = useMemo(() => i18n.language === 'es' ? es : enUS, [i18n.language]);

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
  }, []);

  const statusIcon = useMemo(() => {
    if (isAutoSaving) {
      return <Save className="w-5 h-5 text-primary-500 animate-pulse" />;
    } else if (showSavedConfirmation) {
      return <CheckCircle className="w-5 h-5 text-success-500" />;
    } else if (hasUnsavedChanges) {
      return <Save className="w-5 h-5 text-warning-500" />;
    } else {
      return <CheckCircle className="w-5 h-5 text-success-500" />;
    }
  }, [isAutoSaving, showSavedConfirmation, hasUnsavedChanges]);

  const statusText = useMemo(() => {
    if (isAutoSaving) {
      return t('common.autoSaving');
    } else if (showSavedConfirmation) {
      return 'Draft saved!';
    } else if (hasUnsavedChanges) {
      return 'Unsaved changes';
    } else {
      return 'Draft saved';
    }
  }, [isAutoSaving, showSavedConfirmation, hasUnsavedChanges, t]);

  const formattedTime = useMemo(() => {
    if (lastSavedAt && !isAutoSaving) {
      return t('common.savedAt', { 
        time: format(lastSavedAt, 'HH:mm:ss', { locale })
      });
    }
    return null;
  }, [lastSavedAt, isAutoSaving, locale, t]);

  useEffect(() => {
    if (isAutoSaving || hasUnsavedChanges || lastSavedAt) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isAutoSaving, hasUnsavedChanges, lastSavedAt]);

  useEffect(() => {
    if (lastSavedAt && !isAutoSaving) {
      setShowSavedConfirmation(true);
      const timer = setTimeout(() => {
        setShowSavedConfirmation(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [lastSavedAt, isAutoSaving]);

  if (!isVisible) return null;

  return (
    <div
      className={clsx(
        'fixed bottom-4 right-4 z-50 max-w-sm transition-all duration-300 transform',
        {
          'translate-y-0 opacity-100': isVisible,
          'translate-y-2 opacity-0': !isVisible,
        },
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="card p-4 shadow-lg border border-gray-200 dark:border-gray-600">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            {statusIcon}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {statusText}
            </div>
            
            {formattedTime && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {formattedTime}
              </div>
            )}
          </div>
          
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus-ring"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export const SaveDraftToast = memo(SaveDraftToastComponent, (prevProps, nextProps) => {
  return (
    prevProps.isAutoSaving === nextProps.isAutoSaving &&
    prevProps.hasUnsavedChanges === nextProps.hasUnsavedChanges &&
    prevProps.lastSavedAt?.getTime() === nextProps.lastSavedAt?.getTime() &&
    prevProps.className === nextProps.className
  );
});