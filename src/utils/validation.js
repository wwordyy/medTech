const LETTERS_ONLY = /^[а-яёА-ЯЁa-zA-Z\s\-]*$/;
export function onlyLetters(value) {
  if (value == null || value === '') return true;
  return LETTERS_ONLY.test(String(value));
}

export function filterLettersOnly(value) {
  if (value == null) return '';
  return String(value).replace(/[^а-яёА-ЯЁa-zA-Z\s\-]/g, '');
}
export function validPhone(value) {
  if (value == null || value === '') return true;
  return /^\+7\d{10}$/.test(String(value).replace(/\s/g, ''));
}

export function filterPhone(value) {
  if (value == null) return '';
  const s = String(value).replace(/\s/g, '');
  if (s.startsWith('+7')) {
    const digits = s.slice(2).replace(/\D/g, '').slice(0, 10);
    return '+7' + digits;
  }
  if (s.startsWith('8') && s.length <= 11) {
    const digits = s.replace(/\D/g, '').slice(0, 11);
    if (digits.length > 0) return '+7' + digits.slice(1).slice(0, 10);
  }
  if (s.startsWith('7') && s.length <= 11) {
    const digits = s.replace(/\D/g, '').slice(0, 11);
    if (digits.length > 0) return '+7' + digits.slice(1).slice(0, 10);
  }
  const digits = s.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 0) return '';
  return '+7' + digits;
}
export function validRequisites(value) {
  if (value == null || value === '') return true;
  return /^\d{16}$/.test(String(value).replace(/\s/g, ''));
}

export function filterRequisites(value) {
  if (value == null) return '';
  return String(value).replace(/\D/g, '').slice(0, 16);
}
export function validEmail(value) {
  if (value == null || value === '') return false;
  const s = String(value).trim();
  return s.includes('@') && s.length >= 3 && s.indexOf('@') > 0 && s.indexOf('@') < s.length - 1;
}
