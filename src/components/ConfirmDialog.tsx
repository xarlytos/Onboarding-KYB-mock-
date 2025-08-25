import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { AlertTriangle, X } from 'lucide-react';
import { trapFocus, handleEscapeKey } from '@/lib/a11y';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  className?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  type = 'warning',
  className,
}) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    // Trap focus within dialog
    const cleanup = trapFocus(dialog);

    // Handle escape key
    const escapeCleanup = handleEscapeKey(onClose);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    return () => {
      cleanup();
      escapeCleanup();
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getTypeConfig = () => {
    switch (type) {
      case 'danger':
        return {
          iconColor: 'text-error-600',
          bgColor: 'bg-error-50 dark:bg-error-900/20',
          confirmButtonClass: 'bg-error-600 hover:bg-error-700 text-white',
        };
      case 'warning':
        return {
          iconColor: 'text-warning-600',
          bgColor: 'bg-warning-50 dark:bg-warning-900/20',
          confirmButtonClass: 'bg-warning-600 hover:bg-warning-700 text-white',
        };
      case 'info':
        return {
          iconColor: 'text-primary-600',
          bgColor: 'bg-primary-50 dark:bg-primary-900/20',
          confirmButtonClass: 'btn-primary',
        };
    }
  };

  const config = getTypeConfig();

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      aria-labelledby="dialog-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div
          ref={dialogRef}
          className={clsx(
            'relative transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6',
            className
          )}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus-ring"
            aria-label={t('navigation.close')}
          >
            <X size={20} />
          </button>

          <div className="sm:flex sm:items-start">
            {/* Icon */}
            <div className={clsx(
              'mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full sm:mx-0 sm:h-10 sm:w-10',
              config.bgColor
            )}>
              <AlertTriangle className={clsx('h-6 w-6', config.iconColor)} />
            </div>

            {/* Content */}
            <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
              <h3
                id="dialog-title"
                className="text-lg font-semibold leading-6 text-gray-900 dark:text-gray-100"
              >
                {title}
              </h3>
              <div className="mt-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {message}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button
              ref={confirmButtonRef}
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={clsx(
                'inline-flex w-full justify-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm sm:ml-3 sm:w-auto transition-colors duration-200 focus-ring',
                config.confirmButtonClass
              )}
            >
              {confirmText || t('common.confirm')}
            </button>
            <button
              onClick={onClose}
              className="mt-3 inline-flex w-full justify-center rounded-md bg-white dark:bg-gray-700 px-3 py-2 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 sm:mt-0 sm:w-auto transition-colors duration-200 focus-ring"
            >
              {cancelText || t('navigation.cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};