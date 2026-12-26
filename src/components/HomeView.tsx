import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import { ASSETS, EVENT_TARGET_TIMESTAMP, SOCIAL_LINKS } from '../constants/assets';
import { AdvayaLogo, CampusCutout } from './BrandImage';
import { GrainCanvas } from './GrainCanvas';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';

const COMING_SOON_COPY =
  "No sleep, full throttle. Hackathons, bot battles, and high-voltage chaos are locking in—don't blink.";

function LitCopy({ active, inverted = false }: { active: boolean; inverted?: boolean }) {
  return (
    <p
      aria-label={inverted ? undefined : COMING_SOON_COPY}
      className={`font-body text-body-md max-w-md mt-4 text-balance ${
        inverted ? 'text-poster-cream/90' : 'text-light-on-surface-variant'
      }`}
    >
      {Array.from(COMING_SOON_COPY).map((char, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={
            active ? (inverted ? 'cs-letter-lit-inv' : 'cs-letter-lit') : 'cs-letter-idle'
          }
          style={active ? { animationDelay: `${(idx * 0.026).toFixed(3)}s` } : undefined}
        >
          {char}
        </span>
      ))}
    </p>
  );
}

interface CountdownState {
  days: string;
  hours: string;
  mins: string;
  secs: string;
}

function getCountdown(): CountdownState {
  const diff = Math.max(0, EVENT_TARGET_TIMESTAMP - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days: pad(d),
    hours: pad(h),
    mins: pad(m),
    secs: pad(s),
  };
}

interface HomeViewProps {
  heroReady: boolean;
  invertedHeaderRef: RefObject<HTMLDivElement | null>;
  onScrollStateChange: (state: { onLightSection: boolean; showYear27: boolean }) => void;
  onOpenBrochure: () => void;
}

function CountdownBlock({
  countdown,
  inverted = false,
}: {
  countdown: CountdownState;
  inverted?: boolean;
}) {
  const numClass = inverted
    ? 'font-mono text-title-lg md:text-mono-lg tabular-nums text-poster-cream'
    : 'font-mono text-title-lg md:text-mono-lg tabular-nums text-light-primary';
  const secClass = inverted
    ? 'font-mono text-title-lg md:text-mono-lg tabular-nums text-poster-cream'
    : 'font-mono text-title-lg md:text-mono-lg tabular-nums text-light-secondary';
  const labelClass = inverted
    ? 'font-mono text-label-sm text-poster-cream/80'
    : 'font-mono text-label-sm text-light-on-surface-variant';
  const sepClass = inverted
    ? 'font-mono text-title-lg md:text-mono-lg text-poster-cream/60'
    : 'font-mono text-title-lg md:text-mono-lg text-light-outline';

  return (
    <div className="flex items-center gap-2.5 md:gap-3 py-1 bg-transparent" aria-label="Launch countdown">
      <div className="flex flex-col items-center">
        <span className={numClass}>{countdown.days}</span>
        <span className={labelClass}>DAYS</span>
      </div>
      <span className={sepClass}>:</span>
      <div className="flex flex-col items-center">
        <span className={numClass}>{countdown.hours}</span>
        <span className={labelClass}>HRS</span>
      </div>
      <span className={sepClass}>:</span>
      <div className="flex flex-col items-center">
        <span className={numClass}>{countdown.mins}</span>
        <span className={labelClass}>MIN</span>
      </div>
      <span className={sepClass}>:</span>
      <div className="flex flex-col items-center">
        <span className={secClass}>{countdown.secs}</span>
        <span className={labelClass}>SEC</span>
      </div>
    </div>
  );
}

export function HomeView({
  heroReady,
  invertedHeaderRef,
  onScrollStateChange,
  onOpenBrochure,
}: HomeViewProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() => getCountdown());
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [comingSoonReached, setComingSoonReached] = useState(false);

  const comingSoonRef = useRef<HTMLElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const sunSvgRef = useRef<SVGSVGElement>(null);
  const invertedStageRef = useRef<HTMLDivElement>(null);
  const invertedFooterRef = useRef<HTMLDivElement>(null);
  const lastScrollState = useRef({ onLightSection: false, showYear27: false });
  const hasReachedComingSoon = useRef(false);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video || heroVideoFailed) return;
    video.muted = true;
    video.defaultMuted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay may be suppressed by browser policy until interaction.
      });
    }
  }, [heroVideoFailed]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const applyBeamClip = (
      el: HTMLElement | null,
      sunCenterX: number,
      sunCenterY: number,
      rad1: number,
      rad2: number,
      radiusPx: number
    ) => {
      if (!el) return;
      const box = el.getBoundingClientRect();
      const cx = sunCenterX - box.left;
      const cy = sunCenterY - box.top;
      const x1 = cx + radiusPx * Math.cos(rad1);
      const y1 = cy + radiusPx * Math.sin(rad1);
      const x2 = cx + radiusPx * Math.cos(rad2);
      const y2 = cy + radiusPx * Math.sin(rad2);
      el.style.clipPath = `polygon(${cx.toFixed(1)}px ${cy.toFixed(1)}px, ${x1.toFixed(1)}px ${y1.toFixed(1)}px, ${x2.toFixed(1)}px ${y2.toFixed(1)}px)`;
    };

    const updateSunOnScroll = () => {
      rafId = 0;
      const section = comingSoonRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const sunRotDeg = progress * 720;
      const angleDeg = 145 + progress * 720;

      document.documentElement.style.setProperty('--sun-rot', `${sunRotDeg.toFixed(1)}deg`);
      document.documentElement.style.setProperty('--sun-angle', `${angleDeg.toFixed(1)}deg`);

      const onLightSection = rect.top <= 48;
      const showYear27 = rect.top <= window.innerHeight * 0.45;

      if (!hasReachedComingSoon.current && rect.top <= window.innerHeight * 0.55) {
        hasReachedComingSoon.current = true;
        setComingSoonReached(true);
      }

      if (
        onLightSection !== lastScrollState.current.onLightSection ||
        showYear27 !== lastScrollState.current.showYear27
      ) {
        lastScrollState.current = { onLightSection, showYear27 };
        onScrollStateChange({ onLightSection, showYear27 });
      }

      const sunEl = sunSvgRef.current;
      if (sunEl) {
        const sunRect = sunEl.getBoundingClientRect();
        const sunCenterX = sunRect.left + sunRect.width * 0.5;
        const sunCenterY = sunRect.top + sunRect.height * 0.5;
        const rad1 = ((angleDeg - 24) * Math.PI) / 180;
        const rad2 = ((angleDeg + 24) * Math.PI) / 180;
        const radiusPx = Math.max(2400, window.innerWidth * 2.4);

        applyBeamClip(invertedStageRef.current, sunCenterX, sunCenterY, rad1, rad2, radiusPx);
        applyBeamClip(invertedFooterRef.current, sunCenterX, sunCenterY, rad1, rad2, radiusPx);
        applyBeamClip(invertedHeaderRef.current, sunCenterX, sunCenterY, rad1, rad2, radiusPx);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateSunOnScroll);
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateSunOnScroll();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [invertedHeaderRef, onScrollStateChange]);

  return (
    <>
      <main>
        {/* SECTION 1: HERO WITH KINETIC ATMOSPHERIC BACKDROP */}
        <section
          id="hero"
          className="relative min-h-screen lg:min-h-[100dvh] w-full overflow-hidden bg-light-inverse-surface text-light-inverse-on-surface flex flex-col justify-center px-4 md:px-8 lg:px-12 pt-20 md:pt-24 lg:pt-24 pb-16 md:pb-20 lg:pb-24"
        >
          {/* Hero Background Video (Controller-Free Autoplay with Poster Fallback) */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {!heroVideoFailed ? (
              <video
                ref={heroVideoRef}
                id="hero-bg-video"
                className="w-full h-full object-cover"
                src={ASSETS.heroVideo}
                poster={ASSETS.heroBackdrop}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                disablePictureInPicture
                controlsList="nodownload noplaybackrate nofullscreen"
                onError={() => setHeroVideoFailed(true)}
              />
            ) : (
              <img
                src={ASSETS.heroBackdrop}
                alt=""
                referrerPolicy="no-referrer"
                className="hero-backdrop-motion w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-black/30" />
          </div>

          {/* Centered Hero Lockup & Subtitle Stack */}
          <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center gap-5 md:gap-7">
            {/* Monumental Brand Lockup: logo '27 (horizontally arranged) */}
            <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6 lg:gap-7 shrink-0">
              <AdvayaLogo
                variant="cream"
                alt="ADVAYA"
                className={`w-24 h-36 sm:w-28 sm:h-40 md:w-32 md:h-44 lg:w-40 lg:h-56 object-contain shrink-0 drop-shadow-[0_12px_32px_rgba(18,17,16,0.75)] ${
                  heroReady ? 'hero-cold-logo' : 'hero-cold-idle'
                }`}
              />
              <h1
                className={`font-display text-display-xl uppercase text-poster-cream tracking-tight leading-none drop-shadow-[0_8px_24px_rgba(18,17,16,0.65)] whitespace-nowrap ${
                  heroReady ? 'hero-cold-title' : 'hero-cold-idle'
                }`}
                style={{ fontSize: 'clamp(4.5rem, 11vw, 11rem)', lineHeight: 0.85 }}
              >
                <span className="sr-only">ADVAYA </span>'27
              </h1>
            </div>

            {/* Poster Subtitle Stack directly under logo '27 */}
            <div className="flex flex-col items-center text-center gap-2.5 md:gap-3 w-full">
              <p
                className={`font-display uppercase italic tracking-wide text-poster-cream leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] flex flex-nowrap items-center justify-center gap-x-1.5 sm:gap-x-2.5 whitespace-nowrap ${
                  heroReady ? 'hero-cold-label' : 'hero-cold-idle'
                }`}
                style={{ fontSize: 'clamp(0.95rem, 4.4vw, 2.35rem)', lineHeight: 1.05 }}
              >
                <span>NATIONAL LEVEL</span>
                <span className="inline-block bg-poster-crimson/90 border border-poster-signal/70 text-poster-cream px-1.5 sm:px-2.5 py-0.5 -skew-x-6 not-italic shadow-[0_6px_20px_rgba(110,13,13,0.45)] shrink-0">
                  <span className="inline-block skew-x-6 italic">TECHNO-CULTURAL</span>
                </span>
                <span>FESTIVAL</span>
              </p>

              <div
                className={`flex items-center justify-center gap-3 md:gap-4 ${
                  heroReady ? 'hero-cold-body' : 'hero-cold-idle'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="hidden sm:block h-px w-8 md:w-14 bg-poster-signal/85 shrink-0"
                />
                <p className="font-mono text-label-sm md:text-[0.8125rem] uppercase tracking-[0.2em] text-poster-cream/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] bg-light-inverse-surface/55 backdrop-blur-[2px] px-3 py-1">
                  GOVERNMENT ENGINEERING COLLEGE IDUKKI
                </p>
                <span
                  aria-hidden="true"
                  className="hidden sm:block h-px w-8 md:w-14 bg-poster-signal/85 shrink-0"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: COMING SOON STAGE WITH SCROLL-DRIVEN SUN ROTATION & COLOR INVERSION */}
        <section
          ref={comingSoonRef}
          id="coming-soon"
          className="relative z-10 -mt-14 md:-mt-16 lg:mt-0 min-h-[170vh] md:min-h-[175vh] lg:min-h-[180vh] bg-poster-cream text-light-on-surface"
        >
          {/* Dynamic 3-Layer Wavy SVG Separator Overlapping Hero */}
          <div
            className="pointer-events-none absolute -top-14 md:-top-16 lg:-top-[79px] left-0 right-0 h-16 md:h-20 lg:h-20 overflow-hidden z-20"
            aria-hidden="true"
          >
            <svg
              className="wave-layer-1 absolute bottom-0 left-0 w-[200%] h-full text-poster-cream/35"
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path
                d="M0,64 C240,110 480,18 720,64 C960,110 1200,18 1440,64 L1440,120 L0,120 Z"
                fill="currentColor"
              />
            </svg>
            <svg
              className="wave-layer-2 absolute bottom-0 left-0 w-[200%] h-full text-poster-cream/60"
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path
                d="M0,74 C300,26 600,114 900,74 C1140,42 1320,96 1440,74 L1440,120 L0,120 Z"
                fill="currentColor"
              />
            </svg>
            <svg
              className="wave-layer-3 absolute bottom-0 left-0 w-[200%] h-full text-poster-cream"
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path
                d="M0,84 C240,48 480,112 720,84 C960,56 1200,108 1440,84 L1440,120 L0,120 Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <div className="sticky top-0 min-h-screen w-full overflow-hidden flex flex-col justify-between">
            {/* Interactive Dotted Grain Projection Canvas */}
            <GrainCanvas
              containerRef={comingSoonRef}
              className="pointer-events-none absolute inset-0 z-0 w-full h-full opacity-65 [mask-image:linear-gradient(to_bottom,transparent_0%,black_16%,black_88%,transparent_100%)]"
            />

            {/* BASE LAYER (Poster Cream Ground, Crimson Coming Soon) */}
            <div className="relative z-10 flex flex-col justify-between min-h-screen px-4 md:px-8 lg:px-12 pt-12 md:pt-14 pb-0">
              {/* Top Banner: Subhead + Live Countdown */}
              <div className="flex flex-col items-end md:flex-row md:flex-wrap md:items-center md:justify-end gap-2 md:gap-6 lg:gap-8 pb-4 pt-6 md:pt-2">
                <div className="text-right">
                  <p className="font-mono text-label-sm uppercase tracking-widest text-light-on-surface">
                    THE TECH FEST OF GEC IDUKKI
                  </p>
                  <p className="font-title text-title-md uppercase italic text-light-primary">
                    THE COMEBACK AFTER{' '}
                    <span className="text-light-secondary font-bold">6</span> YEARS
                  </p>
                </div>

                <CountdownBlock countdown={countdown} />
              </div>

              {/* Centerpiece: Floating COMING SOON Typography */}
              <div className="relative z-20 my-auto py-4 max-w-2xl">
                <span className="font-mono text-label-sm uppercase tracking-widest text-light-secondary block mb-2">
                  EVENT SECTION • 2026–27
                </span>
                <h2
                  className="cs-minimal-motion font-display uppercase text-light-primary-container leading-none"
                  style={{ fontSize: 'clamp(4rem, 9vw, 6.5rem)', lineHeight: 0.9 }}
                >
                  COMING
                  <br />
                  SOON
                </h2>
                <LitCopy active={comingSoonReached} />
              </div>

              <div className="pb-6" />

              {/* Bottom-Right Crimson ADVAYA Logo */}
              <div className="pointer-events-none absolute bottom-6 right-4 md:right-8 lg:right-12 z-20">
                <AdvayaLogo
                  variant="crimson"
                  alt="ADVAYA"
                  className={`w-16 h-24 md:w-20 md:h-28 lg:w-24 lg:h-36 object-contain ${
                    comingSoonReached ? 'cs-logo-cold-start' : 'cs-logo-idle'
                  }`}
                />
              </div>
            </div>

            {/* INVERTED OVERLAY LAYER (Clipped to the rotating sun beam sector) */}
            <div
              ref={invertedStageRef}
              aria-hidden="true"
              className="inverted-stage pointer-events-none absolute inset-0 z-20 bg-light-primary-container text-poster-cream flex flex-col justify-between px-4 md:px-8 lg:px-12 pt-12 md:pt-14 pb-0"
              style={{ clipPath: 'polygon(100% 33.33%, 100% 33.33%, 100% 33.33%)' }}
            >
              <div className="flex flex-col items-end md:flex-row md:flex-wrap md:items-center md:justify-end gap-2 md:gap-6 lg:gap-8 pb-4 pt-6 md:pt-2">
                <div className="text-right">
                  <p className="font-mono text-label-sm uppercase tracking-widest text-poster-cream">
                    THE TECH FEST OF GEC IDUKKI
                  </p>
                  <p className="font-title text-title-md uppercase italic text-poster-cream">
                    THE COMEBACK AFTER{' '}
                    <span className="text-poster-cream font-bold underline">6</span> YEARS
                  </p>
                </div>

                <CountdownBlock countdown={countdown} inverted />
              </div>

              <div className="my-auto py-4 max-w-2xl">
                <span className="font-mono text-label-sm uppercase tracking-widest text-poster-cream block mb-2">
                  EVENT SECTION • 2026–27
                </span>
                <h2
                  className="cs-minimal-motion font-display uppercase text-poster-cream leading-none"
                  style={{ fontSize: 'clamp(4rem, 9vw, 6.5rem)', lineHeight: 0.9 }}
                >
                  COMING
                  <br />
                  SOON
                </h2>
                <LitCopy active={comingSoonReached} inverted />
              </div>

              <div className="pb-6" />

              {/* Bottom-Right Cream ADVAYA Logo (Inverted) */}
              <div className="pointer-events-none absolute bottom-6 right-4 md:right-8 lg:right-12 z-20">
                <AdvayaLogo
                  variant="cream"
                  alt=""
                  ariaHidden
                  className={`w-16 h-24 md:w-20 md:h-28 lg:w-24 lg:h-36 object-contain ${
                    comingSoonReached ? 'cs-logo-cold-start-inv' : 'cs-logo-idle'
                  }`}
                />
              </div>
            </div>

            {/* THE CRIMSON ROTATING SUN FIGURE (Half-visible on right edge) */}
            <div
              className="pointer-events-none absolute z-30 right-0 top-1/3 translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <svg
                ref={sunSvgRef}
                id="sun-svg"
                className="sun-figure w-36 h-36 md:w-44 md:h-44 lg:w-64 lg:h-64 text-light-primary-container"
                viewBox="0 0 200 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="100" cy="100" r="32" fill="currentColor" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                  <path
                    key={angle}
                    d="M93 74 L89 10 Q89 5 94 5 L106 5 Q111 5 111 10 L107 74 Z"
                    fill="currentColor"
                    transform={angle ? `rotate(${angle} 100 100)` : undefined}
                  />
                ))}
              </svg>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 3: MINIMAL FOOTER WITH RIGHT-BOTTOM COLLEGE CUTOUT & COLOR INVERSION LAYER */}
      <footer
        id="contact"
        className="relative overflow-hidden bg-poster-cream text-light-on-surface pt-12 md:pt-14 lg:pt-20 pb-0 md:pb-8 px-4 md:px-8 lg:px-12"
      >
        <div className="relative z-10 max-w-2xl flex flex-col items-start gap-5 md:gap-6">
          <div className="flex items-start gap-2.5">
            <AdvayaLogo
              variant="crimson"
              alt="ADVAYA"
              className="w-8 h-12 object-contain shrink-0"
            />
            <div className="flex flex-col gap-1 leading-tight">
              <span className="font-headline text-headline-lg-mobile md:text-headline-md uppercase leading-none text-light-primary">
                '27 — GEC IDUKKI
              </span>
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                PAINAVU, IDUKKI •{' '}
                <a
                  href={SOCIAL_LINKS.email}
                  className="hover:text-light-primary underline underline-offset-2"
                >
                  {SOCIAL_LINKS.emailAddress}
                </a>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2.5 md:gap-3">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @advayagecidukki"
              className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-3.5 py-1.5 min-h-[40px] rounded-full border border-light-on-surface/30 text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <InstagramIcon />
              <span className="font-label text-label-lg tracking-tight">
                {SOCIAL_LINKS.handle}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube @advayagecidukki"
              className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-3.5 py-1.5 min-h-[40px] rounded-full border border-light-on-surface/30 text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <YouTubeIcon />
              <span className="font-label text-label-lg tracking-tight">
                {SOCIAL_LINKS.handle}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onOpenBrochure}
              className="inline-flex items-center gap-1.5 px-3.5 md:px-4 py-1.5 min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Brochure</span>
            </button>
          </div>

          <div className="w-full pt-3 md:pt-4 flex flex-col md:flex-row md:flex-wrap items-start md:items-center justify-start gap-x-6 gap-y-1.5 text-light-on-surface-variant">
            <span className="font-mono text-label-sm uppercase">
              THE COMEBACK AFTER <span className="text-light-secondary font-bold">6</span> YEARS
            </span>
            <span className="font-mono text-label-sm uppercase">
              © 2026 ADVAYA • COLLEGE UNION 2026–27
            </span>
          </div>
        </div>

        {/* Right-Bottom Campus Building Cutout */}
        <div
          className="pointer-events-none select-none w-[344px] max-w-[calc(100%+1rem)] ml-auto -mr-4 mt-2 md:m-0 md:absolute md:right-0 md:bottom-0 md:w-[59%] lg:w-[54%] md:max-w-[772px]"
          aria-hidden="true"
        >
          <CampusCutout className="w-full h-auto object-contain object-right-bottom" />
        </div>

        {/* INVERTED FOOTER OVERLAY LAYER (Synchronized with rotating sun beam) */}
        <div
          ref={invertedFooterRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-light-primary-container text-poster-cream pt-12 md:pt-14 lg:pt-20 pb-0 md:pb-8 px-4 md:px-8 lg:px-12"
          style={{ clipPath: 'polygon(0px 0px, 0px 0px, 0px 0px)' }}
        >
          <div className="relative z-10 max-w-2xl flex flex-col items-start gap-5 md:gap-6">
            <div className="flex items-start gap-2.5">
              <AdvayaLogo
                variant="cream"
                alt=""
                ariaHidden
                className="w-8 h-12 object-contain shrink-0"
              />
              <div className="flex flex-col gap-1 leading-tight">
                <span className="font-headline text-headline-lg-mobile md:text-headline-md uppercase leading-none text-poster-cream">
                  '27 — GEC IDUKKI
                </span>
                <span className="font-mono text-label-sm text-poster-cream/80">
                  PAINAVU, IDUKKI •{' '}
                  <span className="underline underline-offset-2">{SOCIAL_LINKS.emailAddress}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-start gap-2.5 md:gap-3">
              <span className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-3.5 py-1.5 min-h-[40px] rounded-full border border-poster-cream/40 text-poster-cream whitespace-nowrap">
                <InstagramIcon />
                <span className="font-label text-label-lg tracking-tight">
                  {SOCIAL_LINKS.handle}
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </span>
              <span className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-3.5 py-1.5 min-h-[40px] rounded-full border border-poster-cream/40 text-poster-cream whitespace-nowrap">
                <YouTubeIcon />
                <span className="font-label text-label-lg tracking-tight">
                  {SOCIAL_LINKS.handle}
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 md:px-4 py-1.5 min-h-[40px] rounded-full bg-poster-cream text-light-primary-container font-label text-label-lg uppercase tracking-wider whitespace-nowrap">
                <Download className="w-4 h-4 shrink-0" />
                <span>Brochure</span>
              </span>
            </div>

            <div className="w-full pt-3 md:pt-4 flex flex-col md:flex-row md:flex-wrap items-start md:items-center justify-start gap-x-6 gap-y-1.5 text-poster-cream/85">
              <span className="font-mono text-label-sm uppercase">
                THE COMEBACK AFTER <span className="text-poster-cream font-bold underline">6</span>{' '}
                YEARS
              </span>
              <span className="font-mono text-label-sm uppercase">
                © 2026 ADVAYA • COLLEGE UNION 2026–27
              </span>
            </div>
          </div>

          <div className="select-none w-[344px] max-w-[calc(100%+1rem)] ml-auto -mr-4 mt-2 md:m-0 md:absolute md:right-0 md:bottom-0 md:w-[59%] lg:w-[54%] md:max-w-[772px]">
            <CampusCutout inverted className="w-full h-auto object-contain object-right-bottom" />
          </div>
        </div>
      </footer>
    </>
  );
}
