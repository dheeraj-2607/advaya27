import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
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

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => getInitialRoute());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showBrochureStatus, setShowBrochureStatus] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [scrollState, setScrollState] = useState({
    onLightSection: false,
    showYear27: false,
  });

  const invertedHeaderRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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

  const handleNavigate = useCallback((targetRoute: AppRoute, hash?: string) => {
    const scroller = scrollContainerRef.current;
    setRoute(targetRoute);
    if (targetRoute === 'about') {
      document.title = "About — ADVAYA '27 | GEC Idukki";
      window.location.hash = 'about';
      window.requestAnimationFrame(() => {
        scroller?.scrollTo({ top: 0, behavior: 'auto' });
      });
      return;
    }

    document.title = "ADVAYA '27 — The Tech Fest of GEC Idukki";
    const sectionId = hash?.replace(/^#/, '') || 'hero';
    window.location.hash = sectionId === 'hero' ? '' : sectionId;

    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (sectionId === 'hero') {
          scroller?.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 30);
    });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#about') {
        setRoute('about');
        document.title = "About — ADVAYA '27 | GEC Idukki";
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        setRoute('home');
        document.title = "ADVAYA '27 — The Tech Fest of GEC Idukki";
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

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

  return (
    <div className="relative h-full w-full overflow-hidden bg-poster-cream text-light-on-surface font-body antialiased">
      <Preloader onDissolveStart={handlePreloaderDissolve} />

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
        className="app-scroll-shell fixed inset-0 overflow-y-auto overflow-x-hidden bg-light-inverse-surface"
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
          <AboutView ready={heroReady} />
        )}
      </div>
    </div>
  );
}
