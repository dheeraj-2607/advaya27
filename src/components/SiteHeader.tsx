import { type RefObject } from 'react';
import { Menu } from 'lucide-react';
import { type AppRoute } from '../constants/assets';
import { AdvayaLogo } from './BrandImage';

interface SiteHeaderProps {
  route: AppRoute;
  onLightSection: boolean;
  showYear27: boolean;
  drawerOpen: boolean;
  invertedHeaderRef: RefObject<HTMLDivElement | null>;
  onOpenDrawer: () => void;
  onNavigate: (route: AppRoute, hash?: string) => void;
}

export function SiteHeader({
  route,
  onLightSection,
  showYear27,
  drawerOpen,
  invertedHeaderRef,
  onOpenDrawer,
  onNavigate,
}: SiteHeaderProps) {
  const isLight = route === 'about' || onLightSection;
  const displayYear = route === 'about' || showYear27;

  return (
    <>
      <header
        id="site-header"
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-6 py-3.5 md:py-4 pointer-events-none transition-colors duration-state-change ${
          isLight ? 'text-light-primary' : 'text-poster-cream'
        }`}
      >
        {/* Top-Left Brand Logo + Scroll-Triggered '27 */}
        <button
          type="button"
          onClick={() => onNavigate('home', '#hero')}
          aria-label="ADVAYA '27 Home"
          className="pointer-events-auto inline-flex items-center gap-2 md:gap-2.5 select-none hover:opacity-85 transition-opacity duration-state-change cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
        >
          <span className="relative block w-7 h-10 md:w-8 md:h-12 shrink-0">
            <AdvayaLogo
              variant="cream"
              alt="ADVAYA"
              className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-state-change ${
                isLight ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <AdvayaLogo
              variant="crimson"
              alt=""
              ariaHidden
              className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-state-change ${
                isLight ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </span>
          <span
            className={`font-headline text-headline-lg-mobile md:text-headline-md uppercase tracking-tight tabular-nums transition-[opacity,transform] duration-300 ease-out whitespace-nowrap shrink-0 ${
              displayYear
                ? 'opacity-100 translate-x-0 scale-100'
                : 'opacity-0 -translate-x-2 scale-90 pointer-events-none'
            }`}
          >
            '27
          </span>
        </button>

        {/* Navigation Links / Mobile Toggler */}
        <nav className="pointer-events-auto flex items-center gap-4" aria-label="Primary navigation">
          <div className="hidden md:flex items-center gap-6 bg-transparent">
            <button
              type="button"
              onClick={() => onNavigate('home', '#coming-soon')}
              className="py-1.5 bg-transparent border-0 font-label text-label-lg uppercase tracking-wider hover:opacity-75 transition-opacity duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              aria-current={route === 'about' ? 'page' : undefined}
              className={`py-1.5 bg-transparent border-0 font-label text-label-lg uppercase tracking-wider transition-opacity duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
                route === 'about'
                  ? 'text-light-secondary underline underline-offset-4'
                  : 'hover:opacity-75'
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', '#contact')}
              className="py-1.5 bg-transparent border-0 font-label text-label-lg uppercase tracking-wider hover:opacity-75 transition-opacity duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              Admin
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-1 bg-transparent border-0 hover:opacity-75 active:scale-95 transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer"
          >
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* Inverted Header Overlay clipped to rotating sun beam sector (Home only) */}
      {route === 'home' && (
        <div
          ref={invertedHeaderRef}
          id="inverted-header-layer"
          aria-hidden="true"
          style={{ clipPath: 'polygon(0px 0px, 0px 0px, 0px 0px)' }}
          className={`fixed top-0 left-0 right-0 z-[51] flex items-center justify-between px-4 md:px-6 py-3.5 md:py-4 pointer-events-none text-poster-cream bg-transparent transition-opacity duration-150 ${
            onLightSection ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="inline-flex items-center gap-2 md:gap-2.5 select-none">
            <span className="relative block w-7 h-10 md:w-8 md:h-12 shrink-0">
              <AdvayaLogo
                variant="cream"
                alt=""
                ariaHidden
                className="absolute inset-0 w-full h-full object-contain"
              />
            </span>
            <span
              className={`font-headline text-headline-lg-mobile md:text-headline-md uppercase tracking-tight tabular-nums transition-[opacity,transform] duration-300 ease-out whitespace-nowrap shrink-0 ${
                displayYear ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 -translate-x-2 scale-90'
              }`}
            >
              '27
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-6 bg-transparent">
              <span className="py-1.5 font-label text-label-lg uppercase tracking-wider whitespace-nowrap">
                Events
              </span>
              <span className="py-1.5 font-label text-label-lg uppercase tracking-wider whitespace-nowrap">
                About
              </span>
              <span className="py-1.5 font-label text-label-lg uppercase tracking-wider whitespace-nowrap">
                Admin
              </span>
            </div>
            <span className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-1">
              <Menu className="w-6 h-6" aria-hidden="true" />
            </span>
          </div>
        </div>
      )}
    </>
  );
}
