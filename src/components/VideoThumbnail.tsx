import React, { useState } from 'react';
import { Clock, Check, Film } from 'lucide-react';
import { ArtworkVariant } from '../types/video';
import { Language } from '../i18n/translations';

interface VideoThumbnailProps {
  title: string;
  thumbnailUrl?: string;
  artworkVariant?: ArtworkVariant;
  durationLabel?: string;
  aspectRatio?: '16:9' | '9:16';
  isSavedWatchLater?: boolean;
  onToggleWatchLater?: (e: React.MouseEvent) => void;
  compact?: boolean;
  lang?: Language;
}

const ArtworkSvg: React.FC<{ variant: ArtworkVariant }> = ({ variant }) => {
  switch (variant) {
    case 'code-architecture':
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#020617] relative overflow-hidden flex items-center justify-center p-5">
          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="codeGlow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#818CF8" stopOpacity="0.06" />
              </linearGradient>
            </defs>
            <rect x="18" y="18" width="284" height="144" rx="10" fill="#0B1120" stroke="#334155" strokeWidth="1.5" />
            <rect x="18" y="18" width="284" height="24" rx="10" fill="#1E293B" />
            <circle cx="34" cy="30" r="3.5" fill="#F43F5E" />
            <circle cx="46" cy="30" r="3.5" fill="#F59E0B" />
            <circle cx="58" cy="30" r="3.5" fill="#10B981" />
            <rect x="34" y="56" width="90" height="8" rx="4" fill="#38BDF8" />
            <rect x="48" y="74" width="140" height="7" rx="3.5" fill="#94A3B8" opacity="0.6" />
            <rect x="48" y="90" width="110" height="7" rx="3.5" fill="#34D399" opacity="0.85" />
            <rect x="48" y="106" width="165" height="7" rx="3.5" fill="#64748B" opacity="0.6" />
            <rect x="34" y="124" width="75" height="8" rx="4" fill="#818CF8" />
            <rect x="200" y="54" width="84" height="86" rx="8" fill="url(#codeGlow)" stroke="#38BDF8" strokeOpacity="0.4" />
            <path d="M222 86 L242 74 L262 86 L262 108 L242 120 L222 108 Z" fill="none" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="242" cy="97" r="6" fill="#38BDF8" />
          </svg>
        </div>
      );
    case 'retro-arcade':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#1E1035] via-[#3B0764] to-[#110822] relative overflow-hidden">
          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
            <circle cx="160" cy="76" r="42" fill="#F43F5E" />
            <rect x="112" y="70" width="96" height="6" fill="#1E1035" />
            <rect x="112" y="84" width="96" height="5" fill="#1E1035" />
            <rect x="112" y="96" width="96" height="4" fill="#1E1035" />
            <path d="M0 116 L48 92 L92 112 L138 82 L188 110 L238 86 L284 106 L320 94 L320 180 L0 180 Z" fill="#0F071E" />
            <line x1="0" y1="130" x2="320" y2="130" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
            <line x1="0" y1="148" x2="320" y2="148" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
            <line x1="0" y1="168" x2="320" y2="168" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
            <line x1="160" y1="116" x2="40" y2="180" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
            <line x1="160" y1="116" x2="115" y2="180" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
            <line x1="160" y1="116" x2="205" y2="180" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
            <line x1="160" y1="116" x2="280" y2="180" stroke="#FB7185" strokeWidth="1" opacity="0.45" />
          </svg>
        </div>
      );
    case 'podcast-wave':
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#18181B] via-[#27272A] to-[#09090B] relative overflow-hidden">
          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
            <circle cx="84" cy="90" r="46" fill="#27272A" stroke="#F59E0B" strokeWidth="2" />
            <rect x="74" y="64" width="20" height="34" rx="10" fill="#F59E0B" />
            <path d="M62 84 A22 22 0 0 0 106 84" fill="none" stroke="#FAFAFA" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="84" y1="106" x2="84" y2="122" stroke="#FAFAFA" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="72" y1="122" x2="96" y2="122" stroke="#FAFAFA" strokeWidth="2.5" strokeLinecap="round" />
            {[155, 170, 185, 200, 215, 230, 245, 260, 275, 290].map((x, idx) => {
              const heights = [24, 52, 74, 38, 88, 60, 42, 70, 32, 20];
              const h = heights[idx];
              return (
                <rect
                  key={x}
                  x={x}
                  y={90 - h / 2}
                  width="7"
                  height={h}
                  rx="3.5"
                  fill={idx % 2 === 0 ? '#F59E0B' : '#E4E4E7'}
                  opacity={idx % 2 === 0 ? 0.95 : 0.7}
                />
              );
            })}
          </svg>
        </div>
      );
    case 'space-orbit':
      return (
        <div className="w-full h-full bg-gradient-to-tr from-[#020617] via-[#0F172A] to-[#172554] relative overflow-hidden">
          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
            <circle cx="48" cy="36" r="1.5" fill="#E2E8F0" />
            <circle cx="272" cy="44" r="2" fill="#93C5FD" />
            <circle cx="242" cy="142" r="1.5" fill="#E2E8F0" />
            <circle cx="64" cy="136" r="1.2" fill="#CBD5E1" />
            <circle cx="160" cy="90" r="64" fill="none" stroke="#3B82F6" strokeOpacity="0.3" strokeDasharray="4 4" />
            <ellipse cx="160" cy="90" rx="108" ry="34" transform="rotate(-18 160 90)" fill="none" stroke="#60A5FA" strokeOpacity="0.55" strokeWidth="1.5" />
            <circle cx="160" cy="90" r="26" fill="#1D4ED8" />
            <circle cx="152" cy="82" r="20" fill="#60A5FA" opacity="0.35" />
            <circle cx="248" cy="60" r="7" fill="#FBBF24" />
          </svg>
        </div>
      );
    case 'finance-chart':
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#022C22] relative overflow-hidden">
          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
            <line x1="32" y1="144" x2="288" y2="144" stroke="#6EE7B7" strokeOpacity="0.3" />
            <line x1="32" y1="104" x2="288" y2="104" stroke="#6EE7B7" strokeOpacity="0.18" />
            <line x1="32" y1="64" x2="288" y2="64" stroke="#6EE7B7" strokeOpacity="0.18" />
            <path
              d="M32 132 L82 118 L128 124 L176 86 L224 92 L288 42 L288 144 L32 144 Z"
              fill="#34D399"
              fillOpacity="0.18"
            />
            <path
              d="M32 132 L82 118 L128 124 L176 86 L224 92 L288 42"
              fill="none"
              stroke="#6EE7B7"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="176" cy="86" r="4.5" fill="#ECFDF5" />
            <circle cx="288" cy="42" r="5.5" fill="#FBBF24" />
          </svg>
        </div>
      );
    case 'indie-cinema':
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#1C1917] via-[#292524] to-[#0C0A09] relative overflow-hidden">
          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
            <rect x="28" y="24" width="264" height="132" rx="6" fill="#0C0A09" stroke="#57534E" strokeWidth="1.5" />
            <rect x="46" y="42" width="68" height="96" rx="4" fill="#DC2626" opacity="0.85" />
            <rect x="126" y="42" width="68" height="96" rx="4" fill="#D97706" opacity="0.85" />
            <rect x="206" y="42" width="68" height="96" rx="4" fill="#0D9488" opacity="0.85" />
            <circle cx="80" cy="90" r="18" fill="#1C1917" opacity="0.45" />
            <circle cx="160" cy="90" r="18" fill="#1C1917" opacity="0.45" />
            <circle cx="240" cy="90" r="18" fill="#1C1917" opacity="0.45" />
          </svg>
        </div>
      );
    case 'short-street':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#0F172A] via-[#1E1B4B] to-[#3B0764] relative overflow-hidden">
          <svg viewBox="0 0 180 320" className="w-full h-full" aria-hidden="true">
            <rect x="24" y="40" width="40" height="86" rx="6" fill="#EF4444" opacity="0.85" />
            <rect x="116" y="70" width="38" height="68" rx="6" fill="#F59E0B" opacity="0.85" />
            <circle cx="90" cy="175" r="36" fill="#38BDF8" opacity="0.25" />
            <path d="M20 320 L74 190 L106 190 L160 320 Z" fill="#020617" opacity="0.7" />
            <line x1="90" y1="196" x2="90" y2="316" stroke="#FDE047" strokeWidth="3" strokeDasharray="10 8" />
          </svg>
        </div>
      );
    case 'short-kitchen':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#451A03] via-[#78350F] to-[#1C1917] relative overflow-hidden">
          <svg viewBox="0 0 180 320" className="w-full h-full" aria-hidden="true">
            <circle cx="90" cy="175" r="56" fill="#FDE047" opacity="0.9" />
            <circle cx="90" cy="175" r="44" fill="#FACC15" />
            <circle cx="76" cy="162" r="9" fill="#FEF08A" opacity="0.7" />
            <path d="M58 98 Q66 78 58 60" stroke="#FDBA74" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.65" />
            <path d="M90 92 Q98 70 90 50" stroke="#FDBA74" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.65" />
            <path d="M122 98 Q130 78 122 60" stroke="#FDBA74" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.65" />
          </svg>
        </div>
      );
    case 'short-synth':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#18181B] via-[#27272A] to-[#09090B] relative overflow-hidden">
          <svg viewBox="0 0 180 320" className="w-full h-full" aria-hidden="true">
            <circle cx="90" cy="128" r="52" fill="#09090B" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="90" cy="128" r="18" fill="#F59E0B" />
            <circle cx="90" cy="128" r="5" fill="#09090B" />
            {[36, 56, 76, 96, 116, 136].map((x, i) => (
              <rect key={x} x={x} y={214 + (i % 2) * 14} width="10" height={42 - (i % 2) * 14} rx="5" fill="#FBBF24" />
            ))}
          </svg>
        </div>
      );
    case 'short-trail':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#064E3B] via-[#047857] to-[#022C22] relative overflow-hidden">
          <svg viewBox="0 0 180 320" className="w-full h-full" aria-hidden="true">
            <circle cx="132" cy="76" r="24" fill="#FDE68A" opacity="0.9" />
            <path d="M0 220 L58 142 L116 200 L150 156 L180 198 L180 320 L0 320 Z" fill="#065F46" />
            <path d="M46 250 L90 198 L134 250 Z" fill="#F59E0B" />
            <path d="M90 198 L112 250 L134 250 Z" fill="#D97706" />
          </svg>
        </div>
      );
    case 'short-design':
    default:
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#020617] relative overflow-hidden">
          <svg viewBox="0 0 180 320" className="w-full h-full" aria-hidden="true">
            <rect x="26" y="72" width="128" height="168" rx="12" fill="#0B1120" stroke="#38BDF8" strokeWidth="1.5" />
            <rect x="42" y="96" width="64" height="9" rx="4.5" fill="#38BDF8" />
            <rect x="42" y="120" width="94" height="7" rx="3.5" fill="#94A3B8" opacity="0.65" />
            <rect x="42" y="138" width="80" height="7" rx="3.5" fill="#34D399" opacity="0.85" />
            <rect x="42" y="156" width="90" height="7" rx="3.5" fill="#818CF8" opacity="0.85" />
            <rect x="42" y="186" width="96" height="28" rx="6" fill="#1E293B" />
          </svg>
        </div>
      );
  }
};

export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  title,
  thumbnailUrl,
  artworkVariant,
  durationLabel,
  aspectRatio = '16:9',
  isSavedWatchLater = false,
  onToggleWatchLater,
  compact = false,
  lang = 'th',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const aspectClass = aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-video';

  return (
    <div
      className={`group/thumb relative w-full ${aspectClass} overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800 select-none`}
    >
      {thumbnailUrl && !imgFailed ? (
        <img
          src={thumbnailUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover/thumb:scale-[1.03]"
        />
      ) : artworkVariant ? (
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover/thumb:scale-[1.03]">
          <ArtworkSvg variant={artworkVariant} />
        </div>
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-950 flex flex-col items-center justify-center p-4 text-zinc-300">
          <Film className="w-8 h-8 mb-2 opacity-75" />
          <span className="text-xs text-center line-clamp-2 font-medium">{title}</span>
        </div>
      )}

      {/* Subtle bottom contrast scrim for timestamp legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

      {/* Watch Later hover action */}
      {onToggleWatchLater && !compact && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchLater(e);
          }}
          title={
            isSavedWatchLater
              ? lang === 'en'
                ? 'Remove from Watch later'
                : 'นำออกจากดูภายหลัง'
              : lang === 'en'
                ? 'Save to Watch later'
                : 'บันทึกไว้ดูภายหลัง'
          }
          aria-label={
            isSavedWatchLater
              ? lang === 'en'
                ? 'Remove from Watch later'
                : 'นำออกจากดูภายหลัง'
              : lang === 'en'
                ? 'Save to Watch later'
                : 'บันทึกไว้ดูภายหลัง'
          }
          className="absolute top-2 right-2 z-10 opacity-0 group-hover/thumb:opacity-100 focus:opacity-100 transition-opacity duration-150 flex items-center gap-1.5 rounded-md bg-black/80 hover:bg-black text-white px-2 py-1 text-xs font-medium cursor-pointer"
        >
          {isSavedWatchLater ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'en' ? 'Saved' : 'บันทึกแล้ว'}</span>
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Watch later' : 'ดูภายหลัง'}</span>
            </>
          )}
        </button>
      )}

      {/* Duration stamp */}
      {durationLabel && (
        <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/85 px-1.5 py-0.5 text-[11px] font-mono font-medium text-white tabular-nums tracking-tight">
          {durationLabel}
        </span>
      )}
    </div>
  );
};
