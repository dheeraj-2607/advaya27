import { useState, type CSSProperties } from 'react';
import { ASSETS } from '../constants/assets';

interface LogoMarkProps {
  variant: 'cream' | 'crimson';
  alt?: string;
  className?: string;
  style?: CSSProperties;
  ariaHidden?: boolean;
}

export function AdvayaLogo({
  variant,
  alt = 'ADVAYA',
  className = '',
  style,
  ariaHidden = false,
}: LogoMarkProps) {
  const [failed, setFailed] = useState(false);
  const src = variant === 'cream' ? ASSETS.logoCream : ASSETS.logoCrimson;
  const fallbackColor = variant === 'cream' ? 'text-poster-cream' : 'text-light-primary-container';

  if (failed) {
    return (
      <svg
        viewBox="0 0 64 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} ${fallbackColor}`}
        style={style}
        aria-hidden={ariaHidden || alt === ''}
        role={ariaHidden || alt === '' ? undefined : 'img'}
        aria-label={ariaHidden || alt === '' ? undefined : alt}
      >
        <path
          d="M32 4L58 19V42L32 57L14 46.5V35.5L32 25L46 33V24L32 16L10 28.5V53L32 68L58 53"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M14 35.5L46 17"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <img
      src={src}
      alt={ariaHidden ? '' : alt}
      aria-hidden={ariaHidden || undefined}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
}

interface CampusIllustrationProps {
  inverted?: boolean;
  className?: string;
}

export function CampusCutout({ inverted = false, className = '' }: CampusIllustrationProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        viewBox="0 0 420 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} ${inverted ? 'text-poster-cream/85' : 'text-light-primary-container/80'}`}
        aria-hidden="true"
      >
        <path
          d="M20 198V118H120V82H210V52L270 30L330 52V82H405V198"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path d="M55 135H95V165H55ZM145 105H185V135H145ZM240 105H280V135H240ZM345 105H385V135H345Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <img
      src={ASSETS.buildingCutout}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${inverted ? 'invert' : ''}`}
    />
  );
}
