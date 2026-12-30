import React from 'react';

export default function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5L9.5 17L19 7.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">FileSure CIN &amp; LLPIN Checker</h1>
            <p className="brand-subtitle">
              Bulk validate and decode Indian MCA Corporate Identification Numbers (CIN) and LLP
              Identification Numbers (LLPIN)
            </p>
          </div>
        </div>

        <div className="header-badge" title="Supports 21-char CIN and AAA-0000 LLPIN formats">
          <span className="badge-dot" aria-hidden="true" />
          <span className="mono">CIN &amp; LLPIN Validation</span>
        </div>
      </div>
    </header>
  );
}
