import { hasAny, normalize } from '../ai/textMatch';

export type SensitiveCategory = 'mental' | 'health' | 'family' | 'finance';

// Normalised (lowercase, no Turkish diacritics) and matched from a word start, see textMatch.ts.
// Messages that hit any list are answered but never stored or logged.
const KEYWORDS: Record<SensitiveCategory, string[]> = {
  mental: [
    'depresyon', 'depresif', 'intihar', 'kendime zarar', 'olmek istiyorum', 'yasamak istemiyorum', 'anksiyete',
    'kaygi bozuklugu', 'panik atak', 'psikolog', 'psikiyatr', 'terapi', 'umutsuz', 'mutsuzum', 'cok kotu hissediyorum',
    'yalniz hissediyorum', 'dayanamiyorum', 'tukendim',
    'depress', 'suicid', 'self harm', 'self-harm', 'kill myself', 'want to die', 'anxiety', 'panic attack',
    'therapist', 'therapy', 'psychiatr', 'hopeless', 'mental health', 'worthless', 'burned out', 'burnt out',
  ],
  health: [
    'hastalik', 'hastayim', 'hastane', 'ilac', 'teshis', 'ameliyat', 'kronik', 'saglik raporu', 'saglik sorun',
    'doktor', 'hamile', 'engelli', 'tedavi',
    'illness', 'i am sick', "i'm sick", 'hospital', 'medication', 'diagnos', 'surgery', 'pregnan', 'disease',
    'disability', 'medical report', 'treatment',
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
  const normalized = normalize(text);
  const categories = Object.keys(KEYWORDS) as SensitiveCategory[];
  return categories.find((category) => hasAny(normalized, KEYWORDS[category].map(normalize))) ?? null;
}
