import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Flag, ShieldOff, ThumbsDown, ThumbsUp, type LucideIcon } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import type { ChatMessage } from '../types';
import { Button } from './Button';
import { OriginLabel } from './OriginLabel';
import { ReadAloudButton } from './ReadAloudButton';
import { SourceTag } from './SourceTag';

interface ChatBubbleProps {
  message: ChatMessage;
  onFeedback: (id: string, feedback: 'up' | 'down') => void;
  onReport: (id: string, reason: string) => Promise<void>;
}

const REASONS = ['wrong', 'harmful', 'privacy', 'other'] as const;

export function ChatBubble({ message, onFeedback, onReport }: ChatBubbleProps) {
  const { t } = useSettings();
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<(typeof REASONS)[number]>('wrong');
  const [reportState, setReportState] = useState<'idle' | 'sending' | 'error'>('idle');

  const sendReport = async () => {
    setReportState('sending');
    try {
      await onReport(message.id, reason);
      setReporting(false);
      setReportState('idle');
    } catch {
      setReportState('error');
    }
  };

  if (message.role === 'user') {
    return (
      <li className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded bg-tint px-3 py-2">
          <span className="sr-only">{t('chat.you')}: </span>
          {message.text}
        </div>
      </li>
    );
  }

  const feedbackButton = (value: 'up' | 'down', Icon: LucideIcon, label: string) => {
    const pressed = message.feedback === value;
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={() => onFeedback(message.id, value)}
        className={`flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border transition-colors ${
          pressed ? 'border-primary text-primary' : 'border-transparent text-muted'
        }`}
      >
        <Icon size={18} fill={pressed ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    );
  };

  return (
    <li className="border-l-2 border-primary pl-3">
      <p className=" font-bold text-primary">{t('app.name')}</p>
      {message.confident === false && (
        <p className="flex items-center gap-1 font-semibold text-accent">
          <AlertTriangle size={14} aria-hidden="true" />
          {t('chat.unsure')}
        </p>
      )}
      <p className="whitespace-pre-wrap">{message.text}</p>
      {/* A rule or support link is not a data source, so it gets no data badge. */}
      {message.source && (
        <SourceTag source={message.source} dataSource={message.kind ? undefined : message.dataSource} />
      )}
      {message.kind === 'integrity' && (
        <Link
          to="/study"
          className="mt-1 inline-flex min-h-11 items-center rounded border border-primary px-4 font-semibold text-primary"
        >
          {t('chat.openStudy')}
        </Link>
      )}
      <OriginLabel model={message.model} />
      {message.sensitive && (
        <p className="mt-1 flex items-center gap-1 text-muted">
          <ShieldOff size={14} aria-hidden="true" />
          {t('chat.notSaved')}
        </p>
      )}
      {!message.failed && (
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <ReadAloudButton text={message.text} />
          {feedbackButton('up', ThumbsUp, t('chat.feedbackUp'))}
          {feedbackButton('down', ThumbsDown, t('chat.feedbackDown'))}
          {message.reported ? (
            <span role="status" className="px-2 text-muted">
              {t('chat.reported')}
            </span>
          ) : (
            !reporting && (
              <button
                type="button"
                onClick={() => setReporting(true)}
                className="flex min-h-11 cursor-pointer items-center gap-1 rounded px-2 text-muted underline"
              >
                <Flag size={16} aria-hidden="true" />
                {t('chat.report')}
              </button>
            )
          )}
        </div>
      )}
      {reporting && !message.reported && (
        <fieldset className="mt-2 flex flex-col gap-1">
          <legend className="font-semibold">{t('chat.reportReason')}</legend>
          {REASONS.map((value) => (
            <label key={value} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                className="size-5"
                name={`report-${message.id}`}
                checked={reason === value}
                onChange={() => setReason(value)}
              />
              {t(`chat.reason.${value}`)}
            </label>
          ))}
          {reportState === 'error' && (
            <p role="alert" className="font-semibold text-accent">
              {t('chat.reportError')}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button disabled={reportState === 'sending'} onClick={() => void sendReport()}>
              {t('chat.reportSend')}
            </Button>
            <Button variant="secondary" onClick={() => setReporting(false)}>
              {t('chat.reportCancel')}
            </Button>
          </div>
        </fieldset>
      )}
    </li>
  );
}
