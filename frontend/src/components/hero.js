export const HERO_BOTTOM_WAVE = {
  width: 1440,
  height: 120,
  startY: 58,
  curves: [
    {
      control1: { x: 165, y: 8 },
      control2: { x: 340, y: 108 },
      end: { x: 540, y: 52 },
    },
    {
      control1: { x: 735, y: 0 },
      control2: { x: 930, y: 106 },
      end: { x: 1120, y: 46 },
    },
    {
      control1: { x: 1245, y: 17 },
      control2: { x: 1360, y: 82 },
      end: { x: 1440, y: 36 },
    },
  ],
};

export function findNextPageSection(hero) {
  let sibling = hero?.nextElementSibling || null;

  while (sibling) {
    if (sibling.matches?.('section')) return sibling;

    const nestedSection = sibling.querySelector?.('section');
    if (nestedSection) return nestedSection;

    sibling = sibling.nextElementSibling;
  }

  return null;
}

export function normalizeHeroLogoStyle(logoStyle) {
  return logoStyle === 'round' ? 'round' : 'writing';
}

const DESKTOP_WATER_SLOPE = 250;
const DESKTOP_WATER_CLEARANCE = 8;
const DESKTOP_CONTENT_LIFT = 70;

export function desktopHeroWater(width, height) {
  const bottom = width / 3;
  const top = bottom - DESKTOP_WATER_SLOPE;
  const middle = top + DESKTOP_WATER_SLOPE / 2;
  // The old shallow Béziers deviated by up to 1% of the former quarter-width water panel.
  const shallowAmplitude = (width / 4) * 0.01;
  const deepAmplitude = Math.min(60, Math.max(28, width * 0.04));
  const amplitude = (shallowAmplitude + deepAmplitude) / 2;
  const controlDepth = amplitude * 4 / 3;
  const step = DESKTOP_WATER_SLOPE / 6;
  const path = `M0 0H${top}C${top + step + controlDepth} ${height / 6} ${middle - step + controlDepth} ${height / 3} ${middle} ${height / 2}C${middle + step - controlDepth} ${height * 2 / 3} ${bottom - step - controlDepth} ${height * 5 / 6} ${bottom} ${height}H0Z`;

  function edgeAt(progress) {
    const upper = progress < 0.5;
    const segment = (progress * 2) - (upper ? 0 : 1);
    const wave = 4 * amplitude * segment * (1 - segment);
    return top + DESKTOP_WATER_SLOPE * progress + (upper ? wave : -wave);
  }

  const trough = Math.max(0.5, 0.75 - DESKTOP_WATER_SLOPE / (32 * amplitude));

  function narrowestEdge(start, end) {
    return Math.min(edgeAt(start), edgeAt(end), edgeAt(Math.min(end, Math.max(start, trough))));
  }

  function contentOffset(group, items) {
    const preferredCenter = edgeAt((group.top + group.height / 2) / height) / 2;
    const farthestCenter = Math.min(...items.map((item) => (
      narrowestEdge((group.top + item.top) / height, (group.top + item.bottom) / height)
        - item.width / 2 - DESKTOP_WATER_CLEARANCE
    )));
    return Math.max(0, Math.min(preferredCenter, farthestCenter) - group.width / 2);
  }

  function contentLift(group, items, offset) {
    if (group.top - DESKTOP_CONTENT_LIFT < DESKTOP_WATER_CLEARANCE) return 0;

    const fits = items.every((item) => {
      const start = (group.top + item.top - DESKTOP_CONTENT_LIFT) / height;
      const end = (group.top + item.bottom) / height;
      const right = offset + (group.width + item.width) / 2;
      return narrowestEdge(start, end) >= right + DESKTOP_WATER_CLEARANCE;
    });
    return fits ? DESKTOP_CONTENT_LIFT : 0;
  }

  function contentLayout(group, items, bottomPadding) {
    const fits = items.map((item) => {
      const neededWidth = (group.width + item.width) / 2 + DESKTOP_WATER_CLEARANCE;
      let start = 0;
      let end = 1;
      // Find the first vertical position from which the remaining water is wide enough.
      for (let step = 0; step < 18; step += 1) {
        const middle = (start + end) / 2;
        if (narrowestEdge(middle, 1) < neededWidth) start = middle;
        else end = middle;
      }
      return { progress: end, top: item.top };
    });
    const stackHeight = group.height + bottomPadding;
    const minimumHeight = Math.ceil(Math.max(...fits.map(({ progress, top }) => (
      (stackHeight - top) / (1 - progress)
    ))));
    const bottomMargin = (height) => {
      const earliestTop = Math.max(height * 2 / 3, ...fits.map(({ progress, top }) => height * progress - top));
      return Math.max(0, (height - earliestTop - stackHeight) / 2);
    };
    return { minimumHeight, bottomMargin };
  }

  return { path, edgeAt, contentOffset, contentLift, contentLayout, top };
}

export function extractHeroSlogans(content, legacyBlock) {
  const japanese = content.querySelector('.aloha-home-hero__slogan--ja');
  const english = content.querySelector('.aloha-home-hero__slogan--en');
  const legacy = content.querySelector('.aloha-home-hero__slogan, .aloha-hero__slogan')
    || (legacyBlock ? Array.from(content.children).find((element) => (
      !element.matches('.aloha-logo, .aloha-home-hero__round-logo')
    )) : null);
  legacy?.classList.add('aloha-hero__slogan');
  const slogans = {
    japanese: japanese?.textContent.trim() || '',
    english: english?.textContent.trim() || '',
    legacyHtml: legacy?.outerHTML || '',
  };
  [japanese, english, legacy].forEach((element) => element?.remove());
  return slogans;
}

export function getStickyHeaderOffset(header, getStyle = window.getComputedStyle) {
  if (!header) return 0;

  const position = getStyle(header).position;
  if (position !== 'fixed' && position !== 'sticky') return 0;

  return header.getBoundingClientRect().height || 0;
}
