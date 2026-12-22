'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const SEEN_KEY = 'jai-intro-seen';
const SLICES = 14;

/**
 * Storefront opening animation (once per session, click to skip):
 * a red scanline sweep assembles the full logo slice-by-slice,
 * settling into the perfect lockup with a shine and tagline.
 */
export default function LogoIntro() {
  const [phase, setPhase] = useState('checking'); // checking -> playing -> leaving -> gone
  const phaseRef = useRef('checking');
  const timersRef = useRef([]);

  const finish = useCallback((instant = false) => {
    if (phaseRef.current === 'gone') return;
    phaseRef.current = instant ? 'gone' : 'leaving';
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    try {
      window.sessionStorage.setItem(SEEN_KEY, '1');
    } catch (e) {
      /* sessionStorage unavailable: just play the animation */
    }
    document.body.style.overflow = '';
    if (instant) {
      setPhase('gone');
    } else {
      setPhase('leaving');
      timersRef.current.push(setTimeout(() => setPhase('gone'), 680));
    }
  }, []);

  useIsoLayoutEffect(() => {
    let seen = false;
    try {
      seen = Boolean(window.sessionStorage.getItem(SEEN_KEY));
    } catch (e) {
      seen = false;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (seen || reduced) {
      phaseRef.current = 'gone';
      setPhase('gone');
      return undefined;
    }
    phaseRef.current = 'playing';
    setPhase('playing');
    document.body.style.overflow = 'hidden';
    timersRef.current.push(setTimeout(() => finish(false), 3250));
    return () => {
      timersRef.current.forEach(clearTimeout);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className={`intro-overlay ${phase === 'leaving' ? 'is-leaving' : ''}`}
      onClick={() => finish(true)}
    >
      <span className="sr-only">Jai Sportswear opening animation</span>

      <div className="intro-center">
        <div className="intro-stage" aria-hidden="true">
          <div className="intro-slices">
            {Array.from({ length: SLICES }).map((_, i) => (
              <span
                key={i}
                className="intro-slice"
                style={{
                  left: `${(i * 100) / SLICES}%`,
                  backgroundSize: `${SLICES * 100}% 100%`,
                  backgroundPosition: `${(i / (SLICES - 1)) * 100}% 0%`,
                  animationDelay: `${0.55 + i * 0.05}s`,
                }}
              />
            ))}
          </div>
          <span className="intro-scan" />
        </div>
        <p className="intro-tagline" aria-hidden="true">GEAR UP. PLAY HARD.</p>
      </div>

      <button
        type="button"
        className="btn btn-ghost intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          finish(true);
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
