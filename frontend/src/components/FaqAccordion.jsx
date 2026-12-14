import { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { faqShapeForId } from './faqShape.js';
import { ROUND_FRAME_PATH } from './imageFrame.js';
import './FaqAccordion.scss';

function FaqDecoration({ entryId }) {
  const { top, bottom, separator } = faqShapeForId(entryId);

  return (
    <span aria-hidden="true" className="aloha-faq__decoration">
      <span className="aloha-faq__hover-background">
        <svg className="aloha-faq__edge aloha-faq__edge--top" focusable="false" preserveAspectRatio="none" viewBox="0 0 1 1">
          <path d={top} />
        </svg>
        <svg className="aloha-faq__edge aloha-faq__edge--bottom" focusable="false" preserveAspectRatio="none" viewBox="0 0 1 1">
          <path d={bottom} />
        </svg>
      </span>
      <svg className="aloha-faq__edge aloha-faq__edge--bottom aloha-faq__separator" focusable="false" preserveAspectRatio="none" viewBox="0 0 1 1">
        <path d={separator} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

function FaqItem({ entry, expanded, onToggle }) {
  const id = useId();
  const triggerId = id + '-question';
  const panelId = id + '-answer';

  return (
    <div className="aloha-faq__item">
      <h2 className="aloha-faq__question">
        <button
          aria-controls={panelId}
          aria-expanded={expanded}
          className="aloha-faq__trigger"
          id={triggerId}
          onClick={onToggle}
          type="button"
        >
          <FaqDecoration entryId={entry.id} />
          <span aria-hidden="true" className="aloha-faq__control">
            <svg className="aloha-faq__blob" viewBox="0 0 1 1"><path d={ROUND_FRAME_PATH} /></svg>
            <FontAwesomeIcon className="aloha-faq__chevron" icon={faChevronDown} />
          </span>
          <span className="aloha-faq__label"><strong aria-hidden="true">Q.</strong><span>{entry.question}</span></span>
        </button>
      </h2>
      <div
        aria-hidden={!expanded}
        aria-labelledby={triggerId}
        className="aloha-faq__panel"
        data-expanded={expanded}
        id={panelId}
        inert={!expanded}
        role="region"
      >
        <div className="aloha-faq__panel-clip">
          <div className="aloha-faq__answer">{entry.answer}</div>
        </div>
      </div>
    </div>
  );
}

export default function FaqAccordion({ entries }) {
  const [selectedId, setSelectedId] = useState(undefined);
  const openId = selectedId === null || entries.some(({ id }) => id === selectedId)
    ? selectedId
    : entries[0]?.id;

  return entries.length > 0 && (
    <div className="aloha-faq">
      {entries.map((entry) => (
        <FaqItem
          entry={entry}
          expanded={entry.id === openId}
          key={entry.id}
          onToggle={() => setSelectedId(entry.id === openId ? null : entry.id)}
        />
      ))}
    </div>
  );
}
