import React from 'react';
import { WifiOff } from 'lucide-react';
import { getUiText, Language } from '../i18n/translations';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  lang: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  const t = getUiText(lang);

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-4 inset-x-3 sm:inset-x-auto sm:right-4 z-40 sm:max-w-sm rounded-2xl bg-zinc-900/95 dark:bg-zinc-800/95 backdrop-blur-xl text-white border border-white/15 shadow-2xl px-3.5 py-2.5 flex items-center gap-2.5"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span className="text-xs leading-snug">{t.offlineBanner}</span>
    </div>
  );
};
