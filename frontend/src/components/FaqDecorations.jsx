import { useRef } from 'react';
import Shaka from './Shaka.jsx';
import { useSiteAssets } from './SiteAssetsContext.jsx';
import useDirectionalReveal from './useDirectionalReveal.js';
import useReducedMotion from './useReducedMotion.js';

function FaqFlower({ flower, reducedMotion }) {
  const flowerRef = useRef(null);
  const reveal = useDirectionalReveal(flowerRef, reducedMotion, { revealOnUpwardEntry: true });

  return (
    <div className="faq-decorations__flower" data-animate={reveal.animate} data-revealed={reveal.revealed} ref={flowerRef}>
      <div className="faq-decorations__mirror">
        <div className="faq-decorations__artwork">
          <img alt="" decoding="async" height={flower.height || undefined} src={flower.url} width={flower.width || undefined} />
        </div>
      </div>
    </div>
  );
}

export default function FaqDecorations() {
  const shakaRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { classDecorations: { flower } } = useSiteAssets();
  const shakaReveal = useDirectionalReveal(shakaRef, reducedMotion, { revealOnUpwardEntry: true });

  return (
    <div aria-hidden="true" className="faq-decorations">
      <div className="faq-decorations__shaka" data-animate={shakaReveal.animate} data-revealed={shakaReveal.revealed} ref={shakaRef}>
        <div className="faq-decorations__artwork"><Shaka /></div>
      </div>
      {flower && <FaqFlower flower={flower} reducedMotion={reducedMotion} />}
    </div>
  );
}
