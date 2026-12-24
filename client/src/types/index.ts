import type { ChatSource, DataSource, NoticeKind } from '@teddy/shared';
import type { Language } from '../i18n';

export type Theme = 'light' | 'dark';
export type FontSize = 'normal' | 'large' | 'xlarge';

export interface Settings {
  language: Language;
  theme: Theme;
  fontSize: FontSize;
  highContrast: boolean;
}

export interface Profile {
  name: string;
  department?: string;
  year?: number;
  courses?: string[];
  fromMoodle?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: ChatSource | null;
  confident?: boolean;
  dataSource?: DataSource;
  failed?: boolean;
  feedback?: 'up' | 'down';
  /** The server did not keep this exchange (sensitive topic or history off) */
  notSaved?: boolean;
  /** Sensitive topic: the reply shows "This message was not saved." */
  sensitive?: boolean;
  reported?: boolean;
  /** Model that wrote the answer; null for a prepared answer; missing on old stored messages */
  model?: string | null;
  kind?: NoticeKind;
}

export interface StudyRecord {
  sessionId: string;
  courseCode: string;
  topic: string;
  hintsUsed: number;
  outcome: 'understood' | 'explanation';
  date: string;
}
