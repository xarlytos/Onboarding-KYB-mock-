import { validateSpanishId } from './cif';

const IBAN_LENGTHS: Record<string, number> = {
  AD: 24, AE: 23, AT: 20, AZ: 28, BA: 20, BE: 16,
  BG: 22, BH: 22, BR: 29, CH: 21, CR: 22, CY: 28,
  CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, ES: 24,
  FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23,
  GL: 18, GR: 27, GT: 28, HR: 21, HU: 28, IE: 22,
  IL: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20,
  LB: 28, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27,
  MD: 24, ME: 22, MK: 19, MR: 27, MT: 31, MU: 30,
  NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25,
  QA: 29, RO: 24, RS: 22, SA: 24, SE: 24, SI: 19,
  SK: 24, SM: 27, TN: 24, TR: 26, UA: 29, VA: 22,
  VG: 24, XK: 20
};

function mod97(iban: string): number {
  let remainder = iban
    .split('')
    .map(v => isNaN(parseInt(v)) ? (v.charCodeAt(0) - 55).toString() : v)
    .join('');
  
  while (remainder.length > 2) {
    const block = remainder.slice(0, 9);
    remainder = (parseInt(block, 10) % 97).toString() + remainder.slice(block.length);
  }
  
  return parseInt(remainder, 10);
}

export function validateIBAN(iban: string): boolean {
  const cleaned = iban.replace(/\s/g, '').toUpperCase();
  
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(cleaned)) {
    return false;
  }
  
  const countryCode = cleaned.slice(0, 2);
  const expectedLength = IBAN_LENGTHS[countryCode];
  
  if (!expectedLength || cleaned.length !== expectedLength) {
    return false;
  }
  
  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);
  return mod97(rearranged) === 1;
}

export function validatePassport(passport: string): boolean {
  const cleaned = passport.replace(/\s/g, '').toUpperCase();
  
  if (cleaned.length < 6 || cleaned.length > 20) {
    return false;
  }
  
  if (!/^[A-Z0-9]+$/.test(cleaned)) {
    return false;
  }
  
  return true;
}

export function validateEUDocumentId(id: string, country: string): boolean {
  const cleaned = id.replace(/[\s-]/g, '').toUpperCase();
  
  const patterns: Record<string, RegExp> = {
    DE: /^[0-9A-Z]{9}$/,
    FR: /^[0-9]{12}$/,
    IT: /^[A-Z]{2}[0-9]{7}[A-Z]$/,
    PT: /^[0-9]{8}$/,
    NL: /^[A-Z]{2}[A-Z0-9]{6}[0-9]$/,
    BE: /^[0-9]{2}[0-9]{2}[0-9]{2}[0-9]{3}[0-9]{2}$/,
    GB: /^[A-Z]{2}[0-9]{6}[A-Z]?$/,
    IE: /^[0-9]{7}[A-Z]{1,2}$/,
    AT: /^[A-Z][0-9]{7}$/,
    PL: /^[A-Z]{3}[0-9]{6}$/,
    SE: /^[0-9]{8}$/,
    DK: /^[0-9]{10}$/,
    FI: /^[0-9]{6}[-+A][0-9]{3}[0-9A-Z]$/,
    GR: /^[A-Z]{2}[0-9]{6}$/,
    RO: /^[0-9]{2}[0-9]{2}[0-9]{2}[0-9]{6}$/,
    CZ: /^[0-9]{9,10}$/,
    HU: /^[0-9]{6}[A-Z]{2}$/,
    BG: /^[0-9]{10}$/,
    HR: /^[0-9]{11}$/,
    SK: /^[0-9]{2}[0-9]{2}[0-9]{2}[0-9]{4}$/,
    SI: /^[0-9]{13}$/,
    EE: /^[0-9]{11}$/,
    LV: /^[0-9]{6}-[0-9]{5}$/,
    LT: /^[0-9]{11}$/,
    LU: /^[0-9]{13}$/,
    MT: /^[0-9]{7}[A-Z]$/,
    CY: /^[A-Z][0-9]{6}$/
  };
  
  const pattern = patterns[country];
  return pattern ? pattern.test(cleaned) : false;
}

export function validateTaxId(taxId: string, country: string): boolean {
  const cleaned = taxId.replace(/[\s-]/g, '').toUpperCase();
  
  if (country === 'ES') {
    // Para España, aceptamos CIF, NIF o NIE
    return validateSpanishId(cleaned, 'CIF') || 
           validateSpanishId(cleaned, 'DNI') || 
           validateSpanishId(cleaned, 'NIE');
  }
  
  const patterns: Record<string, RegExp> = {
    DE: /^(DE)?[0-9]{9}$/,
    FR: /^(FR)?[0-9A-Z]{2}[0-9]{9}$/,
    IT: /^(IT)?[0-9]{11}$/,
    GB: /^(GB)?([0-9]{9}([0-9]{3})?|[A-Z]{2}[0-9]{3})$/,
    NL: /^(NL)?[0-9]{9}B[0-9]{2}$/,
    BE: /^(BE)?0[0-9]{9}$/,
    AT: /^(ATU)?[0-9]{8}$/,
    PL: /^(PL)?[0-9]{10}$/,
    SE: /^(SE)?[0-9]{12}$/,
    DK: /^(DK)?[0-9]{8}$/,
    FI: /^(FI)?[0-9]{8}$/,
    PT: /^(PT)?[0-9]{9}$/,
    IE: /^(IE)?[0-9]S[0-9]{5}[A-Z]$/,
    GR: /^(EL|GR)?[0-9]{9}$/,
    CZ: /^(CZ)?[0-9]{8,10}$/,
    RO: /^(RO)?[0-9]{2,10}$/,
    HU: /^(HU)?[0-9]{8}$/,
    BG: /^(BG)?[0-9]{9,10}$/,
    SK: /^(SK)?[0-9]{10}$/,
    SI: /^(SI)?[0-9]{8}$/,
    HR: /^(HR)?[0-9]{11}$/,
    EE: /^(EE)?[0-9]{9}$/,
    LV: /^(LV)?[0-9]{11}$/,
    LT: /^(LT)?([0-9]{9}|[0-9]{12})$/,
    LU: /^(LU)?[0-9]{8}$/,
    MT: /^(MT)?[0-9]{8}$/,
    CY: /^(CY)?[0-9]{8}[A-Z]$/
  };
  
  const pattern = patterns[country];
  return pattern ? pattern.test(cleaned) : false;
}

export function validatePostalCode(postalCode: string, country: string): boolean {
  const cleaned = postalCode.replace(/\s/g, '').toUpperCase();
  
  const patterns: Record<string, RegExp> = {
    ES: /^[0-9]{5}$/,
    US: /^[0-9]{5}(-[0-9]{4})?$/,
    CA: /^[A-Z][0-9][A-Z]\s?[0-9][A-Z][0-9]$/,
    GB: /^[A-Z]{1,2}[0-9][0-9A-Z]?\s?[0-9][A-Z]{2}$/,
    DE: /^[0-9]{5}$/,
    FR: /^[0-9]{5}$/,
    IT: /^[0-9]{5}$/,
    NL: /^[0-9]{4}[A-Z]{2}$/,
    BE: /^[0-9]{4}$/,
    AT: /^[0-9]{4}$/,
    CH: /^[0-9]{4}$/,
    PT: /^[0-9]{4}-[0-9]{3}$/,
    SE: /^[0-9]{3}\s?[0-9]{2}$/,
    NO: /^[0-9]{4}$/,
    DK: /^[0-9]{4}$/,
    FI: /^[0-9]{5}$/,
    PL: /^[0-9]{2}-[0-9]{3}$/,
    CZ: /^[0-9]{3}\s?[0-9]{2}$/,
    HU: /^[0-9]{4}$/,
    RO: /^[0-9]{6}$/,
    GR: /^[0-9]{3}\s?[0-9]{2}$/,
    IE: /^[A-Z0-9]{3}\s?[A-Z0-9]{4}$/,
    AU: /^[0-9]{4}$/,
    JP: /^[0-9]{3}-[0-9]{4}$/,
    CN: /^[0-9]{6}$/,
    IN: /^[0-9]{6}$/,
    BR: /^[0-9]{5}-[0-9]{3}$/,
    MX: /^[0-9]{5}$/,
    AR: /^[A-Z][0-9]{4}[A-Z]{3}$/,
    ZA: /^[0-9]{4}$/,
    RU: /^[0-9]{6}$/
  };
  
  const pattern = patterns[country];
  return pattern ? pattern.test(cleaned) : true;
}

export function getDocumentTypes(country: string): string[] {
  const documentTypes: Record<string, string[]> = {
    ES: ['DNI', 'NIE', 'Passport'],
    DE: ['Personalausweis', 'Reisepass'],
    FR: ['Carte d\'identité', 'Passeport'],
    IT: ['Carta d\'identità', 'Passaporto'],
    GB: ['Passport', 'Driving License'],
    US: ['Passport', 'Driver License', 'State ID'],
    DEFAULT: ['Passport', 'National ID']
  };
  
  return documentTypes[country] || documentTypes.DEFAULT;
}

export function validateDocument(
  documentId: string,
  documentType: string,
  country: string
): boolean {
  if (documentType === 'Passport' || documentType === 'Passeport' || 
      documentType === 'Reisepass' || documentType === 'Passaporto') {
    return validatePassport(documentId);
  }
  
  if (country === 'ES') {
    if (documentType === 'DNI' || documentType === 'NIE') {
      return validateSpanishId(documentId, documentType);
    }
  }
  
  return validateEUDocumentId(documentId, country);
}