import { normalize } from '../ai/textMatch';

// "Ahmet Yılmaz'ın notu", "John Smith's grade", "John Smith got 45": another person's name with a grade.
// Narrow on purpose (two capitalised words plus a grade form), so course names are not caught.
const NAME = String.raw`(\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+)`;
const PATTERNS = [
  new RegExp(String.raw`${NAME}['’]n?[ıiuü]n\s+(?:[\p{L}]+\s+){0,2}?(?:notu|notları|puanı|harf notu)`, 'u'),
  new RegExp(String.raw`${NAME}['’]s\s+(?:\p{Ll}+\s+){0,2}?(?:grade|grades|score|mark|marks|gpa)\b`, 'u'),
  new RegExp(String.raw`${NAME}\s+(?:got|scored|received)\s+(?:an?\s+)?(?:\d{1,3}\b|(?:AA|BA|BB|CB|CC|DC|DD|FD|FF|A|B|C|D|F)\b)`, 'u'),
];

/** The other person's name, or null. The student's own name does not count. */
export function thirdPartyWithGrade(text: string, ownName = ''): string | null {
  const own = new Set(normalize(ownName).split(/\s+/).filter(Boolean));
  for (const pattern of PATTERNS) {
    const name = text.match(pattern)?.[1];
    if (name && !normalize(name).split(/\s+/).some((word) => own.has(word))) return name;
  }
  return null;
}
