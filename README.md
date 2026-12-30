# FileSure CIN & LLPIN Checker

A lightweight, client-side React utility for bulk validating and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** issued by the Ministry of Corporate Affairs (MCA).

## Features

- **Mixed Bulk & Single Input**: Paste CINs and LLPINs together (separated by new lines, commas, spaces, or semicolons), or upload `.csv` / `.txt` files.
- **Automatic Type Detection**: Automatically classifies each entry as `CIN`, `LLPIN`, or `Unknown`.
- **CIN Validation (21 characters — `[L/U][00000][ST][YYYY][TYP][000000]`)**:
  1. **Listing Status** (1 char): `L` (Listed) or `U` (Unlisted)
  2. **NIC Industry Code** (5 digits — displayed as raw code without unverified industry labels, since MCA CINs span multiple NIC revisions)
  3. **State / UT Code** (2 letters): Official and legacy MCA RoC codes (e.g., `MH`, `KA`, `DL`, `TG`/`TS`, `CT`/`CG`, `OR`/`OD`, `UT`/`UA`/`UK`)
  4. **Year of Incorporation** (4 digits): `1850` (Joint Stock Companies Act, 1850) through current year (computed dynamically via `new Date().getFullYear()`, never hardcoded)
  5. **Company Type Code** (3 letters): `PTC`, `PLC`, `OPC`, `NPL`, `NPN` (Nidhi), `FTC`, `FLC`, `GOI`, `SGC`, `GAP`, `GAT`, `ULT` (Private Unlimited), `ULL` (Public Unlimited)
  6. **Registration Number** (6 digits): Must be numeric and non-zero (`000000` rejected)
- **LLPIN Validation (7 alphanumeric + hyphen = 8 characters — `AAA-0000`)**:
  1. **Letter Prefix** (3 uppercase letters)
  2. **Separator** (required hyphen `-` at position 4; flags missing hyphen clearly)
  3. **Serial Number** (4 digits, non-zero; `0000` rejected)
- **Duplicate Detection**: Detects repeated CINs and LLPINs and excludes them from unique summary counts.
- **Interactive Filtering & Export**: Click summary cards to filter by status, filter by identifier type (`All Types` / `CIN` / `LLPIN`), search across fields, expand any row for a segment breakdown, copy valid identifiers, or export results to CSV.
- **Important Disclaimer**: All checks run 100% client-side in your browser against documented format rules. A format-valid CIN or LLPIN does **not** confirm that an entity is officially registered or active with the MCA. Verify live records directly on official portals such as [MCA – Find LLPIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html). Note that the company-type code table covers common documented MCA codes and may not be exhaustive for rare legacy classifications.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
