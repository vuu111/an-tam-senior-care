import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';

/**
 * Wraps the entire router content to deliver:
 * 1. A subtle top Ocean Blue-Teal progress sweep bar on every route change
 * 2. Smooth fade + gentle vertical lift transition for entering pages
 * 3. Automatic scroll-to-top when navigating to a new route (unless hash link)
 */
export function PageTransition({ children }) {
  const location = useLocation();
  const [barKey, setBarKey] = useState(0);
  const [barActive, setBarActive] = useState(false);
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    const isNewPath = prevPathRef.current !== location.pathname;
    prevPathRef.current = location.pathname;

    if (isNewPath) {
      setBarKey((k) => k + 1);
      setBarActive(true);

      if (!location.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }

      const timer = setTimeout(() => setBarActive(false), 680);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      <div className={`route-progress-track ${barActive ? 'active' : ''}`} aria-hidden="true">
        <div key={barKey} className="route-progress-fill" />
      </div>
      <div key={location.pathname} className="route-stage">
        {children}
      </div>
    </>
  );
}

/**
 * Bi-directional scroll reveal hook:
 * Elements glide softly into view when scrolling DOWN *and* gently replay when scrolling UP!
 */
export function useBiDirectionalReveal(deps = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.xc-reveal'));
    if (!els.length) return undefined;

    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'));
      return undefined;
    }

    let lastY = window.scrollY;
    const io = new IntersectionObserver(
      (entries) => {
        const scrollingDown = window.scrollY >= lastY;
        lastY = window.scrollY;

        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add('in-view');
          } else {
            // Reset softly only when fully exited, choosing direction so scrolling UP also feels silky
            el.setAttribute('data-dir', scrollingDown ? 'down' : 'up');
            el.classList.remove('in-view');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Floating Scroll-to-Top button with live circular scroll-progress indicator.
 */
export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setVisible(y > 320);
        setProgress(max > 0 ? Math.min(100, Math.round((y / max) * 100)) : 0);
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      className={`scroll-top-fab ${visible ? 'visible' : ''}`}
      style={{ '--progress': progress }}
      onClick={handleClick}
      aria-label="Cuộn lên đầu trang"
      title="Lên đầu trang"
    >
      <span className="scroll-top-fab-inner">
        <ArrowUp size={18} />
      </span>
    </button>
  );
}
