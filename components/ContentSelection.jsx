import React from 'react';

/**
 * Section heading (eyebrow + title) with optional numbered rows,
 * followed by any extra authored content.
 */
export default function ContentSelection({ eyebrow, title, titleId, items, children }) {
  return (
    <>
      <div className="ds-section-head">
        <p className="ds-eyebrow">{eyebrow}</p>
        <h2 className="ds-title" id={titleId}>{title}</h2>
      </div>
      {items && (
        <ol className="content-selection-rows">
          {items.map((item, index) => (
            <li key={item.id || index} className="content-selection-row" data-content-row="">
              <h3 id={item.id}>{item.title}</h3>
              <p>{item.description}</p>
            </li>
          ))}
        </ol>
      )}
      {children}
    </>
  );
}
