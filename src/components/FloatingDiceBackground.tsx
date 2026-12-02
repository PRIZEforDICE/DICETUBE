import React from 'react';

interface DiceSpec {
  id: string;
  top: string;
  left?: string;
  right?: string;
  size: number;
  rotate: number;
  opacity: number;
  animClass: string;
  delay: string;
  pips: [number, number][];
}

const DICE_SPECS: DiceSpec[] = [
  {
    id: 'd1',
    top: '8%',
    left: '6%',
    size: 112,
    rotate: -14,
    opacity: 0.72,
    animClass: 'animate-dice-float-a',
    delay: '0s',
    pips: [
      [50, 50],
    ],
  },
  {
    id: 'd2',
    top: '14%',
    right: '8%',
    size: 88,
    rotate: 18,
    opacity: 0.68,
    animClass: 'animate-dice-float-b',
    delay: '-3s',
    pips: [
      [34, 34],
      [66, 34],
      [50, 50],
      [34, 66],
      [66, 66],
    ],
  },
  {
    id: 'd3',
    top: '38%',
    left: '16%',
    size: 74,
    rotate: 22,
    opacity: 0.58,
    animClass: 'animate-dice-float-c',
    delay: '-6s',
    pips: [
      [35, 35],
      [65, 65],
    ],
  },
  {
    id: 'd4',
    top: '44%',
    right: '14%',
    size: 122,
    rotate: -18,
    opacity: 0.65,
    animClass: 'animate-dice-float-a',
    delay: '-9s',
    pips: [
      [34, 34],
      [66, 34],
      [34, 50],
      [66, 50],
      [34, 66],
      [66, 66],
    ],
  },
  {
    id: 'd5',
    top: '68%',
    left: '7%',
    size: 96,
    rotate: 12,
    opacity: 0.64,
    animClass: 'animate-dice-float-b',
    delay: '-5s',
    pips: [
      [34, 34],
      [50, 50],
      [66, 66],
    ],
  },
  {
    id: 'd6',
    top: '76%',
    right: '9%',
    size: 82,
    rotate: -24,
    opacity: 0.6,
    animClass: 'animate-dice-float-c',
    delay: '-11s',
    pips: [
      [35, 35],
      [65, 35],
      [35, 65],
      [65, 65],
    ],
  },
  {
    id: 'd7',
    top: '27%',
    left: '48%',
    size: 66,
    rotate: 9,
    opacity: 0.48,
    animClass: 'animate-dice-float-b',
    delay: '-2s',
    pips: [
      [50, 50],
    ],
  },
  {
    id: 'd8',
    top: '60%',
    left: '53%',
    size: 76,
    rotate: -11,
    opacity: 0.5,
    animClass: 'animate-dice-float-a',
    delay: '-7s',
    pips: [
      [34, 34],
      [66, 34],
      [50, 50],
      [34, 66],
      [66, 66],
    ],
  },
];

export const FloatingDiceBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {DICE_SPECS.map((die) => (
        <div
          key={die.id}
          className={`absolute ${die.animClass}`}
          style={{
            top: die.top,
            left: die.left,
            right: die.right,
            width: die.size,
            height: die.size,
            opacity: die.opacity,
            animationDelay: die.delay,
          }}
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full drop-shadow-[0_10px_24px_rgba(30,20,60,0.06)] dark:drop-shadow-[0_10px_24px_rgba(0,0,0,0.28)]"
            style={{ transform: `rotate(${die.rotate}deg)` }}
            fill="none"
          >
            <defs>
              <linearGradient id={`glass-face-${die.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.30" />
              </linearGradient>
              <linearGradient id={`glass-edge-${die.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.65" />
              </linearGradient>
            </defs>

            {/* Colorless translucent back offset edge giving subtle 3D cube depth */}
            <rect
              x="19"
              y="19"
              width="66"
              height="66"
              rx="16"
              className="fill-white/10 dark:fill-white/[0.03] stroke-white/40 dark:stroke-white/15"
              strokeWidth="1.2"
            />

            {/* Main colorless translucent crystal die face */}
            <rect
              x="13"
              y="13"
              width="66"
              height="66"
              rx="16"
              fill={`url(#glass-face-${die.id})`}
              stroke={`url(#glass-edge-${die.id})`}
              strokeWidth="1.6"
              className="dark:opacity-35"
            />

            {/* Inner specular rim */}
            <rect
              x="16.5"
              y="16.5"
              width="59"
              height="59"
              rx="13"
              className="stroke-white/35 dark:stroke-white/15"
              strokeWidth="0.9"
            />

            {/* Colorless frosted pips */}
            {die.pips.map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx - 4}
                cy={cy - 4}
                r="5.2"
                className="fill-white/55 stroke-zinc-900/12 dark:fill-white/18 dark:stroke-white/25"
                strokeWidth="1"
              />
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
};
