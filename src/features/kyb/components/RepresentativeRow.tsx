import React, { memo, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useController, Control } from 'react-hook-form';
import clsx from 'clsx';
import { Trash2 } from 'lucide-react';
import type { Representative } from '@/features/kyb/schemas/kyb';
import { mockData } from '@/mocks/data';

interface RepresentativeRowProps {
  index: number;
  control: Control<any>;
  onRemove: () => void;
  className?: string;
}

const RepresentativeRowComponent: React.FC<RepresentativeRowProps> = ({
  index,
  control,
  onRemove,
  className,
}) => {
  const { t } = useTranslation();

  const handleRemove = useCallback(() => {
    onRemove();
  }, [onRemove]);

  const placeholderText = useMemo(() => ({
    fullName: "María García López",
    role: "CEO",
    ownership: "25.0"
  }), []);

  const idOptions = useMemo(() => [
    { value: "", label: "Seleccionar..." },
    { value: "DNI", label: "DNI" },
    { value: "NIE", label: "NIE" },
    { value: "Passport", label: "Passport" }
  ], []);

  const {
    field: fullNameField,
    fieldState: fullNameState,
  } = useController({
    name: `representatives.${index}.fullName`,
    control,
  });

  const {
    field: idTypeField,
    fieldState: idTypeState,
  } = useController({
    name: `representatives.${index}.idType`,
    control,
  });

  const {
    field: idNumberField,
    fieldState: idNumberState,
  } = useController({
    name: `representatives.${index}.idNumber`,
    control,
  });

  const {
    field: roleField,
    fieldState: roleState,
  } = useController({
    name: `representatives.${index}.role`,
    control,
  });

  const {
    field: ownershipField,
    fieldState: ownershipState,
  } = useController({
    name: `representatives.${index}.ownershipPct`,
    control,
  });

  // Manejar la conversión de string a número en el onChange
  const handleOwnershipChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || value === null || value === undefined) {
      ownershipField.onChange(undefined);
    } else {
      const num = parseFloat(value);
      ownershipField.onChange(isNaN(num) ? undefined : num);
    }
  }, [ownershipField]);

  return (
    <div className={clsx('grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg', className)}>
      {/* Full Name - col-span-2 to match header */}
      <div className="md:col-span-2">
        <input
          {...fullNameField}
          id={`rep-name-${index}`}
          type="text"
          className={clsx(
            'input-field w-full',
            fullNameState.error && 'border-error-300 dark:border-error-600'
          )}
          placeholder={placeholderText.fullName}
          aria-label={t('kyb.representatives.fullName')}
          aria-describedby={fullNameState.error ? `rep-name-error-${index}` : undefined}
        />
        {fullNameState.error && (
          <p id={`rep-name-error-${index}`} className="mt-1 text-xs text-error-600 dark:text-error-400">
            {fullNameState.error.message}
          </p>
        )}
      </div>

      {/* ID Type */}
      <div>
        <select
          {...idTypeField}
          id={`rep-id-type-${index}`}
          className={clsx(
            'input-field w-full',
            idTypeState.error && 'border-error-300 dark:border-error-600'
          )}
          aria-label={t('kyb.representatives.idType')}
          aria-describedby={idTypeState.error ? `rep-id-type-error-${index}` : undefined}
        >
          {idOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {idTypeState.error && (
          <p id={`rep-id-type-error-${index}`} className="mt-1 text-xs text-error-600 dark:text-error-400">
            {idTypeState.error.message}
          </p>
        )}
      </div>

      {/* ID Number */}
      <div>
        <input
          {...idNumberField}
          id={`rep-id-number-${index}`}
          type="text"
          className={clsx(
            'input-field w-full',
            idNumberState.error && 'border-error-300 dark:border-error-600'
          )}
          placeholder={idTypeField.value === 'Passport' ? 'P123456789' : '12345678Z'}
          aria-label={t('kyb.representatives.idNumber')}
          aria-describedby={idNumberState.error ? `rep-id-number-error-${index}` : undefined}
        />
        {idNumberState.error && (
          <p id={`rep-id-number-error-${index}`} className="mt-1 text-xs text-error-600 dark:text-error-400">
            {idNumberState.error.message}
          </p>
        )}
      </div>

      {/* Role */}
      <div>
        <input
          {...roleField}
          id={`rep-role-${index}`}
          type="text"
          className={clsx(
            'input-field w-full',
            roleState.error && 'border-error-300 dark:border-error-600'
          )}
          placeholder={placeholderText.role}
          aria-label={t('kyb.representatives.role')}
          aria-describedby={roleState.error ? `rep-role-error-${index}` : undefined}
        />
        {roleState.error && (
          <p id={`rep-role-error-${index}`} className="mt-1 text-xs text-error-600 dark:text-error-400">
            {roleState.error.message}
          </p>
        )}
      </div>

      {/* Ownership Percentage + Remove Button */}
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <input
            {...ownershipField}
            onChange={handleOwnershipChange}
            id={`rep-ownership-${index}`}
            type="number"
            min="0"
            max="100"
            step="0.1"
            className={clsx(
              'input-field w-full',
              ownershipState.error && 'border-error-300 dark:border-error-600'
            )}
            placeholder={placeholderText.ownership}
            aria-label={t('kyb.representatives.ownership')}
            aria-describedby={ownershipState.error ? `rep-ownership-error-${index}` : undefined}
          />
          {ownershipState.error && (
            <p id={`rep-ownership-error-${index}`} className="mt-1 text-xs text-error-600 dark:text-error-400">
              {ownershipState.error.message}
            </p>
          )}
        </div>
        
        {/* Remove Button */}
        <button
          type="button"
          onClick={handleRemove}
          className="p-2 text-error-600 hover:text-error-800 dark:text-error-400 dark:hover:text-error-300 focus-ring rounded"
          aria-label={`${t('kyb.representatives.remove')} ${fullNameField.value || 'representative'}`}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export const RepresentativeRow = memo(RepresentativeRowComponent, (prevProps, nextProps) => {
  return (
    prevProps.index === nextProps.index &&
    prevProps.control === nextProps.control &&
    prevProps.className === nextProps.className &&
    prevProps.onRemove === nextProps.onRemove
  );
});