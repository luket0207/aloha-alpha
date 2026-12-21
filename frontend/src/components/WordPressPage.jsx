import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getWordPressRestUrl } from '../wordpressApi.js';
import FaqDecorations from './FaqDecorations.jsx';
import Hero from './Hero.jsx';
import { extractHeroSlogans, normalizeHeroLogoStyle } from './hero.js';
import LoadingScreen from './LoadingScreen.jsx';
import useLoadingScreen from './useLoadingScreen.js';
import WordPressContent from './WordPressContent.jsx';
import './Gallery.scss';
import './WordPressPage.scss';

const PAGE_REQUEST_TIMEOUT_MS = 30000;
const PAGE_LOADING_MINIMUM_MS = 500;
const pageCache = new Map();

function extractHomeHero(html) {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const customHero = document.querySelector('.wp-block-aloha-home-hero');
  const legacyHero = document.querySelector('.aloha-hero');
  const hero = customHero || legacyHero;
  if (!hero) return null;

  const contentGroup = hero.querySelector(
    customHero ? '.aloha-home-hero__content' : '.aloha-hero__content',
  );
  const slidesGroup = hero.querySelector(
    customHero ? '.aloha-home-hero__slides' : '.aloha-hero__slides',
  );
  if (!contentGroup || !slidesGroup) return null;

  const content = contentGroup.querySelector(':scope > .wp-block-group__inner-container') || contentGroup;
  const slogans = extractHeroSlogans(content, !customHero);
  const logoStyle = normalizeHeroLogoStyle(customHero?.dataset.logoStyle);

  const slideSelector = customHero ? 'figure.aloha-home-hero__slide img' : 'figure.wp-block-image img';
  const slides = Array.from(slidesGroup.querySelectorAll(slideSelector)).map((image) => ({
    alt: image.getAttribute('alt') || '',
    className: image.getAttribute('class') || undefined,
    height: image.getAttribute('height') || undefined,
    sizes: image.getAttribute('sizes') || undefined,
    src: image.getAttribute('src'),
    srcSet: image.getAttribute('srcset') || undefined,
    width: image.getAttribute('width') || undefined,
  })).filter((slide) => slide.src);

  const logoHtml = content.innerHTML;
  document.querySelectorAll('.wp-block-aloha-home-hero, .aloha-hero').forEach((heroElement) => {
    heroElement.remove();
  });

  return {
    logoHtml,
    logoStyle,
    remainingHtml: document.body.innerHTML,
    slides,
    slogans,
  };
}

export default function WordPressPage({ slug }) {
  const [cachedPage] = useState(() => pageCache.get(slug));
  const [{ page, status }, setResult] = useState(() => (
    cachedPage ? { page: cachedPage, status: 'ready' } : { page: null, status: 'loading' }
  ));
  const navigationOverlayActive = useOutletContext();
  const stage = useLoadingScreen(status !== 'loading', {
    covered: navigationOverlayActive,
    initiallyComplete: Boolean(cachedPage),
    minimumMs: PAGE_LOADING_MINIMUM_MS,
  });

  useEffect(() => {
    if (cachedPage) return undefined;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setResult({ page: null, status: 'error' });
    }, PAGE_REQUEST_TIMEOUT_MS);

    async function loadPage() {
      try {
        const response = await fetch(
          getWordPressRestUrl(`wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=id,slug,content,title`),
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(`WordPress API error ${response.status}`);
        const pages = await response.json();
        if (controller.signal.aborted) return;

        const found = pages.find((item) => item.slug === slug);
        if (found) {
          if (typeof found.content?.rendered !== 'string') throw new Error('WordPress page content is missing');
          pageCache.set(slug, found);
        }
        setResult({ page: found, status: found ? 'ready' : 'missing' });
      } catch (error) {
        if (!controller.signal.aborted && error.name !== 'AbortError') {
          console.error(error);
          setResult({ page: null, status: 'error' });
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    loadPage();

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [cachedPage, slug]);

  const homeContent = useMemo(() => {
    if (slug !== 'home' || !page) return null;
    return extractHomeHero(page.content.rendered);
  }, [page, slug]);

  if (stage !== 'complete') {
    return (
      <main className="aloha-loading-page">
        <LoadingScreen fading={stage === 'fading'} variant="content" />
      </main>
    );
  }
  if (status === 'missing') return <main className="container"><h1>Page not found</h1><p>Create and publish the <strong>{slug}</strong> page in WordPress.</p></main>;
  if (status === 'error') return <main className="container"><h1>Unable to load WordPress content</h1><p>Check that WordPress is running and its REST API is accessible.</p></main>;

  if (homeContent) {
    return (
      <main className="home-page" key={page.id}>
        <Hero
          logoHtml={homeContent.logoHtml}
          logoStyle={homeContent.logoStyle}
          slides={homeContent.slides}
          slogans={homeContent.slogans}
        />
        <WordPressContent className="wp-content" html={homeContent.remainingHtml} />
      </main>
    );
  }

  const classesPage = slug === 'classes';
  const galleryPage = slug === 'gallery';
  const html = page.content.rendered;
  if (slug === 'faqs') {
    const titleHtml = page.title?.rendered || '';
    const title = new DOMParser().parseFromString(titleHtml, 'text/html').body.textContent.trim();
    return (
      <main className="faqs-page theme-light-blue" key={page.id}>
        <FaqDecorations />
        {title && !/<h1(?:\s|>)/i.test(html) && <h1 className="container" lang="ja">{title}</h1>}
        <WordPressContent className="wp-content" html={html} />
      </main>
    );
  }

  const pageClass = classesPage ? 'classes-page container' : galleryPage ? 'gallery-page' : slug === 'home' ? 'home-page' : 'container';
  return (
    <main className={pageClass} key={page.id}>
      {galleryPage && !/<h1(?:\s|>)/i.test(html) && <h1 className="gallery-page__title">ギャラリー</h1>}
      <WordPressContent className="wp-content" classesPage={classesPage} html={html} />
    </main>
  );
}
