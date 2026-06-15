// Pre-2020 Filter — Google Search Content Script
// Hides search results with dates after the cutoff year

const STORAGE_KEY_ENABLED = 'google_enabled';
const STORAGE_KEY_CUTOFF = 'cutoff_year';
const DEFAULT_CUTOFF = 2020;

let isEnabled = true;
let cutoffYear = DEFAULT_CUTOFF;
let observer = null;

// ─── Utility ─────────────────────────────────────────────────────────────────

function parseYearFromText(text) {
  if (!text) return null;

  // "Jan 5, 2023", "5 Jan 2023", "2023-01-05"
  const explicit = text.match(/\b(20\d{2}|19\d{2})\b/);
  if (explicit) return parseInt(explicit[1], 10);

  // "X days ago", "X hours ago" → this year
  if (/\d+\s+(day|hour|minute|second)s?\s+ago/i.test(text)) {
    return new Date().getFullYear();
  }

  // "X weeks ago" → probably this year
  if (/\d+\s+weeks?\s+ago/i.test(text)) {
    return new Date().getFullYear();
  }

  // "X months ago"
  const monthsAgo = text.match(/(\d+)\s+months?\s+ago/i);
  if (monthsAgo) {
    const d = new Date();
    d.setMonth(d.getMonth() - parseInt(monthsAgo[1], 10));
    return d.getFullYear();
  }

  return null;
}

// ─── Process Google Result ────────────────────────────────────────────────────

const HIDDEN_ATTR = 'data-preslop-hidden';

function processResult(el) {
  if (!isEnabled) return;
  if (el.hasAttribute && el.hasAttribute(HIDDEN_ATTR)) return;

  // Google puts dates in various spans
  const dateSpans = el.querySelectorAll(
    'span[class*="date"], ' +
    'cite + span, ' +
    '.MUxGbd span, ' +        // Common date container
    'div[data-snhf] span, ' +
    '.LEwnzc span, ' +         // News dates
    'span.r0bn4c, ' +
    'span.f'
  );

  let foundYear = null;

  for (const span of dateSpans) {
    const text = span.textContent.trim();
    const year = parseYearFromText(text);
    if (year) {
      foundYear = year;
      break;
    }
  }

  // Also check aria-label and title attributes
  if (!foundYear) {
    const allText = el.textContent;
    // Only look for explicit year patterns in result text (not relative)
    const yearPattern = /\b(202[0-9]|2019|2018|2017|2016|2015)\b/g;
    const matches = [...allText.matchAll(yearPattern)];
    if (matches.length > 0) {
      // Take the most recent year mentioned (likely the publish date)
      foundYear = Math.max(...matches.map(m => parseInt(m[1], 10)));
    }
  }

  if (foundYear !== null && foundYear >= cutoffYear) {
    el.setAttribute(HIDDEN_ATTR, 'true');
    el.style.setProperty('display', 'none', 'important');
  }
}

function showAll() {
  document.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach(el => {
    el.removeAttribute(HIDDEN_ATTR);
    el.style.removeProperty('display');
  });
}

// ─── Selectors ────────────────────────────────────────────────────────────────

// Top-level Google search result containers
const RESULT_SELECTORS = [
  '.g',            // Standard organic result
  '.tF2Cxc',       // Newer result wrapper
  '.MjjYud .g',
  'article',       // News results
  '.dbsr',         // News card
  '.WlydOe',       // Discover card
  '.Gx5Zad',       // Mobile result
].join(',');

function scanAll() {
  if (!isEnabled) return;
  document.querySelectorAll(RESULT_SELECTORS).forEach(processResult);
}

function startObserver() {
  if (observer) return;

  observer = new MutationObserver(() => {
    scanAll();
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

function stopObserver() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  chrome.storage.sync.get(
    { [STORAGE_KEY_ENABLED]: true, [STORAGE_KEY_CUTOFF]: DEFAULT_CUTOFF },
    (data) => {
      isEnabled = data[STORAGE_KEY_ENABLED];
      cutoffYear = data[STORAGE_KEY_CUTOFF];

      if (isEnabled) {
        scanAll();
        startObserver();
      }
    }
  );
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'SETTINGS_CHANGED') {
    isEnabled = msg.googleEnabled;
    cutoffYear = msg.cutoffYear;

    if (isEnabled) {
      scanAll();
      startObserver();
    } else {
      stopObserver();
      showAll();
    }

    sendResponse({ ok: true });
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
