import { useEffect, useState } from 'react';
import { AdvayaLogo } from './BrandImage';

interface PreloaderProps {
  onDissolveStart?: () => void;
  onComplete?: () => void;
}

export function Preloader({ onDissolveStart, onComplete }: PreloaderProps) {
  const [dissolving, setDissolving] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setHidden(true);
      onDissolveStart?.();
      onComplete?.();
      return;
    }

    const dissolveTimer = window.setTimeout(() => {
      setDissolving(true);
      onDissolveStart?.();
    }, 3200);

    const hideTimer = window.setTimeout(() => {
      setHidden(true);
      onComplete?.();
    }, 4200);

    return () => {
      window.clearTimeout(dissolveTimer);
      window.clearTimeout(hideTimer);
    };
  }, [onDissolveStart, onComplete]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className={`preloader-surface fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none ${
        dissolving ? 'is-dissolving' : 'pointer-events-auto'
      }`}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.05s' }}
          d="M 140,-20 C 180,180 60,340 160,540 C 260,740 420,860 360,1020"
          stroke="#5E0B24"
          strokeWidth="2.5"
          strokeOpacity="0.35"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.14s' }}
          d="M 880,-20 C 720,110 500,190 300,240 C 180,270 190,410 340,500"
          stroke="#7A1030"
          strokeWidth="3.5"
          strokeOpacity="0.72"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.22s' }}
          d="M 620,-20 C 520,80 340,110 220,-20"
          stroke="#6E0F2D"
          strokeWidth="3"
          strokeOpacity="0.55"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.08s' }}
          d="M -20,310 C 120,520 260,640 520,690 C 760,735 900,820 1020,960"
          stroke="#6E0F2D"
          strokeWidth="3.2"
          strokeOpacity="0.62"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.18s' }}
          d="M -20,610 C 160,740 340,780 600,770 C 820,760 940,860 880,1020"
          stroke="#7A1030"
          strokeWidth="3"
          strokeOpacity="0.58"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.10s' }}
          d="M 1020,60 C 840,210 740,270 760,340 C 780,410 900,450 1020,510"
          stroke="#7A1030"
          strokeWidth="3.2"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.20s' }}
          d="M 1020,600 C 840,530 660,510 520,540 C 380,570 280,680 340,840"
          stroke="#5E0B24"
          strokeWidth="2.5"
          strokeOpacity="0.38"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.12s' }}
          d="M 510,1020 C 540,840 620,720 760,680 C 880,645 960,690 1020,740"
          stroke="#5E0B24"
          strokeWidth="2.5"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />
        <path
          pathLength={1000}
          className="loader-line"
          style={{ animationDelay: '0.24s' }}
          d="M 850,1020 C 930,900 880,780 680,770 C 460,760 220,740 -20,630"
          stroke="#6E0F2D"
          strokeWidth="3"
          strokeOpacity="0.52"
          strokeLinecap="round"
        />
      </svg>

      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="advaya-loader-tint" colorInterpolationFilters="sRGB">
            <feFlood floodColor="#DF1352" result="flood" />
            <feComposite in="flood" in2="SourceAlpha" operator="in" result="tinted" />
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#DF1352" floodOpacity="0.32" />
          </filter>
        </defs>
      </svg>

      <div className="relative z-10 flex items-center justify-center loader-logo-reveal">
        <AdvayaLogo
          variant="crimson"
          alt=""
          ariaHidden
          className="w-40 h-56 md:w-48 md:h-64 object-contain"
          style={{ filter: 'url(#advaya-loader-tint)' }}
        />
      </div>
    </div>
  );
}
