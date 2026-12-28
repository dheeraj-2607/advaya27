import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowUpRight, ChevronDown, Download } from 'lucide-react';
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
  scrollContainerRef: RefObject<HTMLDivElement | null>;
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
  scrollContainerRef,
  invertedHeaderRef,
  onScrollStateChange,
  onOpenBrochure,
}: HomeViewProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() => getCountdown());
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [comingSoonReached, setComingSoonReached] = useState(false);

  const [grainActive, setGrainActive] = useState(false);

  const stageWrapperRef = useRef<HTMLElement>(null);
  const comingSoonStageRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroLockupRef = useRef<HTMLDivElement>(null);
  const heroScrollHintRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const curtainEmblemRef = useRef<HTMLDivElement>(null);
  const curtainHexRef = useRef<SVGSVGElement>(null);
  const comingSoonRevealRef = useRef<HTMLDivElement>(null);
  const comingSoonInnerRef = useRef<HTMLDivElement>(null);
  const sunSvgRef = useRef<SVGSVGElement>(null);
  const invertedStageRef = useRef<HTMLDivElement>(null);
  const invertedFooterRef = useRef<HTMLDivElement>(null);
  const lastScrollState = useRef({ onLightSection: false, showYear27: false });
  const hasReachedComingSoon = useRef(false);
  const heroVideoPausedRef = useRef(false);
  const grainActiveRef = useRef(false);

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
    const scroller = scrollContainerRef.current;
    if (!scroller) return;

    const initialH = scroller.clientHeight;
    if (initialH > 0) {
      scroller.style.setProperty('--app-vh', `${initialH}px`);
    }

    let rafId = 0;
    let settleTimer = 0;
    let lastScrollY = scroller.scrollTop;
    let scrollDir: 'down' | 'up' = 'down';
    let beamWasActive = false;
    let heroWasHidden = false;
    let comingSoonWasVisible = false;
    let curtainWasHidden = true;

    const PORTAL_SPLIT = 0.4;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const supportsScrollEnd = 'onscrollend' in scroller;

    // Cached layout metrics — updated only on mount / resize / orientationchange / ResizeObserver
    const metrics = {
      vh: scroller.clientHeight || window.innerHeight,
      vw: scroller.clientWidth || window.innerWidth,
      stageTop: 0,
      stageHeight: 0,
      scrollable: 1,
      footerTop: 0,
    };

    const measure = () => {
      const stage = stageWrapperRef.current;
      const footer = footerRef.current;
      metrics.vh = scroller.clientHeight || window.innerHeight;
      metrics.vw = scroller.clientWidth || window.innerWidth;
      if (stage) {
        metrics.stageTop = stage.offsetTop;
        metrics.stageHeight = stage.offsetHeight;
        metrics.scrollable = Math.max(1, metrics.stageHeight - metrics.vh);
      }
      if (footer) {
        metrics.footerTop = footer.offsetTop;
      } else if (stage) {
        metrics.footerTop = metrics.stageTop + metrics.stageHeight;
      }
    };

    const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const cancelSettle = () => {
      if (settleTimer) {
        window.clearTimeout(settleTimer);
        settleTimer = 0;
      }
    };

    const setBeamClip = (
      el: HTMLElement | null,
      cx: number,
      cy: number,
      cos1: number,
      sin1: number,
      cos2: number,
      sin2: number,
      radiusPx: number
    ) => {
      if (!el) return;
      const x1 = cx + radiusPx * cos1;
      const y1 = cy + radiusPx * sin1;
      const x2 = cx + radiusPx * cos2;
      const y2 = cy + radiusPx * sin2;
      el.style.clipPath = `polygon(${cx.toFixed(1)}px ${cy.toFixed(1)}px, ${x1.toFixed(1)}px ${y1.toFixed(1)}px, ${x2.toFixed(1)}px ${y2.toFixed(1)}px)`;
    };

    const updateStageOnScroll = () => {
      rafId = 0;
      if (!stageWrapperRef.current) return;

      const { vh, vw, stageTop, scrollable, footerTop } = metrics;
      const scrollTop = scroller.scrollTop;
      const topOffset = scrollTop - stageTop;
      const totalProgress = Math.min(1, Math.max(0, topOffset / scrollable));

      // Phase 1: Hero -> Crimson Curtain Wipe -> Coming Soon (0..PORTAL_SPLIT)
      const rawPortal = Math.min(1, totalProgress / PORTAL_SPLIT);
      const portalEased = easeInOutQuad(rawPortal);

      // Phase 2: Rotating 8-ray Crimson Sun + Beam Inversion (PORTAL_SPLIT..1)
      const sunProgress =
        totalProgress <= PORTAL_SPLIT
          ? 0
          : Math.min(1, (totalProgress - PORTAL_SPLIT) / (1 - PORTAL_SPLIT));

      // Swap Hero <-> Coming Soon cleanly behind the opaque crimson curtain
      const swapNow = rawPortal >= 0.5;

      // Pause Hero video while hidden behind curtain/Coming Soon to save mobile battery & decode CPU
      const video = heroVideoRef.current;
      if (video && swapNow !== heroVideoPausedRef.current) {
        heroVideoPausedRef.current = swapNow;
        if (swapNow) {
          video.pause();
        } else {
          const p = video.play();
          if (p !== undefined) p.catch(() => {});
        }
      }

      // Gate GrainCanvas so it stops running completely while Hero is shown
      const shouldRunGrain = rawPortal >= 0.45 ? true : rawPortal < 0.4 ? false : grainActiveRef.current;
      if (shouldRunGrain !== grainActiveRef.current) {
        grainActiveRef.current = shouldRunGrain;
        setGrainActive(shouldRunGrain);
      }

      // Hero layer visibility (toggle only on threshold cross)
      const heroLayer = heroLayerRef.current;
      if (heroLayer && swapNow !== heroWasHidden) {
        heroWasHidden = swapNow;
        heroLayer.style.visibility = swapNow ? 'hidden' : 'visible';
      }

      // Subtle hero parallax while curtain rises over it
      if (!swapNow) {
        const heroBg = heroBgRef.current;
        if (heroBg && !prefersReducedMotion) {
          const bgScale = 1 + Math.min(1, rawPortal / 0.46) * 0.06;
          heroBg.style.transform = `scale(${bgScale.toFixed(4)})`;
        }

        const heroLockup = heroLockupRef.current;
        if (heroLockup) {
          const fade = Math.max(0, 1 - rawPortal * 2.5);
          heroLockup.style.opacity = fade.toFixed(3);
          if (!prefersReducedMotion) {
            const lift = -rawPortal * 32;
            heroLockup.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0)`;
          }
        }

        const scrollHint = heroScrollHintRef.current;
        if (scrollHint) {
          scrollHint.style.opacity = Math.max(0, 1 - rawPortal * 7).toFixed(3);
        }
      }

      // Coming Soon layer visibility & gentle settle as curtain exits upward
      const revealEl = comingSoonRevealRef.current;
      const innerEl = comingSoonInnerRef.current;
      if (revealEl) {
        if (prefersReducedMotion) {
          revealEl.style.visibility = 'visible';
          revealEl.style.opacity = portalEased.toFixed(3);
          revealEl.style.pointerEvents = swapNow ? 'auto' : 'none';
        } else if (swapNow !== comingSoonWasVisible) {
          comingSoonWasVisible = swapNow;
          revealEl.style.visibility = swapNow ? 'visible' : 'hidden';
          revealEl.style.opacity = swapNow ? '1' : '0';
          revealEl.style.pointerEvents = swapNow ? 'auto' : 'none';
        }
      }

      if (innerEl && swapNow) {
        if (prefersReducedMotion) {
          innerEl.style.opacity = '1';
          innerEl.style.transform = 'none';
        } else {
          const revealT = Math.min(1, Math.max(0, (rawPortal - 0.56) / 0.42));
          const revealEased = easeInOutQuad(revealT);
          innerEl.style.opacity = (0.35 + revealEased * 0.65).toFixed(3);
          const innerScale = 0.96 + revealEased * 0.04;
          innerEl.style.transform = `scale(${innerScale.toFixed(4)})`;
        }
      }

      // GPU-composited Crimson Curtain wipe (matching About page transition)
      const curtain = curtainRef.current;
      const curtainEmblem = curtainEmblemRef.current;
      const curtainHex = curtainHexRef.current;
      if (curtain) {
        const isCurtainVisible = !prefersReducedMotion && rawPortal > 0.002 && rawPortal < 0.998;
        if (!isCurtainVisible) {
          if (!curtainWasHidden) {
            curtainWasHidden = true;
            curtain.style.visibility = 'hidden';
            curtain.style.transform =
              rawPortal >= 0.998 ? 'translate3d(0, -104%, 0)' : 'translate3d(0, 104%, 0)';
          }
        } else {
          if (curtainWasHidden) {
            curtainWasHidden = false;
            curtain.style.visibility = 'visible';
          }

          let curtainY = 0;
          if (rawPortal < 0.42) {
            const enterT = easeInOutCubic(rawPortal / 0.42);
            curtainY = (1 - enterT) * 104;
          } else if (rawPortal > 0.58) {
            const leaveT = easeInOutCubic((rawPortal - 0.58) / 0.42);
            curtainY = -leaveT * 104;
          } else {
            curtainY = 0;
          }
          curtain.style.transform = `translate3d(0, ${curtainY.toFixed(2)}%, 0)`;

          if (curtainEmblem) {
            const fadeIn = Math.min(1, rawPortal / 0.24);
            const fadeOut = Math.min(1, (1 - rawPortal) / 0.24);
            const emblemOpacity = Math.min(fadeIn, fadeOut);
            const emblemScale = 0.84 + Math.sin(rawPortal * Math.PI) * 0.16;
            curtainEmblem.style.opacity = emblemOpacity.toFixed(3);
            curtainEmblem.style.transform = `scale(${emblemScale.toFixed(4)})`;
          }

          if (curtainHex) {
            const hexRot = -20 + rawPortal * 110;
            curtainHex.style.transform = `rotate(${hexRot.toFixed(1)}deg)`;
          }
        }
      }

      // Header switches cleanly from cream (Hero & Curtain) to crimson right as curtain clears the header bar
      const onLightSection = prefersReducedMotion ? rawPortal >= 0.5 : rawPortal >= 0.94;
      const showYear27 = rawPortal >= 0.52;

      if (!hasReachedComingSoon.current && rawPortal >= 0.62) {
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

      // Phase 2: Rotating 8-Ray Crimson Sun (direct transform — zero :root CSS var recalc)
      const sunRotDeg = sunProgress * 720;
      const angleDeg = 145 + sunProgress * 720;

      const sunEl = sunSvgRef.current;
      if (sunEl) {
        sunEl.style.transform = `rotate(${sunRotDeg.toFixed(1)}deg)`;

        if (rawPortal < 0.88) {
          if (beamWasActive) {
            beamWasActive = false;
            if (invertedStageRef.current) {
              invertedStageRef.current.style.clipPath =
                'polygon(100% 33.33%, 100% 33.33%, 100% 33.33%)';
            }
            if (invertedFooterRef.current) {
              invertedFooterRef.current.style.clipPath = 'polygon(0px 0px, 0px 0px, 0px 0px)';
            }
            if (invertedHeaderRef.current) {
              invertedHeaderRef.current.style.clipPath = 'polygon(0px 0px, 0px 0px, 0px 0px)';
            }
          }
        } else {
          beamWasActive = true;
          const rad1 = ((angleDeg - 24) * Math.PI) / 180;
          const rad2 = ((angleDeg + 24) * Math.PI) / 180;
          const cos1 = Math.cos(rad1);
          const sin1 = Math.sin(rad1);
          const cos2 = Math.cos(rad2);
          const sin2 = Math.sin(rad2);
          const radiusPx = Math.max(2000, vw * 2.2);

          // Exact math without getBoundingClientRect() thrashing
          const sunLocalX = vw;
          const sunLocalY = vh / 3;
          const stickyTopInViewport = Math.min(0, stageTop + scrollable - scrollTop);
          const sunViewportY = stickyTopInViewport + sunLocalY;

          setBeamClip(
            invertedStageRef.current,
            sunLocalX,
            sunLocalY,
            cos1,
            sin1,
            cos2,
            sin2,
            radiusPx
          );
          setBeamClip(
            invertedHeaderRef.current,
            sunLocalX,
            sunViewportY,
            cos1,
            sin1,
            cos2,
            sin2,
            radiusPx
          );

          // Only update footer clipPath when footer is near/inside the viewport
          if (scrollTop + vh > footerTop - 80) {
            setBeamClip(
              invertedFooterRef.current,
              sunLocalX,
              sunViewportY - (footerTop - scrollTop),
              cos1,
              sin1,
              cos2,
              sin2,
              radiusPx
            );
          }
        }
      }
    };

    const runSettle = () => {
      cancelSettle();
      if (prefersReducedMotion || !stageWrapperRef.current) return;
      const { scrollable, stageTop } = metrics;
      const portalEndY = stageTop + scrollable * PORTAL_SPLIT;
      const y = scroller.scrollTop;
      const rawPortal = (y - stageTop) / (scrollable * PORTAL_SPLIT);

      if (rawPortal > 0.06 && rawPortal < 0.94) {
        const targetY =
          scrollDir === 'down'
            ? rawPortal >= 0.16
              ? portalEndY
              : stageTop
            : rawPortal <= 0.84
              ? stageTop
              : portalEndY;
        scroller.scrollTo({ top: Math.round(targetY), behavior: 'smooth' });
      }
    };

    const scheduleSettle = () => {
      cancelSettle();
      if (prefersReducedMotion) return;
      // On touch devices with scrollend support, wait for native momentum inertia to finish completely
      if (!isFinePointer && supportsScrollEnd) return;
      const delay = isFinePointer ? 280 : 600;
      settleTimer = window.setTimeout(runSettle, delay);
    };

    const onScroll = () => {
      const currentY = scroller.scrollTop;
      if (currentY !== lastScrollY) {
        scrollDir = currentY > lastScrollY ? 'down' : 'up';
        lastScrollY = currentY;
      }
      if (!rafId) rafId = requestAnimationFrame(updateStageOnScroll);
      scheduleSettle();
    };

    const onScrollEnd = () => {
      if (!isFinePointer) runSettle();
    };

    const onResize = () => {
      measure();
      if (!rafId) rafId = requestAnimationFrame(updateStageOnScroll);
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(scroller);
      if (footerRef.current) ro.observe(footerRef.current);
    }

    measure();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    if (supportsScrollEnd) {
      scroller.addEventListener('scrollend', onScrollEnd, { passive: true });
    }
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    scroller.addEventListener('wheel', cancelSettle, { passive: true });
    scroller.addEventListener('touchstart', cancelSettle, { passive: true });
    scroller.addEventListener('pointerdown', cancelSettle, { passive: true });
    window.addEventListener('keydown', cancelSettle, { passive: true });
    updateStageOnScroll();

    return () => {
      cancelSettle();
      ro?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      scroller.removeEventListener('scroll', onScroll);
      if (supportsScrollEnd) {
        scroller.removeEventListener('scrollend', onScrollEnd);
      }
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      scroller.removeEventListener('wheel', cancelSettle);
      scroller.removeEventListener('touchstart', cancelSettle);
      scroller.removeEventListener('pointerdown', cancelSettle);
      window.removeEventListener('keydown', cancelSettle);
    };
  }, [invertedHeaderRef, onScrollStateChange, scrollContainerRef]);

  return (
    <>
      <main>
        {/* UNIFIED SCROLL-SCRUBBED STAGE: FULL-BLEED HERO -> CRIMSON CURTAIN -> COMING SOON */}
        <section
          ref={stageWrapperRef}
          id="hero"
          className="relative w-full bg-light-inverse-surface"
          style={{ height: 'calc(var(--app-vh, 100%) * 3)' }}
        >
          {/* Exact scroll target for #coming-soon navigation (aligns with PORTAL_SPLIT = 0.4) */}
          <div
            id="coming-soon"
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 h-px"
            style={{ top: 'calc(var(--app-vh, 100%) * 0.8)' }}
          />

          <div
            className="gpu-layer sticky top-0 w-full overflow-hidden"
            style={{ height: 'var(--app-vh, 100%)' }}
          >
            {/* LAYER 0: FULL-BLEED HERO */}
            <div
              ref={heroLayerRef}
              className="absolute inset-0 z-0 w-full h-full overflow-hidden bg-light-inverse-surface text-light-inverse-on-surface flex flex-col justify-center px-4 md:px-8 lg:px-12 pt-20 md:pt-24 lg:pt-24 pb-16 md:pb-20 lg:pb-24"
            >
              {/* Hero Background Video (Controller-Free Autoplay with Poster Fallback) */}
              <div
                ref={heroBgRef}
                className="gpu-layer absolute inset-0 z-0 pointer-events-none overflow-hidden will-change-transform"
                aria-hidden="true"
              >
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
              <div
                ref={heroLockupRef}
                className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center gap-5 md:gap-7 will-change-transform"
              >
                {/* Monumental Brand Lockup: logo '27 (horizontally arranged) */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6 lg:gap-7 shrink-0">
                  <AdvayaLogo
                    variant="cream"
                    alt="ADVAYA"
                    className={`w-24 h-36 sm:w-28 sm:h-40 md:w-32 md:h-44 lg:w-40 lg:h-56 object-contain shrink-0 md:drop-shadow-[0_12px_32px_rgba(18,17,16,0.75)] ${
                      heroReady ? 'hero-cold-logo' : 'hero-cold-idle'
                    }`}
                  />
                  <h1
                    className={`font-display text-display-xl uppercase text-poster-cream tracking-tight leading-none [text-shadow:0_6px_20px_rgba(18,17,16,0.68)] whitespace-nowrap ${
                      heroReady ? 'hero-cold-title' : 'hero-cold-idle'
                    }`}
                    style={{ fontSize: 'clamp(4.5rem, 11vw, 11rem)', lineHeight: 0.85 }}
                  >
                    <span className="sr-only">ADVAYA </span>'27
                  </h1>
                </div>

                {/* Poster Subtitle Stack directly under logo '27 (straight, non-italic style) */}
                <div className="flex flex-col items-center text-center gap-2.5 md:gap-3 w-full">
                  <p
                    className={`font-display uppercase not-italic tracking-wide text-poster-cream leading-tight [text-shadow:0_4px_14px_rgba(0,0,0,0.85)] flex flex-nowrap items-center justify-center gap-x-1.5 sm:gap-x-2.5 whitespace-nowrap ${
                      heroReady ? 'hero-cold-label' : 'hero-cold-idle'
                    }`}
                    style={{ fontSize: 'clamp(0.95rem, 4.4vw, 2.35rem)', lineHeight: 1.05 }}
                  >
                    <span>NATIONAL LEVEL</span>
                    <span className="inline-block bg-poster-crimson/90 border border-poster-signal/70 text-poster-cream px-1.5 sm:px-2.5 py-0.5 not-italic shadow-[0_6px_20px_rgba(110,13,13,0.45)] shrink-0">
                      <span className="inline-block not-italic">TECHNO-CULTURAL</span>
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
                    <p className="font-mono text-label-sm md:text-[0.8125rem] uppercase tracking-[0.2em] text-poster-cream/95 [text-shadow:0_2px_10px_rgba(0,0,0,0.9)] bg-light-inverse-surface/75 md:bg-light-inverse-surface/55 md:backdrop-blur-[2px] px-3 py-1">
                      GOVERNMENT ENGINEERING COLLEGE IDUKKI
                    </p>
                    <span
                      aria-hidden="true"
                      className="hidden sm:block h-px w-8 md:w-14 bg-poster-signal/85 shrink-0"
                    />
                  </div>
                </div>
              </div>

              {/* Minimal Bottom Scroll Prompt */}
              <div
                ref={heroScrollHintRef}
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-5 md:bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-poster-cream/75 transition-opacity duration-500 ${
                  heroReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.28em]">
                  Scroll
                </span>
                <ChevronDown className="hero-scroll-cue w-4 h-4 text-poster-cream/80" />
              </div>
            </div>

            {/* LAYER 1: COMING SOON STAGE (swapped cleanly behind the Crimson Curtain) */}
            <div
              ref={comingSoonRevealRef}
              className="gpu-layer absolute inset-0 z-10 bg-poster-cream text-light-on-surface overflow-hidden"
              style={{ visibility: 'hidden', opacity: 0, pointerEvents: 'none' }}
            >
              <div
                ref={comingSoonInnerRef}
                className="relative w-full h-full will-change-transform"
                style={{ transform: 'scale(0.96)', opacity: 0.35 }}
              >
                <div
                  ref={comingSoonStageRef}
                  className="relative w-full h-full flex flex-col justify-between"
                >
                  {/* Interactive Dotted Grain Projection Canvas (runs only when Coming Soon is visible) */}
                  <GrainCanvas
                    containerRef={comingSoonStageRef}
                    active={grainActive}
                    className="pointer-events-none absolute inset-0 z-0 w-full h-full opacity-65 [mask-image:linear-gradient(to_bottom,transparent_0%,black_16%,black_88%,transparent_100%)]"
                  />

                  {/* BASE LAYER (Poster Cream Ground, Crimson Coming Soon) */}
                  <div className="relative z-10 flex flex-col justify-between h-full px-4 md:px-8 lg:px-12 pt-12 md:pt-14 pb-0">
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
              </div>
            </div>

            {/* LAYER 2: GPU-COMPOSITED CRIMSON CURTAIN & HEX EMBLEM (matches About transition) */}
            <div
              ref={curtainRef}
              aria-hidden="true"
              className="hero-curtain-layer pointer-events-none absolute inset-0 z-40 bg-poster-crimson flex items-center justify-center overflow-hidden"
              style={{ visibility: 'hidden', transform: 'translate3d(0, 104%, 0)' }}
            >
              {/* Crisp signal-red leading and trailing accent bars */}
              <span className="absolute top-0 left-0 right-0 h-[3px] bg-poster-signal" />
              <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-poster-signal" />

              <div
                ref={curtainEmblemRef}
                className="relative flex items-center justify-center w-40 h-40 md:w-48 md:h-48 will-change-transform"
                style={{ opacity: 0, transform: 'scale(0.84)' }}
              >
                <svg
                  ref={curtainHexRef}
                  className="absolute inset-0 w-full h-full will-change-transform"
                  viewBox="0 0 160 160"
                  fill="none"
                >
                  <polygon
                    points="80,8 142,44 142,116 80,152 18,116 18,44"
                    stroke="#F3E9D2"
                    strokeWidth="1.25"
                    strokeOpacity="0.45"
                  />
                  <polygon
                    points="80,18 134,49 134,111 80,142 26,111 26,49"
                    stroke="#D91E18"
                    strokeWidth="1"
                    strokeOpacity="0.65"
                  />
                </svg>
                <AdvayaLogo
                  variant="cream"
                  alt=""
                  ariaHidden
                  className="w-16 h-24 md:w-20 md:h-28 object-contain"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 3: MINIMAL FOOTER WITH RIGHT-BOTTOM COLLEGE CUTOUT & COLOR INVERSION LAYER */}
      <footer
        ref={footerRef}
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
