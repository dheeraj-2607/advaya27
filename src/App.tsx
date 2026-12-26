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

  const handleNavigate = useCallback((targetRoute: AppRoute, hash?: string) => {
    setRoute(targetRoute);
    if (targetRoute === 'about') {
      document.title = "About — ADVAYA '27 | GEC Idukki";
      window.location.hash = 'about';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    document.title = "ADVAYA '27 — The Tech Fest of GEC Idukki";
    const sectionId = hash?.replace(/^#/, '') || 'hero';
    window.location.hash = sectionId === 'hero' ? '' : sectionId;

    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (sectionId === 'hero') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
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
    <div className="min-h-screen bg-poster-cream text-light-on-surface font-body antialiased">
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

      {route === 'home' ? (
        <HomeView
          heroReady={heroReady}
          invertedHeaderRef={invertedHeaderRef}
          onScrollStateChange={handleScrollStateChange}
          onOpenBrochure={handleOpenBrochure}
        />
      ) : (
        <AboutView ready={heroReady} />
      )}
    </div>
  );
}
