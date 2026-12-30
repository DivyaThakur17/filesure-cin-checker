import React, { useState } from 'react';
import Header from './components/Header.jsx';
import InputSection from './components/InputSection.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import ResultsTable from './components/ResultsTable.jsx';
import { SAMPLE_IDENTIFIERS, validateBatch } from './utils/validator.js';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [validationData, setValidationData] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleValidate = (overrideText) => {
    const textToValidate = typeof overrideText === 'string' ? overrideText : inputText;
    if (!textToValidate.trim()) {
      setValidationData(null);
      return;
    }
    const batch = validateBatch(textToValidate);
    setValidationData(batch);
    setActiveFilter('all');
    setSearchQuery('');
  };

  const handleLoadSamples = () => {
    const sampleText = SAMPLE_IDENTIFIERS.join('\n');
    setInputText(sampleText);
    handleValidate(sampleText);
  };

  const handleClear = () => {
    setInputText('');
    setValidationData(null);
    setActiveFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="app-shell">
      <Header />

      <main className="container main-content">
        <InputSection
          inputText={inputText}
          onInputChange={setInputText}
          onValidate={() => handleValidate()}
          onClear={handleClear}
          onLoadSamples={handleLoadSamples}
          hasResults={Boolean(validationData)}
        />

        {validationData ? (
          <>
            <SummaryCards
              summary={validationData.summary}
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />
            <ResultsTable
              results={validationData.results}
              summary={validationData.summary}
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </>
        ) : (
          <section className="empty-state" aria-label="Getting started">
            <div className="empty-icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2>Ready to validate CINs &amp; LLPINs</h2>
            <p>
              Paste one or more Indian CINs or LLPINs above, upload a CSV/TXT file, or{' '}
              <button type="button" className="inline-link" onClick={handleLoadSamples}>
                try sample identifiers
              </button>{' '}
              to see instant segment-level checks, duplicate detection, and CSV export.
            </p>
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>FileSure CIN &amp; LLPIN Checker — Runs entirely client-side in your browser.</span>
          <span>Validates format against MCA CIN (21-char) &amp; LLPIN (AAA-0000) specifications.</span>
        </div>
      </footer>
    </div>
  );
}
