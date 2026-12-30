import React, { useRef, useState } from 'react';
import { parseIdentifierInput } from '../utils/validator.js';

const CIN_ANATOMY_SEGMENTS = [
  { code: 'L / U', label: 'Listing', detail: '1 char — Listed or Unlisted', colorClass: 'seg-listing' },
  { code: '00000', label: 'NIC Code', detail: '5 digits — Industry classification', colorClass: 'seg-nic' },
  { code: 'MH', label: 'State', detail: '2 letters — RoC state/UT code', colorClass: 'seg-state' },
  { code: '2024', label: 'Year', detail: '4 digits — Incorporation year', colorClass: 'seg-year' },
  { code: 'PTC', label: 'Type', detail: '3 letters — Ownership category', colorClass: 'seg-type' },
  { code: '123456', label: 'Reg. No.', detail: '6 digits — Unique RoC number', colorClass: 'seg-reg' },
];

const LLPIN_ANATOMY_SEGMENTS = [
  { code: 'AAA', label: 'Prefix', detail: '3 letters — Sequential alpha code', colorClass: 'seg-listing' },
  { code: '-', label: 'Separator', detail: '1 char — Required hyphen', colorClass: 'seg-type' },
  { code: '0000', label: 'Serial No.', detail: '4 digits — Sequential numeric code', colorClass: 'seg-state' },
];

export default function InputSection({
  inputText,
  onInputChange,
  onValidate,
  onClear,
  onLoadSamples,
  hasResults,
}) {
  const fileInputRef = useRef(null);
  const [showGuide, setShowGuide] = useState(false);
  const [fileError, setFileError] = useState('');

  const detectedCount = parseIdentifierInput(inputText).length;

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      if (detectedCount > 0) onValidate();
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileError('');
    if (!/\.(txt|csv)$/i.test(file.name)) {
      setFileError('Please upload a .txt or .csv file.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFileError('File is too large. Please upload a file under 2 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = String(e.target?.result || '');
      onInputChange(content);
    };
    reader.onerror = () => {
      setFileError('Could not read the selected file.');
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <section className="card input-section" aria-label="CIN and LLPIN Input">
      <div className="input-header">
        <div>
          <label htmlFor="cin-textarea" className="section-title">
            Enter CINs or LLPINs
          </label>
          <p className="section-hint">
            Separate multiple identifiers by new lines, commas, spaces, or semicolons. Press{' '}
            <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to validate.
          </p>
        </div>

        <button
          type="button"
          className="btn-link"
          onClick={() => setShowGuide((prev) => !prev)}
          aria-expanded={showGuide}
        >
          {showGuide ? 'Hide format guide' : 'CIN & LLPIN format guide'}
        </button>
      </div>

      {showGuide && (
        <div
          className="format-guide"
          role="region"
          aria-label="CIN and LLPIN format guide"
        >
          <div className="guide-block">
            <div className="guide-heading">
              <span className="kind-pill kind-cin">CIN</span>
              <span>21-Character Corporate Identification Number</span>
            </div>
            <div className="anatomy-grid">
              {CIN_ANATOMY_SEGMENTS.map((seg) => (
                <div key={seg.label} className={`anatomy-item ${seg.colorClass}`}>
                  <span className="anatomy-code mono">{seg.code}</span>
                  <span className="anatomy-label">{seg.label}</span>
                  <span className="anatomy-detail">{seg.detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="guide-block">
            <div className="guide-heading">
              <span className="kind-pill kind-llpin">LLPIN</span>
              <span>7-Character Alphanumeric LLP Identification Number (+ hyphen: AAA-0000)</span>
            </div>
            <div className="anatomy-grid anatomy-grid-llpin">
              {LLPIN_ANATOMY_SEGMENTS.map((seg) => (
                <div key={seg.label} className={`anatomy-item ${seg.colorClass}`}>
                  <span className="anatomy-code mono">{seg.code}</span>
                  <span className="anatomy-label">{seg.label}</span>
                  <span className="anatomy-detail">{seg.detail}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="format-footnote">
            Note: Format checks run locally in your browser. CIN validation checks all 6 segments
            against documented MCA rules (state/UT codes, year range starting from the 1850
            Companies Act through the current year, and known company types like <code>PTC</code>,{' '}
            <code>PLC</code>, <code>OPC</code>, <code>NPL</code>, <code>NPN</code>, <code>FTC</code>
            , <code>GOI</code>, <code>SGC</code>, <code>GAP</code>, <code>GAT</code>,{' '}
            <code>ULT</code>, <code>ULL</code>). LLPIN validation checks the <code>AAA-0000</code>{' '}
            pattern (3 uppercase letters, hyphen, 4 non-zero digits); LLPINs do not encode state or
            year. Format validity does not confirm official MCA registration or active status —
            verify officially on the{' '}
            <a
              href="https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html"
              target="_blank"
              rel="noreferrer"
              className="inline-link"
            >
              MCA Find LLPIN
            </a>{' '}
            portal.
          </p>
        </div>
      )}

      <div className="textarea-wrapper">
        <textarea
          id="cin-textarea"
          className="cin-textarea mono"
          value={inputText}
          onChange={(e) => {
            setFileError('');
            onInputChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          rows={6}
          spellCheck={false}
          placeholder={`L85110KA1981PLC013115\nU72900DL2021PTC381234\nAAB-4567\nAAO-8901`}
        />
        <span className="detected-pill" aria-live="polite">
          {detectedCount} {detectedCount === 1 ? 'entry' : 'entries'} detected
        </span>
      </div>

      {fileError && (
        <p className="inline-error" role="alert">
          {fileError}
        </p>
      )}

      <div className="input-actions">
        <div className="action-group">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onValidate}
            disabled={detectedCount === 0}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M9 12.75L11.25 15L15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Validate Identifiers
          </button>

          <button type="button" className="btn btn-secondary" onClick={onLoadSamples}>
            Load Samples
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            Upload CSV / TXT
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.csv,text/plain,text/csv"
            onChange={handleFileUpload}
            className="sr-only"
          />
        </div>

        {(inputText || hasResults) && (
          <button type="button" className="btn btn-ghost" onClick={onClear}>
            Clear
          </button>
        )}
      </div>
    </section>
  );
}
