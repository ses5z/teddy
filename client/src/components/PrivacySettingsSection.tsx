import { useEffect, useState } from 'react';
import type { PrivacySettings } from '@teddy/shared';
import { Link, useLocation } from 'react-router-dom';
import { usePrivacy } from '../context/PrivacyContext';
import { useSettings } from '../context/SettingsContext';
import type { TKey } from '../i18n';
import { Button } from './Button';

const TOGGLES: [keyof PrivacySettings, TKey, TKey][] = [
  ['chatHistory', 'privacy.history', 'privacy.historyHint'],
  ['personalized', 'privacy.personalized', 'privacy.personalizedHint'],
  ['improve', 'privacy.improve', 'privacy.improveHint'],
];

// Settings > Privacy: the three switches, data download and full deletion.
export function PrivacySettingsSection() {
  const { t } = useSettings();
  const { state, needsConsent, updateSettings, exportData, deleteAll } = usePrivacy();
  const { hash } = useLocation();
  const [error, setError] = useState<TKey | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  // The chat's shield links to /settings#privacy.
  useEffect(() => {
    if (hash === '#privacy') document.getElementById('privacy')?.scrollIntoView?.();
  }, [hash]);

  const run = async (action: () => Promise<void>, failure: TKey) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section id="privacy" aria-labelledby="privacy-title" className="mb-4 flex flex-col gap-3 border-b border-border pb-4">
        <h2 id="privacy-title" className="text-xl font-bold">
          {t('privacy.title')}
        </h2>
        {needsConsent && <p className="text-muted">{t('privacy.noConsent')}</p>}
        {TOGGLES.map(([key, label, hint]) => (
          <div key={key}>
            <label className="flex min-h-11 items-center gap-2 font-semibold">
              <input
                type="checkbox"
                className="size-5"
                aria-describedby={`privacy-${key}-hint`}
                disabled={needsConsent || busy}
                checked={state?.settings[key] ?? false}
                onChange={(event) => void run(() => updateSettings({ [key]: event.target.checked }), 'privacy.error')}
              />
              {t(label)}
            </label>
            <p id={`privacy-${key}-hint`} className="pl-7 text-muted">
              {t(hint)}
            </p>
          </div>
        ))}
        <Link to="/privacy#rights" className="self-start font-semibold text-primary underline">
          {t('privacy.rights')}
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t('settings.data')}</h2>
        {error && (
          <p role="alert" className="font-semibold text-accent">
            {t(error)}
          </p>
        )}
        <Button
          variant="secondary"
          className="self-start"
          disabled={busy}
          onClick={() => void run(exportData, 'privacy.downloadError')}
        >
          {t('privacy.download')}
        </Button>
        <p className="text-muted">{t('privacy.deleteInfo')}</p>
        {confirmingDelete ? (
          <div role="group" aria-label={t('settings.resetConfirm')}>
            <p className="mb-2 font-semibold text-accent">{t('settings.resetConfirm')}</p>
            <div className="flex flex-wrap gap-2">
              <Button disabled={busy} onClick={() => void run(deleteAll, 'privacy.deleteError')}>
                {t('privacy.deleteYes')}
              </Button>
              <Button variant="secondary" onClick={() => setConfirmingDelete(false)}>
                {t('settings.resetNo')}
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="secondary" className="self-start" onClick={() => setConfirmingDelete(true)}>
            {t('privacy.delete')}
          </Button>
        )}
      </section>
    </>
  );
}
