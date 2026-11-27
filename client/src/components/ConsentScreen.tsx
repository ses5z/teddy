import { useState } from 'react';
import type { ConsentChoice } from '@teddy/shared';
import { Clock, EyeOff, HeartPulse, UserX, type LucideIcon } from 'lucide-react';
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

// Shown before the first chat. Nothing is stored until one of the two buttons is pressed.
export function ConsentScreen() {
  const { t } = useSettings();
  const { giveConsent } = usePrivacy();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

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
      <h1 id="consent-title" className="text-2xl font-bold">
        {t('consent.title')}
      </h1>
      <ul className="flex flex-col border-t border-border">
        {POINTS.map(([Icon, key]) => (
          <li key={key} className="flex items-start gap-3 border-b border-border py-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            {t(key)}
          </li>
        ))}
      </ul>
      {failed && (
        <p role="alert" className="font-semibold text-accent">
          {t('consent.error')}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} onClick={() => void choose('history')}>
          {t('consent.agree')}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => void choose('no_history')}>
          {t('consent.noHistory')}
        </Button>
      </div>
      <Link to="/privacy" className="self-start font-semibold text-primary underline">
        {t('consent.policyLink')}
      </Link>
    </section>
  );
}
