import { z } from 'zod';
import { validateSpanishId } from '@/lib/cif';
import {
  validateIBAN,
  validateDocument,
  validateTaxId,
  validatePostalCode,
  getDocumentTypes
} from '@/lib/validators';

// Base schemas
export const CompanySchema = z.object({
  name: z.string().min(1, 'Company name is required').max(200, 'Company name is too long'),
  taxId: z.string()
    .min(1, 'Tax ID is required'),
  country: z.string().min(1, 'Country is required'),
  address: z.string()
    .min(10, 'Address must be at least 10 characters')
    .max(500, 'Address is too long'),
  postalCode: z.string().min(1, 'Postal code is required').optional(),
  iban: z.string().optional(),
}).superRefine((data, ctx) => {
  // Validate Tax ID based on country
  const cleanedTaxId = data.taxId.replace(/\s/g, '').toUpperCase();
  if (!validateTaxId(cleanedTaxId, data.country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['taxId'],
      message: `Invalid tax ID format for ${data.country}`
    });
  }
  
  // Validate postal code if provided
  if (data.postalCode && !validatePostalCode(data.postalCode, data.country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['postalCode'],
      message: `Invalid postal code format for ${data.country}`
    });
  }
  
  // Validate IBAN if provided
  if (data.iban && !validateIBAN(data.iban)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['iban'],
      message: 'Invalid IBAN format'
    });
  }
});

export const RepresentativeSchema = z.object({
  fullName: z.string()
    .min(1, 'Full name is required')
    .max(100, 'Name is too long'),
  idType: z.string().min(1, 'ID type is required'),
  idNumber: z.string()
    .min(1, 'ID number is required'),
  country: z.string().min(1, 'Country is required'),
  role: z.string().min(1, 'Role is required').max(50, 'Role is too long'),
  ownershipPct: z.number()
    .min(0, 'Ownership must be 0 or more')
    .max(100, 'Ownership cannot exceed 100%')
    .optional(),
}).superRefine((data, ctx) => {
  const cleaned = data.idNumber.replace(/\s/g, '').toUpperCase();
  
  // Validate document based on type and country
  if (!validateDocument(cleaned, data.idType, data.country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['idNumber'],
      message: `Invalid ${data.idType} format for ${data.country}`
    });
  }
});

export const DocItemSchema = z.object({
  type: z.string().min(1, 'Document type is required'),
  name: z.string().min(1, 'Document name is required'),
  size: z.number().positive('File size must be positive'),
  hash: z.string().optional(),
  fileId: z.string().optional(),
});

// Main KYB schema
export const KybDraftSchema = z.object({
  company: CompanySchema,
  representatives: z.array(RepresentativeSchema)
    .min(1, 'At least one representative is required')
    .refine((reps) => {
      const totalOwnership = reps
        .filter(rep => typeof rep.ownershipPct === 'number')
        .reduce((sum, rep) => sum + (rep.ownershipPct || 0), 0);
      return totalOwnership <= 100;
    }, 'Total ownership cannot exceed 100%'),
  documents: z.array(DocItemSchema)
    .min(1, 'At least one document is required'),
  status: z.enum(['draft', 'pending', 'needs_more_info', 'approved', 'rejected']),
});

// Step-specific schemas for validation
export const Step1Schema = z.object({
  company: CompanySchema,
});

export const Step2Schema = z.object({
  representatives: KybDraftSchema.shape.representatives,
});

export const Step3Schema = z.object({
  documents: KybDraftSchema.shape.documents,
});

// Types
export type Company = z.infer<typeof CompanySchema>;
export type Representative = z.infer<typeof RepresentativeSchema>;
export type DocItem = z.infer<typeof DocItemSchema>;
export type KybDraft = z.infer<typeof KybDraftSchema>;
export type KybStatus = KybDraft['status'];

// Validation helpers
export const validateStep = (step: number, data: any) => {
  switch (step) {
    case 1:
      return Step1Schema.safeParse(data);
    case 2:
      return Step2Schema.safeParse(data);
    case 3:
      return Step3Schema.safeParse(data);
    default:
      return { success: false, error: { issues: [{ message: 'Invalid step' }] } };
  }
};