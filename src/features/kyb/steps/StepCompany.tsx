import React from 'react';
import { useTranslation } from 'react-i18next';
import { useController, Control } from 'react-hook-form';
import clsx from 'clsx';
import { FormSection } from '@/components/FormSection';
import type { KybDraft } from '@/features/kyb/schemas/kyb';
import { mockData } from '@/mocks/data';

interface StepCompanyProps {
  control: Control<KybDraft>;
}

export const StepCompany: React.FC<StepCompanyProps> = ({ control }) => {
  const { t } = useTranslation();

  const {
    field: nameField,
    fieldState: nameState,
  } = useController({
    name: 'company.name',
    control,
  });

  const {
    field: taxIdField,
    fieldState: taxIdState,
  } = useController({
    name: 'company.taxId',
    control,
  });

  const {
    field: countryField,
    fieldState: countryState,
  } = useController({
    name: 'company.country',
    control,
  });

  const {
    field: addressField,
    fieldState: addressState,
  } = useController({
    name: 'company.address',
    control,
  });

  return (
    <FormSection
      title={t('kyb.company.title')}
      description={t('kyb.company.description')}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company Name */}
        <div className="md:col-span-2">
          <label htmlFor="company-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('kyb.company.name')} <span className="text-error-500">*</span>
          </label>
          <input
            {...nameField}
            id="company-name"
            type="text"
            className={clsx(
              'input-field',
              nameState.error && 'border-error-300 dark:border-error-600'
            )}
            placeholder={t('kyb.company.namePlaceholder')}
            aria-describedby={nameState.error ? 'company-name-error' : undefined}
          />
          {nameState.error && (
            <p id="company-name-error" className="mt-2 text-sm text-error-600 dark:text-error-400">
              {nameState.error.message}
            </p>
          )}
        </div>

        {/* Tax ID */}
        <div>
          <label htmlFor="company-tax-id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('kyb.company.taxId')} <span className="text-error-500">*</span>
          </label>
          <input
            {...taxIdField}
            id="company-tax-id"
            type="text"
            className={clsx(
              'input-field',
              taxIdState.error && 'border-error-300 dark:border-error-600'
            )}
            placeholder={t('kyb.company.taxIdPlaceholder')}
            aria-describedby={taxIdState.error ? 'company-tax-id-error' : undefined}
            onChange={(e) => {
              // Auto-format CIF/NIF
              const value = e.target.value.toUpperCase().replace(/\s/g, '');
              taxIdField.onChange(value);
            }}
          />
          {taxIdState.error && (
            <p id="company-tax-id-error" className="mt-2 text-sm text-error-600 dark:text-error-400">
              {taxIdState.error.message}
            </p>
          )}
        </div>

        {/* Country */}
        <div>
          <label htmlFor="company-country" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('kyb.company.country')} <span className="text-error-500">*</span>
          </label>
          <select
            {...countryField}
            id="company-country"
            className={clsx(
              'input-field',
              countryState.error && 'border-error-300 dark:border-error-600'
            )}
            aria-describedby={countryState.error ? 'company-country-error' : undefined}
          >
            <option value="">{t('kyb.company.countryPlaceholder')}</option>
            {mockData.countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>
          {countryState.error && (
            <p id="company-country-error" className="mt-2 text-sm text-error-600 dark:text-error-400">
              {countryState.error.message}
            </p>
          )}
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label htmlFor="company-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('kyb.company.address')} <span className="text-error-500">*</span>
          </label>
          <textarea
            {...addressField}
            id="company-address"
            rows={3}
            className={clsx(
              'input-field resize-none',
              addressState.error && 'border-error-300 dark:border-error-600'
            )}
            placeholder={t('kyb.company.addressPlaceholder')}
            aria-describedby={addressState.error ? 'company-address-error' : undefined}
          />
          {addressState.error && (
            <p id="company-address-error" className="mt-2 text-sm text-error-600 dark:text-error-400">
              {addressState.error.message}
            </p>
          )}
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {addressField.value?.length || 0} / 500 characters
          </div>
        </div>
      </div>
    </FormSection>
  );
};