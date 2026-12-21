const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

export function youtubeEmbedUrl(id) {
  return typeof id === 'string' && YOUTUBE_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function videosFromElement(section) {
  return [...section.querySelectorAll('[data-video-id]')].flatMap((item, index) => {
    const src = youtubeEmbedUrl(item.dataset.videoId);
    const title = item.querySelector('[data-video-title]')?.textContent.trim();
    return src && title ? [{
      id: item.dataset.itemId || String(index),
      src,
      title,
      description: item.querySelector('[data-video-description]')?.textContent.trim() || '',
    }] : [];
  });
}

function readImage(node) {
  const src = node?.getAttribute('src');
  if (!src || !/^(https?:\/\/|\/(?!\/))/i.test(src)) return null;
  return {
    src,
    srcSet: node.getAttribute('srcset') || undefined,
    sizes: node.getAttribute('sizes') || undefined,
    width: Number(node.getAttribute('width')) || undefined,
    height: Number(node.getAttribute('height')) || undefined,
    alt: node.getAttribute('alt') || '',
  };
}

export function photosFromElement(section) {
  return [...section.querySelectorAll('[data-photo-id]')].flatMap((item, index) => {
    const image = readImage(item.querySelector('.aloha-gallery-source'));
    return image ? [{
      id: item.dataset.photoId || String(index),
      image,
      thumbnail: readImage(item.querySelector('.aloha-gallery-thumbnail')) || image,
      caption: item.querySelector('figcaption')?.textContent.trim() || '',
    }] : [];
  });
}

export function visibleGalleryThumbnails(width, count, mobile = false) {
  const slots = mobile ? Math.floor((width + 8) / 92) : Math.floor((width + 12) / 140);
  return Math.min(count, Math.max(1, slots));
}

export function galleryIndex(photos, activeId) {
  return Math.max(0, photos.findIndex((photo) => photo.id === activeId));
}

export function galleryThumbnailStart(active, first, visible) {
  return Math.min(Math.max(first, active - visible + 1), active);
}
