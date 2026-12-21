import assert from 'node:assert/strict';
import test from 'node:test';
import { galleryIndex, galleryThumbnailStart, photosFromElement, videosFromElement, visibleGalleryThumbnails, youtubeEmbedUrl } from './gallery.js';

test('constructs privacy-enhanced embeds using validated YouTube IDs and titled entries', () => {
  assert.equal(youtubeEmbedUrl('abcdEFG_123'), 'https://www.youtube-nocookie.com/embed/abcdEFG_123');
  assert.equal(youtubeEmbedUrl('https://example.test/abcdEFG_123'), null);
  const section = { querySelectorAll: () => [
    { dataset: { videoId: 'abcdEFG_123', itemId: 'test' }, querySelector: (selector) => selector === '[data-video-title]' ? { textContent: ' Title ' } : null },
    { dataset: { videoId: 'abcdEFG_123' }, querySelector: () => null },
  ] };
  assert.deepEqual(videosFromElement(section), [{
    id: 'test', src: 'https://www.youtube-nocookie.com/embed/abcdEFG_123', title: 'Title', description: '',
  }]);
});

test('preserves captions, responsive sources and thumbnails in WordPress order', () => {
  const record = (id, caption) => ({
    dataset: { photoId: id },
    querySelector: (selector) => selector === 'figcaption' ? { textContent: caption }
      : { getAttribute: (name) => ({
        src: selector === '.aloha-gallery-source' ? '/demo/media/full.jpg' : '/demo/media/thumb.jpg',
        srcset: '/demo/media/full.jpg 1000w', width: '1000', height: '667', alt: 'Alternate text',
      }[name]) },
  });
  const photos = photosFromElement({ querySelectorAll: () => [record('b', 'Description'), record('a', '')] });
  assert.deepEqual(photos.map((photo) => [photo.id, photo.caption]), [['b', 'Description'], ['a', '']]);
  assert.equal(photos[0].image.alt, 'Alternate text');
  assert.equal(photos[0].image.width, 1000);
  assert.equal(photos[0].thumbnail.src, '/demo/media/thumb.jpg');
  assert.equal(galleryIndex(photos, 'a'), 1);
  assert.equal(galleryIndex(photos, 'removed'), 0);
});

test('fits whole thumbnails and caps the count at the available photos', () => {
  assert.equal(visibleGalleryThumbnails(1000, 2), 2);
  assert.equal(visibleGalleryThumbnails(800, 12), 5);
  assert.equal(visibleGalleryThumbnails(800, 0), 0);
});

test('uses compact mobile thumbnail slots and fits small collections without scrolling', () => {
  assert.equal(visibleGalleryThumbnails(273, 10, true), 3);
  assert.equal(visibleGalleryThumbnails(383, 10, true), 4);
  assert.equal(visibleGalleryThumbnails(273, 2, true), 2);
  assert.equal(visibleGalleryThumbnails(273, 1, true), 1);
  assert.equal(visibleGalleryThumbnails(273, 0, true), 0);
});

test('keeps the active thumbnail visible when the main slider wraps in either direction', () => {
  assert.equal(galleryThumbnailStart(0, 3, 7), 0);
  assert.equal(galleryThumbnailStart(9, 0, 7), 3);
  assert.equal(galleryThumbnailStart(5, 3, 7), 3);
});
