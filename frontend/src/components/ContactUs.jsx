import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { bookingPath } from '../siteRoutes.js';
import { getWordPressRestUrl } from '../wordpressApi.js';
import AlohaButton from './AlohaButton.jsx';
import ContactDecorations from './ContactDecorations.jsx';
import ContactDetails from './ContactDetails.jsx';
import { contactDetailsFromElement } from './contactDetails.js';
import ContactForm from './ContactForm.jsx';
import { contactSurfboardFromElement } from './contactDecorations.js';
import Shaka from './Shaka.jsx';
import Wave from './Wave.jsx';
import './ContactUs.scss';

const CONTACT_TOP_WAVE = {
  width: 1440,
  height: 120,
  startY: 74,
  curves: [
    {
      control1: { x: 115, y: 24 },
      control2: { x: 250, y: 108 },
      end: { x: 395, y: 61 },
    },
    {
      control1: { x: 535, y: 16 },
      control2: { x: 670, y: 114 },
      end: { x: 825, y: 49 },
    },
    {
      control1: { x: 975, y: 3 },
      control2: { x: 1110, y: 101 },
      end: { x: 1265, y: 57 },
    },
    {
      control1: { x: 1342, y: 35 },
      control2: { x: 1405, y: 76 },
      end: { x: 1440, y: 42 },
    },
  ],
};

function useWordPressSection(slug) {
  const [section, setSection] = useState({ html: '', status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setSection({ html: '', status: 'loading' });

    fetch(getWordPressRestUrl(`aloha/v1/sections/${slug}`), {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`WordPress section API error ${response.status}`);
        return response.json();
      })
      .then((response) => {
        setSection({ html: response.html, status: 'ready' });
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error(error);
          setSection({ html: '', status: 'error' });
        }
      });

    return () => controller.abort();
  }, [slug]);

  return section;
}

function isElementVisible(element) {
  const bounds = element.getBoundingClientRect();
  return bounds.bottom > 0 && bounds.top < window.innerHeight;
}

function parseContactSection(html) {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const section = document.querySelector('.aloha-contact-full') || document.body;
  const presetGroup = section.querySelector('.aloha-contact__presets');
  const surfboardElement = section.querySelector('.aloha-contact__surfboard');
  const surfboard = contactSurfboardFromElement(surfboardElement);
  const heading = section.querySelector('h2');
  const detailsElements = Array.from(section.querySelectorAll('.wp-block-aloha-contact-details'));
  const details = detailsElements.map(contactDetailsFromElement).find(Boolean);
  const presets = presetGroup
    ? Array.from(presetGroup.querySelectorAll('li'))
      .map((item) => item.textContent.trim())
      .filter(Boolean)
    : [];

  presetGroup?.remove();
  surfboardElement?.remove();
  heading?.remove();
  detailsElements.forEach((element) => element.remove());

  return {
    contentHtml: section.innerHTML,
    details,
    headingHtml: heading?.outerHTML || '',
    presets,
    presetsStatus: presetGroup ? 'ready' : 'error',
    surfboard,
  };
}

function parseContactJump(html) {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const link = document.querySelector('a');

  return {
    href: link?.getAttribute('href') || '#contact-us',
    label: link?.textContent.trim() || 'お問い合わせ',
  };
}

function BookingLink({ className }) {
  return (
    <div className={`contact-us__booking ${className}`}>
      <AlohaButton to={bookingPath} tone="cream" variant="secondary">
        体験レッスンを今すぐ予約
      </AlohaButton>
    </div>
  );
}

export default function ContactUs() {
  const full = useWordPressSection('contact-us-full');
  const jump = useWordPressSection('contact-us-jump');
  const fullRef = useRef(null);
  const jumpRef = useRef(null);
  const submitRef = useRef(null);
  const [isFullVisible, setIsFullVisible] = useState(null);
  const contactContent = useMemo(() => (
    full.status === 'ready'
      ? parseContactSection(full.html)
      : { contentHtml: '', presets: [], presetsStatus: full.status, surfboard: null }
  ), [full.html, full.status]);
  const contactJump = useMemo(() => parseContactJump(jump.html), [jump.html]);

  useEffect(() => {
    const fullElement = fullRef.current;
    if (full.status !== 'ready' || !fullElement) return undefined;

    setIsFullVisible(null);

    if (!('IntersectionObserver' in window)) {
      const updateVisibility = () => setIsFullVisible(isElementVisible(fullElement));
      updateVisibility();
      window.addEventListener('scroll', updateVisibility, { passive: true });
      window.addEventListener('resize', updateVisibility);
      return () => {
        window.removeEventListener('scroll', updateVisibility);
        window.removeEventListener('resize', updateVisibility);
      };
    }

    const observer = new IntersectionObserver(([entry]) => {
      setIsFullVisible(entry.isIntersecting);
    });

    observer.observe(fullElement);
    return () => observer.disconnect();
  }, [full.html, full.status]);

  const showJump = isFullVisible === false && jump.status === 'ready';

  useEffect(() => {
    const jumpElement = jumpRef.current;
    if (!showJump || !jumpElement) return undefined;

    const link = jumpElement.querySelector('a');
    if (!link) return undefined;
    if (!link.hasAttribute('href')) link.setAttribute('href', '#contact-us');

    function handleJump(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const clickedLink = event.target.closest('a[href="#contact-us"]');
      if (!clickedLink || !jumpElement.contains(clickedLink)) return;

      const target = fullRef.current?.querySelector('#contact-us') || fullRef.current;
      if (!target) return;

      event.preventDefault();

      const header = document.querySelector('.aloha-header');
      const headerPosition = header ? getComputedStyle(header).position : 'static';
      const headerOffset = header && (headerPosition === 'fixed' || headerPosition === 'sticky')
        ? header.getBoundingClientRect().height
        : 0;
      const targetTop = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerOffset);
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({
        top: targetTop,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    }

    jumpElement.addEventListener('click', handleJump);
    return () => jumpElement.removeEventListener('click', handleJump);
  }, [jump.html, showJump]);

  return (
    <>
      <section className="contact-us__full aloha-contact-full theme-green" data-wave-overlay="" id="contact-us" ref={fullRef}>
        <Wave className="contact-us__top-wave" {...CONTACT_TOP_WAVE} />
        {full.status === 'ready' && (
          <ContactDecorations
            sectionRef={fullRef}
            submitRef={submitRef}
            surfboard={contactContent.surfboard}
          />
        )}
        {full.status === 'loading' && <p className="contact-us__loading">お問い合わせを読み込んでいます…</p>}
        {full.status === 'error' && <p className="contact-us__error" role="alert">お問い合わせ内容を読み込めませんでした。</p>}
        {full.status === 'ready' && (
          <div className="contact-us__intro">
            {contactContent.headingHtml && <div dangerouslySetInnerHTML={{ __html: contactContent.headingHtml }} />}
            <BookingLink className="contact-us__booking--upper" />
            <div dangerouslySetInnerHTML={{ __html: contactContent.contentHtml }} />
          </div>
        )}
        <ContactForm
          presets={contactContent.presets}
          presetsStatus={contactContent.presetsStatus}
          submitRef={submitRef}
        />
        {contactContent.details && <ContactDetails {...contactContent.details} />}
        {full.status === 'ready' && <BookingLink className="contact-us__booking--lower" />}
      </section>

      {showJump && (
        <div
          className="contact-us__jump"
          ref={jumpRef}
        >
          <a className="contact-us__jump-link" href={contactJump.href}>
            <Shaka className="contact-us__jump-shaka" />
            <span>{contactJump.label}</span>
            <FontAwesomeIcon
              aria-hidden="true"
              className="contact-us__jump-chevron"
              icon={faChevronDown}
            />
          </a>
        </div>
      )}
    </>
  );
}
