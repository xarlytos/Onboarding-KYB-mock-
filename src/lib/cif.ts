// Validación básica de CIF/NIF español
export const validateCIF = (cif: string): boolean => {
  if (!cif || cif.length !== 9) return false;

  const cifRegex = /^[ABCDEFGHJNPQRSUVW]\d{7}[\dA-J]$/;
  if (!cifRegex.test(cif.toUpperCase())) return false;

  const letter = cif.charAt(0).toUpperCase();
  const numbers = cif.substring(1, 8);
  const control = cif.charAt(8).toUpperCase();

  // Cálculo del dígito de control
  let sum = 0;
  for (let i = 0; i < numbers.length; i++) {
    let digit = parseInt(numbers.charAt(i));
    if (i % 2 === 0) { // posiciones impares (0, 2, 4, 6) se multiplican por 2
      digit *= 2;
      if (digit > 9) {
        digit = Math.floor(digit / 10) + (digit % 10);
      }
    }
    sum += digit;
  }

  const controlDigit = (10 - (sum % 10)) % 10;
  const controlLetter = 'JABCDEFGHI'.charAt(controlDigit);

  // Algunos CIFs usan dígito, otros letra
  const expectedControl = ['N', 'P', 'Q', 'R', 'S', 'W'].includes(letter) 
    ? controlLetter 
    : controlDigit.toString();

  return control === expectedControl;
};

export const validateNIF = (nif: string): boolean => {
  if (!nif || nif.length !== 9) return false;

  const nifRegex = /^\d{8}[TRWAGMYFPDXBNJZSQVHLCKE]$/;
  if (!nifRegex.test(nif.toUpperCase())) return false;

  const numbers = nif.substring(0, 8);
  const letter = nif.charAt(8).toUpperCase();
  const expectedLetter = 'TRWAGMYFPDXBNJZSQVHLCKE'.charAt(parseInt(numbers) % 23);

  return letter === expectedLetter;
};

export const validateNIE = (nie: string): boolean => {
  if (!nie || nie.length !== 9) return false;

  const nieRegex = /^[XYZ]\d{7}[TRWAGMYFPDXBNJZSQVHLCKE]$/;
  if (!nieRegex.test(nie.toUpperCase())) return false;

  const firstChar = nie.charAt(0).toUpperCase();
  const numbers = nie.substring(1, 8);
  const letter = nie.charAt(8).toUpperCase();

  // Convertir primera letra a número
  const firstDigit = firstChar === 'X' ? '0' : firstChar === 'Y' ? '1' : '2';
  const fullNumber = firstDigit + numbers;
  
  const expectedLetter = 'TRWAGMYFPDXBNJZSQVHLCKE'.charAt(parseInt(fullNumber) % 23);

  return letter === expectedLetter;
};

export const validateSpanishId = (id: string, type: 'CIF' | 'DNI' | 'NIE'): boolean => {
  switch (type) {
    case 'CIF':
      return validateCIF(id);
    case 'DNI':
      return validateNIF(id);
    case 'NIE':
      return validateNIE(id);
    default:
      return false;
  }
};

export const formatSpanishId = (id: string): string => {
  return id.toUpperCase().replace(/\s/g, '');
};