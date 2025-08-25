import { describe, it, expect } from 'vitest';
import { validateCIF, validateNIF, validateNIE, validateSpanishId, formatSpanishId } from '@/lib/cif';

describe('CIF validation', () => {
  it('should validate correct CIF format', () => {
    expect(validateCIF('B12345674')).toBe(true);
    expect(validateCIF('A28017895')).toBe(true);
  });

  it('should reject invalid CIF format', () => {
    expect(validateCIF('B1234567X')).toBe(false);
    expect(validateCIF('12345678A')).toBe(false);
    expect(validateCIF('')).toBe(false);
  });
});

describe('NIF validation', () => {
  it('should validate correct NIF format', () => {
    expect(validateNIF('12345678Z')).toBe(true);
    expect(validateNIF('87654321X')).toBe(true);
  });

  it('should reject invalid NIF format', () => {
    expect(validateNIF('12345678A')).toBe(false);
    expect(validateNIF('1234567Z')).toBe(false);
    expect(validateNIF('')).toBe(false);
  });
});

describe('NIE validation', () => {
  it('should validate correct NIE format', () => {
    expect(validateNIE('X1234567L')).toBe(true);
    expect(validateNIE('Y7654321X')).toBe(true);
  });

  it('should reject invalid NIE format', () => {
    expect(validateNIE('X1234567A')).toBe(false);
    expect(validateNIE('A1234567L')).toBe(false);
    expect(validateNIE('')).toBe(false);
  });
});

describe('Spanish ID validation', () => {
  it('should validate based on type', () => {
    expect(validateSpanishId('B12345674', 'CIF')).toBe(true);
    expect(validateSpanishId('12345678Z', 'DNI')).toBe(true);
    expect(validateSpanishId('X1234567L', 'NIE')).toBe(true);
  });

  it('should format ID correctly', () => {
    expect(formatSpanishId('b12345674')).toBe('B12345674');
    expect(formatSpanishId('12345678 z')).toBe('12345678Z');
  });
});