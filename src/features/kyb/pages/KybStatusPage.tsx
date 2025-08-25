import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileText } from 'lucide-react';
import { StatusBanner } from '@/components/StatusBanner';
import { kybApi } from '@/features/kyb/services/kybMock';
import type { KybStatus } from '@/features/kyb/schemas/kyb';

interface StatusEvent {
  type: string;
  timestamp: string;
  description: string;
}

interface StatusData {
  status: KybStatus;
  submittedAt?: string;
  updatedAt?: string;
  estimatedCompletion?: string | null;
  events?: StatusEvent[];
}

const POLLING_INTERVAL = 5000; // 5 seconds

export const KybStatusPage: React.FC = () => {
  const { t } = useTranslation();
  const [statusData, setStatusData] = useState<StatusData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const fetchStatus = async () => {
    try {
      const data = await kybApi.getStatus();
      setStatusData(data);
      setError('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch status';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    // Set up polling for pending status
    const interval = setInterval(() => {
      if (statusData?.status === 'pending') {
        fetchStatus();
      }
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [statusData?.status]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="card p-6">
            <div className="text-error-500 mb-4">
              <FileText className="h-12 w-12 mx-auto" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {t('common.error')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <button
              onClick={fetchStatus}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isTerminalState = statusData?.status && ['approved', 'rejected'].includes(statusData.status);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/kyb"
            className="inline-flex items-center text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 mb-4"
          >
            <ArrowLeft size={16} className="mr-1" />
            Back to Application
          </Link>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t('kyb.status.title')}
          </h1>
        </div>

        {/* Status Banner */}
        {statusData && (
          <StatusBanner
            status={statusData.status}
            submittedAt={statusData.submittedAt}
            updatedAt={statusData.updatedAt}
            estimatedCompletion={statusData.estimatedCompletion}
            events={statusData.events}
            onRefresh={statusData.status === 'pending' ? fetchStatus : undefined}
          />
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          {statusData?.status === 'needs_more_info' && (
            <Link
              to="/kyb"
              className="btn-primary"
            >
              <FileText size={16} className="mr-2" />
              {t('kyb.status.provideMoreInfo')}
            </Link>
          )}

          {isTerminalState && (
            <Link
              to="/kyb/result"
              className="btn-primary"
            >
              View Final Result
            </Link>
          )}

          <Link
            to="/login"
            className="btn-secondary"
          >
            Return to Home
          </Link>
        </div>

        {/* Auto-refresh indicator for pending status */}
        {statusData?.status === 'pending' && (
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <span className="font-medium">Auto-refreshing:</span> This page updates automatically every {POLLING_INTERVAL / 1000} seconds while verification is in progress.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};