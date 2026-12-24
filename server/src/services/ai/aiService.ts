import { demoProvider } from './demoProvider';
import { CARE, CARE_SOURCE, INTEGRITY_CHAT, INTEGRITY_SOURCE, INTEGRITY_STUDY } from './fixedReplies';
import { llmClient } from './llmClient';
import { createLiveProvider } from './liveProvider';
import type { ChatRequest, ChatResponse, ChatSource, NoticeKind, StudyStartRequest } from '@teddy/shared';
import { detectIntegrityRisk } from '../integrity';
import type { SensitiveCategory } from '../privacy/sensitive';
import { smallTalkReply } from './smallTalk';
import type { AiProvider, StudyPlan } from './types';

const provider: AiProvider = llmClient ? createLiveProvider(llmClient) : demoProvider;

export const aiMode: 'demo' | 'live' = provider === demoProvider ? 'demo' : 'live';
export const aiModel = llmClient?.model ?? null;

// Only the error type and our own HTTP code: provider messages could hold secrets.
function reason(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return error.message.startsWith('HTTP ') ? error.message : error.name;
}

const OUTAGE = {
  tr: 'Yapay zekâ servisine şu anda ulaşamıyorum. Lütfen biraz sonra tekrar dene.',
  en: "I can't reach the AI service right now. Please try again shortly.",
};

export type StudyOutcome = { kind: 'plan'; plan: StudyPlan } | { kind: NoticeKind; message: string; source?: ChatSource };

/** Rules that run before any provider, so these messages never reach an AI model. */
export function createAiService(backend: AiProvider) {
  return {
    async chat(request: ChatRequest, sensitive: SensitiveCategory | null = null): Promise<ChatResponse> {
      const { language, question } = request;
      if (sensitive === 'mental' || sensitive === 'health') {
        return { answer: CARE[sensitive][language], source: CARE_SOURCE[sensitive][language], confident: true, dataSource: 'official', model: null, kind: 'care' };
      }
      if (detectIntegrityRisk(question)) {
        return {
          answer: INTEGRITY_CHAT[language],
          source: INTEGRITY_SOURCE[language],
          confident: true,
          dataSource: 'official',
          model: null,
          kind: 'integrity',
        };
      }
      const smallTalk = smallTalkReply(question, language);
      if (smallTalk) return smallTalk;
      try {
        return await backend.chat(request);
      } catch (error) {
        // A failing LLM never reaches the student. Error details are dropped: they could hold secrets.
        console.warn(`Live AI failed (${reason(error)}); answering in demo mode`);
        const reply = await demoProvider.chat(request);
        // "I don't know" would be misleading here: the assistant is down, not the answer missing.
        return reply.confident ? reply : { ...reply, answer: OUTAGE[language] };
      }
    },

    async study(request: StudyStartRequest, sensitive: SensitiveCategory | null = null): Promise<StudyOutcome> {
      const { language, question } = request;
      if (sensitive === 'mental' || sensitive === 'health') {
        return { kind: 'care', message: CARE[sensitive][language], source: CARE_SOURCE[sensitive][language] };
      }
      // Simplest safe choice: no plan for a graded-work request; ask for the concept instead.
      if (detectIntegrityRisk(question)) return { kind: 'integrity', message: INTEGRITY_STUDY[language], source: INTEGRITY_SOURCE[language] };
      try {
        return { kind: 'plan', plan: await backend.study(request) };
      } catch (error) {
        console.warn(`Live AI failed (${reason(error)}); using the demo study plan`);
        return { kind: 'plan', plan: await demoProvider.study(request) };
      }
    },
  };
}

export type AiService = ReturnType<typeof createAiService>;

export const aiService = createAiService(provider);
