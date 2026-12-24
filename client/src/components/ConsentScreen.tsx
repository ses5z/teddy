import { useEffect, useRef, useState } from 'react';
import type { ConsentChoice, Language } from '@teddy/shared';
import { Check, Clock, EyeOff, HeartPulse, UserX, X, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePrivacy } from '../context/PrivacyContext';
import { useSettings } from '../context/SettingsContext';
import type { TKey } from '../i18n';
import { Button } from './Button';

const POINTS: [LucideIcon, TKey][] = [
  [Clock, 'consent.point1'],
  [UserX, 'consent.point2'],
  [EyeOff, 'consent.point3'],
  [HeartPulse, 'consent.point4'],
];

const RULES: [TKey, LucideIcon, TKey[]][] = [
  ['guidelines.do', Check, ['guidelines.do1', 'guidelines.do2', 'guidelines.do3']],
  ['guidelines.dont', X, ['guidelines.dont1', 'guidelines.dont2', 'guidelines.dont3']],
];

const LANGUAGES: [Language, string][] = [
  ['tr', 'Türkçe'],
  ['en', 'English'],
];

// The one first-launch step: privacy choice and usage guidelines together.
// Nothing is stored on the server until one of the two buttons is pressed.
export function ConsentScreen() {
  const { t, settings, update } = useSettings();
  const { giveConsent } = usePrivacy();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Screen readers start at the title of this step.
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);

  const choose = async (choice: ConsentChoice) => {
    setBusy(true);
    setFailed(false);
    try {
      await giveConsent(choice);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="consent-title" className="flex flex-col gap-4">
      <div role="group" aria-label={t('welcome.language')} className="flex gap-2 self-end">
        {LANGUAGES.map(([language, label]) => (
          <Button
            key={language}
            lang={language}
            variant={settings.language === language ? 'primary' : 'secondary'}
            aria-pressed={settings.language === language}
            onClick={() => update({ language })}
          >
            {label}
          </Button>
        ))}
      </div>
      <h1 id="consent-title" ref={titleRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        {t('consent.title')}
      </h1>
      <p>{t('consent.intro')}</p>
      <ul className="flex flex-col border-t border-border">
        {POINTS.map(([Icon, key]) => (
          <li key={key} className="flex items-start gap-3 border-b border-border py-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            {t(key)}
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-bold">{t('guidelines.title')}</h2>
      {RULES.map(([title, Icon, keys]) => (
        <div key={title}>
          <h3 className="font-semibold">{t(title)}</h3>
          <ul>
            {keys.map((key) => (
              <li key={key} className="mt-1 flex items-start gap-2">
                <Icon size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p id="consent-agreement" className="border-l-4 border-primary bg-tint p-3 font-semibold">
        {t('consent.agreement')}
      </p>
      {failed && (
        <p role="alert" className="font-semibold text-accent">
          {t('consent.error')}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} aria-describedby="consent-agreement" onClick={() => void choose('history')}>
          {t('consent.agree')}
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          aria-describedby="consent-agreement"
          onClick={() => void choose('no_history')}
        >
          {t('consent.noHistory')}
        </Button>
      </div>
      <div className="flex flex-col">
        <Link to="/privacy" className="flex min-h-11 items-center font-semibold text-primary underline">
          {t('consent.policyLink')}
        </Link>
        <Link to="/about" className="flex min-h-11 items-center font-semibold text-primary underline">
          {t('about.title')}
        </Link>
      </div>
    </section>
  );
}
