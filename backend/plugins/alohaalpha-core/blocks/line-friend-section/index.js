(function ({ blockEditor, blocks, components, data, element, i18n }) {
    const { MediaUpload, MediaUploadCheck, useBlockProps } = blockEditor;
    const { Button, TextControl } = components;
    const { createElement: el } = element;
    const { __ } = i18n;
    const qrAlt = 'LINE友だち追加用QRコード';

    function ImageControls({ id, label, missing, onChange }) {
        return el('fieldset', { className: 'aloha-line-friend-editor__field' },
            el('legend', null, label),
            !id && el('p', null, missing),
            el(MediaUploadCheck, null, el(MediaUpload, {
                allowedTypes: ['image'],
                value: id,
                onSelect: (image) => { if (image?.id) onChange(image.id); },
                render: ({ open }) => el(Button, { onClick: open, variant: 'secondary' },
                    id ? __('Replace image', 'alohaalpha-core') : __('Select or upload image', 'alohaalpha-core')),
            })),
            Boolean(id) && el(Button, { isDestructive: true, onClick: () => onChange(0) }, __('Remove image', 'alohaalpha-core')));
    }

    function EditLineFriend({ attributes, setAttributes }) {
        const props = useBlockProps({ className: 'aloha-line-friend-editor' });
        const { title, qrId, backgroundId } = attributes;
        const { qr, background } = data.useSelect((select) => ({
            qr: qrId ? select('core').getMedia(qrId) : null,
            background: backgroundId ? select('core').getMedia(backgroundId) : null,
        }), [qrId, backgroundId]);
        const previewSource = (media) => media?.media_details?.sizes?.medium?.source_url || media?.source_url;

        return el('div', props,
            el(TextControl, { label: __('Title', 'alohaalpha-core'), value: title, onChange: (value) => setAttributes({ title: value }) }),
            el('div', { className: 'aloha-line-friend-editor__preview' },
                background?.source_url && el('img', { className: 'aloha-line-friend-editor__background', src: previewSource(background), alt: '' }),
                el('div', { className: 'aloha-line-friend-editor__band' },
                    el('h2', null, title),
                    qr?.source_url && el('img', { className: 'aloha-line-friend-editor__qr', src: qr.source_url, alt: qr.alt_text || qrAlt }))),
            el('div', { className: 'aloha-line-friend-editor__controls' },
                el(ImageControls, { id: qrId, label: __('QR Code Image', 'alohaalpha-core'),
                    missing: __('Choose a LINE QR code to display in the section.', 'alohaalpha-core'),
                    onChange: (id) => setAttributes({ qrId: id }) }),
                el(ImageControls, { id: backgroundId, label: __('Background Image', 'alohaalpha-core'),
                    missing: __('Choose a photograph for the section background.', 'alohaalpha-core'),
                    onChange: (id) => setAttributes({ backgroundId: id }) })));
    }

    blocks.registerBlockType('aloha/line-friend-section', { edit: EditLineFriend, save: () => null });
})(window.wp);
