(function ({ blockEditor, blocks, components, element, i18n, richText }) {
    const { RichText, useBlockProps } = blockEditor;
    const { Button, ButtonGroup, Notice, TextControl } = components;
    const { createElement: el } = element;
    const { __, sprintf } = i18n;
    let sequence = 0;

    const questionText = (value) => value.trim().replace(/^Q\.\s*/i, '').trim();

    function EditFaq({ attributes, setAttributes }) {
        const props = useBlockProps();
        const entries = attributes.entries;
        const save = (next) => setAttributes({ entries: next });

        function addQuestion() {
            const id = globalThis.crypto?.randomUUID?.() || 'faq-' + Date.now() + '-' + ++sequence;
            save([...entries, { id, question: '', answer: '' }]);
        }

        return el('div', props,
            entries.map((entry, index) => {
                const question = entry.question || '';
                const answer = entry.answer || '';
                const label = sprintf(__('Question %d', 'alohaalpha-core'), index + 1);
                const answerLabel = sprintf(__('Answer to question %d', 'alohaalpha-core'), index + 1);
                const answerText = richText.getTextContent(richText.create({ html: answer })).trim();
                const update = (patch) => save(entries.map((item, i) => i === index ? { ...item, ...patch } : item));
                const move = (offset) => {
                    const reordered = entries.slice();
                    const [item] = reordered.splice(index, 1);
                    reordered.splice(index + offset, 0, item);
                    save(reordered);
                };

                return el('fieldset', { className: 'aloha-faq-editor__entry', key: entry.id },
                    el('legend', null, label),
                    el(TextControl, {
                        label: __('Question', 'alohaalpha-core'),
                        value: question,
                        required: true,
                        onChange: (value) => update({ question: value.replace(/^Q\.\s*/i, '') }),
                    }),
                    el('p', { className: 'aloha-faq-editor__label' }, answerLabel),
                    el(RichText, {
                        'aria-label': answerLabel,
                        'aria-required': true,
                        allowedFormats: ['core/bold', 'core/italic', 'core/link'],
                        className: 'aloha-faq-editor__answer',
                        tagName: 'div',
                        value: answer,
                        placeholder: __('Write the answer. Press Enter twice for a new paragraph.', 'alohaalpha-core'),
                        onChange: (value) => update({ answer: value }),
                    }),
                    (!questionText(question) || !answerText) && el(Notice, { status: 'warning', isDismissible: false },
                        __('A question and answer are required. Incomplete entries are hidden on the public page.', 'alohaalpha-core')),
                    el(ButtonGroup, { 'aria-label': label },
                        el(Button, { variant: 'secondary', disabled: index === 0, onClick: () => move(-1) }, __('Move Up', 'alohaalpha-core')),
                        el(Button, { variant: 'secondary', disabled: index === entries.length - 1, onClick: () => move(1) }, __('Move Down', 'alohaalpha-core')),
                        el(Button, { variant: 'secondary', isDestructive: true, onClick: () => save(entries.filter((_, i) => i !== index)) }, __('Remove Question', 'alohaalpha-core'))));
            }),
            el(Button, { variant: 'primary', onClick: addQuestion }, __('Add Question', 'alohaalpha-core')));
    }

    blocks.registerBlockType('aloha/faq-accordion', { edit: EditFaq, save: () => null });
})(window.wp);
