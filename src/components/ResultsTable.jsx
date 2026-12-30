import React, { useMemo, useState } from 'react';
import { resultsToCsv } from '../utils/validator.js';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'valid', label: 'Format Valid' },
  { key: 'invalid', label: 'Invalid' },
  { key: 'duplicate', label: 'Duplicates' },
];

const KIND_OPTIONS = [
  { key: 'ALL', label: 'All Types' },
  { key: 'CIN', label: 'CIN' },
  { key: 'LLPIN', label: 'LLPIN' },
];

function SegmentedIdentifier({ item }) {
  const { identifier, kind, segmentStatus } = item;

  if (kind === 'CIN' && identifier && identifier.length === 21) {
    const slices = [
      { text: identifier.slice(0, 1), valid: segmentStatus.listing === 'valid', title: 'Listing status' },
      { text: identifier.slice(1, 6), valid: segmentStatus.nic === 'valid', title: 'NIC industry code' },
      { text: identifier.slice(6, 8), valid: segmentStatus.state === 'valid', title: 'State/UT code' },
      { text: identifier.slice(8, 12), valid: segmentStatus.year === 'valid', title: 'Incorporation year' },
      { text: identifier.slice(12, 15), valid: segmentStatus.companyType === 'valid', title: 'Company type code' },
      { text: identifier.slice(15, 21), valid: segmentStatus.regNumber === 'valid', title: 'Registration number' },
    ];

    return (
      <span className="mono cin-segmented">
        {slices.map((slice, idx) => (
          <span
            key={idx}
            title={slice.title}
            className={slice.valid ? 'cin-seg-ok' : 'cin-seg-bad'}
          >
            {slice.text}
          </span>
        ))}
      </span>
    );
  }

  if (kind === 'LLPIN' && identifier && identifier.length === 8 && identifier[3] === '-') {
    const slices = [
      { text: identifier.slice(0, 3), valid: segmentStatus.prefix === 'valid', title: '3-letter prefix' },
      { text: identifier.slice(3, 4), valid: segmentStatus.hyphen === 'valid', title: 'Hyphen separator' },
      { text: identifier.slice(4, 8), valid: segmentStatus.serial === 'valid', title: '4-digit serial number' },
    ];

    return (
      <span className="mono cin-segmented">
        {slices.map((slice, idx) => (
          <span
            key={idx}
            title={slice.title}
            className={slice.valid ? 'cin-seg-ok' : 'cin-seg-bad'}
          >
            {slice.text}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={`mono ${item.isValid ? 'cin-seg-ok' : 'cin-invalid-raw'}`}>
      {identifier}
    </span>
  );
}

function KindBadge({ kind }) {
  if (kind === 'CIN') return <span className="kind-pill kind-cin">CIN</span>;
  if (kind === 'LLPIN') return <span className="kind-pill kind-llpin">LLPIN</span>;
  return <span className="kind-pill kind-unknown">Unknown</span>;
}

function StatusBadge({ status }) {
  const labelMap = {
    valid: 'Format Valid',
    invalid: 'Invalid',
    duplicate: 'Duplicate',
  };
  return <span className={`status-badge status-${status}`}>{labelMap[status] || status}</span>;
}

function DetailInspectorPanel({ item, onClose }) {
  const { parts, segmentStatus, kind } = item;
  const currentYear = new Date().getFullYear();

  const fields =
    kind === 'CIN' && parts
      ? [
          {
            label: 'Listing Status',
            code: parts.listing || '—',
            desc: parts.listingLabel,
            ok: segmentStatus.listing === 'valid',
          },
          {
            label: 'NIC Code',
            code: parts.nic || '—',
            desc:
              segmentStatus.nic === 'valid'
                ? '5-digit code (not auto-decoded; verify version against MCA/NIC)'
                : 'Expected 5 numeric digits',
            ok: segmentStatus.nic === 'valid',
          },
          {
            label: 'State / UT Code',
            code: parts.state || '—',
            desc: parts.stateName,
            ok: segmentStatus.state === 'valid',
          },
          {
            label: 'Incorporation Year',
            code: parts.year || '—',
            desc:
              segmentStatus.year === 'valid'
                ? `Within valid range (1850–${currentYear})`
                : `Expected year between 1850 and ${currentYear}`,
            ok: segmentStatus.year === 'valid',
          },
          {
            label: 'Company Type',
            code: parts.companyType || '—',
            desc: parts.companyTypeLabel,
            ok: segmentStatus.companyType === 'valid',
          },
          {
            label: 'Registration No.',
            code: parts.regNumber || '—',
            desc: segmentStatus.regNumber === 'valid' ? 'Unique RoC number' : 'Invalid number',
            ok: segmentStatus.regNumber === 'valid',
          },
        ]
      : kind === 'LLPIN' && parts
        ? [
            {
              label: 'Letter Prefix',
              code: parts.prefix || '—',
              desc: segmentStatus.prefix === 'valid' ? '3 uppercase letters' : 'Expected 3 letters',
              ok: segmentStatus.prefix === 'valid',
            },
            {
              label: 'Separator',
              code: parts.hyphen || 'Missing',
              desc: segmentStatus.hyphen === 'valid' ? 'Valid hyphen (-)' : 'Hyphen required at pos 4',
              ok: segmentStatus.hyphen === 'valid',
            },
            {
              label: 'Serial Number',
              code: parts.serial || '—',
              desc:
                segmentStatus.serial === 'valid'
                  ? '4-digit sequential number'
                  : 'Expected 4 non-zero digits',
              ok: segmentStatus.serial === 'valid',
            },
          ]
        : [];

  return (
    <div className="inspector-panel" role="region" aria-label={`Details for row ${item.rowNumber}`}>
      <div className="inspector-header">
        <div className="inspector-title-group">
          <span className="inspector-row-pill mono">Row #{item.rowNumber}</span>
          <span className="inspector-id mono">{item.identifier}</span>
          <KindBadge kind={item.kind} />
          <StatusBadge status={item.status} />
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onClose}
          aria-label="Close detail panel"
        >
          Close
        </button>
      </div>

      {fields.length > 0 && (
        <div className={`breakdown-grid ${kind === 'LLPIN' ? 'breakdown-grid-llpin' : ''}`}>
          {fields.map((field) => (
            <div
              key={field.label}
              className={`breakdown-card ${field.ok ? 'is-ok' : 'is-bad'}`}
            >
              <span className="breakdown-label">{field.label}</span>
              <span className="breakdown-code mono">{field.code}</span>
              <span className="breakdown-desc">{field.desc}</span>
            </div>
          ))}
        </div>
      )}

      {kind === 'LLPIN' && (
        <p className="breakdown-note">
          LLPINs use the sequential <code>AAA-0000</code> format and do not embed state, industry,
          or incorporation year metadata. <strong>Format valid ≠ registered entity:</strong> confirm
          actual registration on the{' '}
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
      )}

      {kind === 'CIN' && (
        <p className="breakdown-note">
          <strong>Format valid ≠ registered entity:</strong> this check validates structure and
          documented MCA codes only — it does not verify active registration status with MCA21.
        </p>
      )}

      {item.errors.length > 0 && (
        <ul className="breakdown-errors">
          {item.errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      )}
      {item.warnings.length > 0 && (
        <ul className="breakdown-warnings">
          {item.warnings.map((warn, i) => (
            <li key={i}>{warn}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ResultsTable({
  results,
  summary,
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [kindFilter, setKindFilter] = useState('ALL');
  const [copiedState, setCopiedState] = useState('');

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return results.filter((item) => {
      if (activeFilter !== 'all' && item.status !== activeFilter) {
        return false;
      }

      if (kindFilter !== 'ALL' && item.kind !== kindFilter) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        item.identifier,
        item.kind,
        item.status,
        item.parts?.listingLabel,
        item.parts?.nic,
        item.parts?.state,
        item.parts?.stateName,
        item.parts?.year,
        item.parts?.companyType,
        item.parts?.companyTypeLabel,
        item.parts?.regNumber,
        item.parts?.prefix,
        item.parts?.serial,
        item.errors.join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [results, activeFilter, kindFilter, searchQuery]);

  const selectedItem = useMemo(
    () => filteredResults.find((item) => item.id === selectedId) || null,
    [filteredResults, selectedId]
  );

  const tabCounts = {
    all: summary.total,
    valid: summary.validCount,
    invalid: summary.invalidCount,
    duplicate: summary.duplicateCount,
  };

  const handleExportCsv = () => {
    const csv = resultsToCsv(filteredResults);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `filesure-cin-llpin-results-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyValid = async () => {
    const validIds = results
      .filter((item) => item.status === 'valid')
      .map((item) => item.identifier)
      .join('\n');

    if (!validIds) return;

    try {
      await navigator.clipboard.writeText(validIds);
      setCopiedState('Copied!');
      setTimeout(() => setCopiedState(''), 2000);
    } catch {
      setCopiedState('Copy failed');
      setTimeout(() => setCopiedState(''), 2000);
    }
  };

  const toggleRow = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="card results-section" aria-label="Validation Results">
      <div className="results-toolbar">
        <div className="toolbar-left">
          <div className="filter-tabs" role="tablist" aria-label="Filter by status">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.key}
                className={`filter-tab ${activeFilter === tab.key ? 'is-active' : ''}`}
                onClick={() => onSelectFilter(tab.key)}
              >
                {tab.label}
                <span className="tab-count">{tabCounts[tab.key]}</span>
              </button>
            ))}
          </div>

          <select
            className="kind-select"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            aria-label="Filter by identifier type"
          >
            {KIND_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-right">
          <div className="search-wrap">
            <svg
              className="search-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              className="search-input"
              placeholder="Search ID, type, state, error…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search results"
            />
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCopyValid}
            disabled={summary.validCount === 0}
          >
            {copiedState || 'Copy Valid'}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCsv}
            disabled={filteredResults.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="results-table">
          <thead>
            <tr>
              <th className="col-num">#</th>
              <th>Identifier</th>
              <th>Kind</th>
              <th>Status</th>
              <th>Listing</th>
              <th>State</th>
              <th>Year</th>
              <th>Category</th>
              <th>Details / Notes</th>
            </tr>
          </thead>
          <tbody>
            {filteredResults.length === 0 ? (
              <tr>
                <td colSpan={9} className="empty-table-cell">
                  No entries match the current filter or search query.
                </td>
              </tr>
            ) : (
              filteredResults.map((item) => {
                const isSelected = selectedId === item.id;
                const isCin = item.kind === 'CIN';
                const isLlpin = item.kind === 'LLPIN';

                const primaryNote = item.isDuplicate
                  ? 'Duplicate entry (already checked above)'
                  : item.errors.length > 0
                    ? item.errors[0]
                    : item.warnings.length > 0
                      ? item.warnings[0]
                      : isLlpin
                        ? `Format valid only · Prefix ${item.parts.prefix} · Serial ${item.parts.serial}`
                        : `Format valid only · NIC ${item.parts.nic} · Reg #${item.parts.regNumber}`;

                return (
                  <tr
                    key={item.id}
                    className={`result-row ${isSelected ? 'is-expanded' : ''}`}
                    onClick={() => toggleRow(item.id)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleRow(item.id);
                      }
                    }}
                    aria-selected={isSelected}
                  >
                    <td className="col-num mono">{item.rowNumber}</td>
                    <td>
                      <div className="cin-cell">
                        <span
                          className={`expand-chevron ${isSelected ? 'is-open' : ''}`}
                          aria-hidden="true"
                        >
                          ▸
                        </span>
                        <SegmentedIdentifier item={item} />
                      </div>
                    </td>
                    <td>
                      <KindBadge kind={item.kind} />
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      {isCin && item.segmentStatus.listing === 'valid'
                        ? item.parts.listingLabel
                        : '—'}
                    </td>
                    <td>
                      {isCin && item.segmentStatus.state === 'valid' ? (
                        <span>
                          <strong className="mono">{item.parts.state}</strong>{' '}
                          <span className="muted">{item.parts.stateName}</span>
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="mono">
                      {isCin && item.segmentStatus.year === 'valid' ? item.parts.year : '—'}
                    </td>
                    <td>
                      {isCin && item.segmentStatus.companyType === 'valid' ? (
                        <span title={item.parts.companyTypeLabel} className="type-pill mono">
                          {item.parts.companyType}
                        </span>
                      ) : isLlpin && item.isValid ? (
                        <span title="Limited Liability Partnership" className="type-pill mono">
                          LLP
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td
                      className={`notes-cell ${item.errors.length > 0 && !item.isDuplicate ? 'is-error' : ''}`}
                    >
                      {primaryNote}
                      {!item.isDuplicate && item.errors.length > 1 && (
                        <span className="more-errors-pill">
                          +{item.errors.length - 1} more
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedItem && (
        <DetailInspectorPanel
          item={selectedItem}
          onClose={() => setSelectedId(null)}
        />
      )}

      <div className="table-footer">
        <span>
          Showing <strong>{filteredResults.length}</strong> of <strong>{results.length}</strong>{' '}
          entries. Click any row to open its segment breakdown below.{' '}
          <strong>Note:</strong> Format validity does not confirm official MCA registration or
          active status.
        </span>
      </div>
    </section>
  );
}
