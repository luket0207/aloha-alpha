import { createElement, lazy, Suspense, useMemo } from 'react';
import AccessMap from './AccessMap.jsx';
import { accessMapDataFromElement } from './accessMap.js';
import ClassSection from './ClassSection.jsx';
import { classSectionDataFromElement } from './classSection.js';
import FaqAccordion from './FaqAccordion.jsx';
import { photosFromElement, videosFromElement } from './gallery.js';
import ImageDivider from './ImageDivider.jsx';
import { imageDividerDataFromElement, imageDividerHeightFromElement } from './imageDivider.js';
import ImageFrame from './ImageFrame.jsx';
import { imageFrameDataFromElement } from './imageFrame.js';
import LineFriendSection from './LineFriendSection.jsx';
import PageLinks, { PageLinksContinuity } from './PageLinks.jsx';
import { pageLinksDataFromElement } from './pageLinks.js';
import Testimonials from './Testimonials.jsx';
import { testimonialsDataFromElement } from './testimonials.js';
import TextImageSection from './TextImageSection.jsx';
import {
  normalizeTextImageColorScheme,
  normalizeTextImageLayout,
  normalizeTextImageWidth,
} from './textImageSection.js';

const VideoGallery = lazy(() => import('./Gallery.jsx').then(({ VideoGallery }) => ({ default: VideoGallery })));
const PhotoGallery = lazy(() => import('./Gallery.jsx').then(({ PhotoGallery }) => ({ default: PhotoGallery })));

const ATTRIBUTE_NAMES = {
  class: 'className',
  colspan: 'colSpan',
  contenteditable: 'contentEditable',
  crossorigin: 'crossOrigin',
  datetime: 'dateTime',
  fetchpriority: 'fetchPriority',
  for: 'htmlFor',
  maxlength: 'maxLength',
  readonly: 'readOnly',
  referrerpolicy: 'referrerPolicy',
  rowspan: 'rowSpan',
  srcset: 'srcSet',
  tabindex: 'tabIndex',
};

function styleObject(element) {
  return Array.from(element.style).reduce((styles, property) => {
    const reactProperty = property.startsWith('--')
      ? property
      : property.replace(/^-ms-/, 'ms-').replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    styles[reactProperty] = element.style.getPropertyValue(property);
    return styles;
  }, {});
}

function elementProps(element, key) {
  const props = { key };

  Array.from(element.attributes).forEach(({ name, value }) => {
    if (name === 'style') {
      props.style = styleObject(element);
      return;
    }

    props[ATTRIBUTE_NAMES[name] || name] = value;
  });

  return props;
}

function renderWordPressNode(node, key, options = {}) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  if (node.matches('.wp-block-aloha-faq-accordion')) {
    const entries = Array.from(node.querySelectorAll(':scope > [data-faq-id]')).flatMap((item) => {
      const question = item.querySelector('.aloha-faq-source__question')?.textContent.trim();
      const answer = item.querySelector('.aloha-faq-source__answer');
      return question && answer ? [{
        id: item.dataset.faqId,
        question,
        answer: renderWordPressNode(answer, item.dataset.faqId, options),
      }] : [];
    });
    return <FaqAccordion entries={entries} key={key} />;
  }

  if (node.matches('.wp-block-aloha-video-gallery')) {
    const videos = videosFromElement(node);
    return videos.length ? <Suspense key={key}><VideoGallery videos={videos} /></Suspense> : null;
  }

  if (node.matches('.wp-block-aloha-photo-gallery')) {
    const photos = photosFromElement(node);
    return photos.length ? <Suspense key={key}><PhotoGallery photos={photos} /></Suspense> : null;
  }

  if (node.matches('.wp-block-aloha-image-frame')) {
    const frame = imageFrameDataFromElement(node);
    return frame ? <ImageFrame {...frame} key={key} /> : null;
  }

  if (node.matches('.wp-block-aloha-class-section')) {
    const section = classSectionDataFromElement(node);
    return section ? <ClassSection {...section} key={key} /> : null;
  }

  if (node.matches('.wp-block-aloha-image-divider')) {
    const image = imageDividerDataFromElement(node);
    return image
      ? <ImageDivider dividerHeight={imageDividerHeightFromElement(node)} image={image} key={key} />
      : null;
  }

  if (node.matches('.wp-block-aloha-page-links')) {
    return (
      <PageLinks
        classesHero={node.dataset.displayMode === 'classes-hero'}
        key={key}
        links={pageLinksDataFromElement(node)}
        sharedBackground={options.pageLinksContinuity}
      />
    );
  }

  if (node.matches('.wp-block-aloha-access-map')) {
    return <AccessMap {...accessMapDataFromElement(node)} key={key} />;
  }

  if (node.matches('.wp-block-aloha-line-friend-section')) {
    const imageFor = (role) => {
      const container = node.querySelector('[data-line-image="' + role + '"]');
      return container ? imageDividerDataFromElement(container) : null;
    };
    return (
      <LineFriendSection
        background={imageFor('background')}
        key={key}
        qr={imageFor('qr')}
        title={node.querySelector('[data-line-title]')?.textContent.trim()}
      />
    );
  }

  if (node.matches('.wp-block-aloha-testimonials')) {
    const testimonials = testimonialsDataFromElement(node);
    return testimonials ? <Testimonials {...testimonials} key={key} /> : null;
  }

  if (node.matches('.wp-block-aloha-text-image-side-by-side')) {
    const layout = normalizeTextImageLayout(node.dataset.layout);
    const imageWidth = normalizeTextImageWidth(node.dataset.imageWidth);
    const frameElement = node.querySelector('.aloha-text-image__media .wp-block-aloha-image-frame');
    const frame = frameElement ? imageFrameDataFromElement(frameElement) : null;
    const titleElement = node.querySelector(':scope > .aloha-text-image__title');
    const contentElement = node.querySelector('.aloha-text-image__content');
    const content = contentElement
      ? Array.from(contentElement.childNodes).map((child, index) => (
        renderWordPressNode(child, `${key}-content-${index}`, options)
      ))
      : null;

    return (
      <TextImageSection
        bottomWave={node.dataset.bottomWave === 'true'}
        colorScheme={normalizeTextImageColorScheme(node.dataset.colorScheme)}
        content={content}
        image={frame ? <ImageFrame {...frame} /> : null}
        imageWidth={imageWidth}
        key={key}
        layout={layout}
        title={titleElement ? renderWordPressNode(titleElement, `${key}-title`) : null}
        topWave={node.dataset.topWave === 'true'}
      />
    );
  }

  const children = Array.from(node.childNodes).map((child, index) => (
    renderWordPressNode(child, `${key}-${index}`, options)
  ));

  const props = elementProps(node, key);
  if (options.classesPage && node.matches('.wp-block-group.aloha-class-placeholder[id]')) {
    props.tabIndex = -1;
  }
  return createElement(node.tagName.toLowerCase(), props, ...children);
}

function nextElementIndex(nodes, startIndex) {
  for (let index = startIndex; index < nodes.length; index += 1) {
    const node = nodes[index];
    if (node.nodeType === Node.ELEMENT_NODE) return index;
    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) return -1;
  }
  return -1;
}

function parseWordPressContent(html, classesPage) {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const nodes = Array.from(parsed.body.childNodes);
  const content = [];

  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index];
    const pageLinksIndex = node.nodeType === Node.ELEMENT_NODE
      && node.matches('.wp-block-aloha-image-divider')
      ? nextElementIndex(nodes, index + 1)
      : -1;
    const testimonialsIndex = pageLinksIndex >= 0
      && nodes[pageLinksIndex].matches('.wp-block-aloha-page-links:not([data-display-mode="classes-hero"])')
      ? nextElementIndex(nodes, pageLinksIndex + 1)
      : -1;

    if (
      testimonialsIndex >= 0
      && nodes[testimonialsIndex].matches('.wp-block-aloha-testimonials')
    ) {
      const group = nodes.slice(index, testimonialsIndex + 1).map((groupNode, groupIndex) => (
        renderWordPressNode(
          groupNode,
          `wordpress-node-${index + groupIndex}`,
          { classesPage, pageLinksContinuity: true },
        )
      ));
      content.push(
        <PageLinksContinuity key={`wordpress-continuity-${index}`}>
          {group}
        </PageLinksContinuity>,
      );
      index = testimonialsIndex;
      continue;
    }

    content.push(renderWordPressNode(node, `wordpress-node-${index}`, { classesPage }));
  }

  return content;
}

export default function WordPressContent({ className, classesPage = false, html }) {
  const content = useMemo(() => parseWordPressContent(html, classesPage), [classesPage, html]);
  return <article className={className}>{content}</article>;
}
