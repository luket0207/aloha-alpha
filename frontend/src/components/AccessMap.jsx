import { useRef, useState } from 'react';
import useAccessMapReveal from './useAccessMapReveal.js';
import useReducedMotion from './useReducedMotion.js';
import './AccessMap.scss';

export default function AccessMap({ directUrl, embedUrl, iframeTitle, linkLabel }) {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { animate, motionReady, revealed } = useAccessMapReveal(sectionRef, reducedMotion);
  const [mapFailed, setMapFailed] = useState(false);

  return (
    <section
      className={`aloha-access-map${revealed ? ' is-revealed' : ''}`}
      data-animate={animate}
      data-motion-ready={motionReady}
      ref={sectionRef}
    >
      <h2 className="aloha-access-map__title aloha-heading--japanese">アクセス</h2>
      <div className="aloha-access-map__reveal">
        <div className="aloha-access-map__frame">
          {embedUrl ? (
            <iframe
              allowFullScreen
              className="aloha-access-map__iframe"
              loading="lazy"
              onError={() => setMapFailed(true)}
              referrerPolicy="no-referrer-when-downgrade"
              src={embedUrl}
              title={iframeTitle}
            />
          ) : (
            <p className="aloha-access-map__fallback">The interactive map has not been configured yet.</p>
          )}
        </div>
        {mapFailed && (
          <p className="aloha-access-map__fallback">The map could not be loaded. Use the Google Maps link below.</p>
        )}
        <a
          className="aloha-access-map__external-link"
          href={directUrl}
          rel="noreferrer"
          target="_blank"
        >
          {linkLabel}
        </a>
      </div>
    </section>
  );
}
