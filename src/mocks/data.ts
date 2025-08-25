import type { KybDraft, Company, Representative, DocItem } from '@/features/kyb/schemas/kyb';

export const mockData = {
  emptyDraft: {
    company: {
      name: '',
      taxId: '',
      country: '',
      address: '',
    } as Company,
    representatives: [] as Representative[],
    documents: [] as DocItem[],
    status: 'draft' as const,
  } as KybDraft,

  sampleCompany: {
    name: 'Innovatech Solutions S.L.',
    taxId: 'B12345678',
    country: 'ES',
    address: 'Calle Gran Vía, 123, 28013 Madrid, España',
  } as Company,

  sampleRepresentatives: [
    {
      fullName: 'María García López',
      idType: 'DNI' as const,
      idNumber: '12345678Z',
      role: 'CEO',
      ownershipPct: 60,
    },
    {
      fullName: 'Carlos Martín Ruiz',
      idType: 'DNI' as const,
      idNumber: '87654321A',
      role: 'CTO',
      ownershipPct: 40,
    },
  ] as Representative[],

  sampleDocuments: [
    {
      type: 'articles_of_incorporation',
      name: 'Escritura_Constitucion.pdf',
      size: 1024000,
      hash: 'abc123...',
    },
    {
      type: 'tax_certificate',
      name: 'Certificado_Hacienda.pdf',
      size: 512000,
      hash: 'def456...',
    },
  ] as DocItem[],

  countries: [
    { code: 'ES', name: 'España' },
    { code: 'FR', name: 'Francia' },
    { code: 'DE', name: 'Alemania' },
    { code: 'IT', name: 'Italia' },
    { code: 'PT', name: 'Portugal' },
    { code: 'UK', name: 'Reino Unido' },
    { code: 'US', name: 'Estados Unidos' },
  ],

  documentTypes: [
    { value: 'articles_of_incorporation', label: 'Escritura de Constitución' },
    { value: 'tax_certificate', label: 'Certificado de Hacienda' },
    { value: 'bank_statement', label: 'Extracto Bancario' },
    { value: 'power_of_attorney', label: 'Poder de Representación' },
    { value: 'id_document', label: 'Documento de Identidad' },
    { value: 'proof_of_address', label: 'Comprobante de Domicilio' },
  ],
};