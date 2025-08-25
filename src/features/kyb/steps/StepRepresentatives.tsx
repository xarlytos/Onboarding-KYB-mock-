import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFieldArray, Control, useWatch } from 'react-hook-form';
import { Plus, Users } from 'lucide-react';
import { FormSection } from '@/components/FormSection';
import { RepresentativeRow } from '@/features/kyb/components/RepresentativeRow';
import type { KybDraft, Representative } from '@/features/kyb/schemas/kyb';

interface StepRepresentativesProps {
  control: Control<KybDraft>;
}

export const StepRepresentatives: React.FC<StepRepresentativesProps> = ({ control }) => {
  const { t } = useTranslation();

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'representatives',
  });

  const addRepresentative = () => {
    const newRepresentative: Representative = {
      fullName: '',
      idType: 'DNI',
      idNumber: '',
      country: 'ES', // Default to Spain
      role: '',
      ownershipPct: 0,
    };
    append(newRepresentative);
  };

  // Calculate total ownership using useWatch
  const representatives = useWatch({
    control,
    name: 'representatives',
    defaultValue: []
  }) || [];
  
  const totalOwnership = representatives.reduce((sum: number, rep: Representative) => {
    const ownership = typeof rep.ownershipPct === 'number' ? rep.ownershipPct : 0;
    return sum + ownership;
  }, 0);

  return (
    <FormSection
      title={t('kyb.representatives.title')}
      description={t('kyb.representatives.description')}
    >
      <div className="space-y-6">
        {/* Add Representative Button */}
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={addRepresentative}
            className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 focus-ring"
          >
            <Plus size={16} className="mr-2" />
            {t('kyb.representatives.addRepresentative')}
          </button>

          {/* Ownership Summary */}
          {representatives.length > 0 && (
            <div className="text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                {t('kyb.representatives.ownershipTotal', { total: totalOwnership.toFixed(1) })}
              </span>
              {totalOwnership > 100 && (
                <span className="ml-2 text-error-600 dark:text-error-400">
                  {t('kyb.representatives.ownershipExceeded')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Representatives List */}
        {fields.length > 0 ? (
          <div className="space-y-4">
            {/* Header - only visible on larger screens */}
            <div className="hidden md:grid grid-cols-6 gap-4 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <div className="col-span-2">{t('kyb.representatives.fullName')}</div>
              <div>{t('kyb.representatives.idType')}</div>
              <div>{t('kyb.representatives.idNumber')}</div>
              <div>{t('kyb.representatives.role')}</div>
              <div>{t('kyb.representatives.ownership')} / {t('kyb.representatives.actions')}</div>
            </div>

            {fields.map((field, index) => (
              <RepresentativeRow
                key={field.id}
                index={index}
                control={control}
                onRemove={() => remove(index)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
              {t('kyb.representatives.noRepresentatives')}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Get started by adding your first legal representative.
            </p>
          </div>
        )}
      </div>
    </FormSection>
  );
};