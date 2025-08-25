import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, BellOff, Check, X } from 'lucide-react';
import clsx from 'clsx';
import { useNotifications } from '@/hooks/useNotifications';

interface NotificationSettingsProps {
  className?: string;
  compact?: boolean;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({ 
  className,
  compact = false 
}) => {
  const { t } = useTranslation();
  const {
    supported,
    enabled,
    permission,
    toggleNotifications,
    requestPermission,
  } = useNotifications();

  if (!supported) {
    return null;
  }

  const handleToggle = async () => {
    if (!enabled && permission !== 'granted') {
      await requestPermission();
    } else {
      await toggleNotifications(!enabled);
    }
  };

  const getStatusColor = () => {
    if (!enabled) return 'text-gray-400';
    if (permission === 'granted') return 'text-success-500';
    if (permission === 'denied') return 'text-error-500';
    return 'text-warning-500';
  };

  const getStatusIcon = () => {
    if (!enabled) return <BellOff className={clsx('w-4 h-4', getStatusColor())} />;
    if (permission === 'granted') return <Bell className={clsx('w-4 h-4', getStatusColor())} />;
    if (permission === 'denied') return <X className={clsx('w-4 h-4', getStatusColor())} />;
    return <Bell className={clsx('w-4 h-4', getStatusColor())} />;
  };

  const getStatusText = () => {
    if (!enabled) return t('notifications.disabled', 'Disabled');
    if (permission === 'granted') return t('notifications.enabled', 'Enabled');
    if (permission === 'denied') return t('notifications.blocked', 'Blocked');
    return t('notifications.pending', 'Pending');
  };

  if (compact) {
    return (
      <button
        onClick={handleToggle}
        className={clsx(
          'flex items-center gap-2 p-2 rounded-lg transition-colors focus-ring',
          'hover:bg-gray-100 dark:hover:bg-gray-800',
          className
        )}
        aria-label={`${t('notifications.toggle', 'Toggle notifications')} - ${getStatusText()}`}
      >
        {getStatusIcon()}
        <span className="sr-only">{getStatusText()}</span>
      </button>
    );
  }

  return (
    <div className={clsx('card p-4 space-y-4', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="font-medium text-gray-900 dark:text-gray-100">
              {t('notifications.title', 'Notifications')}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t('notifications.description', 'Get notified about status updates')}
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={enabled && permission === 'granted'}
            onChange={handleToggle}
            className="sr-only"
            disabled={permission === 'denied'}
          />
          <div className={clsx(
            'w-11 h-6 rounded-full transition-colors',
            {
              'bg-primary-500': enabled && permission === 'granted',
              'bg-gray-300 dark:bg-gray-600': !enabled || permission !== 'granted',
              'opacity-50 cursor-not-allowed': permission === 'denied',
            }
          )}>
            <div className={clsx(
              'w-5 h-5 bg-white rounded-full shadow transform transition-transform',
              {
                'translate-x-5': enabled && permission === 'granted',
                'translate-x-0': !enabled || permission !== 'granted',
              }
            )} />
          </div>
        </label>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <div className={clsx('w-2 h-2 rounded-full', {
          'bg-success-500': permission === 'granted' && enabled,
          'bg-error-500': permission === 'denied',
          'bg-warning-500': permission === 'default',
          'bg-gray-400': !enabled,
        })} />
        <span className="text-gray-600 dark:text-gray-400">
          {getStatusText()}
        </span>
      </div>

      {permission === 'denied' && (
        <div className="p-3 bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg">
          <p className="text-sm text-warning-800 dark:text-warning-200">
            {t('notifications.blockedMessage', 'Notifications are blocked. Enable them in your browser settings to receive status updates.')}
          </p>
        </div>
      )}

      {enabled && permission === 'granted' && (
        <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
          <p>{t('notifications.enabledFeatures', 'You will receive notifications for:')}</p>
          <ul className="space-y-1 ml-4">
            <li>• {t('notifications.statusUpdates', 'Application status changes')}</li>
            <li>• {t('notifications.documentProcessing', 'Document processing results')}</li>
            <li>• {t('notifications.autoSave', 'Automatic save confirmations')}</li>
          </ul>
        </div>
      )}
    </div>
  );
};