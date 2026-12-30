import React from 'react';

function formatPercent(count, total) {
  if (!total) return '0%';
  return `${Math.round((count / total) * 100)}%`;
}

export default function SummaryCards({ summary, activeFilter, onSelectFilter }) {
  const cards = [
    {
      key: 'all',
      label: 'Total Entries',
      value: summary.total,
      meta: `${summary.uniqueCount} unique`,
      tone: 'neutral',
    },
    {
      key: 'valid',
      label: 'Format Valid',
      value: summary.validCount,
      meta: `${formatPercent(summary.validCount, summary.uniqueCount)} of unique · ${summary.validCinCount} CIN · ${summary.validLlpinCount} LLPIN`,
      tone: 'valid',
    },
    {
      key: 'invalid',
      label: 'Invalid Identifiers',
      value: summary.invalidCount,
      meta: `${formatPercent(summary.invalidCount, summary.uniqueCount)} of unique · ${summary.invalidCinCount} CIN · ${summary.invalidLlpinCount} LLPIN`,
      tone: 'invalid',
    },
    {
      key: 'duplicate',
      label: 'Duplicates',
      value: summary.duplicateCount,
      meta: summary.duplicateCount === 0 ? 'No duplicates found' : 'Excluded from unique totals',
      tone: 'duplicate',
    },
  ];

  return (
    <section className="summary-grid" aria-label="Validation Summary">
      {cards.map((card) => {
        const isActive = activeFilter === card.key;
        return (
          <button
            key={card.key}
            type="button"
            className={`summary-card tone-${card.tone} ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectFilter(card.key)}
            aria-pressed={isActive}
          >
            <div className="summary-top">
              <span className="summary-label">{card.label}</span>
              <span className="summary-indicator" aria-hidden="true" />
            </div>
            <div className="summary-value">{card.value}</div>
            <div className="summary-meta">{card.meta}</div>
          </button>
        );
      })}
    </section>
  );
}
