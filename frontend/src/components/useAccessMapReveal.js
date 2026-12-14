import { useLayoutEffect, useState } from 'react';
import { initialAccessMapReveal, nextAccessMapReveal } from './accessMap.js';

export default function useAccessMapReveal(sectionRef, reducedMotion) {
  const [state, setState] = useState({ animate: false, motionReady: false, revealed: true });

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) {
      setState({ animate: false, motionReady: false, revealed: true });
      return undefined;
    }

    function restoredState() {
      const bounds = section.getBoundingClientRect();
      return {
        ...initialAccessMapReveal({
          sectionBottom: bounds.bottom,
          sectionTop: bounds.top,
          viewportHeight: window.innerHeight,
        }),
        motionReady: true,
      };
    }

    setState(restoredState());
    let direction = 'down';
    let frame = null;
    let lastScrollY = window.scrollY;
    let restorePosition = false;

    function update() {
      frame = null;
      const bounds = section.getBoundingClientRect();
      if (restorePosition) {
        restorePosition = false;
        setState(restoredState());
        return;
      }

      setState((current) => ({
        ...nextAccessMapReveal({
          current,
          direction,
          sectionBottom: bounds.bottom,
          sectionHeight: bounds.height,
          sectionTop: bounds.top,
          viewportHeight: window.innerHeight,
        }),
        motionReady: true,
      }));
    }

    function queueUpdate(restored = false) {
      restorePosition = restorePosition || restored;
      if (frame === null) frame = window.requestAnimationFrame(update);
    }

    function handleScroll() {
      const nextScrollY = window.scrollY;
      const difference = nextScrollY - lastScrollY;
      if (Math.abs(difference) >= 2) direction = difference > 0 ? 'down' : 'up';
      lastScrollY = nextScrollY;
      queueUpdate();
    }

    function handleRestore() {
      lastScrollY = window.scrollY;
      queueUpdate(true);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleRestore);
    window.addEventListener('hashchange', handleRestore);
    window.addEventListener('pageshow', handleRestore);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleRestore);
      window.removeEventListener('hashchange', handleRestore);
      window.removeEventListener('pageshow', handleRestore);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion, sectionRef]);

  return state;
}
