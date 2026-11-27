// Removes personal details from a question before it reaches the AI model.
// Regex based, so it catches common formats only; it is a safety net, not a guarantee.

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+/gu;
// Turkish mobile and landline numbers, with or without +90 / 0 and separators.
const PHONE = /(?<!\d)(\+?90[\s-]?)?\(?0?[2-5]\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/g;
// Student and ID numbers: 8-11 digits in a row. Course codes have 3 digits, so they stay.
const LONG_NUMBER = /(?<!\d)\d{8,11}(?!\d)/g;
// "Adım Ayşe Yılmaz", "my name is John Smith": the capitalised words after the phrase.
const SELF_INTRO = /(\b(?:benim adım|adım|ismim|benim ismim|my name is|this is)\s+)(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+){0,2})/giu;

export const PLACEHOLDER = {
  name: '[name]',
  email: '[email]',
  phone: '[phone]',
  number: '[number]',
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Each word of the names, at least 2 letters, matched as a whole word in any case. */
function namePattern(names: string[]): RegExp | null {
  const words = [...new Set(names.flatMap((name) => name.split(/\s+/)).filter((word) => word.length >= 2))];
  if (words.length === 0) return null;
  return new RegExp(`(?<!\\p{L})(${words.map(escape).join('|')})(?!\\p{L})`, 'giu');
}

export function deidentify(text: string, names: string[] = []): string {
  let result = text
    .replace(EMAIL, PLACEHOLDER.email)
    .replace(PHONE, PLACEHOLDER.phone)
    .replace(LONG_NUMBER, PLACEHOLDER.number)
    .replace(SELF_INTRO, (_match, intro: string) => `${intro}${PLACEHOLDER.name}`);
  const pattern = namePattern(names);
  if (pattern) result = result.replace(pattern, PLACEHOLDER.name);
  return result;
}
