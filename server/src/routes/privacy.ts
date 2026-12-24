import { Router, type Request } from 'express';
import type { ConsentChoice, PrivacyState } from '@teddy/shared';
import { deidentify } from '../services/privacy/deidentify';
import {
  POLICY_VERSION,
  clearChats,
  courseUsageStats,
  currentConsent,
  deleteUser,
  exportUser,
  getChats,
  getSettings,
  isUserId,
  recordConsent,
  recordFeedback,
  recordReport,
  updateSettings,
} from '../services/privacy/store';

const MAX_REPORT_LENGTH = 4000;
const REPORT_REASONS = ['wrong', 'harmful', 'privacy', 'other'];

/** The random id the browser creates when the student makes a consent choice. */
export function userIdFrom(req: Request): string | null {
  const value = req.get('x-teddy-user');
  return isUserId(value) ? value : null;
}

export const privacyRouter = Router();

privacyRouter.get('/state', (req, res) => {
  const userId = userIdFrom(req);
  const consent = userId ? currentConsent(userId) : null;
  const body: PrivacyState = {
    policyVersion: POLICY_VERSION,
    consent,
    settings: getSettings(userId ?? ''),
    needsConsent: !consent,
  };
  res.json(body);
});

privacyRouter.post('/consent', (req, res) => {
  const userId = userIdFrom(req);
  const choice = req.body?.choice as ConsentChoice;
  // Both choices include agreeing to the usage guidelines.
  if (!userId || (choice !== 'history' && choice !== 'no_history') || req.body?.acceptGuidelines !== true) {
    res.status(400).json({ error: 'invalid_request' });
    return;
  }
  res.json(recordConsent(userId, choice));
});

privacyRouter.put('/settings', (req, res) => {
  const userId = userIdFrom(req);
  if (!userId || !currentConsent(userId)) {
    res.status(403).json({ error: 'consent_required' });
    return;
  }
  res.json(updateSettings(userId, req.body ?? {}));
});

privacyRouter.get('/history', (req, res) => {
  const userId = userIdFrom(req);
  res.json(userId && getSettings(userId).chatHistory ? getChats(userId) : []);
});

privacyRouter.delete('/history', (req, res) => {
  const userId = userIdFrom(req);
  if (userId) clearChats(userId);
  res.status(204).end();
});

privacyRouter.get('/export', (req, res) => {
  const userId = userIdFrom(req);
  if (!userId) {
    res.status(400).json({ error: 'invalid_request' });
    return;
  }
  res.json(exportUser(userId));
});

privacyRouter.delete('/data', (req, res) => {
  const userId = userIdFrom(req);
  if (userId) deleteUser(userId);
  res.status(204).end();
});

// A report is an explicit request, so it is stored even with "help improve" off. It has no user id.
privacyRouter.post('/report', (req, res) => {
  // Nothing is stored before the student has agreed at first launch.
  const userId = userIdFrom(req);
  if (!userId || !currentConsent(userId)) {
    res.status(403).json({ error: 'consent_required' });
    return;
  }
  const { answer, reason } = req.body ?? {};
  if (typeof answer !== 'string' || !answer.trim() || answer.length > MAX_REPORT_LENGTH) {
    res.status(400).json({ error: 'invalid_request' });
    return;
  }
  recordReport(deidentify(answer), REPORT_REASONS.includes(reason) ? reason : 'other');
  res.status(204).end();
});

// Anonymous, and only when the student opted in to "help improve TEDDY".
privacyRouter.post('/feedback', (req, res) => {
  const userId = userIdFrom(req);
  const rating = req.body?.rating;
  if (userId && getSettings(userId).improve && (rating === 'up' || rating === 'down')) recordFeedback(rating);
  res.status(204).end();
});

// Instructor and admin view: per-course totals, never question text or user ids.
privacyRouter.get('/course-stats', (_req, res) => {
  res.json(courseUsageStats());
});
