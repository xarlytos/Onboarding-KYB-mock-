import React from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  RefreshCw 
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import type { KybStatus } from '@/features/kyb/schemas/kyb';

interface StatusEvent {
  type: string;
  timestamp: string;
  description: string;
}

interface StatusBannerProps {
  status: KybStatus;
  submittedAt?: string;
  updatedAt?: string;
  estimatedCompletion?: string | null;
  events?: StatusEvent[];
  onRefresh?: () => void;
  className?: string;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({
  status,
  submittedAt,
  updatedAt,
  estimatedCompletion,
  events = [],
  onRefresh,
  className,
}) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'es' ? es : enUS;

  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          icon: Clock,
          title: t('kyb.status.pending'),
          description: t('kyb.status.pendingDescription'),
          color: 'warning',
          bgColor: 'bg-warning-50 dark:bg-warning-900/20',
          borderColor: 'border-warning-200 dark:border-warning-700',
          iconColor: 'text-warning-600 dark:text-warning-400',
        };
      case 'approved':
        return {
          icon: CheckCircle,
          title: t('kyb.status.approved'),
          description: t('kyb.status.approvedDescription'),
          color: 'success',
          bgColor: 'bg-success-50 dark:bg-success-900/20',
          borderColor: 'border-success-200 dark:border-success-700',
          iconColor: 'text-success-600 dark:text-success-400',
        };
      case 'rejected':
        return {
          icon: XCircle,
          title: t('kyb.status.rejected'),
          description: t('kyb.status.rejectedDescription'),
          color: 'error',
          bgColor: 'bg-error-50 dark:bg-error-900/20',
          borderColor: 'border-error-200 dark:border-error-700',
          iconColor: 'text-error-600 dark:text-error-400',
        };
      case 'needs_more_info':
        return {
          icon: AlertCircle,
          title: t('kyb.status.needsMoreInfo'),
          description: t('kyb.status.needsMoreInfoDescription'),
          color: 'warning',
          bgColor: 'bg-warning-50 dark:bg-warning-900/20',
          borderColor: 'border-warning-200 dark:border-warning-700',
          iconColor: 'text-warning-600 dark:text-warning-400',
        };
      default:
        return {
          icon: Clock,
          title: 'Unknown Status',
          description: 'Status information unavailable',
          color: 'gray',
          bgColor: 'bg-gray-50 dark:bg-gray-800',
          borderColor: 'border-gray-200 dark:border-gray-700',
          iconColor: 'text-gray-600 dark:text-gray-400',
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  return (
    <div className={clsx('space-y-6', className)}>
      {/* Status Card */}
      <div className={clsx(
        'rounded-lg border p-6',
        config.bgColor,
        config.borderColor
      )}>
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <StatusIcon className={clsx('w-6 h-6', config.iconColor)} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {config.title}
            </h3>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {config.description}
            </p>
            
            {/* Timestamps */}
            <div className="mt-4 space-y-1 text-sm text-gray-500 dark:text-gray-400">
              {submittedAt && (
                <p>
                  <strong>Submitted:</strong> {format(new Date(submittedAt), 'PPp', { locale })}
                </p>
              )}
              {updatedAt && (
                <p>
                  <strong>Last updated:</strong> {formatDistanceToNow(new Date(updatedAt), { 
                    addSuffix: true, 
                    locale 
                  })}
                </p>
              )}
              {estimatedCompletion && status === 'pending' && (
                <p>
                  <strong>{t('kyb.status.estimatedCompletion')}:</strong>{' '}
                  {formatDistanceToNow(new Date(estimatedCompletion), { 
                    addSuffix: true, 
                    locale 
                  })}
                </p>
              )}
            </div>
          </div>
          
          {/* Refresh button */}
          {onRefresh && status === 'pending' && (
            <button
              onClick={onRefresh}
              className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus-ring"
              aria-label={t('kyb.status.refreshStatus')}
            >
              <RefreshCw size={14} />
              <span>{t('kyb.status.refreshStatus')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Timeline */}
      {events.length > 0 && (
        <div className="card p-6">
          <h4 className="text-md font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {t('kyb.status.timeline')}
          </h4>
          <div className="flow-root">
            <ul className="-mb-8">
              {events.map((event, eventIdx) => (
                <li key={`${event.type}-${event.timestamp}`}>
                  <div className="relative pb-8">
                    {eventIdx !== events.length - 1 ? (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-600"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-primary-500 flex items-center justify-center ring-8 ring-white dark:ring-gray-800">
                          <Clock className="w-4 h-4 text-white" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-gray-900 dark:text-gray-100">
                            {t(`kyb.status.events.${event.type}`, { defaultValue: event.description })}
                          </p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
                          <time dateTime={event.timestamp}>
                            {format(new Date(event.timestamp), 'PPp', { locale })}
                          </time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};