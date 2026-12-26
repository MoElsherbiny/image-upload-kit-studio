import { useEffect } from 'react';

const GLOW_MEDIA = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** Move one bounded layer. Never repaint a viewport-sized mask or poll an idle pointer. */
export function usePointerGlow(): void {
  useEffect(() => {
    const media = window.matchMedia(GLOW_MEDIA);
    const spot = document.querySelector<HTMLElement>('.glow-spot');
    if (!spot) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    let card: HTMLElement | null = null;

    function draw() {
      frame = 0;
      const bounds = card?.getBoundingClientRect();
      if (card && bounds) {
        card.style.setProperty('--mx', `${x - bounds.left}px`);
        card.style.setProperty('--my', `${y - bounds.top}px`);
      }
      if (spot) {
        spot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        spot.style.opacity = '1';
      }
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      card = event.target instanceof Element ? event.target.closest('[data-glow-card]') : null;
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      card = null;
      if (spot) spot.style.opacity = '0';
    }

    function detach() {
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      hide();
    }

    function sync() {
      if (!media.matches) return detach();
      document.addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', hide);
      window.addEventListener('blur', hide);
    }

    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      detach();
    };
  }, []);
}
