import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CLASS_STACKED_LAYOUT_QUERY } from './classSection.js';
import { useSiteAssets } from './SiteAssetsContext.jsx';
import Shaka from './Shaka.jsx';
import { calculateTurtleHeading } from './swimmingTurtle.js';
import './ClassDecoration.scss';

const artworkByClass = {
  kids: 'leaf',
  'first-class': 'shaka',
  'second-class': 'greenTurtle',
  'third-class': 'flower',
};

function layoutTop(element, ancestor) {
  let top = 0;
  for (let node = element; node && node !== ancestor; node = node.offsetParent) {
    top += node.offsetTop;
  }
  return top;
}

function ClassShaka({ reducedMotion, reveal, stacked }) {
  const [shake, setShake] = useState(false);

  useLayoutEffect(() => {
    if (!stacked || reducedMotion || !reveal.revealed) setShake(false);
    else if (reveal.animate) setShake(true);
  }, [reducedMotion, reveal.animate, reveal.revealed, stacked]);

  return <Shaka className={`aloha-class-decoration__graphic${shake ? ' is-shaking' : ''}`} />;
}

export default function ClassDecoration({ classId, introRef, reducedMotion, reveal, sectionRef, stacked, surfaceRef }) {
  const layerRef = useRef(null);
  const { classDecorations } = useSiteAssets();
  const artwork = artworkByClass[classId];
  const asset = classDecorations[artwork];
  const isShaka = artwork === 'shaka';

  useEffect(() => {
    const layer = layerRef.current;
    const section = sectionRef.current;
    const surface = surfaceRef.current;
    if (!layer || !section || !surface) return undefined;
    const inner = surface.querySelector('.aloha-class-section__inner');
    const intro = introRef.current;
    const mobile = window.matchMedia(CLASS_STACKED_LAYOUT_QUERY);

    function updatePlacement() {
      const sectionBounds = section.getBoundingClientRect();
      const surfaceBounds = surface.getBoundingClientRect();
      const surfaceOffset = surfaceBounds.top - sectionBounds.top;
      const center = sectionBounds.height / 2 - surfaceOffset;
      const introTop = intro ? layoutTop(intro, surface) : 0;
      const introCenter = intro ? introTop + intro.offsetHeight / 2 : center;
      const lastParagraph = intro?.lastElementChild;
      const introBottom = lastParagraph ? layoutTop(lastParagraph, surface) + lastParagraph.offsetHeight : center;
      const innerWidth = inner?.clientWidth ?? surface.clientWidth;
      const introNudge = Math.min(innerWidth * 0.025, 12);
      layer.style.setProperty('--aloha-decoration-intro', `${introCenter}px`);
      layer.style.setProperty('--aloha-decoration-intro-width', `${innerWidth * 0.9}px`);
      layer.style.setProperty('--aloha-decoration-intro-nudge', `${introNudge}px`);

      if (artwork === 'leaf') {
        const desktopHeight = Math.min(surfaceBounds.height * 0.65, Math.max(0, introBottom - 4));
        const usableHeight = Math.max(0, surfaceBounds.height - introTop);
        layer.style.setProperty('--aloha-leaf-bottom', `${surface.clientHeight - introBottom}px`);
        layer.style.setProperty('--aloha-leaf-height', `${desktopHeight}px`);
        layer.style.setProperty('--aloha-leaf-mobile-height', `${Math.min(usableHeight * 0.9, introBottom)}px`);
      } else if (artwork === 'greenTurtle') {
        const desktopTarget = sectionBounds.height * 0.3 - surfaceOffset;
        const destination = mobile.matches ? introCenter : Math.max(0, Math.min(desktopTarget, surfaceBounds.height));
        const travelX = mobile.matches
          ? Math.max(0, (surface.clientWidth / 2) - introNudge - (innerWidth * 0.12))
          : Math.min(layer.clientWidth * 0.35, 68);
        const travelY = surfaceBounds.height - destination;
        const heading = calculateTurtleHeading({ x: -travelX, y: travelY }, { x: 0, y: 0 });
        if (!mobile.matches) {
          const aspect = asset.width && asset.height ? asset.width / asset.height : 1;
          // Reserve room for the rotated turtle and its 2° wiggle without moving its destination.
          const tilt = Math.min(90, Math.abs(heading) + 2);
          const sidewaysReach = Math.sin(tilt * Math.PI / 180);
          const verticalRoom = 2 * Math.min(destination, surfaceBounds.height - destination);
          const fitHeight = Math.min(
            Math.max(0, layer.clientWidth - 2) / (aspect + sidewaysReach),
            Math.max(0, verticalRoom - 2) / (1 + aspect * sidewaysReach),
          );
          layer.style.setProperty('--aloha-turtle-fit-width', `${fitHeight * aspect}px`);
        }
        layer.style.setProperty('--aloha-turtle-destination', `${destination}px`);
        layer.style.setProperty('--aloha-turtle-start-x', `${-travelX}px`);
        layer.style.setProperty('--aloha-turtle-start-y', `${travelY}px`);
        layer.style.setProperty('--aloha-turtle-heading', `${heading}deg`);
      } else if (artwork === 'flower') {
        const aspect = asset.width && asset.height ? asset.width / asset.height : 1;
        const sin = Math.sin(Math.PI / 12);
        const cos = Math.cos(Math.PI / 12);
        const heightByMargin = Math.max(0, layer.clientWidth - 4) / (aspect * cos + sin);
        const heightByIntro = Math.max(0, introBottom - 4) / (cos + aspect * sin);
        const height = Math.min(sectionBounds.height * 0.75, heightByMargin, heightByIntro);
        const width = height * aspect;
        // The bottom corner drops below the pivot when the artwork rests at -15°.
        const bottom = surface.clientHeight - introBottom;
        const mobileHeight = Math.max(0, Math.min(center, surfaceBounds.height - center)) * 1.6;
        layer.style.setProperty('--aloha-flower-width', `${width}px`);
        layer.style.setProperty('--aloha-flower-center-shift', `${height * sin / 2}px`);
        layer.style.setProperty('--aloha-flower-bottom', `${bottom + width * sin / 2}px`);
        layer.style.setProperty('--aloha-flower-mobile-bottom', `${bottom}px`);
        layer.style.setProperty('--aloha-flower-mobile-height', `${Math.min(mobileHeight, introBottom)}px`);
      }
    }

    updatePlacement();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(updatePlacement);
      observer.observe(section);
      observer.observe(layer);
      if (intro) observer.observe(intro);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updatePlacement);
    return () => window.removeEventListener('resize', updatePlacement);
  }, [artwork, asset, introRef, sectionRef, surfaceRef]);

  if (!asset && !isShaka) return null;

  return (
    <div
      aria-hidden="true"
      className={`aloha-class-decoration aloha-class-decoration--${artwork}`}
      data-animate={reveal.animate}
      data-revealed={reveal.revealed}
      ref={layerRef}
      style={asset?.width && asset.height ? { '--aloha-decoration-ratio': asset.width / asset.height } : undefined}
    >
      <div className="aloha-class-decoration__position">
        <div className="aloha-class-decoration__artwork">
          {isShaka ? <ClassShaka reducedMotion={reducedMotion} reveal={reveal} stacked={stacked} /> : (
            <div className="aloha-class-decoration__heading">
              <img alt="" decoding="async" height={asset.height || undefined} src={asset.url} width={asset.width || undefined} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
