// Turns what a person types (98210 12345, 098210-12345, +91 98210 12345) into +919821012345.
// Returns null when it is not an Indian mobile number.
export function parseMobile(text: string): string | null {
  const digits = text.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.length === 11 && digits.startsWith('0') ? digits.slice(1) : digits;
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

// +919821012345 as +91 98210 12345
export const formatMobile = (phone: string) => phone.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');

// Outside India the number is written with its country code, like +44 7700 900123
export function parseMobileFor(text: string, inIndia: boolean): string | null {
  if (inIndia) return parseMobile(text);
  const digits = text.replace(/\D/g, '');
  return text.trim().startsWith('+') && digits.length >= 10 && digits.length <= 15 ? `+${digits}` : null;
}
