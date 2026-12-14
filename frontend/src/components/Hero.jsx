import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import Wave, { WaveClipPath } from './Wave.jsx';
import { ROUND_FRAME_PATH } from './imageFrame.js';
import { desktopHeroWater, findNextPageSection, getStickyHeaderOffset, HERO_BOTTOM_WAVE, normalizeHeroLogoStyle } from './hero.js';
import { useSiteAssets } from './SiteAssetsContext.jsx';
import SwimmingTurtle from './SwimmingTurtle.jsx';
import useReducedMotion from './useReducedMotion.js';
import { WaterSurface } from './WaterSurface.jsx';
import './Hero.scss';

export const SLIDE_DURATION_MS = 5000;
export const CROSSFADE_DURATION_MS = 1000;
const MOBILE_WATER_PATH = 'M0 91C77 19 147 131 234 68C313 11 359 75 400 47V400H0Z';
export {
  WaterSurface,
  WATER_RIPPLE_PRIMARY_DURATION_SECONDS,
  WATER_RIPPLE_SECONDARY_DURATION_SECONDS,
} from './WaterSurface.jsx';

export default function Hero({ logoHtml, logoStyle = 'writing', slides, slogans }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(!document.hidden);
  const [[waterWidth, waterHeight], setWaterSize] = useState([1000, 600]);
  const heroRef = useRef(null);
  const desktopWaterRef = useRef(null);
  const contentRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const normalizedLogoStyle = normalizeHeroLogoStyle(logoStyle);
  const { turtle } = useSiteAssets();
  const desktopWater = desktopHeroWater(waterWidth, waterHeight);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const header = document.querySelector('.aloha-header');
    if (!hero) return undefined;

    const updateLayout = () => {
      const headerHeight = header?.getBoundingClientRect().height || 0;
      hero.style.setProperty('--aloha-hero-header-height', `${headerHeight}px`);
      const water = desktopWaterRef.current;
      const width = water.getBoundingClientRect().width;
      if (!width) return;

      const group = contentRef.current;
      hero.style.removeProperty('--aloha-hero-desktop-logo-width');
      const content = group.getBoundingClientRect();
      const items = Array.from(group.children, (item) => {
        const box = item.getBoundingClientRect();
        return { top: box.top - content.top, bottom: box.bottom - content.top, width: box.width };
      });
      const padding = Number.parseFloat(window.getComputedStyle(group.parentElement).paddingBottom) || 0;
      const layout = desktopHeroWater(width, 1).contentLayout(content, items, padding);
      hero.style.setProperty('--aloha-hero-content-min-height', `${layout.minimumHeight}px`);

      const wave = water.getBoundingClientRect();
      const height = wave.height;
      if (!height) return;
      const placement = desktopHeroWater(width, height).fitLogo(content, items, padding);
      const { margin, offset, lift } = placement;
      hero.style.setProperty('--aloha-hero-desktop-logo-width', `${placement.width}px`);
      hero.style.setProperty('--aloha-hero-content-bottom-margin', `${margin}px`);
      hero.style.setProperty('--aloha-hero-content-offset', `${offset}px`);
      hero.style.setProperty('--aloha-hero-content-lift', `${lift}px`);
      setWaterSize((previous) => (
        previous[0] === width && previous[1] === height ? previous : [width, height]
      ));
    };

    updateLayout();
    window.addEventListener('resize', updateLayout);

    const observer = 'ResizeObserver' in window
      ? new ResizeObserver(updateLayout)
      : null;
    observer?.observe(hero);
    observer?.observe(contentRef.current);
    if (header) observer?.observe(header);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateLayout);
    };
  }, []);

  useEffect(() => {
    setActiveSlide(0);
  }, [slides]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, { threshold: 0.05 });

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibility = () => setIsDocumentVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || reducedMotion || !isVisible || !isDocumentVisible) return undefined;

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(interval);
  }, [isDocumentVisible, isVisible, reducedMotion, slides.length]);

  const scrollToNextSection = () => {
    const nextSection = findNextPageSection(heroRef.current);
    if (!nextSection) return;

    const header = document.querySelector('.aloha-header');
    const top = Math.max(
      0,
      window.scrollY + nextSection.getBoundingClientRect().top - getStickyHeaderOffset(header),
    );

    window.scrollTo({
      behavior: reducedMotion ? 'auto' : 'smooth',
      top,
    });
  };

  return (
    <section
      className="aloha-hero"
      id="home-hero"
      ref={heroRef}
      style={{
        '--aloha-hero-crossfade-duration': `${CROSSFADE_DURATION_MS}ms`,
        '--aloha-hero-desktop-water-start': `${desktopWater.top}px`,
        '--aloha-hero-desktop-water-end': `${desktopWater.edgeAt(1)}px`,
        '--aloha-hero-desktop-water-clip': `path("${desktopWater.path}")`,
      }}
    >
      <div
        aria-label="Hero slideshow"
        className={`aloha-hero__slides${slides.length ? '' : ' is-empty'}`}
        role="group"
      >
        {slides.map((slide, index) => (
          <figure
            aria-hidden={index !== activeSlide}
            className={`aloha-hero__slide${index === activeSlide ? ' is-active' : ''}`}
            key={`${slide.src}-${index}`}
          >
            <img
              alt={slide.alt}
              className={slide.className}
              decoding="async"
              height={slide.height || undefined}
              loading={index === 0 ? 'eager' : 'lazy'}
              sizes={slide.sizes || undefined}
              src={slide.src}
              srcSet={slide.srcSet || undefined}
              width={slide.width || undefined}
            />
          </figure>
        ))}
      </div>

      <svg
        aria-hidden="true"
        className="aloha-hero__wave aloha-hero__wave--desktop"
        focusable="false"
        preserveAspectRatio="none"
        ref={desktopWaterRef}
        viewBox={`0 0 ${waterWidth} ${waterHeight}`}
      >
        <WaterSurface
          id="aloha-hero-water-desktop"
          path={desktopWater.path}
          reducedMotion={reducedMotion}
        />
      </svg>

      <svg
        aria-hidden="true"
        className="aloha-hero__wave aloha-hero__wave--mobile"
        focusable="false"
        preserveAspectRatio="none"
        viewBox="0 0 400 400"
      >
        <WaterSurface
          id="aloha-hero-water-mobile"
          path={MOBILE_WATER_PATH}
          reducedMotion={reducedMotion}
        />
      </svg>

      <WaveClipPath className="aloha-hero__water-clip" id="aloha-hero-mobile-water-clip" path={MOBILE_WATER_PATH} transform="scale(0.0025)" />
      <SwimmingTurtle asset={turtle} className="aloha-hero__turtle" />

      <div className="aloha-hero__lower-third">
        <div className={`aloha-hero__content aloha-hero__content--${normalizedLogoStyle}`} ref={contentRef}>
          <div className="aloha-hero__logo" dangerouslySetInnerHTML={{ __html: logoHtml }} />
          <div className="aloha-hero__slogans">
            {slogans.japanese && <p className="aloha-hero__slogan aloha-hero__slogan--japanese" lang="ja">{slogans.japanese}</p>}
            {slogans.english && <p className="aloha-hero__slogan aloha-hero__slogan--english" lang="en">{slogans.english}</p>}
            {slogans.legacyHtml && <div dangerouslySetInnerHTML={{ __html: slogans.legacyHtml }} />}
          </div>
        </div>
      </div>

      <button
        aria-label="次のセクションへ"
        className="aloha-hero__scroll-button"
        onClick={scrollToNextSection}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="aloha-hero__scroll-button-shape"
          focusable="false"
          preserveAspectRatio="none"
          viewBox="0 0 1 1"
        >
          <path d={ROUND_FRAME_PATH} />
        </svg>
        <FontAwesomeIcon aria-hidden="true" icon={faChevronDown} />
      </button>

      <Wave className="aloha-hero__bottom-wave" {...HERO_BOTTOM_WAVE} />
    </section>
  );
}
