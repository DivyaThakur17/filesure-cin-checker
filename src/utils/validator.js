/**
 * Indian Corporate Identification Number (CIN) &
 * Limited Liability Partnership Identification Number (LLPIN) Validator & Parser
 *
 * Official MCA CIN (21 characters):
 *   [L/U] [00000] [ST] [YYYY] [TYP] [000000]
 *   1. Listing status   (1 char)   : L (Listed) or U (Unlisted)
 *   2. NIC industry     (5 digits) : National Industrial Classification code
 *   3. State / UT code  (2 chars)  : Registrar of Companies state code
 *   4. Year             (4 digits) : Year of incorporation
 *   5. Company type     (3 chars)  : Ownership/category code (PTC, PLC, etc.)
 *   6. Registration No. (6 digits) : Unique RoC sequential number
 *
 * Official MCA LLPIN (7 alphanumeric characters + hyphen = 8 characters):
 *   [AAA]-[0000]
 *   1. Letter prefix    (3 letters) : Sequential alphabetic code
 *   2. Separator        (1 char)    : Hyphen (-)
 *   3. Serial number    (4 digits)  : Sequential numeric code (non-zero)
 */

export const LISTING_STATUS_MAP = {
  L: 'Listed',
  U: 'Unlisted',
};

export const STATE_CODE_MAP = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CG: 'Chhattisgarh',
  CT: 'Chhattisgarh',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  OR: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana',
  UA: 'Uttarakhand',
  UK: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  UT: 'Uttarakhand',
  WB: 'West Bengal',
};

export const COMPANY_TYPE_MAP = {
  PTC: 'Private Limited Company',
  PLC: 'Public Limited Company',
  OPC: 'One Person Company',
  NPL: 'Not-for-Profit / Section 8 Company',
  NPN: 'Nidhi Company',
  FTC: 'Subsidiary of Foreign Company',
  FLC: 'Foreign / Financial Lease Company',
  GOI: 'Union Government Company',
  SGC: 'State Government Company',
  GAP: 'General Association (Public)',
  GAT: 'General Association (Private)',
  ULT: 'Private Unlimited Company',
  ULL: 'Public Unlimited Company',
};

export const MIN_INCORPORATION_YEAR = 1850;

export const SAMPLE_IDENTIFIERS = [
  'L85110KA1981PLC013115', // Valid Listed CIN (Infosys)
  'L22210MH1995PLC084781', // Valid Listed CIN (TCS)
  'U72900DL2021PTC381234', // Valid Unlisted PTC CIN
  'U62013KA2023OPC175432', // Valid Unlisted OPC CIN
  'AAB-4567',              // Valid LLPIN
  'AAO-8901',              // Valid LLPIN
  'AAA-1234',              // Valid LLPIN
  'L85110KA1981PLC013115', // Duplicate CIN
  'AAB-4567',              // Duplicate LLPIN
  'X72900MH2020PTC123456', // Invalid CIN listing status
  'U72900XX2020PTC123456', // Invalid CIN state code
  'U72900MH2099PTC123456', // Invalid CIN future year
  'U72900MH2020PTC12',     // Invalid CIN length
  'AAC1234',               // Invalid LLPIN (missing hyphen)
  'AAA-0000',              // Invalid LLPIN (all-zero serial)
  '12A-3456',              // Invalid LLPIN (prefix contains digits)
  'AAB-12',                // Invalid LLPIN (wrong length)
];

// Kept for backward compatibility
export const SAMPLE_CINS = SAMPLE_IDENTIFIERS;

const CIN_REGEX = /^([LU])([0-9]{5})([A-Z]{2})([0-9]{4})([A-Z]{3})([0-9]{6})$/;
const LLPIN_REGEX = /^([A-Z]{3})-([0-9]{4})$/;
const LLPIN_NO_HYPHEN_REGEX = /^([A-Z]{3})([0-9]{4})$/;

/**
 * Parse raw user input into normalized identifier tokens.
 * Supports newlines, commas, semicolons, tabs, and whitespace separation.
 */
export function parseIdentifierInput(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];

  return rawText
    .split(/[\r\n,;\t\s]+/)
    .map((token) => token.replace(/^["']+|["']+$/g, '').trim().toUpperCase())
    .filter(Boolean);
}

// Kept for backward compatibility
export const parseCinInput = parseIdentifierInput;

/**
 * Detect whether a normalized token looks like a CIN, LLPIN, or neither.
 */
export function detectIdentifierType(token) {
  if (!token) return 'UNKNOWN';
  if (LLPIN_REGEX.test(token) || LLPIN_NO_HYPHEN_REGEX.test(token)) return 'LLPIN';
  if (token.includes('-') && token.length <= 12) return 'LLPIN';
  if (/^[A-Z0-9]{3}-[A-Z0-9]*$/.test(token)) return 'LLPIN';
  if (CIN_REGEX.test(token)) return 'CIN';
  if (/^[A-Z0-9]+$/.test(token) && token.length >= 10) return 'CIN';
  if (/^[LU][0-9]/.test(token) && token.length >= 6) return 'CIN';
  if (token.length === 7 && /^[A-Z0-9]{7}$/.test(token) && /^[A-Z]{2,3}[0-9]{3,4}$/.test(token)) {
    return 'LLPIN';
  }
  return 'UNKNOWN';
}

/**
 * Validate a single 21-character Indian CIN.
 */
export function validateCin(rawCin) {
  const value = String(rawCin ?? '').trim().toUpperCase();
  const currentYear = new Date().getFullYear();

  const errors = [];
  const warnings = [];
  const segmentStatus = {
    listing: 'invalid',
    nic: 'invalid',
    state: 'invalid',
    year: 'invalid',
    companyType: 'invalid',
    regNumber: 'invalid',
  };

  if (!value) {
    return {
      cin: '',
      identifier: '',
      kind: 'CIN',
      isValid: false,
      errors: ['Identifier is empty.'],
      warnings,
      parts: null,
      segmentStatus,
    };
  }

  const rawListing = value.slice(0, 1);
  const rawNic = value.slice(1, 6);
  const rawState = value.slice(6, 8);
  const rawYear = value.slice(8, 12);
  const rawCompanyType = value.slice(12, 15);
  const rawRegNumber = value.slice(15, 21);

  if (value.length !== 21) {
    errors.push(
      `Invalid CIN length: expected 21 characters, got ${value.length}.`
    );
  }

  if (/[^A-Z0-9]/.test(value)) {
    const badChars = Array.from(new Set(value.match(/[^A-Z0-9]/g) || [])).join(' ');
    errors.push(`Contains invalid non-alphanumeric character(s): ${badChars}.`);
  }

  // 1. Listing status (pos 0)
  const isListingValid = rawListing === 'L' || rawListing === 'U';
  if (rawListing && !isListingValid) {
    errors.push(
      `Invalid listing status "${rawListing}" at position 1 (must be L or U).`
    );
  } else if (isListingValid) {
    segmentStatus.listing = 'valid';
  }

  // 2. NIC Industry code (pos 1-5)
  const isNicValid = /^[0-9]{5}$/.test(rawNic);
  if (value.length >= 6 && !isNicValid) {
    errors.push(
      `Invalid NIC industry code "${rawNic}" at positions 2–6 (must be 5 digits).`
    );
  } else if (isNicValid) {
    segmentStatus.nic = 'valid';
    if (rawNic === '00000') {
      warnings.push('NIC code is 00000 (unusual / placeholder industry code).');
    }
  }

  // 3. State / UT code (pos 6-7)
  const isStateLetters = /^[A-Z]{2}$/.test(rawState);
  const stateName = isStateLetters ? STATE_CODE_MAP[rawState] : undefined;
  if (value.length >= 8) {
    if (!isStateLetters) {
      errors.push(
        `Invalid state code format "${rawState}" at positions 7–8 (must be 2 letters).`
      );
    } else if (!stateName) {
      errors.push(
        `Unrecognized MCA state/UT code "${rawState}" at positions 7–8.`
      );
    } else {
      segmentStatus.state = 'valid';
    }
  }

  // 4. Year of Incorporation (pos 8-11)
  const isYearDigits = /^[0-9]{4}$/.test(rawYear);
  const yearNum = isYearDigits ? Number(rawYear) : null;
  if (value.length >= 12) {
    if (!isYearDigits) {
      errors.push(
        `Invalid incorporation year "${rawYear}" at positions 9–12 (must be 4 digits).`
      );
    } else if (yearNum < MIN_INCORPORATION_YEAR || yearNum > currentYear) {
      errors.push(
        `Incorporation year ${yearNum} is out of valid range (${MIN_INCORPORATION_YEAR}–${currentYear}).`
      );
    } else {
      segmentStatus.year = 'valid';
    }
  }

  // 5. Company Type / Ownership Code (pos 12-14)
  const isTypeLetters = /^[A-Z]{3}$/.test(rawCompanyType);
  const companyTypeName = isTypeLetters ? COMPANY_TYPE_MAP[rawCompanyType] : undefined;
  if (value.length >= 15) {
    if (!isTypeLetters) {
      errors.push(
        `Invalid company type format "${rawCompanyType}" at positions 13–15 (must be 3 letters).`
      );
    } else if (!companyTypeName) {
      errors.push(
        `Unrecognized company type code "${rawCompanyType}" at positions 13–15 (known MCA codes: PTC, PLC, OPC, NPL, NPN, FTC, FLC, GOI, SGC, GAP, GAT, ULT, ULL).`
      );
    } else {
      segmentStatus.companyType = 'valid';
    }
  }

  // 6. Registration Number (pos 15-20)
  const isRegDigits = /^[0-9]{6}$/.test(rawRegNumber);
  if (value.length >= 21) {
    if (!isRegDigits) {
      errors.push(
        `Invalid registration number "${rawRegNumber}" at positions 16–21 (must be 6 digits).`
      );
    } else if (rawRegNumber === '000000') {
      errors.push('Registration number cannot be all zeros (000000).');
    } else {
      segmentStatus.regNumber = 'valid';
    }
  }

  if (!CIN_REGEX.test(value) && errors.length === 0) {
    errors.push('Does not match the standard 21-character MCA CIN pattern.');
  }

  const parts = {
    listing: rawListing,
    listingLabel: LISTING_STATUS_MAP[rawListing] || 'Unknown',
    nic: rawNic,
    state: rawState,
    stateName: stateName || 'Unknown',
    year: rawYear,
    companyType: rawCompanyType,
    companyTypeLabel: companyTypeName || 'Unknown',
    regNumber: rawRegNumber,
  };

  return {
    cin: value,
    identifier: value,
    kind: 'CIN',
    isValid: errors.length === 0,
    errors,
    warnings,
    parts,
    segmentStatus,
  };
}

/**
 * Validate a single MCA LLPIN (format: AAA-0000).
 */
export function validateLlpin(rawLlpin) {
  const value = String(rawLlpin ?? '').trim().toUpperCase();
  const errors = [];
  const warnings = [];
  const segmentStatus = {
    prefix: 'invalid',
    hyphen: 'invalid',
    serial: 'invalid',
  };

  if (!value) {
    return {
      cin: '',
      identifier: '',
      kind: 'LLPIN',
      isValid: false,
      errors: ['Identifier is empty.'],
      warnings,
      parts: null,
      segmentStatus,
    };
  }

  // Helpful special check for missing hyphen like AAB1234
  if (LLPIN_NO_HYPHEN_REGEX.test(value)) {
    const prefix = value.slice(0, 3);
    const serial = value.slice(3, 7);
    segmentStatus.prefix = 'valid';
    segmentStatus.hyphen = 'invalid';
    errors.push(
      `Missing hyphen separator in LLPIN (expected ${prefix}-${serial}, format AAA-0000).`
    );
    if (/^[0-9]{4}$/.test(serial) && serial !== '0000') {
      segmentStatus.serial = 'valid';
    } else {
      errors.push('LLPIN serial number cannot be all zeros (0000).');
    }

    return {
      cin: value,
      identifier: value,
      kind: 'LLPIN',
      isValid: false,
      errors,
      warnings,
      parts: { prefix, hyphen: '', serial },
      segmentStatus,
    };
  }

  const hyphenIdx = value.indexOf('-');
  const rawPrefix = hyphenIdx >= 0 ? value.slice(0, hyphenIdx) : value.slice(0, 3);
  const rawHyphen = hyphenIdx === 3 ? '-' : value.slice(3, 4);
  const rawSerial = hyphenIdx >= 0 ? value.slice(hyphenIdx + 1) : value.slice(4);

  if (value.length !== 8) {
    errors.push(
      `Invalid LLPIN length: expected 8 characters including hyphen (AAA-0000), got ${value.length}.`
    );
  }

  if (hyphenIdx !== 3 || value.split('-').length !== 2) {
    errors.push(
      'Invalid separator placement: expected a single hyphen at position 4 (AAA-0000).'
    );
  } else {
    segmentStatus.hyphen = 'valid';
  }

  if (/[^A-Z0-9-]/.test(value)) {
    const badChars = Array.from(new Set(value.match(/[^A-Z0-9-]/g) || [])).join(' ');
    errors.push(`Contains invalid character(s): ${badChars}.`);
  }

  const isPrefixValid = /^[A-Z]{3}$/.test(rawPrefix);
  if (!isPrefixValid) {
    errors.push(
      `Invalid LLPIN letter prefix "${rawPrefix || '∅'}" (must be exactly 3 uppercase letters).`
    );
  } else {
    segmentStatus.prefix = 'valid';
  }

  const isSerialDigits = /^[0-9]{4}$/.test(rawSerial);
  if (!isSerialDigits) {
    errors.push(
      `Invalid LLPIN serial number "${rawSerial || '∅'}" (must be exactly 4 digits).`
    );
  } else if (rawSerial === '0000') {
    errors.push('LLPIN serial number cannot be all zeros (0000).');
  } else {
    segmentStatus.serial = 'valid';
  }

  if (!LLPIN_REGEX.test(value) && errors.length === 0) {
    errors.push('Does not match the standard MCA LLPIN pattern (AAA-0000).');
  }

  return {
    cin: value,
    identifier: value,
    kind: 'LLPIN',
    isValid: errors.length === 0,
    errors,
    warnings,
    parts: {
      prefix: rawPrefix,
      hyphen: hyphenIdx === 3 ? '-' : rawHyphen,
      serial: rawSerial,
    },
    segmentStatus,
  };
}

/**
 * Automatically detect and validate either a CIN or an LLPIN.
 */
export function validateIdentifier(rawValue) {
  const value = String(rawValue ?? '').trim().toUpperCase();
  if (!value) {
    return {
      cin: '',
      identifier: '',
      kind: 'UNKNOWN',
      isValid: false,
      errors: ['Identifier is empty.'],
      warnings: [],
      parts: null,
      segmentStatus: {},
    };
  }

  const kind = detectIdentifierType(value);
  if (kind === 'LLPIN') return validateLlpin(value);
  if (kind === 'CIN') return validateCin(value);

  return {
    cin: value,
    identifier: value,
    kind: 'UNKNOWN',
    isValid: false,
    errors: [
      `Unrecognized format "${value}" (${value.length} chars). Expected a 21-character CIN or 8-character LLPIN (AAA-0000).`,
    ],
    warnings: [],
    parts: null,
    segmentStatus: {},
  };
}

/**
 * Validate a batch of raw CIN/LLPIN text, detect duplicates, and calculate summary statistics.
 */
export function validateBatch(rawText) {
  const tokens = parseIdentifierInput(rawText);
  const seen = new Set();

  let validCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;
  let validCinCount = 0;
  let validLlpinCount = 0;
  let invalidCinCount = 0;
  let invalidLlpinCount = 0;
  let listedCount = 0;
  let unlistedCount = 0;

  const results = tokens.map((token, index) => {
    const isDuplicate = seen.has(token);
    if (!isDuplicate) {
      seen.add(token);
    } else {
      duplicateCount += 1;
    }

    const validation = validateIdentifier(token);
    const status = isDuplicate
      ? 'duplicate'
      : validation.isValid
        ? 'valid'
        : 'invalid';

    if (!isDuplicate) {
      if (validation.isValid) {
        validCount += 1;
        if (validation.kind === 'CIN') {
          validCinCount += 1;
          if (validation.parts.listing === 'L') listedCount += 1;
          if (validation.parts.listing === 'U') unlistedCount += 1;
        } else if (validation.kind === 'LLPIN') {
          validLlpinCount += 1;
        }
      } else {
        invalidCount += 1;
        if (validation.kind === 'CIN') invalidCinCount += 1;
        if (validation.kind === 'LLPIN') invalidLlpinCount += 1;
      }
    }

    return {
      id: `${index}-${token}`,
      rowNumber: index + 1,
      status,
      isDuplicate,
      ...validation,
    };
  });

  return {
    results,
    summary: {
      total: tokens.length,
      uniqueCount: seen.size,
      validCount,
      invalidCount,
      duplicateCount,
      validCinCount,
      validLlpinCount,
      invalidCinCount,
      invalidLlpinCount,
      listedCount,
      unlistedCount,
    },
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serialize validated CIN & LLPIN results to RFC-4180 CSV text.
 */
export function resultsToCsv(results) {
  const headers = [
    'Row',
    'Identifier',
    'Identifier Type',
    'Status',
    'MCA Registry Verified',
    'Listing Status',
    'NIC Code',
    'State Code',
    'State Name',
    'Incorporation Year',
    'Company Type Code',
    'Company Type',
    'Registration / Serial No.',
    'LLPIN Prefix',
    'Notes / Validation Errors',
  ];

  const rows = results.map((item) => {
    const isCin = item.kind === 'CIN';
    const isLlpin = item.kind === 'LLPIN';
    const statusLabel =
      item.status === 'valid' ? 'FORMAT_VALID' : item.status.toUpperCase();
    const notes = item.isDuplicate
      ? 'Duplicate entry (already validated above)'
      : item.errors.length > 0
        ? item.errors.join(' | ')
        : item.warnings.length > 0
          ? item.warnings.join(' | ')
          : isLlpin
            ? 'LLPIN format valid only — not verified against live MCA registry'
            : 'CIN format valid only — not verified against live MCA registry';

    return [
      item.rowNumber,
      item.identifier,
      item.kind,
      statusLabel,
      'No (Format check only)',
      isCin ? item.parts?.listingLabel ?? '' : '',
      isCin ? item.parts?.nic ?? '' : '',
      isCin ? item.parts?.state ?? '' : '',
      isCin ? item.parts?.stateName ?? '' : '',
      isCin ? item.parts?.year ?? '' : '',
      isCin ? item.parts?.companyType ?? '' : '',
      isCin ? item.parts?.companyTypeLabel ?? '' : '',
      isCin ? item.parts?.regNumber ?? '' : isLlpin ? item.parts?.serial ?? '' : '',
      isLlpin ? item.parts?.prefix ?? '' : '',
      notes,
    ].map(escapeCsvCell).join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}
