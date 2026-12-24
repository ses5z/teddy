import { Router } from 'express';
import type {
  StudyExplanationResponse,
  StudyHintResponse,
  StudyPracticeResponse,
  StudyStartRequest,
  StudyStartResponse,
} from '@teddy/shared';
import { deidentify } from '../services/privacy/deidentify';
import { detectSensitive } from '../services/privacy/sensitive';
import { currentConsent } from '../services/privacy/store';
import { thirdPartyWithGrade } from '../services/privacy/thirdParty';
import { userIdFrom } from './privacy';
import { aiService, type AiService } from '../services/ai/aiService';
import { getStudySamples } from '../services/ai/demoStudy';
import { createSession, getSession } from '../services/ai/studySessions';
import { hasAny, normalize } from '../services/ai/textMatch';

const MAX_QUESTION_LENGTH = 2000;
const MAX_NAME_LENGTH = 100;
const HOMEWORK_WORDS = ['odev', 'teslim', 'quiz', 'homework', 'assignment', 'due'];

export function createStudyRouter(service: AiService) {
  const studyRouter = Router();

  studyRouter.get('/samples', (req, res) => {
    const language = req.query.lang === 'en' ? 'en' : 'tr';
    const course = typeof req.query.course === 'string' ? req.query.course : '';
    res.json(getStudySamples(course, language));
  });

  studyRouter.post('/start', async (req, res, next) => {
    const { courseCode, question, language, userName } = (req.body ?? {}) as Partial<StudyStartRequest>;
    const validLanguage = language === 'tr' || language === 'en';
    if (
      typeof courseCode !== 'string' ||
      !courseCode ||
      typeof question !== 'string' ||
      !question.trim() ||
      question.length > MAX_QUESTION_LENGTH ||
      !validLanguage
    ) {
      res.status(400).json({ error: 'invalid_request' });
      return;
    }
    // Same gate and same cleaning as the chat.
    const userId = userIdFrom(req);
    if (!userId || !currentConsent(userId)) {
      res.status(403).json({ error: 'consent_required' });
      return;
    }
    const names = typeof userName === 'string' && userName.length <= MAX_NAME_LENGTH ? [userName] : [];
    const sensitive = detectSensitive(question);
    const other = thirdPartyWithGrade(question, names[0]);
    if (other) names.push(other);
    try {
      const outcome = await service.study({ courseCode, question: deidentify(question, names), language }, sensitive);
      if (outcome.kind !== 'plan') {
        const notice: StudyStartResponse = { kind: outcome.kind, message: outcome.message, source: outcome.source, model: null };
        res.json(notice);
        return;
      }
      const { plan } = outcome;
      const body: StudyStartResponse = {
        kind: 'session',
        model: plan.model,
        sessionId: createSession(plan),
        topic: plan.topic,
        hint: plan.hints[0],
        hintNumber: 1,
        totalHints: plan.hints.length,
        homeworkReminder: hasAny(normalize(question), HOMEWORK_WORDS),
      };
      res.json(body);
    } catch (error) {
      next(error);
    }
  });

  studyRouter.post('/:id/hint', (req, res) => {
    const session = getSession(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'session_not_found' });
      return;
    }
    if (session.hintsGiven >= session.plan.hints.length) {
      res.status(409).json({ error: 'no_more_hints' });
      return;
    }
    session.hintsGiven += 1;
    const body: StudyHintResponse = {
      model: session.plan.model,
      hint: session.plan.hints[session.hintsGiven - 1],
      hintNumber: session.hintsGiven,
      totalHints: session.plan.hints.length,
    };
    res.json(body);
  });

  studyRouter.post('/:id/explanation', (req, res) => {
    const session = getSession(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'session_not_found' });
      return;
    }
    // The explanation is a choice made after a hint: with hints left, the student must confirm it.
    const confirmed = (req.body as { confirmed?: unknown } | undefined)?.confirmed === true;
    if (session.hintsGiven < session.plan.hints.length && !confirmed) {
      res.status(409).json({ error: 'confirmation_required' });
      return;
    }
    const body: StudyExplanationResponse = {
      model: session.plan.model,
      steps: session.plan.explanation,
      practice: session.plan.practice,
    };
    res.json(body);
  });

  // For "Got it": gives the practice question without the explanation.
  studyRouter.post('/:id/practice', (req, res) => {
    const session = getSession(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'session_not_found' });
      return;
    }
    const body: StudyPracticeResponse = { practice: session.plan.practice, model: session.plan.model };
    res.json(body);
  });

  return studyRouter;
}

export const studyRouter = createStudyRouter(aiService);
