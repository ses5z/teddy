import { useEffect, useId, useRef, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import type { TKey } from '../i18n';

const POINTS: TKey[] = ['consent.point1', 'consent.point2', 'consent.point3', 'consent.point4'];

// Shield button in the chat bar: a short policy summary with links to settings and the full policy.
export function PrivacyNotice() {
  const { t } = useSettings();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={t('chat.privacyButton')}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded border-2 border-control bg-surface text-primary"
      >
        <ShieldCheck size={22} aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-label={t('chat.privacyTitle')}
          tabIndex={-1}
          className="absolute bottom-full left-0 z-10 mb-2 w-[min(22rem,calc(100vw-2rem))] rounded border border-border bg-surface p-4"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-bold">{t('chat.privacyTitle')}</h2>
            <button
              type="button"
              aria-label={t('chat.privacyClose')}
              onClick={() => setOpen(false)}
              className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <ul className="mb-3 list-disc pl-5">
            {POINTS.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
          <div className="flex flex-col gap-1">
            <Link to="/settings#privacy" className="flex min-h-11 items-center font-semibold text-primary underline">
              {t('chat.privacySettings')}
            </Link>
            <Link to="/privacy" className="flex min-h-11 items-center font-semibold text-primary underline">
              {t('consent.policyLink')}
            </Link>
            <Link to="/about" className="flex min-h-11 items-center font-semibold text-primary underline">
              {t('about.title')}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
