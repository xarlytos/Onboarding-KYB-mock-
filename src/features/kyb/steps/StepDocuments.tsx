import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useController, Control } from 'react-hook-form';
import { FileText } from 'lucide-react';
import { FormSection } from '@/components/FormSection';
import { FileDropzone, FileWithProgress } from '@/components/FileDropzone';
import { DocItem as DocItemComponent } from '@/features/kyb/components/DocItem';
import { kybApi } from '@/features/kyb/services/kybMock';
import type { KybDraft, DocItem } from '@/features/kyb/schemas/kyb';

interface StepDocumentsProps {
  control: Control<KybDraft>;
}

export const StepDocuments: React.FC<StepDocumentsProps> = ({ control }) => {
  const { t } = useTranslation();
  const [uploadFiles, setUploadFiles] = useState<FileWithProgress[]>([]);

  const {
    field: documentsField,
    fieldState: documentsState,
  } = useController({
    name: 'documents',
    control,
  });

  const handleFileUpload = async (file: File) => {
    try {
      const result = await kybApi.uploadFile(file);
      
      // Add to documents list
      const newDoc: DocItem = {
        type: 'general', // Default type, can be changed later
        name: file.name,
        size: file.size,
        fileId: result.fileId,
        hash: 'calculating...', // Will be updated after hashing
      };

      const updatedDocs = [...(documentsField.value || []), newDoc];
      documentsField.onChange(updatedDocs);

      return result;
    } catch (error) {
      throw error;
    }
  };

  const handleFileRemove = (index: number) => {
    const updatedDocs = documentsField.value.filter((_: any, i: number) => i !== index);
    documentsField.onChange(updatedDocs);
  };

  return (
    <FormSection
      title={t('kyb.documents.title')}
      description={t('kyb.documents.description')}
      error={documentsState.error?.message}
    >
      <div className="space-y-6">
        {/* File Upload */}
        <FileDropzone
          files={uploadFiles}
          onFilesChange={setUploadFiles}
          onFileUpload={handleFileUpload}
          maxFiles={10}
        />

        {/* Uploaded Documents */}
        {documentsField.value && documentsField.value.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Uploaded Documents ({documentsField.value.length})
            </h4>
            <div className="space-y-3">
              {documentsField.value.map((doc: DocItem, index: number) => (
                <DocItemComponent
                  key={`${doc.name}-${index}`}
                  document={doc}
                  onRemove={() => handleFileRemove(index)}
                />
              ))}
            </div>
          </div>
        )}

        {/* No Documents State */}
        {(!documentsField.value || documentsField.value.length === 0) && uploadFiles.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
              {t('kyb.documents.noDocuments')}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Upload your first document to get started.
            </p>
          </div>
        )}
      </div>
    </FormSection>
  );
};