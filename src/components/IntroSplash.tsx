import React, { useEffect, useState } from 'react';
import { Language } from '../i18n/translations';

interface IntroSplashProps {
  lang: Language;
  isArchiveLoading: boolean;
  onFinish: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({
  lang,
  isArchiveLoading,
  onFinish,
}) => {
  const isEn = lang === 'en';
  const [logoFailed, setLogoFailed] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [maxElapsed, setMaxElapsed] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const minTimer = window.setTimeout(() => setMinElapsed(true), 1500);
    const maxTimer = window.setTimeout(() => setMaxElapsed(true), 2400);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (!exiting && ((minElapsed && !isArchiveLoading) || maxElapsed)) {
      setExiting(true);
    }
  }, [exiting, minElapsed, maxElapsed, isArchiveLoading]);

  useEffect(() => {
    if (!exiting) return;
    const exitTimer = window.setTimeout(onFinish, 450);
    return () => window.clearTimeout(exitTimer);
  }, [exiting, onFinish]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isEn ? 'Loading DICETUBE' : 'กำลังโหลด DICETUBE'}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 bg-[#f4efff]/78 dark:bg-[#0e0b16]/82 backdrop-blur-2xl transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Center animated translucent crystal die + DICETUBE logo */}
      <div className="flex flex-col items-center text-center animate-splash-enter">
        {/* Animated colorless translucent glass die */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 mb-5 animate-splash-die">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full drop-shadow-[0_14px_28px_rgba(95,60,180,0.16)] dark:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
            fill="none"
          >
            <defs>
              <linearGradient id="splash-die-face" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.44" />
              </linearGradient>
              <linearGradient id="splash-die-edge" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.78" />
              </linearGradient>
            </defs>

            <rect
              x="19"
              y="19"
              width="66"
              height="66"
              rx="16"
              className="fill-white/15 dark:fill-white/[0.04] stroke-white/50 dark:stroke-white/20"
              strokeWidth="1.2"
            />
            <rect
              x="13"
              y="13"
              width="66"
              height="66"
              rx="16"
              fill="url(#splash-die-face)"
              stroke="url(#splash-die-edge)"
              strokeWidth="1.8"
              className="dark:opacity-45"
            />
            <rect
              x="17"
              y="17"
              width="58"
              height="58"
              rx="13"
              className="stroke-white/45 dark:stroke-white/20"
              strokeWidth="0.9"
            />
            {[
              [34, 34],
              [66, 34],
              [50, 50],
              [34, 66],
              [66, 66],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx - 4}
                cy={cy - 4}
                r="5.2"
                className="fill-white/75 stroke-purple-900/15 dark:fill-white/25 dark:stroke-white/30"
                strokeWidth="1"
              />
            ))}
          </svg>
        </div>

        {/* DICETUBE Logo */}
        <div className="mb-5 flex justify-center">
          {!logoFailed ? (
            <div className="w-48 sm:w-56 h-11 sm:h-12 overflow-hidden flex items-center justify-center">
              <img
                src="/assets/aistudio/DICETUBEBK-Photoroom_63650f97.png"
                alt="DICETUBE"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="block dark:hidden w-full h-auto max-w-none select-none"
              />
              <img
                src="/assets/aistudio/DICETUBEWT-Photoroom_c644f3c9.png"
                alt="DICETUBE"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="hidden dark:block w-full h-auto max-w-none select-none"
              />
            </div>
          ) : (
            <span className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              DICETUBE
            </span>
          )}
        </div>

        {/* Smooth animated loading bar */}
        <div className="w-48 sm:w-56 h-1 rounded-full overflow-hidden bg-purple-300/40 dark:bg-white/10">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-purple-500 via-violet-500 to-purple-400 animate-splash-bar" />
        </div>

        <p className="mt-3.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 tracking-wide">
          {isEn ? 'Entering DICETUBE...' : 'กำลังเข้าสู่ DICETUBE...'}
        </p>
      </div>

      {/* Subtle upcoming Hostinger notice at bottom */}
      <p className="fixed bottom-6 left-4 right-4 text-center text-[11px] text-zinc-500/90 dark:text-zinc-400/80">
        {isEn
          ? 'Soon migrating from Render to Hostinger for faster performance'
          : 'เร็วๆ นี้กำลังจะย้ายโฮสติ้งจาก Render ไปยัง Hostinger เพื่อความรวดเร็วยิ่งขึ้น'}
      </p>
    </div>
  );
};
