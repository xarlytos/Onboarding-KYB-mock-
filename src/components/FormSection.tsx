import React from 'react';
import clsx from 'clsx';

interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  error?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  className,
  error,
}) => {
  return (
    <div className={clsx('card p-6', className)}>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {description}
          </p>
        )}
        {error && (
          <div
            className="mt-2 text-sm text-error-600 dark:text-error-400"
            role="alert"
            aria-live="polite"
          >
            {error}
          </div>
        )}
      </div>
      {children}
    </div>
  );
};