import { demoProvider } from './demoProvider';
import { llmClient } from './llmClient';
import { createLiveProvider } from './liveProvider';
import type { ChatRequest, ChatResponse } from '@teddy/shared';
import type { SensitiveCategory } from '../privacy/sensitive';
import { smallTalkReply } from './smallTalk';
import type { AiProvider } from './types';

const provider: AiProvider = llmClient ? createLiveProvider(llmClient) : demoProvider;

export const aiMode: 'demo' | 'live' = provider === demoProvider ? 'demo' : 'live';

// Only the error type and our own HTTP code: provider messages could hold secrets.
function reason(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return error.message.startsWith('HTTP ') ? error.message : error.name;
}

const OUTAGE = {
  tr: 'Yapay zekâ servisine şu anda ulaşamıyorum. Lütfen biraz sonra tekrar dene.',
  en: "I can't reach the AI service right now. Please try again shortly.",
};

// Demo mode has no model to answer with care, so distress gets a fixed, supportive reply.
// No diagnosis, and contact details are named generally rather than invented.
const CARE = {
  tr: 'Bunu benimle paylaştığın için teşekkür ederim. Zor bir dönemden geçiyor olabilirsin ve bununla yalnız başa çıkmak zorunda değilsin. TEDÜ Psikolojik Danışmanlık Merkezi ile görüşmeni öneririm; iletişim bilgileri üniversitenin web sitesinde. Kendini güvende hissetmiyorsan hemen 112 Acil Çağrı Merkezi’ni ara. Derslerinle ilgili bir konuda da yardımcı olabilirim.',
  en: "Thank you for telling me. It sounds like you may be going through a hard time, and you don't have to handle it alone. I suggest talking to TEDU's Psychological Counseling Center; you can find its contact details on the university website. If you don't feel safe, call emergency services on 112 right away. I can also help with anything about your courses.",
};

// A failing LLM never reaches the student. Error details are dropped: they could hold secrets.
export const aiService: AiProvider & {
  chat(request: ChatRequest, sensitive?: SensitiveCategory | null): Promise<ChatResponse>;
} = {
  async chat(request, sensitive = null) {
    if (sensitive === 'mental' && aiMode === 'demo') {
      return { answer: CARE[request.language], source: null, confident: true, dataSource: 'sample' };
    }
    const smallTalk = smallTalkReply(request.question, request.language);
    if (smallTalk) return smallTalk;
    try {
      return await provider.chat(request);
    } catch (error) {
      console.warn(`Live AI failed (${reason(error)}); answering in demo mode`);
      const reply = await demoProvider.chat(request);
      // "I don't know" would be misleading here: the assistant is down, not the answer missing.
      return reply.confident ? reply : { ...reply, answer: OUTAGE[request.language] };
    }
  },
  async study(request) {
    try {
      return await provider.study(request);
    } catch (error) {
      console.warn(`Live AI failed (${reason(error)}); using the demo study plan`);
      return demoProvider.study(request);
    }
  },
};
