import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type {
  ConsentChoice,
  ConsentRecord,
  CourseUsageStats,
  PrivacySettings,
  StoredChatMessage,
} from '@teddy/shared';

// A small JSON file database. Outside git (see .gitignore) and never sent anywhere.
// Writes go through a temp file, so a crash cannot leave half a file behind.

export const POLICY_VERSION = '1.1';
export const GUIDELINES_VERSION = '1.0';
export const CHAT_RETENTION_DAYS = 30;
export const LOG_RETENTION_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const PURGE_INTERVAL_MS = 60 * 60 * 1000;

// Tests and demo runs point this elsewhere, so they never touch real data.
const DIR = process.env.TEDDY_DATA_DIR
  ? pathToFileURL(`${process.env.TEDDY_DATA_DIR}/`)
  : new URL('../../../.data/', import.meta.url);
const FILE = new URL('store.json', DIR);
const SALT_FILE = new URL('salt', DIR);

export const DEFAULT_SETTINGS: PrivacySettings = { chatHistory: true, personalized: false, improve: false };

interface UserRecord {
  consents: ConsentRecord[];
  settings: PrivacySettings;
  chats: StoredChatMessage[];
}

/** No message text and no real user id: only a pseudonym, a time and the course. */
interface UsageEntry {
  user: string;
  at: string;
  courseId: number | null;
}

/** Not linked to any user. The reported answer is de-identified before it is stored. */
interface Report {
  at: string;
  answer: string;
  reason: string;
}

interface Feedback {
  at: string;
  rating: 'up' | 'down';
}

interface Db {
  users: Record<string, UserRecord>;
  usage: UsageEntry[];
  reports: Report[];
  feedback: Feedback[];
}

const empty = (): Db => ({ users: {}, usage: [], reports: [], feedback: [] });

function ensureDir() {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true, mode: 0o700 });
}

function readDb(): Db {
  try {
    const parsed = JSON.parse(readFileSync(FILE, 'utf8')) as Partial<Db>;
    return { ...empty(), ...parsed };
  } catch {
    return empty();
  }
}

let db = readDb();

function persist() {
  ensureDir();
  const temp = new URL('store.json.tmp', DIR);
  writeFileSync(temp, JSON.stringify(db), { mode: 0o600 });
  renameSync(temp, FILE);
}

// The salt never leaves the server, so a pseudonym cannot be turned back into a user id elsewhere.
function salt(): string {
  try {
    return readFileSync(SALT_FILE, 'utf8');
  } catch {
    ensureDir();
    const value = randomBytes(32).toString('hex');
    writeFileSync(SALT_FILE, value, { mode: 0o600 });
    return value;
  }
}

const SALT = salt();
const pseudonym = (userId: string) => createHash('sha256').update(`${SALT}:${userId}`).digest('hex').slice(0, 16);

const olderThan = (iso: string, days: number, now: number) => now - Date.parse(iso) > days * DAY_MS;

/** Deletes chats older than 30 days and logs, reports and feedback older than 90 days. */
export function purgeExpired(now = Date.now()) {
  let changed = false;
  for (const user of Object.values(db.users)) {
    const kept = user.chats.filter((message) => !olderThan(message.at, CHAT_RETENTION_DAYS, now));
    if (kept.length !== user.chats.length) {
      user.chats = kept;
      changed = true;
    }
  }
  for (const key of ['usage', 'reports', 'feedback'] as const) {
    const list = db[key] as { at: string }[];
    const kept = list.filter((entry) => !olderThan(entry.at, LOG_RETENTION_DAYS, now));
    if (kept.length !== list.length) {
      (db[key] as { at: string }[]) = kept;
      changed = true;
    }
  }
  if (changed) persist();
}

purgeExpired();
setInterval(() => purgeExpired(), PURGE_INTERVAL_MS).unref();

const USER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const isUserId = (value: unknown): value is string => typeof value === 'string' && USER_ID.test(value);

export function currentConsent(userId: string): ConsentRecord | null {
  const consents = db.users[userId]?.consents ?? [];
  const latest = consents[consents.length - 1];
  return latest && latest.policyVersion === POLICY_VERSION ? latest : null;
}

export function getSettings(userId: string): PrivacySettings {
  return { ...DEFAULT_SETTINGS, ...db.users[userId]?.settings };
}

export function recordConsent(userId: string, choice: ConsentChoice): ConsentRecord {
  const timestamp = new Date().toISOString();
  const record: ConsentRecord = {
    userId,
    choice,
    timestamp,
    policyVersion: POLICY_VERSION,
    guidelinesVersion: GUIDELINES_VERSION,
    guidelinesAcceptedAt: timestamp,
  };
  const user = (db.users[userId] ??= { consents: [], settings: { ...DEFAULT_SETTINGS }, chats: [] });
  user.consents.push(record);
  user.settings.chatHistory = choice === 'history';
  if (!user.settings.chatHistory) user.chats = [];
  persist();
  return record;
}

export function updateSettings(userId: string, patch: Partial<PrivacySettings>): PrivacySettings {
  const user = db.users[userId];
  if (!user) return getSettings(userId);
  for (const key of ['chatHistory', 'personalized', 'improve'] as const) {
    if (typeof patch[key] === 'boolean') user.settings[key] = patch[key];
  }
  // Turning history off also deletes what was kept.
  if (!user.settings.chatHistory) user.chats = [];
  persist();
  return { ...user.settings };
}

export function getChats(userId: string): StoredChatMessage[] {
  purgeExpired();
  return db.users[userId]?.chats ?? [];
}

export function appendChats(userId: string, messages: StoredChatMessage[]) {
  const user = db.users[userId];
  if (!user || !user.settings.chatHistory) return;
  user.chats.push(...messages);
  persist();
}

export function clearChats(userId: string) {
  const user = db.users[userId];
  if (!user) return;
  user.chats = [];
  persist();
}

export function exportUser(userId: string) {
  const user = db.users[userId];
  return {
    exportedAt: new Date().toISOString(),
    userId,
    consents: user?.consents ?? [],
    settings: getSettings(userId),
    chats: user?.chats ?? [],
  };
}

/** Removes the user record and every usage entry under their pseudonym. */
export function deleteUser(userId: string) {
  const id = pseudonym(userId);
  delete db.users[userId];
  db.usage = db.usage.filter((entry) => entry.user !== id);
  persist();
}

export function recordUsage(userId: string, courseId: number | null) {
  db.usage.push({ user: pseudonym(userId), at: new Date().toISOString(), courseId });
  persist();
}

export function recordReport(answer: string, reason: string) {
  db.reports.push({ at: new Date().toISOString(), answer, reason });
  persist();
}

export function recordFeedback(rating: 'up' | 'down') {
  db.feedback.push({ at: new Date().toISOString(), rating });
  persist();
}

/** Totals only. Course "null" means general questions asked outside a course page. */
export function courseUsageStats(): CourseUsageStats[] {
  const totals = new Map<number | null, number>();
  for (const entry of db.usage) totals.set(entry.courseId, (totals.get(entry.courseId) ?? 0) + 1);
  return [...totals].map(([courseId, questions]) => ({ courseId, questions }));
}

