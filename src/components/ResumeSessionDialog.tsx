import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, ArrowRight, X } from 'lucide-react';
import { format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import clsx from 'clsx';

interface ResumeSessionDialogProps {
  isOpen: boolean;
  pausedAt: Date;
  onResume: () => void;
  onStartFresh: () => void;
  onClose: () => void;
}

export const ResumeSessionDialog: React.FC<ResumeSessionDialogProps> = ({
  isOpen,
  pausedAt,
  onResume,
  onStartFresh,
  onClose,
}) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'es' ? es : enUS;

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-session-title"
    >
      <div className="card max-w-md mx-4 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus-ring"
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
        
        <div className="flex items-start space-x-4 mb-4">
          <div className="flex-shrink-0 p-2 bg-primary-100 dark:bg-primary-900 rounded-full">
            <Clock className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          
          <div className="flex-1">
            <h2 id="resume-session-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
              {t('common.resumeSession', 'Continue where you left off')}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t('common.sessionPausedAt', 'You paused your application on {{date}} at {{time}}', {
                date: format(pausedAt, 'MMM d, yyyy', { locale }),
                time: format(pausedAt, 'h:mm a', { locale })
              })}
            </p>
          </div>
        </div>
        
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-6">
          {t('common.resumeDescription', 'Your progress has been saved. You can continue from where you left off or start a new application.')}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onResume}
            className={clsx(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors',
              'bg-primary-500 hover:bg-primary-600 text-white focus-ring-primary'
            )}
          >
            <ArrowRight size={16} />
            {t('common.continueApplication', 'Continue Application')}
          </button>
          
          <button
            onClick={onStartFresh}
            className={clsx(
              'flex-1 px-4 py-2 rounded-lg font-medium transition-colors',
              'bg-gray-100 hover:bg-gray-200 text-gray-700',
              'dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300',
              'focus-ring'
            )}
          >
            {t('common.startFresh', 'Start Fresh')}
          </button>
        </div>
      </div>
    </div>
  );
};