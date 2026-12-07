import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { getUiText, Language } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'pill' | 'sidebar';
  onAfterAction?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'pill',
  onAfterAction,
}) => {
  const t = getUiText(lang);
  const { isInstallable, isInstalled, isIOS, isAndroid, isInAppBrowser, install } =
    usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!guideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [guideOpen]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result === 'unavailable') {
        setGuideOpen(true);
      } else {
        onAfterAction?.();
      }
      return;
    }
    setGuideOpen(true);
  };

  const buttonClass =
    variant === 'sidebar'
      ? 'mt-2 w-full h-9 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer'
      : 'h-10 sm:h-9 w-full sm:w-auto px-4 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        <Download className={variant === 'sidebar' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        <span>{t.installAppBtn}</span>
      </button>

      {guideOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            onClick={() => setGuideOpen(false)}
          >
            <div
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white/95 dark:bg-[#1a1528]/95 backdrop-blur-xl border border-purple-200/70 dark:border-white/15 shadow-2xl p-5 sm:p-6 text-zinc-900 dark:text-zinc-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="DICETUBE"
                    className="w-12 h-12 rounded-xl border border-purple-200/70 dark:border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <h2
                      id="pwa-install-guide-title"
                      className="text-base sm:text-lg font-bold leading-snug"
                    >
                      {t.installModalTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {t.installModalSubtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label={t.close}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isInAppBrowser && (
                <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5 leading-relaxed">
                  <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.installInAppBrowserHint}</span>
                </div>
              )}

              {isIOS ? (
                <ol className="space-y-3 text-sm text-zinc-800 dark:text-zinc-200">
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-purple-50/70 dark:bg-white/[0.05] border border-purple-200/50 dark:border-white/10">
                    <Share className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{t.installIosStep1}</span>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-purple-50/70 dark:bg-white/[0.05] border border-purple-200/50 dark:border-white/10">
                    <PlusSquare className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{t.installIosStep2}</span>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-purple-50/70 dark:bg-white/[0.05] border border-purple-200/50 dark:border-white/10">
                    <Smartphone className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{t.installIosStep3}</span>
                  </li>
                </ol>
              ) : isAndroid ? (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-purple-50/70 dark:bg-white/[0.05] border border-purple-200/50 dark:border-white/10 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  <MoreVertical className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <span>{t.installAndroidFallback}</span>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-purple-50/70 dark:bg-white/[0.05] border border-purple-200/50 dark:border-white/10 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  <Download className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <span>{t.installDesktopFallback}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setGuideOpen(false);
                  onAfterAction?.();
                }}
                className="mt-5 w-full min-h-[44px] py-2.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.installGotIt}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
