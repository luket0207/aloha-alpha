import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import { galleryIndex, galleryThumbnailStart, visibleGalleryThumbnails } from './gallery.js';
import { ROUND_FRAME_PATH } from './imageFrame.js';
import { TEXT_IMAGE_TOP_WAVE } from './textImageSection.js';
import useReducedMotion from './useReducedMotion.js';
import Wave from './Wave.jsx';

const MOBILE = '(max-width: 599px)';
const PHOTO_TITLE = 'フォトギャラリー';

export function VideoGallery({ videos }) {
  if (!videos.length) return null;
  return (
    <section aria-label="動画" className="aloha-gallery aloha-gallery--video theme-cream">
      <div className="aloha-gallery__inner">
        {videos.map(({ id, src, title, description }) => (
          <article className="aloha-gallery__video" key={id}>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
            <iframe
              allow="encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              src={src}
              title={title}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

function GalleryArrow({ previous = false, onClick }) {
  return (
    <button
      aria-label={previous ? '前の写真' : '次の写真'}
      className={`aloha-gallery__arrow aloha-gallery__arrow--${previous ? 'previous' : 'next'}`}
      onClick={onClick}
      type="button"
    >
      <svg aria-hidden="true" className="aloha-gallery__arrow-shape" viewBox="0 0 1 1">
        <path d={ROUND_FRAME_PATH} />
      </svg>
      <FontAwesomeIcon aria-hidden="true" icon={previous ? faChevronLeft : faChevronRight} />
    </button>
  );
}

function GalleryImage({ image, eager = false, decorative = false }) {
  return <img {...image} alt={decorative ? '' : image.alt} decoding="async" loading={eager ? 'eager' : 'lazy'} />;
}

export function PhotoGallery({ photos }) {
  const main = useRef(null);
  const container = useRef(null);
  const firstThumbnail = useRef(0);
  const [navigation, setNavigation] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [width, setWidth] = useState(0);
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE).matches);
  const reducedMotion = useReducedMotion();
  const multiple = photos.length > 1;
  const activeIndex = galleryIndex(photos, activeId);
  const thumbnailCount = visibleGalleryThumbnails(width, photos.length, mobile);
  const navigationScrolls = multiple && thumbnailCount < photos.length;
  const speed = reducedMotion ? 0 : 360;
  const collectionKey = JSON.stringify(photos.map(({ id }) => id));

  useEffect(() => {
    const media = window.matchMedia(MOBILE);
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const node = container.current;
    if (!node || !multiple) return undefined;
    const measure = () => setWidth(node.getBoundingClientRect().width);
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [multiple]);

  useLayoutEffect(() => {
    if (!navigationScrolls || !navigation) return;
    firstThumbnail.current = Math.min(activeIndex, photos.length - thumbnailCount);
    navigation.slickGoTo(firstThumbnail.current, true);
    // Reposition when the navigation mounts or has new responsive slide widths.
  }, [navigation, navigationScrolls, photos.length, thumbnailCount]);

  function showActiveThumbnail(index) {
    if (!navigationScrolls || !navigation) return;
    // The main slider can loop through cloned slides. beforeChange supplies its normalized index.
    const first = galleryThumbnailStart(index, firstThumbnail.current, thumbnailCount);
    if (first === firstThumbnail.current) return;
    firstThumbnail.current = first;
    navigation.slickGoTo(first, reducedMotion);
  }

  if (!photos.length) return null;

  const caption = photos[activeIndex].caption;
  return (
    <section aria-label={PHOTO_TITLE} className="aloha-gallery aloha-gallery--photo theme-light-blue">
      <Wave className="aloha-gallery__photo-wave" {...TEXT_IMAGE_TOP_WAVE} />
      <div className="aloha-gallery__inner" ref={container}>
        <h2>{PHOTO_TITLE}</h2>
        <div aria-label="写真" className="aloha-gallery__main">
          {multiple ? (
            <>
              <Slider
                adaptiveHeight={false}
                arrows={false}
                beforeChange={(_, index) => {
                  // Slick can cancel its completion callback when slide images load or the viewport resizes.
                  setActiveId(photos[index]?.id ?? null);
                  showActiveThumbnail(index);
                }}
                className="aloha-gallery__main-slider"
                infinite
                initialSlide={activeIndex}
                key={collectionKey}
                ref={main}
                speed={speed}
              >
                {photos.map((photo, index) => (
                  <div className="aloha-gallery__slide" key={photo.id}>
                    <GalleryImage eager={index === activeIndex} image={photo.image} />
                  </div>
                ))}
              </Slider>
              <GalleryArrow previous onClick={() => main.current?.slickPrev()} />
              <GalleryArrow onClick={() => main.current?.slickNext()} />
            </>
          ) : <GalleryImage eager image={photos[0].image} />}
        </div>
        <p aria-live="polite" className="aloha-gallery__caption" title={caption || undefined}>{caption}</p>
        {multiple && (
          <div
            aria-label="写真の選択"
            className="aloha-gallery__thumbnails"
            role="group"
            style={navigationScrolls ? undefined : { '--aloha-gallery-thumbnail-count': photos.length }}
          >
            <Slider
              arrows={false}
              beforeChange={(_, index) => { firstThumbnail.current = index; }}
              infinite={false}
              initialSlide={Math.min(activeIndex, photos.length - thumbnailCount)}
              key={collectionKey}
              ref={setNavigation}
              slidesToShow={thumbnailCount}
              speed={speed}
              swipeToSlide
              waitForAnimate={false}
            >
              {photos.map((photo, index) => (
                <div key={photo.id}>
                  <button
                    aria-label={`写真 ${index + 1}`}
                    aria-pressed={activeIndex === index}
                    className="aloha-gallery__thumbnail"
                    onClick={() => main.current?.slickGoTo(index)}
                    type="button"
                  >
                    <GalleryImage decorative image={photo.thumbnail} />
                  </button>
                </div>
              ))}
            </Slider>
          </div>
        )}
      </div>
    </section>
  );
}
