import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { SOCIAL_LINKS } from '../constants/assets';
import { AdvayaLogo } from './BrandImage';
import { GrainCanvas } from './GrainCanvas';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';

const ABOUT_DESCRIPTION =
  'ADVAYA is the annual national-level technical festival of Government Engineering College Idukki. Returning after six years, the 2026–27 edition unites student engineers, makers, and innovators in Painavu for three days of relentless engineering, hackathons, robotics battles, workshops, and technical showcases.';

interface AboutViewProps {
  ready?: boolean;
}

export function AboutView({ ready = true }: AboutViewProps) {
  const mainRef = useRef<HTMLElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = descRef.current;
    if (!el || inView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  const descLit = ready && inView;

  return (
    <main
      ref={mainRef}
      id="about-content"
      className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center text-center px-5 md:px-8 lg:px-12 pt-24 md:pt-28 pb-12 md:pb-16 bg-poster-cream text-light-on-surface"
    >
      {/* Subtle Ambient Dotted Grain Background */}
      <GrainCanvas
        containerRef={mainRef}
        className="pointer-events-none absolute inset-0 z-0 w-full h-full opacity-65 [mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)]"
      />

      <div className="relative z-10 max-w-sm md:max-w-xl lg:max-w-2xl w-full mx-auto flex flex-col items-center text-center gap-6 md:gap-8">
        {/* Eyebrow + Title + Description */}
        <div className="flex flex-col items-center text-center gap-3 md:gap-4">
          <span className="font-mono text-label-sm uppercase tracking-widest text-light-secondary">
            ABOUT THE TECH FEST • GEC IDUKKI
          </span>
          <h1
            className="font-display uppercase text-light-primary-container leading-none"
            style={{ fontSize: 'clamp(3.25rem, 8vw, 6rem)', lineHeight: 0.92 }}
          >
            ADVAYA '27
          </h1>
          <p className="font-title text-title-md uppercase italic text-light-primary">
            THE COMEBACK AFTER <span className="text-light-secondary font-bold">6</span> YEARS
          </p>
          <p
            ref={descRef}
            aria-label={ABOUT_DESCRIPTION}
            className="font-body text-body-md md:text-body-lg text-light-on-surface text-pretty max-w-xl mt-1"
          >
            {Array.from(ABOUT_DESCRIPTION).map((char, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className={descLit ? 'cs-letter-lit' : 'cs-letter-idle'}
                style={
                  descLit ? { animationDelay: `${(idx * 0.011).toFixed(3)}s` } : undefined
                }
              >
                {char}
              </span>
            ))}
          </p>
        </div>

        {/* Centered Brand Logo */}
        <div className="flex flex-col items-center justify-center gap-1.5 md:gap-2 pt-1 md:pt-2">
          <AdvayaLogo
            variant="crimson"
            alt="ADVAYA Logo"
            className="w-20 h-28 md:w-24 md:h-36 object-contain"
          />
          <span className="font-mono text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            PAINAVU, IDUKKI • KERALA
          </span>
        </div>

        {/* Centered Social & Contact Handles */}
        <div className="flex flex-col items-center gap-2.5 md:gap-3 w-full">
          <span className="font-mono text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            CONNECT WITH US
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5 md:gap-3">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @advayagecidukki"
              className="inline-flex items-center gap-2 px-3.5 md:px-4 py-2 min-h-[40px] rounded-full border border-light-on-surface/30 text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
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
              className="inline-flex items-center gap-2 px-3.5 md:px-4 py-2 min-h-[40px] rounded-full border border-light-on-surface/30 text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <YouTubeIcon />
              <span className="font-label text-label-lg tracking-tight">
                {SOCIAL_LINKS.handle}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={SOCIAL_LINKS.email}
              aria-label="Email advaya@gecidukki.ac.in"
              className="inline-flex items-center gap-2 px-3.5 md:px-4 py-2 min-h-[40px] rounded-full border border-light-on-surface/30 text-light-on-surface hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-lg tracking-tight">
                {SOCIAL_LINKS.emailAddress}
              </span>
            </a>
          </div>
        </div>

        <span className="font-mono text-label-sm uppercase text-light-on-surface-variant pt-2 md:pt-4">
          © 2026 ADVAYA • COLLEGE UNION 2026–27
        </span>
      </div>
    </main>
  );
}
