import { Bot, FileText } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

// Says who wrote a text. Messages stored before this label existed have no model and show nothing.
export function OriginLabel({ model }: { model?: string | null }) {
  const { t } = useSettings();
  if (model === undefined) return null;
  const Icon = model ? Bot : FileText;
  return (
    <p className="mt-1 flex items-center gap-1 text-muted">
      <Icon size={14} className="shrink-0" aria-hidden="true" />
      {model ? t('origin.ai', { model }) : t('origin.prepared')}
    </p>
  );
}
