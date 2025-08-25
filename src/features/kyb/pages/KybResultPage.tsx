import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  ArrowLeft, 
  Printer, 
  Download, 
  RefreshCw 
} from 'lucide-react';
import clsx from 'clsx';

// For demo purposes, we'll simulate the result
// In a real app, this would come from route state or API
const mockResult = {
  status: 'approved' as const, // 'approved' | 'rejected' | 'needs_more_info'
  submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  completedAt: new Date().toISOString(),
  reference: 'KYB-2024-001234',
};

export const KybResultPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const getResultConfig = () => {
    switch (mockResult.status) {
      case 'approved':
        return {
          icon: CheckCircle,
          title: t('kyb.result.approved.title'),
          description: t('kyb.result.approved.description'),
          bgColor: 'bg-success-50 dark:bg-success-900/20',
          borderColor: 'border-success-200 dark:border-success-700',
          iconColor: 'text-success-600 dark:text-success-400',
          textColor: 'text-success-800 dark:text-success-200',
        };
      case 'rejected':
        return {
          icon: XCircle,
          title: t('kyb.result.rejected.title'),
          description: t('kyb.result.rejected.description'),
          bgColor: 'bg-error-50 dark:bg-error-900/20',
          borderColor: 'border-error-200 dark:border-error-700',
          iconColor: 'text-error-600 dark:text-error-400',
          textColor: 'text-error-800 dark:text-error-200',
        };
      case 'needs_more_info':
        return {
          icon: AlertCircle,
          title: t('kyb.result.needsMoreInfo.title'),
          description: t('kyb.result.needsMoreInfo.description'),
          bgColor: 'bg-warning-50 dark:bg-warning-900/20',
          borderColor: 'border-warning-200 dark:border-warning-700',
          iconColor: 'text-warning-600 dark:text-warning-400',
          textColor: 'text-warning-800 dark:text-warning-200',
        };
      default:
        return {
          icon: AlertCircle,
          title: 'Unknown Status',
          description: 'Status information unavailable',
          bgColor: 'bg-gray-50 dark:bg-gray-800',
          borderColor: 'border-gray-200 dark:border-gray-700',
          iconColor: 'text-gray-600 dark:text-gray-400',
          textColor: 'text-gray-800 dark:text-gray-200',
        };
    }
  };

  const config = getResultConfig();
  const ResultIcon = config.icon;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Create a simple HTML document for download
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>KYB Verification Result</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { text-align: center; margin-bottom: 40px; }
            .result { background: #f9f9f9; padding: 20px; border-radius: 8px; }
            .status { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .reference { font-family: monospace; background: #eee; padding: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>KYB Verification Result</h1>
            <p>Business Verification Certificate</p>
          </div>
          <div class="result">
            <div class="status">${config.title}</div>
            <p>${config.description}</p>
            <p><strong>Reference:</strong> <span class="reference">${mockResult.reference}</span></p>
            <p><strong>Completed:</strong> ${new Date(mockResult.completedAt).toLocaleDateString()}</p>
          </div>
        </body>
      </html>
    `;
    
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kyb-result-${mockResult.reference}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 no-print">
          <Link
            to="/kyb/status"
            className="inline-flex items-center text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 mb-4"
          >
            <ArrowLeft size={16} className="mr-1" />
            {t('kyb.result.actions.backToStatus')}
          </Link>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t('kyb.result.title')}
          </h1>
        </div>

        {/* Result Card */}
        <div className={clsx(
          'card p-8 mb-8',
          config.bgColor,
          config.borderColor,
          'border-2'
        )}>
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white dark:bg-gray-800 shadow-lg mb-4">
              <ResultIcon className={clsx('w-8 h-8', config.iconColor)} />
            </div>
            
            <h2 className={clsx('text-2xl font-bold mb-2', config.textColor)}>
              {config.title}
            </h2>
            
            <p className={clsx('text-lg', config.textColor)}>
              {config.description}
            </p>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-200 dark:border-gray-600">
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                Reference Number
              </h3>
              <p className="text-sm font-mono bg-white dark:bg-gray-700 px-2 py-1 rounded">
                {mockResult.reference}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                Completed
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {new Date(mockResult.completedAt).toLocaleString()}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                Submitted
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {new Date(mockResult.submittedAt).toLocaleString()}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                Processing Time
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                ~24 hours
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 no-print">
          <button
            onClick={handlePrint}
            className="btn-primary"
          >
            <Printer size={16} className="mr-2" />
            {t('kyb.result.actions.print')}
          </button>
          
          <button
            onClick={handleDownload}
            className="btn-secondary"
          >
            <Download size={16} className="mr-2" />
            {t('kyb.result.actions.download')}
          </button>
          
          {mockResult.status === 'needs_more_info' && (
            <Link
              to="/kyb"
              className="btn-primary"
            >
              <RefreshCw size={16} className="mr-2" />
              Provide Additional Info
            </Link>
          )}
          
          <Link
            to="/login"
            className="btn-secondary"
          >
            {t('kyb.result.actions.restart')}
          </Link>
        </div>

        {/* Print Footer */}
        <div className="print-only mt-8 pt-8 border-t text-center text-sm text-gray-500">
          <p>This document was generated on {new Date().toLocaleString()}</p>
          <p>For verification, contact support with reference: {mockResult.reference}</p>
        </div>
      </div>
    </div>
  );
};