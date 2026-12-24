import { hasAny, normalize } from '../ai/textMatch';

export type SensitiveCategory = 'mental' | 'health' | 'family' | 'finance';

// Normalised (lowercase, no Turkish diacritics) and matched from a word start, see textMatch.ts.
// Messages that hit any list are answered but never stored or logged.
const KEYWORDS: Record<SensitiveCategory, string[]> = {
  mental: [
    'depresyon', 'depresif', 'intihar', 'kendime zarar', 'olmek istiyorum', 'yasamak istemiyorum', 'anksiyete',
    'kaygi bozuklugu', 'panik atak', 'psikolog', 'psikiyatr', 'terapi', 'umutsuz', 'mutsuzum', 'cok kotu hissediyorum',
    'yalniz hissediyorum', 'dayanamiyorum', 'tukendim', 'stresliyim', 'stresteyim', 'uyuyamiyorum', 'bunaldim',
    'kaygiliyim', 'kaygilaniyorum', 'basa cikamiyorum',
    'depress', 'suicid', 'self harm', 'self-harm', 'kill myself', 'want to die', 'anxiety', 'panic attack',
    'therapist', 'therapy', 'psychiatr', 'hopeless', 'mental health', 'worthless', 'burned out', 'burnt out',
    "i'm stressed", 'i am stressed', 'so stressed', 'very stressed', 'really stressed', 'stressed about', 'stressed out',
    "can't sleep", 'cannot sleep', 'overwhelmed', "can't cope", 'cannot cope', 'feel lonely',
  ],
  health: [
    'hastalik', 'hastayim', 'hastane', 'ilac', 'teshis', 'ameliyat', 'kronik', 'saglik raporu', 'saglik sorun',
    'doktor', 'hamile', 'engelli', 'tedavi', 'atesim var', 'grip oldum', 'dehb', 'kanser', 'migren', 'astim', 'alerji',
    'illness', 'i am sick', "i'm sick", 'hospital', 'medication', 'diagnos', 'surgery', 'pregnan', 'disease',
    'disability', 'medical report', 'treatment', 'fever', 'adhd', 'cancer', 'diabet', 'migraine', 'asthma', 'allerg',
  ],
  family: [
    'ailem', 'annem', 'babam', 'bosan', 'aile sorun', 'ailevi', 'kardesim', 'vefat', 'cenaze',
    'my family', 'my mother', 'my father', 'my mom', 'my dad', 'my parents', 'divorce', 'passed away', 'funeral',
  ],
  finance: [
    'borcum', 'borc', 'kredi karti', 'kredi cek', 'maddi sorun', 'maddi durum', 'para sikintisi', 'param yok',
    'kiram', 'maas',
    'debt', 'loan', "can't afford", 'cannot afford', 'my rent', 'financial problem', 'money problem', 'broke',
    'salary',
  ],
};

/** The first matching category, or null. Mental health is checked first: it changes the reply. */
export function detectSensitive(text: string): SensitiveCategory | null {
  // Punctuation and line breaks become spaces, so a keyword after "(" or a new line still counts.
  const normalized = normalize(text).replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}'-]+/gu, ' ');
  const categories = Object.keys(KEYWORDS) as SensitiveCategory[];
  return categories.find((category) => hasAny(normalized, KEYWORDS[category].map(normalize))) ?? null;
}
