import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Animates a number from its previous value to the next one. Static under reduced motion.
export function useCountUp(target, duration = 440) {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    if (!Number.isFinite(target) || target <= 0 || prefersReducedMotion()) {
      fromRef.current = Number.isFinite(target) ? target : 0;
      setValue(target);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (target - from) * eased);
      fromRef.current = next;
      setValue(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

// Tracks whether an element is on screen, so the sticky bar can slide with the price.
export function useOnScreen(el, options = {}) {
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setOnScreen(true);
      return undefined;
    }
    const io = new IntersectionObserver((entries) => setOnScreen(entries[entries.length - 1].isIntersecting), {
      threshold: 0,
      ...options
    });
    io.observe(el);
    return () => io.disconnect();
  }, [el, options.rootMargin, options.threshold]);

  return onScreen;
}
