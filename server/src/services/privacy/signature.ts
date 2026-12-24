import { normalize } from '../ai/textMatch';
import { deidentify } from './deidentify';

// Removes signature blocks (name, title, contact lines) from announcement text before it reaches the AI.
// Cautious on purpose: a block is cut only when everything after its first line looks like a signature.

const MAX_LINES = 8;
// Lines below are matched after normalisation: lowercase, no Turkish diacritics.
const CLOSING =
  /^(?:saygilarimizla|saygilarimla|saygilar(?:imi sunarim)?|sevgi(?:ler)?(?: ve saygilar)?(?:imla|le)?|(?:hepinize )?iyi (?:calismalar|gunler|dersler|haftalar|tatiller)(?: dilerim| dileriz)?|kolay gelsin|(?:best|kind|warm)(?: regards| wishes)?|regards|sincerely(?: yours)?|cheers|many thanks|thanks|thank you)\s*[,.!:;]*/;
const TITLE = /^(?:prof|doc|dr|yrd\. ?doc|ars\. ?gor|ogr\. ?gor|assoc\. ?prof|asst\. ?prof|assist\. ?prof)\b\.?/;
const CONTACT = /@|www\.|https?:|\b(?:tel|phone|gsm|office|ofis|oda|dahili|ext|e-?mail|e-?posta)\b/;
// A full stop after a title or an initial does not make a line a sentence.
const ABBREVIATION = /\b(?:prof|doc|dr|yrd|ars|gor|ogr|assoc|asst|assist|ph\.?d|msc|bsc|[a-z])\./g;

/** A short line that is a name, title, department or contact detail, not a sentence or a fact. */
function signatureLike(line: string): boolean {
  const text = normalize(line.trim());
  if (!text) return true;
  if (text.length > 80) return false;
  if (CONTACT.test(text)) return true;
  // Dates, times and room numbers belong to the announcement.
  if (/\d/.test(text) || text.split(/\s+/).length > 8) return false;
  return !/[.?!]/.test(text.replace(ABBREVIATION, ''));
}

/** A closing line, optionally with the name after a comma on the same line. */
function isClosing(line: string): boolean {
  const text = normalize(line.trim());
  const match = text.match(CLOSING);
  if (!match) return false;
  const rest = text.slice(match[0].length).trim();
  return !rest || (/[,]\s*$/.test(match[0]) && signatureLike(rest) && rest.split(/\s+/).length <= 5);
}

function startsSignature(lines: string[], index: number): boolean {
  const line = lines[index].trim();
  const after = lines.slice(index + 1).filter((item) => item.trim());
  if (after.length > MAX_LINES || !after.every(signatureLike)) return false;
  if (line === '--' || isClosing(line)) return true;
  // A trailing "Dr. Name" block, not a sentence that mentions a doctor.
  return TITLE.test(normalize(line)) && /\p{Lu}\p{L}+\s*$|,/u.test(line) && signatureLike(line);
}

export function stripSignature(text: string): string {
  const lines = text.split('\n');
  const cut = lines.findIndex((_, index) => startsSignature(lines, index));
  return cut === -1 ? text : lines.slice(0, cut).join('\n').trimEnd();
}

/** The form of an announcement that may be sent to the AI. The text shown to students is not changed. */
export const announcementForAi = (text: string) => deidentify(stripSignature(text));
