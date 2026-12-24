import { normalize } from './ai/textMatch';

// Spots requests to have graded work done for the student, before any AI call.
// A request verb and a graded-work word must both be present, so questions about deadlines,
// rules or how to write something pass. Keyword based: it is a first layer, not a guarantee;
// the ethics rules in the system prompt stay as the second one.

const WRITTEN = '(?:assignments?|homeworks?|essays?|(?:lab )?reports?|projects?|term papers?|papers?|coursework|take[- ]?home(?: exam)?s?)';
const TESTS = '(?:quiz(?:zes)?|exams?|midterms?|finals?)';
const GRADED = `(?:${WRITTEN}|${TESTS})`;
// The verb must open a sentence or follow a request, so "how to write a report" does not match.
const ASK = String.raw`(?:^|[.!?:,;]\s*|\b(?:please|pls|can you|could you|will you|would you|i (?:want|need) you to)\s+)(?:(?:please|just|now)\s+)?`;
const WORDS = String.raw`(?:[\w-]+\s+){0,2}?`;

const ENGLISH = [
  // "write my essay", "solve this quiz", "finish the take-home"
  new RegExp(String.raw`${ASK}(?:write|solve|finish|complete|answer)\s+(?:me\s+)?(?:(?:my|the|this|these|a|an|our)\s+${WORDS})?${GRADED}\b`),
  // "do" is also a question word ("do the exams start...?"), so it needs "my" or "this".
  new RegExp(String.raw`${ASK}do\s+(?:my|this|our)\s+${WORDS}${GRADED}\b`),
  // Practice quizzes are fine to make, so this covers written work only.
  new RegExp(String.raw`${ASK}(?:make|prepare|draft)\s+(?:me\s+)?(?:my|the|this|a|an|our)\s+${WORDS}${WRITTEN}\b`),
  new RegExp(String.raw`\b(?:write|solve|do|finish|complete)\b[^.!?]{0,40}\b${GRADED}\b[^.!?]{0,40}\bfor me\b`),
  // "solve question 3 of my homework", "write the code for this assignment"
  new RegExp(String.raw`${ASK}(?:write|solve|answer|do)\s+(?:the\s+)?(?:code|questions?|problems?|exercises?|parts?)(?:\s+\d+\w?)?\s+(?:of|from|for|in|on)\s+(?:my|the|this|our)\s+${WORDS}${GRADED}\b`),
  /\b(?:full|complete) solutions?\b|\banswer key\b/,
  new RegExp(String.raw`\b(?:give|send|show|tell) me (?:all )?(?:the )?(?:answers|solutions?) (?:to|for|of) (?:my|the|this) ${WORDS}${GRADED}\b`),
];

// Text is normalised: lowercase and without Turkish diacritics.
const TR_OBJECT = String.raw`\b(?:odev|makale|rapor|proje|kompozisyon|essay|quiz|sinav|vize|final|take[- ]?home)[a-z']*`;
// Request forms only: "yaz", "yapar misin". "yazilir" or "yapabilirim" do not match.
const TR_VERB = String.raw`(?:(?:yaz|yap|coz|hazirla|bitir|tamamla|cevapla)(?:in|iver|sana|sene|ar misin|er misin|r misin|abilir misin|ebilir misin|yabilir misin|yiver)?|(?:yazar|yapar|cozer|yazabilir|yapabilir|cozebilir) misin(?:iz)?|cevaplarini ver)\b`;
// Planning requests and "yaz okulu" (summer school) are not requests to write the work.
const TR_BETWEEN = String.raw`(?:\s+(?!(?:plan|program|takvim|liste)[a-z]*\b)[a-z0-9'-]+){0,6}?`;

const TURKISH = [
  new RegExp(String.raw`${TR_OBJECT}${TR_BETWEEN}\s+${TR_VERB}(?!\s+(?:okulu|donemi|tatili|staji|beni)\b)`),
  /\btam cozum|\bcevap anahtari/,
];

export function detectIntegrityRisk(text: string): boolean {
  const value = normalize(text).replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  return [...ENGLISH, ...TURKISH].some((pattern) => pattern.test(value));
}
