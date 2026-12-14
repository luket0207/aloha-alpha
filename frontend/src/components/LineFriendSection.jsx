import { useId, useRef } from 'react';
import ImageDivider from './ImageDivider.jsx';
import { TEXT_IMAGE_BOTTOM_WAVE, TEXT_IMAGE_TOP_WAVE } from './textImageSection.js';
import useAccessMapReveal from './useAccessMapReveal.js';
import useReducedMotion from './useReducedMotion.js';
import Wave from './Wave.jsx';
import './LineFriendSection.scss';

export default function LineFriendSection({ background, qr, title }) {
  const sectionRef = useRef(null);
  const headingId = useId();
  const reducedMotion = useReducedMotion();
  const { animate, motionReady, revealed } = useAccessMapReveal(sectionRef, reducedMotion);

  if (!title && !qr && !background) return null;

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={revealed ? 'aloha-line-friend is-revealed' : 'aloha-line-friend'}
      data-animate={animate}
      data-motion-ready={motionReady}
      data-wave-underlay={background ? '' : undefined}
      ref={sectionRef}
    >
      {background && <ImageDivider background clipWaves={false} image={background} />}
      {background && <Wave className="aloha-line-friend__entry-wave" {...TEXT_IMAGE_BOTTOM_WAVE} />}
      <div className="aloha-line-friend__band">
        <Wave className="aloha-line-friend__band-wave" {...TEXT_IMAGE_TOP_WAVE} />
        <div className="aloha-line-friend__panel">
          <div className="aloha-line-friend__content">
            {title && <h2 id={headingId}>{title}</h2>}
            {qr && <img {...qr} className="aloha-line-friend__qr" />}
          </div>
        </div>
        <Wave className="aloha-line-friend__band-wave" {...TEXT_IMAGE_BOTTOM_WAVE} />
      </div>
    </section>
  );
}
