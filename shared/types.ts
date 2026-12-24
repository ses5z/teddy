// Types shared by client and server. Keep API contracts here.

/** official: TED University's published academic calendar */
export type DataSource = 'moodle' | 'sample' | 'official';

export interface HealthResponse {
  status: 'ok';
  aiMode: 'demo' | 'live';
  /** Configured model in live mode; null in demo mode */
  aiModel: string | null;
  moodleConfigured: boolean;
}

export type Language = 'tr' | 'en';
export type Localized = Record<Language, string>;

/** Wraps data so the UI can always show where it came from. */
export interface Sourced<T> {
  source: DataSource;
  data: T;
}

export interface UpcomingItem {
  id: string;
  type: 'assignment' | 'exam';
  title: string;
  courseCode: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  /** Moodle page, when the item comes from Moodle */
  url?: string;
  /** Exact deadline as ISO timestamp, when known */
  dueAt?: string;
}

export interface ChatRequest {
  question: string;
  language: Language;
  /** Set when the chat was opened from a course page */
  courseId?: number;
  /** The student's own name, removed from the question before it reaches the AI */
  userName?: string;
}

export interface ChatSource {
  label: string;
  /** In-app route with more detail */
  link?: string;
  /** External Moodle page */
  url?: string;
}

/** Fixed replies that are given instead of an AI answer */
export type NoticeKind = 'care' | 'integrity';

/** Which model wrote a text; null means a prepared answer, not AI-generated */
export interface AnswerOrigin {
  model: string | null;
}

export interface ChatResponse extends AnswerOrigin {
  kind?: NoticeKind;
  answer: string;
  source: ChatSource | null;
  /** false when TEDDY does not know and redirects the student */
  confident: boolean;
  dataSource: DataSource;
  /** Set by the chat route: false when the message was not stored (sensitive topic or history off) */
  saved?: boolean;
  /** true when the question touched a sensitive topic; such messages are never stored */
  sensitive?: boolean;
}

// Sample data shapes (shared/data/*.json)
export interface CalendarEntry {
  id: string;
  title: Localized;
  start: string;
  end?: string;
}

export interface Rule {
  id: string;
  article: Localized;
  title: Localized;
  summary: Localized;
}

export interface Course {
  code: string;
  name: Localized;
  instructor: string;
  officeHours: Localized;
  exams: { id: string; name: Localized; offsetDays: number }[];
  topics: Localized[];
}

export interface CampusEvent {
  id: string;
  title: Localized;
  organizer: Localized;
  location: Localized;
  offsetDays: number;
  time: string;
}

export interface SampleAssignment {
  id: string;
  courseCode: string;
  title: Localized;
  offsetDays: number;
}

export interface FaqEntry {
  id: string;
  question: Localized;
  answer: Localized;
  source: Localized;
  link?: string;
  /** Matched after normalization: lowercase, no Turkish diacritics */
  keywords: string[];
}

// Study Mode. The server releases a plan piece by piece, so an answer
// never reaches the browser before the student asks for it.
export interface StudySample {
  id: string;
  question: string;
}

export interface StudyStartRequest {
  courseCode: string;
  question: string;
  language: Language;
  /** The student's own name, removed from the question before it reaches the AI */
  userName?: string;
}

export interface StudyHintResponse extends AnswerOrigin {
  hint: string;
  hintNumber: number;
  totalHints: number;
}

export interface StudySessionResponse extends StudyHintResponse {
  kind: 'session';
  sessionId: string;
  topic: string;
  homeworkReminder: boolean;
}

/** A question that gets a fixed reply instead of a study session */
export interface StudyNoticeResponse extends AnswerOrigin {
  kind: NoticeKind;
  message: string;
  source?: ChatSource;
}

export type StudyStartResponse = StudySessionResponse | StudyNoticeResponse;

export interface StudyPractice {
  question: string;
  answer: string;
}

export interface StudyExplanationResponse extends AnswerOrigin {
  steps: string[];
  practice: StudyPractice | null;
}

export interface StudyPracticeResponse extends AnswerOrigin {
  practice: StudyPractice | null;
}

// Moodle
export type MoodleProblem = 'not_configured' | 'invalid_token' | 'unreachable';

export interface MoodleStatus {
  connected: boolean;
  problem?: MoodleProblem;
  /** ISO timestamp of the last successful fetch */
  lastSync?: string;
  /** Which Moodle functions worked on their last call */
  functions?: Record<string, 'ok' | 'failed'>;
}

export interface CourseSummary {
  /** Moodle course id; sample courses have none */
  id?: number;
  code: string;
  name: string;
}

export interface MoodleProfile {
  name: string;
  courses: CourseSummary[];
}

// Moodle course packages: everything TEDDY knows about one course.
export interface CourseMaterial {
  name: string;
  type: string;
  url?: string;
}

export interface CourseSection {
  number: number;
  name: string;
  summary: string;
  url: string;
  isCurrentWeek: boolean;
  materials: CourseMaterial[];
}

/** One announcement as read from Moodle, before course merging and classification. */
export interface RawAnnouncement {
  id: number;
  courseCode: string;
  author?: string;
  title: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  text: string;
  url: string;
}

export interface CoursePackage {
  id: number;
  shortname: string;
  /** Readable code, e.g. "LIBE 120" */
  code: string;
  name: string;
  url: string;
  sections: CourseSection[];
  announcements: RawAnnouncement[];
  upcoming: UpcomingItem[];
}

// Course detail and announcements API
export type Importance = 'critical' | 'important' | 'info';

export interface Announcement {
  /** Moodle discussion id */
  id: string;
  courseId: number;
  courseCode: string;
  courseName: string;
  title: string;
  /** Plain text */
  message: string;
  /** First ~200 characters */
  summary: string;
  postedAt: string;
  /** Instructor or staff name only */
  author?: string;
  moodleUrl: string;
  importance: Importance;
  importanceReason: string;
  importanceSource: 'ai' | 'rules';
}

export interface Assignment {
  id: string;
  courseId: number;
  courseCode: string;
  name: string;
  dueAt: string | null;
  moodleUrl: string;
  kind: 'assignment' | 'exam';
  importance: Importance;
  importanceReason: string;
}

export interface CourseListItem {
  id: number;
  code: string;
  name: string;
}

export interface CourseDetail {
  id: number;
  code: string;
  name: string;
  teacher?: string;
  moodleUrl: string;
  currentWeek?: { title: string; summary: string };
  sections: {
    title: string;
    summary: string;
    isCurrentWeek: boolean;
    items: { name: string; type: string; url: string }[];
  }[];
  announcements: Announcement[];
  assignments: Assignment[];
}

export interface SampleAnnouncement {
  id: string;
  courseCode: string;
  author: string;
  title: Localized;
  message: Localized;
  /** Days from today; negative means in the past */
  offsetDays: number;
}

// Academic calendar API
export type CalendarEntryType =
  | 'holiday'
  | 'half_day'
  | 'exam'
  | 'registration'
  | 'deadline'
  | 'special'
  | 'moodle'
  | 'academic';

export interface CalendarApiEntry {
  id: string;
  name: string;
  /** Inclusive, YYYY-MM-DD in Europe/Istanbul */
  start: string;
  end: string;
  type: CalendarEntryType;
  source: 'tedu' | 'moodle';
  sourceUrl: string;
  lastFetchedAt: string;
}

export interface CalendarResponse {
  entries: CalendarApiEntry[];
  /** Official calendar page and when its copy was taken */
  sourceUrl: string;
  lastFetchedAt: string;
}

// Privacy and consent

export type ConsentChoice = 'history' | 'no_history';

export interface PrivacySettings {
  /** Keep chats on the server for 30 days */
  chatHistory: boolean;
  /** Opt-in, off by default */
  personalized: boolean;
  /** Send anonymous feedback (thumbs up/down) */
  improve: boolean;
}

export interface ConsentRecord {
  userId: string;
  choice: ConsentChoice;
  /** ISO timestamp */
  timestamp: string;
  policyVersion: string;
  /** Agreement to the usage guidelines, given together with the choice */
  guidelinesVersion?: string;
  guidelinesAcceptedAt?: string;
}

export interface StoredChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** ISO timestamp */
  at: string;
  source?: ChatSource | null;
  confident?: boolean;
  dataSource?: DataSource;
  /** Missing on messages stored before origin labels existed */
  model?: string | null;
  kind?: NoticeKind;
}

export interface PrivacyState {
  policyVersion: string;
  consent: ConsentRecord | null;
  settings: PrivacySettings;
  /** true when there is no consent for the current policy version */
  needsConsent: boolean;
}

export interface PrivacyExport {
  exportedAt: string;
  userId: string;
  consents: ConsentRecord[];
  settings: PrivacySettings;
  chats: StoredChatMessage[];
}

/** Per-course question totals for instructors. No question text, no user ids. */
export interface CourseUsageStats {
  courseId: number | null;
  questions: number;
}
