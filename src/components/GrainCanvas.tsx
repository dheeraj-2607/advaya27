import { useEffect, useRef, type RefObject } from 'react';

interface GrainCanvasProps {
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
  spacing?: number;
  interactive?: boolean;
  active?: boolean;
  drawerTone?: boolean;
}

export function GrainCanvas({
  containerRef,
  className = '',
  spacing = 22,
  interactive = true,
  active = true,
  drawerTone = false,
}: GrainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const pointer = { x: -9999, y: -9999, active: false };
    const influenceRadius = 135;
    const invInfluence = 1 / influenceRadius;
    const influenceSq = influenceRadius * influenceRadius;
    const twoPi = Math.PI * 2;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileOrTouch =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    const effectiveSpacing = isMobileOrTouch ? Math.max(spacing, 32) : spacing;
    const allowHover = interactive && !isMobileOrTouch;
    const minFrameGap = isMobileOrTouch ? 32 : 0;

    const ambientStyles = drawerTone
      ? ['rgba(74, 0, 3, 0.14)', 'rgba(32, 27, 13, 0.18)']
      : [
          'rgba(32, 27, 13, 0.16)',
          'rgba(32, 27, 13, 0.21)',
          'rgba(32, 27, 13, 0.26)',
          'rgba(32, 27, 13, 0.30)',
        ];
    const bucketCoords: number[][] = ambientStyles.map(() => []);
    const projectedDots: number[] = [];

    let viewW = canvas.offsetWidth || 1280;
    let viewH = canvas.offsetHeight || 900;
    let canvasRect = canvas.getBoundingClientRect();
    let rafId = 0;
    let isVisible = true;
    let disposed = false;
    let lastDrawTime = 0;

    const updateRect = () => {
      canvasRect = canvas.getBoundingClientRect();
    };

    const resize = () => {
      const dpr = isMobileOrTouch ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      viewW = canvas.offsetWidth || 1280;
      viewH = canvas.offsetHeight || 900;
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateRect();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (allowHover) {
      window.addEventListener('scroll', updateRect, { passive: true, capture: true });
    }

    const targetEl = containerRef?.current;
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX - canvasRect.left;
      pointer.y = e.clientY - canvasRect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    if (allowHover && targetEl) {
      targetEl.addEventListener('pointermove', onPointerMove, { passive: true });
      targetEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
      targetEl.addEventListener('pointercancel', onPointerLeave, { passive: true });
    }

    const draw = (now: number) => {
      rafId = 0;
      if (disposed) return;

      if (minFrameGap && lastDrawTime && now - lastDrawTime < minFrameGap) {
        if (!reducedMotion && isVisible && !document.hidden) {
          rafId = requestAnimationFrame(draw);
        }
        return;
      }
      lastDrawTime = now;

      const timeScale = drawerTone ? 0.0018 : 0.0014;
      const t = reducedMotion ? 0 : now * timeScale;
      ctx.clearRect(0, 0, viewW, viewH);

      for (let b = 0; b < bucketCoords.length; b++) {
        bucketCoords[b].length = 0;
      }
      projectedDots.length = 0;

      const pActive = allowHover && pointer.active;
      const px = pointer.x;
      const py = pointer.y;

      for (let y = effectiveSpacing * 0.5; y < viewH; y += effectiveSpacing) {
        const yPhase1 = y * (drawerTone ? 0.015 : 0.012);
        const yPhase2 = y * (drawerTone ? 0.03 : 0.028) - t * 1.1;

        for (let x = effectiveSpacing * 0.5; x < viewW; x += effectiveSpacing) {
          const wave1 = Math.sin(
            x * (drawerTone ? 0.03 : 0.025) + t * (drawerTone ? 1.3 : 1.4) + yPhase1
          );
          const wave2 = Math.cos(yPhase2 + x * (drawerTone ? 0.012 : 0.01));
          const crest = (wave1 + wave2) * 0.25 + 0.5;
          let drawX = x + wave1 * (drawerTone ? 3.8 : 3.4);
          let drawY = y + wave2 * (drawerTone ? 4.2 : 3.8);
          let dotRadius = (drawerTone ? 0.9 : 0.95) + crest * (drawerTone ? 0.6 : 0.55);

          if (pActive) {
            const dx = drawX - px;
            const dy = drawY - py;
            if (Math.abs(dx) < influenceRadius && Math.abs(dy) < influenceRadius) {
              const distSq = dx * dx + dy * dy;
              if (distSq < influenceSq && distSq > 0.0001) {
                const dist = Math.sqrt(distSq);
                const force = 1 - dist * invInfluence;
                const push = (force * 9.0) / dist;
                drawX += dx * push;
                drawY += dy * push;
                dotRadius += force * 1.25;
                const alpha = Math.min(0.65, 0.16 + crest * 0.14 + force * 0.35);
                projectedDots.push(drawX, drawY, dotRadius, alpha);
                continue;
              }
            }
          }

          const bIdx = drawerTone
            ? crest > 0.52
              ? 0
              : 1
            : Math.min(3, (crest * 4) | 0);
          bucketCoords[bIdx].push(drawX, drawY, dotRadius);
        }
      }

      for (let b = 0; b < bucketCoords.length; b++) {
        const list = bucketCoords[b];
        if (!list.length) continue;
        ctx.fillStyle = ambientStyles[b];
        ctx.beginPath();
        for (let i = 0; i < list.length; i += 3) {
          const cx = list[i];
          const cy = list[i + 1];
          const r = list[i + 2];
          ctx.moveTo(cx + r, cy);
          ctx.arc(cx, cy, r, 0, twoPi);
        }
        ctx.fill();
      }

      for (let i = 0; i < projectedDots.length; i += 4) {
        ctx.fillStyle = `rgba(110, 13, 13, ${projectedDots[i + 3].toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(projectedDots[i], projectedDots[i + 1], projectedDots[i + 2], 0, twoPi);
        ctx.fill();
      }

      if (!reducedMotion && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const startLoop = () => {
      if (!rafId && !reducedMotion && isVisible && !document.hidden && !disposed) {
        rafId = requestAnimationFrame(draw);
      }
    };

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0] ? entries[0].isIntersecting : true;
          if (isVisible) startLoop();
          else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);
    }

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    draw(performance.now());

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener('resize', resize);
      if (allowHover) {
        window.removeEventListener('scroll', updateRect, true);
      }
      document.removeEventListener('visibilitychange', onVisibility);
      if (allowHover && targetEl) {
        targetEl.removeEventListener('pointermove', onPointerMove);
        targetEl.removeEventListener('pointerleave', onPointerLeave);
        targetEl.removeEventListener('pointercancel', onPointerLeave);
      }
    };
  }, [active, containerRef, drawerTone, interactive, spacing]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
