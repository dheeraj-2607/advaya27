import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AdvayaLogo } from './components/BrandImage';
import { HomeView } from './components/HomeView';
import { NavigationDrawer } from './components/NavigationDrawer';
import { Preloader } from './components/Preloader';
import { SiteHeader } from './components/SiteHeader';
import { type AppRoute } from './constants/assets';

function getInitialRoute(): AppRoute {
  const hash = window.location.hash.toLowerCase();
  if (hash === '#about' || window.location.pathname === '/about') {
    return 'about';
  }
  return 'home';
}

function replaceUrl(targetRoute: AppRoute, hash?: string) {
  const { pathname, search, hash: currentHash } = window.location;
  const basePath = targetRoute === 'home' && pathname === '/about' ? '/' : pathname;
  const sectionId = hash?.replace(/^#/, '') || 'hero';
  const nextHash =
    targetRoute === 'about' ? '#about' : sectionId === 'hero' ? '' : `#${sectionId}`;
  const nextUrl = `${basePath}${search}${nextHash}`;
  const currentUrl = `${pathname}${search}${currentHash}`;
  if (currentUrl !== nextUrl) {
    window.history.replaceState(null, '', nextUrl);
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => getInitialRoute());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showBrochureStatus, setShowBrochureStatus] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [aboutRevealed, setAboutRevealed] = useState(() => getInitialRoute() === 'about');
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'entering' | 'leaving'>('idle');
  const [scrollState, setScrollState] = useState({
    onLightSection: false,
    showYear27: false,
  });

  const invertedHeaderRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<AppRoute>(route);
  const isTransitioningRef = useRef(false);
  const swapTimerRef = useRef<number>(0);
  const endTimerRef = useRef<number>(0);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const syncHeight = () => {
      const h = el.clientHeight;
      if (h > 0) {
        el.style.setProperty('--app-vh', `${h}px`);
      }
    };

    syncHeight();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncHeight);
      ro.observe(el);
    }
    window.addEventListener('resize', syncHeight, { passive: true });
    window.addEventListener('orientationchange', syncHeight, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncHeight);
      window.removeEventListener('orientationchange', syncHeight);
    };
  }, []);

  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (loaderDone) return;

    if (scroller) {
      scroller.scrollTop = 0;
    }

    const scrollKeys = new Set([
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
      'Home',
      'End',
      ' ',
    ]);

    const blockScroll = (e: Event) => {
      e.preventDefault();
    };

    const blockScrollKeys = (e: KeyboardEvent) => {
      if (scrollKeys.has(e.key)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', blockScroll, { passive: false });
    window.addEventListener('touchmove', blockScroll, { passive: false });
    window.addEventListener('keydown', blockScrollKeys, { passive: false });

    return () => {
      window.removeEventListener('wheel', blockScroll);
      window.removeEventListener('touchmove', blockScroll);
      window.removeEventListener('keydown', blockScrollKeys);
    };
  }, [loaderDone]);

  const performRouteSwitch = useCallback((targetRoute: AppRoute, hash?: string) => {
    const scroller = scrollContainerRef.current;
    const currentRoute = routeRef.current;

    const applySwap = () => {
      setRoute(targetRoute);
      if (targetRoute === 'about') {
        document.title = "About — ADVAYA '27 | GEC Idukki";
        replaceUrl('about');
        setScrollState({ onLightSection: true, showYear27: true });
        setAboutRevealed(false);
        window.requestAnimationFrame(() => {
          scroller?.scrollTo({ top: 0, behavior: 'auto' });
        });
        return;
      }

      document.title = "ADVAYA '27 — The Tech Fest of GEC Idukki";
      const sectionId = hash?.replace(/^#/, '') || 'hero';
      replaceUrl('home', sectionId);
      if (sectionId === 'hero') {
        setScrollState({ onLightSection: false, showYear27: false });
      }
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          if (sectionId === 'hero') {
            scroller?.scrollTo({ top: 0, behavior: 'auto' });
          } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
        }, 20);
      });
    };

    // Already on the same route (e.g., scrolling to a section on Home)
    if (targetRoute === currentRoute) {
      if (targetRoute === 'about') {
        scroller?.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const sectionId = hash?.replace(/^#/, '') || 'hero';
      replaceUrl('home', sectionId);
      if (sectionId === 'hero') {
        scroller?.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      applySwap();
      if (targetRoute === 'about') setAboutRevealed(true);
      return;
    }

    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    setTransitionPhase('entering');

    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (endTimerRef.current) window.clearTimeout(endTimerRef.current);

    swapTimerRef.current = window.setTimeout(() => {
      applySwap();
      window.setTimeout(() => {
        setTransitionPhase('leaving');
        if (targetRoute === 'about') {
          setAboutRevealed(true);
        }
        endTimerRef.current = window.setTimeout(() => {
          setTransitionPhase('idle');
          isTransitioningRef.current = false;
        }, 480);
      }, 90);
    }, 360);
  }, []);

  const handleNavigate = useCallback(
    (targetRoute: AppRoute, hash?: string) => {
      performRouteSwitch(targetRoute, hash);
    },
    [performRouteSwitch]
  );

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.toLowerCase();
      const target: AppRoute = h === '#about' ? 'about' : 'home';
      if (target !== routeRef.current && !isTransitioningRef.current) {
        performRouteSwitch(target, h || '#hero');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [performRouteSwitch]);

  const handleOpenBrochure = useCallback(() => {
    setShowBrochureStatus(true);
    setDrawerOpen(true);
  }, []);

  const handleScrollStateChange = useCallback(
    (next: { onLightSection: boolean; showYear27: boolean }) => {
      setScrollState(next);
    },
    []
  );

  const handlePreloaderDissolve = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setLoaderDone(true);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-poster-cream text-light-on-surface font-body antialiased">
      <Preloader
        onDissolveStart={handlePreloaderDissolve}
        onComplete={handlePreloaderComplete}
      />

      <SiteHeader
        route={route}
        onLightSection={scrollState.onLightSection}
        showYear27={scrollState.showYear27}
        drawerOpen={drawerOpen}
        invertedHeaderRef={invertedHeaderRef}
        onOpenDrawer={() => setDrawerOpen(true)}
        onNavigate={handleNavigate}
      />

      <NavigationDrawer
        open={drawerOpen}
        route={route}
        showBrochureStatus={showBrochureStatus}
        onClose={() => setDrawerOpen(false)}
        onRequestBrochure={() => setShowBrochureStatus(true)}
        onNavigate={handleNavigate}
      />

      <div
        ref={scrollContainerRef}
        className={`app-scroll-shell fixed inset-0 overflow-x-hidden bg-light-inverse-surface ${
          loaderDone ? 'overflow-y-auto' : 'overflow-hidden touch-none'
        }`}
      >
        {route === 'home' ? (
          <HomeView
            heroReady={heroReady}
            scrollContainerRef={scrollContainerRef}
            invertedHeaderRef={invertedHeaderRef}
            onScrollStateChange={handleScrollStateChange}
            onOpenBrochure={handleOpenBrochure}
          />
        ) : (
          <AboutView ready={heroReady && aboutRevealed} />
        )}
      </div>

      {/* Smooth Crimson Curtain & ADVAYA Hex Emblem Route Transition */}
      {transitionPhase !== 'idle' && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[80] bg-poster-crimson flex items-center justify-center overflow-hidden pointer-events-auto ${
            transitionPhase === 'entering' ? 'route-curtain-enter' : 'route-curtain-leave'
          }`}
        >
          {/* Crisp signal-red leading and trailing accent bars */}
          <span className="absolute top-0 left-0 right-0 h-[3px] bg-poster-signal" />
          <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-poster-signal" />

          <div className="route-emblem relative flex items-center justify-center w-40 h-40 md:w-48 md:h-48">
            <svg
              className="route-hex-ring absolute inset-0 w-full h-full"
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
      )}
    </div>
  );
}
