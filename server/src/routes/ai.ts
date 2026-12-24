import { Router } from 'express';
import type { ChatRequest, ChatResponse, StoredChatMessage } from '@teddy/shared';
import { aiService, type AiService } from '../services/ai/aiService';
import { deidentify } from '../services/privacy/deidentify';
import { detectSensitive } from '../services/privacy/sensitive';
import { thirdPartyWithGrade } from '../services/privacy/thirdParty';
import { appendChats, currentConsent, getSettings, recordUsage } from '../services/privacy/store';
import { userIdFrom } from './privacy';

const MAX_QUESTION_LENGTH = 2000;
const MAX_NAME_LENGTH = 100;

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function createAiRouter(service: AiService) {
  const router = Router();

  router.post('/chat', async (req, res, next) => {
    const { question, language, courseId, userName } = (req.body ?? {}) as Partial<ChatRequest>;
    const validLanguage = language === 'tr' || language === 'en';
    if (typeof question !== 'string' || !question.trim() || question.length > MAX_QUESTION_LENGTH || !validLanguage) {
      res.status(400).json({ error: 'invalid_request' });
      return;
    }
    // No chat before the student has made a consent choice.
    const userId = userIdFrom(req);
    if (!userId || !currentConsent(userId)) {
      res.status(403).json({ error: 'consent_required' });
      return;
    }
    const names = typeof userName === 'string' && userName.length <= MAX_NAME_LENGTH ? [userName] : [];
    const sensitive = detectSensitive(question);
    // Another person's name with a grade is removed, and the exchange is not kept.
    const other = thirdPartyWithGrade(question, names[0]);
    if (other) names.push(other);
    const cleanQuestion = deidentify(question, names);
    const course = Number.isInteger(courseId) ? courseId : undefined;
    try {
      const reply = await service.chat({ question: cleanQuestion, language, courseId: course }, sensitive);
      // Sensitive messages are answered but never stored. The usage log has no text either way.
      const unsaved = Boolean(sensitive || other);
      const saved = !unsaved && getSettings(userId).chatHistory;
      if (saved) {
        const at = new Date().toISOString();
        const stored: StoredChatMessage[] = [
          { id: newId(), role: 'user', text: cleanQuestion, at },
          {
            id: newId(),
            role: 'assistant',
            text: reply.answer,
            at,
            source: reply.source,
            confident: reply.confident,
            dataSource: reply.dataSource,
            model: reply.model,
            kind: reply.kind,
          },
        ];
        appendChats(userId, stored);
      }
      recordUsage(userId, course ?? null);
      const body: ChatResponse = { ...reply, saved, sensitive: unsaved };
      res.json(body);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export const aiRouter = createAiRouter(aiService);
