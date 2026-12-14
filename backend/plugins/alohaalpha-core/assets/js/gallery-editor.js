(function ({ blockEditor, blocks, components, data, element, i18n }) {
    const { MediaUpload, MediaUploadCheck, useBlockProps } = blockEditor;
    const { Button, ButtonGroup, Card, CardBody, Flex, Notice, Placeholder, TextareaControl, TextControl } = components;
    const { createElement: el } = element;
    const { __, sprintf } = i18n;
    let itemSequence = 0;

    function itemId() {
        itemSequence += 1;
        return globalThis.crypto?.randomUUID?.() || `gallery-${Date.now()}-${itemSequence}`;
    }

    function videoId(input) {
        let url;
        try {
            url = new URL(input.trim());
        } catch {
            return '';
        }
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return '';
        const path = url.pathname.replace(/\/+$/, '');
        let id;
        if (url.hostname === 'youtu.be') {
            id = path.slice(1);
        } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
            id = path === '/watch' ? url.searchParams.getAll('v').at(-1) : path.match(/^\/(?:embed|shorts|live)\/([^/]+)$/)?.[1];
        } else if (['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
            id = path.match(/^\/embed\/([^/]+)$/)?.[1];
        }
        return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : '';
    }

    function editEntries(items, save, index) {
        return {
            update: (patch) => save(items.map((item, position) => position === index ? { ...item, ...patch } : item)),
            remove: () => save(items.filter((_, position) => position !== index)),
            move: (offset) => {
                const next = items.slice();
                const [item] = next.splice(index, 1);
                next.splice(index + offset, 0, item);
                save(next);
            },
        };
    }

    function EntryActions({ index, count, move, remove, label }) {
        return el(ButtonGroup, { 'aria-label': label },
            el(Button, { variant: 'secondary', disabled: index === 0, onClick: () => move(-1) }, __('Move up', 'alohaalpha-core')),
            el(Button, { variant: 'secondary', disabled: index === count - 1, onClick: () => move(1) }, __('Move down', 'alohaalpha-core')),
            el(Button, { variant: 'secondary', isDestructive: true, onClick: remove }, __('Remove', 'alohaalpha-core')));
    }

    function VideoEditor({ attributes, setAttributes }) {
        const props = useBlockProps();
        const videos = attributes.videos;
        const save = (value) => setAttributes({ videos: value });
        const add = () => save([...videos, { id: itemId(), title: '', youtubeUrl: '', description: '' }]);
        if (!videos.length) {
            return el('div', props, el(Placeholder, {
                icon: 'video-alt3', label: __('Video Gallery', 'alohaalpha-core'),
                instructions: __('Add a YouTube URL and give each video a title.', 'alohaalpha-core'),
            }, el(Button, { variant: 'primary', onClick: add }, __('Add Video', 'alohaalpha-core'))));
        }
        return el('div', props, el(Flex, { direction: 'column', align: 'stretch', gap: 3 },
            ...videos.map((video, index) => {
                const actions = editEntries(videos, save, index);
                const id = videoId(video.youtubeUrl || '');
                const title = video.title || '';
                const label = sprintf(__('Video %d', 'alohaalpha-core'), index + 1);
                const problem = !title.trim() ? __('A title is required.', 'alohaalpha-core')
                    : !id ? __('Enter a valid YouTube video URL.', 'alohaalpha-core') : '';
                return el(Card, { key: video.id || index },
                    el(CardBody, null, el(Flex, { direction: 'column', align: 'stretch', gap: 3 },
                        el('strong', null, label),
                        el(TextControl, { label: __('Video Title', 'alohaalpha-core'), required: true, value: title, onChange: (value) => actions.update({ title: value }) }),
                        el(TextareaControl, { label: __('Description (optional)', 'alohaalpha-core'), value: video.description || '', onChange: (value) => actions.update({ description: value }) }),
                        el(TextControl, { label: __('YouTube URL', 'alohaalpha-core'), type: 'url', required: true, value: video.youtubeUrl || '', onChange: (value) => actions.update({ youtubeUrl: value }) }),
                        problem
                            ? el(Notice, { status: 'warning', isDismissible: false }, problem, ' ', __('This entry is hidden on the public page until it is complete.', 'alohaalpha-core'))
                            : el('a', { href: 'https://www.youtube.com/watch?v=' + id, target: '_blank', rel: 'noopener noreferrer' },
                                sprintf(__('Preview %s on YouTube (opens in a new tab)', 'alohaalpha-core'), title)),
                        el(EntryActions, { ...actions, label, index, count: videos.length }))));
            }),
            el(Button, { variant: 'primary', onClick: add }, __('Add Video', 'alohaalpha-core'))));
    }

    function ImagePicker({ label, multiple, onSelect, value }) {
        return el(MediaUploadCheck, null, el(MediaUpload, {
            allowedTypes: ['image'], multiple: Boolean(multiple), onSelect, value,
            render: ({ open }) => el(Button, { variant: multiple ? 'primary' : 'secondary', onClick: open }, label),
        }));
    }

    function PhotoEntry({ photo, index, count, actions }) {
        const media = data.useSelect((select) => photo.mediaId ? select('core').getMedia(photo.mediaId) : null, [photo.mediaId]);
        const preview = media?.media_details?.sizes?.thumbnail ?? media;
        const label = sprintf(__('Photo %d', 'alohaalpha-core'), index + 1);
        return el(Card, null, el(CardBody, null, el(Flex, { direction: 'column', align: 'stretch', gap: 3 },
            el('strong', null, label),
            preview?.source_url && el('img', { src: preview.source_url, alt: photo.alt ?? media.alt_text ?? '', width: 150 }),
            el(ImagePicker, { label: __('Replace Image', 'alohaalpha-core'), value: photo.mediaId,
                onSelect: (image) => actions.update({ mediaId: image.id, alt: undefined }) }),
            el(TextControl, { label: __('Caption (optional)', 'alohaalpha-core'), value: photo.caption || '', onChange: (value) => actions.update({ caption: value }) }),
            el(TextControl, { label: __('Alternative text', 'alohaalpha-core'), value: photo.alt ?? media?.alt_text ?? '', onChange: (value) => actions.update({ alt: value }) }),
            el(EntryActions, { ...actions, label, index, count }))));
    }

    function PhotoEditor({ attributes, setAttributes }) {
        const props = useBlockProps();
        const photos = attributes.photos;
        const save = (value) => setAttributes({ photos: value });
        const picker = el(ImagePicker, {
            label: __('Add Images', 'alohaalpha-core'), multiple: true,
            onSelect: (selected) => {
                const picked = Array.isArray(selected) ? selected : [selected];
                save([...photos, ...picked.filter((image) => image?.id).map((image) => ({ id: itemId(), mediaId: image.id, caption: '' }))]);
            },
        });
        if (!photos.length) {
            return el('div', props, el(Placeholder, {
                icon: 'format-gallery', label: __('Photo Gallery', 'alohaalpha-core'),
                instructions: __('Select photographs from the Media Library.', 'alohaalpha-core'),
            }, picker));
        }
        return el('div', props, el(Flex, { direction: 'column', align: 'stretch', gap: 3 },
            el('h2', null, 'フォトギャラリー'),
            ...photos.map((photo, index) => el(PhotoEntry, {
                key: photo.id || index, photo, index, count: photos.length, actions: editEntries(photos, save, index),
            })),
            picker));
    }

    blocks.registerBlockType('aloha/video-gallery', { edit: VideoEditor, save: () => null });
    blocks.registerBlockType('aloha/photo-gallery', { edit: PhotoEditor, save: () => null });
})(window.wp);
