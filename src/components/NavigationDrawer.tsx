import { useEffect } from 'react';
import { ArrowRight, Download, X } from 'lucide-react';
import { SOCIAL_LINKS, type AppRoute } from '../constants/assets';
import { AdvayaLogo } from './BrandImage';
import { GrainCanvas } from './GrainCanvas';

interface NavigationDrawerProps {
  open: boolean;
  route: AppRoute;
  showBrochureStatus: boolean;
  onClose: () => void;
  onRequestBrochure: () => void;
  onNavigate: (route: AppRoute, hash?: string) => void;
}

export function NavigationDrawer({
  open,
  route,
  showBrochureStatus,
  onClose,
  onRequestBrochure,
  onNavigate,
}: NavigationDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleLinkClick = (targetRoute: AppRoute, hash?: string) => {
    onClose();
    onNavigate(targetRoute, hash);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-advaya-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close navigation backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-light-inverse-surface/50 backdrop-blur-sm cursor-default"
      />

      {/* Drawer Panel */}
      <div className="drawer-panel-animate relative z-10 h-full w-full max-w-sm md:max-w-md bg-light-surface/90 backdrop-blur-xl text-light-on-surface border-l border-light-on-surface/20 shadow-2xl overflow-y-auto">
        <div className="relative flex flex-col min-h-full justify-between p-6 md:p-8 overflow-hidden">
          {/* Ambient drifting orbs + interactive grain inside drawer */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <div className="drawer-orb absolute -top-16 -right-16 w-64 h-64 rounded-full bg-light-primary/15 blur-3xl" />
            <div
              className="drawer-orb absolute bottom-12 -left-16 w-56 h-56 rounded-full bg-light-secondary/15 blur-3xl"
              style={{ animationDelay: '-5.5s' }}
            />
            <GrainCanvas
              active={open}
              interactive={false}
              drawerTone
              spacing={20}
              className="absolute inset-0 w-full h-full opacity-60"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
              <div className="flex items-center gap-3">
                <AdvayaLogo
                  variant="crimson"
                  alt=""
                  ariaHidden
                  className="w-6 h-9 object-contain shrink-0"
                />
                <h2
                  id="drawer-advaya-title"
                  className="font-headline text-headline-md text-light-primary uppercase"
                >
                  {route === 'about' ? "ADVAYA '27" : "About ADVAYA '27"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container/80 text-light-on-surface border border-light-outline-variant hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {route === 'home' && (
              <div className="flex flex-col gap-3">
                <span className="font-mono text-label-sm uppercase tracking-widest text-light-secondary">
                  The Comeback After 6 Years
                </span>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  ADVAYA is the annual national-level technical festival of Government Engineering
                  College Idukki. Returning after six years, the 2026–27 edition unites student
                  engineers, makers, and innovators across workshops, hackathons, and flagship
                  competitions in Painavu.
                </p>
              </div>
            )}

            <nav className="flex flex-col gap-2" aria-label="Drawer section links">
              {route === 'about' && (
                <button
                  type="button"
                  onClick={() => handleLinkClick('home', '#hero')}
                  className="flex items-center justify-between px-4 py-3 min-h-[44px] rounded bg-light-surface-container/80 border border-light-on-surface/10 hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg uppercase tracking-wider text-light-on-surface transition-colors duration-state-change cursor-pointer"
                >
                  <span>Home</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLinkClick('home', '#coming-soon')}
                className="flex items-center justify-between px-4 py-3 min-h-[44px] rounded bg-light-surface-container/80 border border-light-on-surface/10 hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg uppercase tracking-wider text-light-on-surface transition-colors duration-state-change cursor-pointer"
              >
                <span>Events</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('about')}
                aria-current={route === 'about' ? 'page' : undefined}
                className={`flex items-center justify-between px-4 py-3 min-h-[44px] rounded font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change cursor-pointer ${
                  route === 'about'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container/80 border border-light-on-surface/10 text-light-on-surface hover:bg-light-primary hover:text-light-on-primary'
                }`}
              >
                <span>About</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('home', '#contact')}
                className="flex items-center justify-between px-4 py-3 min-h-[44px] rounded bg-light-surface-container/80 border border-light-on-surface/10 hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg uppercase tracking-wider text-light-on-surface transition-colors duration-state-change cursor-pointer"
              >
                <span>Admin</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </nav>

            {showBrochureStatus && (
              <div className="p-4 rounded bg-light-surface-container-high border border-light-primary">
                <p className="font-body text-body-md text-light-on-surface">
                  The official ADVAYA '27 Brochure PDF is being finalized and will be linked here
                  soon. Follow our Instagram for instant release alerts.
                </p>
              </div>
            )}
          </div>

          <div className="relative z-10 flex flex-col gap-4 pt-6 border-t border-light-outline-variant mt-6">
            <button
              type="button"
              onClick={onRequestBrochure}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg uppercase tracking-wider border border-light-primary hover:bg-light-primary-container active:scale-[0.98] transition-all duration-state-change cursor-pointer whitespace-nowrap"
            >
              <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Download Brochure</span>
            </button>

            <div className="flex items-center justify-between text-light-on-surface-variant">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-label-lg uppercase hover:text-light-primary transition-colors duration-state-change"
              >
                Instagram
              </a>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-label-lg uppercase hover:text-light-primary transition-colors duration-state-change"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
