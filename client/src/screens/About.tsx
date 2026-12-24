import { useEffect, useState } from 'react';
import type { HealthResponse } from '@teddy/shared';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import type { TKey } from '../i18n';
import { api } from '../services/api';

const SECTIONS: [TKey, TKey[]][] = [
  ['about.sources', ['about.sources1', 'about.sources2', 'about.sources3']],
  ['about.limits', ['about.limits1', 'about.limits2', 'about.limits3', 'about.limits4', 'about.limits5']],
  ['about.report', ['about.report1']],
  ['about.contact', ['about.contact1', 'about.contact2']],
  ['about.governance', ['about.governance1']],
  ['about.policies', ['about.policies1', 'about.policies2', 'about.policies3', 'about.policies4']],
];

export function About() {
  const { t } = useSettings();
  const [health, setHealth] = useState<HealthResponse | 'down' | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth('down'));
  }, []);

  const mode = () => {
    if (!health) return t('about.modeLoading');
    if (health === 'down') return t('settings.serverDown');
    return health.aiMode === 'live'
      ? t('about.modeLive', { model: health.aiModel ?? '?' })
      : t('about.modeDemo');
  };

  return (
    <article className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">{t('about.title')}</h1>
      <p>{t('about.what')}</p>
      <ul className="border-l-4 border-primary bg-tint p-3 font-semibold">
        <li>{t('about.notHuman')}</li>
        <li>{t('about.notOfficial')}</li>
      </ul>
      <section className="border-t border-border pt-3">
        <h2 className="mb-2 text-xl font-bold">{t('about.mode')}</h2>
        <p role="status">{mode()}</p>
      </section>
      {SECTIONS.map(([title, items]) => (
        <section key={title} className="border-t border-border pt-3">
          <h2 className="mb-2 text-xl font-bold">{t(title)}</h2>
          <ul className="list-disc pl-5">
            {items.map((key) => (
              <li key={key} className="mb-1">
                {t(key)}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link to="/privacy" className="flex min-h-11 items-center self-start font-semibold text-primary underline">
        {t('consent.policyLink')}
      </Link>
    </article>
  );
}
