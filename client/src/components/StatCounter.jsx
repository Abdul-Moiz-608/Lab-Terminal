/**
 * StatCounter - animated count-up for a real number from the API.
 * Animates when scrolled into view and re-animates whenever the
 * value changes afterwards (e.g. it starts at 0 while the API
 * request is in flight, then counts up once the data arrives).
 * Jumps straight to the final value when the user prefers
 * reduced motion.
 */
import { useEffect, useRef, useState } from 'react';

export default function StatCounter({ value, suffix = '' }) {
  const target = Number.isFinite(value) ? value : 0;
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  const [inView, setInView] = useState(false);
  // Latest shown number, so a value change animates from where the
  // counter currently is instead of restarting from 0.
  const displayRef = useRef(0);

  // Watch for the counter entering the viewport (once).
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Animate towards the current value whenever it changes while
  // in view: 0 -> N when data loads, and N -> M on later updates.
  useEffect(() => {
    if (!inView) return undefined;

    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced) {
      displayRef.current = target;
      setDisplay(target);
      return undefined;
    }

    const from = displayRef.current;
    if (from === target) return undefined;

    const duration = 1100;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (target - from) * eased);
      displayRef.current = current;
      setDisplay(current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      if (frame) cancelAnimationFrame(frame);
    };
  }, [inView, target]);

  return (
    <span ref={ref}>
      {display.toLocaleString('en-PK')}
      {suffix}
    </span>
  );
}
