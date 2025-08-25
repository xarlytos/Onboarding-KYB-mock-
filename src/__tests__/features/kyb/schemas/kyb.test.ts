import { describe, it, expect } from 'vitest';
import { CompanySchema, RepresentativeSchema, KybDraftSchema } from '@/features/kyb/schemas/kyb';

describe('KYB schemas', () => {
  describe('CompanySchema', () => {
    it('should validate correct company data', () => {
      const validCompany = {
        name: 'Test Company S.L.',
        taxId: 'B12345674',
        country: 'ES',
        address: 'Calle Test, 123, 28001 Madrid, España',
      };

      const result = CompanySchema.safeParse(validCompany);
      expect(result.success).toBe(true);
    });

    it('should reject invalid company data', () => {
      const invalidCompany = {
        name: '',
        taxId: 'invalid',
        country: '',
        address: 'short',
      };

      const result = CompanySchema.safeParse(invalidCompany);
      expect(result.success).toBe(false);
    });
  });

  describe('RepresentativeSchema', () => {
    it('should validate correct representative data', () => {
      const validRep = {
        fullName: 'John Doe',
        idType: 'DNI' as const,
        idNumber: '12345678Z',
        role: 'CEO',
        ownershipPct: 50,
      };

      const result = RepresentativeSchema.safeParse(validRep);
      expect(result.success).toBe(true);
    });

    it('should reject invalid ownership percentage', () => {
      const invalidRep = {
        fullName: 'John Doe',
        idType: 'DNI' as const,
        idNumber: '12345678Z',
        role: 'CEO',
        ownershipPct: 150, // Invalid: > 100
      };

      const result = RepresentativeSchema.safeParse(invalidRep);
      expect(result.success).toBe(false);
    });
  });

  describe('KybDraftSchema', () => {
    it('should validate complete KYB draft', () => {
      const validDraft = {
        company: {
          name: 'Test Company S.L.',
          taxId: 'B12345674',
          country: 'ES',
          address: 'Calle Test, 123, 28001 Madrid, España',
        },
        representatives: [
          {
            fullName: 'John Doe',
            idType: 'DNI' as const,
            idNumber: '12345678Z',
            role: 'CEO',
            ownershipPct: 100,
          },
        ],
        documents: [
          {
            type: 'articles_of_incorporation',
            name: 'test.pdf',
            size: 1000000,
          },
        ],
        status: 'draft' as const,
      };

      const result = KybDraftSchema.safeParse(validDraft);
      expect(result.success).toBe(true);
    });

    it('should reject draft with ownership > 100%', () => {
      const invalidDraft = {
        company: {
          name: 'Test Company S.L.',
          taxId: 'B12345674',
          country: 'ES',
          address: 'Calle Test, 123, 28001 Madrid, España',
        },
        representatives: [
          {
            fullName: 'John Doe',
            idType: 'DNI' as const,
            idNumber: '12345678Z',
            role: 'CEO',
            ownershipPct: 60,
          },
          {
            fullName: 'Jane Doe',
            idType: 'DNI' as const,
            idNumber: '87654321X',
            role: 'CFO',
            ownershipPct: 60, // Total = 120% > 100%
          },
        ],
        documents: [
          {
            type: 'articles_of_incorporation',
            name: 'test.pdf',
            size: 1000000,
          },
        ],
        status: 'draft' as const,
      };

      const result = KybDraftSchema.safeParse(invalidDraft);
      expect(result.success).toBe(false);
    });
  });
});