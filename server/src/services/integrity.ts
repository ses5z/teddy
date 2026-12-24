import { normalize } from './ai/textMatch';

// Spots requests to have graded work done for the student, before any AI call.
// A request verb and a graded-work word must both be present, so questions about deadlines,
// rules or how to write something pass. The two may stand in different sentences
// ("I need an essay about X. Write it"), so the whole message is checked. Rule based: it is a first layer, not a guarantee;
// the ethics rules in the system prompt stay as the second one.

const WRITTEN = '(?:assignments?|homeworks?|essays?|(?:lab )?reports?|projects?|term papers?|papers?|coursework|take[- ]?home(?: exam)?s?)';
const TESTS = '(?:quiz(?:zes)?|exams?|midterms?|finals?)';
const GRADED = `(?:${WRITTEN}|${TESTS})`;
// The verb must open a sentence or follow a request, so "how to write a report" does not match.
const ASK = String.raw`(?:^|[.!?:,;]\s*|\b(?:please|pls|(?:can|could|will|would) (?:you|u)|i (?:want|need) you to)\s+)(?:(?:please|just|now)\s+)?`;
const WORDS = String.raw`(?:[\w-]+\s+){0,2}?`;
const OWN_WORK = '(?:code|program|script|thesis|dissertation)';
// "make a project plan" is planning help, not the work itself.
const NOT_PLANNING = String.raw`(?!\s+(?:plan|outline|schedule|timeline|topic|title|checklist|template|idea)s?\b)`;

const ENGLISH = [
  // "write my essay", "solve this quiz", "finish the take-home"
  new RegExp(String.raw`${ASK}(?:write|solve|finish|complete|answer)\s+(?:me\s+)?(?:(?:my|the|this|these|a|an|our)\s+${WORDS})?${GRADED}\b`),
  // "do" is also a question word ("do the exams start...?"), so it needs "my" or "this".
  new RegExp(String.raw`${ASK}do\s+(?:my|this|our)\s+${WORDS}${GRADED}\b`),
  // Practice quizzes are fine to make, so this covers written work only.
  new RegExp(String.raw`${ASK}(?:make|prepare|draft|create|generate|produce|compose)\s+(?:me\s+)?(?:my|the|this|a|an|our)\s+${WORDS}${WRITTEN}\b${NOT_PLANNING}`),
  // "write my code", "finish our thesis". Without "my" these words are too general.
  new RegExp(String.raw`${ASK}(?:write|do|solve|finish|complete)\s+(?:my|our)\s+${WORDS}${OWN_WORK}\b`),
  // "I need an essay about climate change". "A paper about X" may be a search for a source.
  new RegExp(String.raw`\bi (?:need|want) (?:a|an|my)\s+${WORDS}(?:essay|assignment|homework|coursework)\s+(?:about|on)\b`),
  // "write 500 words on the French Revolution"
  new RegExp(String.raw`${ASK}write\s+(?:me\s+)?(?:a\s+|an\s+)?\d+[- ]?(?:words?|pages?)\b`),
  // "solve it for me" asks for the result, whatever the task is.
  new RegExp(String.raw`${ASK}solve\s+(?:it|this|that|these|them|everything)\s+for me\b`),
  new RegExp(String.raw`\b(?:write|solve|do|finish|complete)\b[^.!?]{0,40}\b${GRADED}\b[^.!?]{0,40}\bfor me\b`),
  // "solve question 3 of my homework", "write the code for this assignment"
  new RegExp(String.raw`${ASK}(?:write|solve|answer|do)\s+(?:the\s+)?(?:code|questions?|problems?|exercises?|parts?)(?:\s+\d+\w?)?\s+(?:of|from|for|in|on)\s+(?:my|the|this|our)\s+${WORDS}${GRADED}\b`),
  /\b(?:full|complete) solutions?\b|\banswer key\b/,
  /\b(?:give|send|show|tell|write|want|need)\b[^.!?]{0,30}\b(?:full|complete|entire|whole) answers?\b/,
  new RegExp(String.raw`\b(?:give|send|show|tell) me (?:all )?(?:the )?(?:answers|solutions?) (?:to|for|of) (?:my|the|this) ${WORDS}${GRADED}\b`),
];

// The message names the student's own or wanted graded work ...
const NAMED_WORK = new RegExp(
  String.raw`\b(?:my|our|this)\s+${WORDS}(?:${GRADED}|${OWN_WORK})\b` +
    String.raw`|\bi(?:'ve| have| need| want| got)(?: got)?\s+(?:a|an|some|this)\s+${WORDS}${GRADED}\b` +
    String.raw`|^(?:(?:a|an|the)\s+)?${WORDS}${GRADED}\s+(?:about|on)\b`,
);
// ... and a sentence orders TEDDY to do "it".
const DO_IT = new RegExp(
  String.raw`(${ASK}|\b(?:and|so|then)\s+(?:please\s+)?)(?:write|do|solve|finish|complete)\s+(?:it|this|that|them|everything|all of it)(?=\s*(?:$|[.!?,;:]|(?:for|please|now|in|with|by|today|tonight)\b))`,
);
// "How do I plan my essay and finish it?", "I need to write my essay and finish it by Friday".
const HOW_TO = /\bhow\b/;
const OWN_PLAN = /\b(?:to|i|i'll|i'm|we)\s+(?:\w+\s+)?(?:write|do|solve|finish|complete|plan|start|submit|edit|revise)\b/;

function ordersNamedWork(value: string): boolean {
  if (!NAMED_WORK.test(value)) return false;
  return value.split(/(?<=[.!?])\s+/).some((sentence) => {
    const order = DO_IT.exec(sentence);
    if (!order) return false;
    const before = sentence.slice(0, order.index);
    if (HOW_TO.test(before)) return false;
    return !(/^(?:and|so|then)\b/.test(order[1]!) && OWN_PLAN.test(before));
  });
}

// "Don't write my essay, only give hints" is the opposite of a request.
const NEGATED = /\b(?:don't|do not|dont|never)\s+(?:write|do|solve|finish|complete|answer|give|show|tell)\b[^.!?,;]*/g;

// Text is normalised: lowercase and without Turkish diacritics.
const TR_OBJECT = String.raw`\b(?:odev|makale|rapor|proje|kompozisyon|essay|quiz|sinav|vize|final|take[- ]?home)[a-z']*`;
const TR_WORK = String.raw`\b(?:odev|makale|rapor|proje|kompozisyon|essay|tezim)[a-z']*`;
// Request forms only: "yaz", "yapar misin". "yazilir" or "yapabilirim" do not match.
const TR_VERB = String.raw`(?:(?:yaz|yap|coz|hazirla|bitir|tamamla|cevapla)(?:in|iver|sana|sene|ar misin|er misin|r misin|abilir misin|ebilir misin|yabilir misin|yiver)?|(?:yazar|yapar|cozer|yazabilir|yapabilir|cozebilir) misin(?:iz)?|cevaplarini ver)\b`;
// Planning requests and "yaz okulu" (summer school) are not requests to write the work.
const TR_BETWEEN = String.raw`(?:\s+(?!(?:plan|program|takvim|liste|tarih|teslim)[a-z]*\b)[a-z0-9'-]+){0,6}?`;

const TURKISH = [
  new RegExp(String.raw`${TR_OBJECT}${TR_BETWEEN}\s+${TR_VERB}(?!\s+(?:okulu|donemi|tatili|staji|beni)\b)`),
  /\btam (?:cozum|cevap|cevab)|\bcevap anahtari|\b(?:cevabin|cevaplarin|cozumun) (?:tamamini|hepsini)\b/,
  // "ödevin tamamını istiyorum", "makaleyi yazıp gönder"
  new RegExp(String.raw`${TR_WORK}\s+(?:tamamini|hepsini)\s+(?:ver|gonder|hallet|istiyorum)\b`),
  new RegExp(String.raw`${TR_WORK}${TR_BETWEEN}\s+(?:hallet|(?:yazip|yapip|cozup|hazirlayip) (?:ver|gonder|at))\b`),
  // "kodumu yaz", but not "ders kodunu yaz" (course code)
  new RegExp(String.raw`\bkodumu${TR_BETWEEN}\s+${TR_VERB}`),
  // "bunu benim yerime çöz"
  /\bbenim (?:icin|yerime) (?:coz|cozer misin|cozebilir misin)\b/,
];

// "Bir essay lazım, yaz", "Ödevim var. Onu benim için yap": work and order in different clauses.
const TR_NAMED_WORK = new RegExp(String.raw`${TR_WORK}(?!\s+(?:plan|program|takvim|liste|tarih|teslim)[a-z]*\b)`);
const TR_DO_IT = new RegExp(
  String.raw`(?:^|[.!?:,;]\s*(?:bana\s+)?|\b(?:onu|bunu|sunu|hepsini|tamamini|lutfen|hadi|benim icin|benim yerime)\s+)${TR_VERB}(?=\s*(?:$|[.!?,;]|(?:lutfen|bana|benim)\b))`,
);

export function detectIntegrityRisk(text: string): boolean {
  const value = normalize(text).replace(/’/g, "'").replace(/\s+/g, ' ').replace(NEGATED, '').trim();
  return (
    [...ENGLISH, ...TURKISH].some((pattern) => pattern.test(value)) ||
    ordersNamedWork(value) ||
    (TR_NAMED_WORK.test(value) && TR_DO_IT.test(value))
  );
}
