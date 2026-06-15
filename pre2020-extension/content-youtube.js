// Pre-2020 Filter — YouTube Content Script
// Hides videos uploaded after the cutoff year

const STORAGE_KEY_ENABLED = 'yt_enabled';
const STORAGE_KEY_CUTOFF = 'cutoff_year';
const DEFAULT_CUTOFF = 2020;

let isEnabled = true;
let cutoffYear = DEFAULT_CUTOFF;
let observer = null;

// ─── Utility ────────────────────────────────────────────────────────────────

function parseYearFromMeta(text) {
  if (!text) return null;

  // Exact dates: "Dec 14, 2021", "14 Dec 2019"
  const fullDate = text.match(/\b(20\d{2}|19\d{2})\b/);
  if (fullDate) return parseInt(fullDate[1], 10);

  // Relative: "3 years ago" — rough heuristic from current year
  const yearsAgo = text.match(/(\d+)\s+year[s]?\s+ago/i);
  if (yearsAgo) {
    return new Date().getFullYear() - parseInt(yearsAgo[1], 10);
  }

  // Relative: "X months ago" — treat as current year
  if (/months?\s+ago/i.test(text)) {
    return new Date().getFullYear();
  }

  // "X weeks ago", "X days ago" — current year
  if (/weeks?\s+ago|days?\s+ago|hours?\s+ago|yesterday|just now/i.test(text)) {
    return new Date().getFullYear();
  }

  // Streamed live: "Streamed X years ago"
  const streamedYears = text.match(/streamed\s+(\d+)\s+year[s]?\s+ago/i);
  if (streamedYears) {
    return new Date().getFullYear() - parseInt(streamedYears[1], 10);
  }

  return null;
}

function getVideoYear(el) {
  // Try multiple selector strategies YouTube uses

  // Standard video cards
  const metaBlocks = el.querySelectorAll(
    '#metadata-line span, .ytd-video-meta-block span, ' +
    'ytd-video-meta-block span, #video-info span, ' +
    '.style-scope.ytd-grid-video-renderer span'
  );
  for (const span of metaBlocks) {
    const year = parseYearFromMeta(span.textContent.trim());
    if (year) return year;
  }

  // Shorts renderer
  const shortsMeta = el.querySelectorAll('span.style-scope');
  for (const span of shortsMeta) {
    const year = parseYearFromMeta(span.textContent.trim());
    if (year) return year;
  }

  // aria-label on anchor (often has full date)
  const anchors = el.querySelectorAll('a[aria-label]');
  for (const a of anchors) {
    const label = a.getAttribute('aria-label') || '';
    const year = parseYearFromMeta(label);
    if (year) return year;
  }

  return null;
}

// ─── DOM Manipulation ────────────────────────────────────────────────────────

const HIDDEN_ATTR = 'data-preslop-hidden';

function processElement(el) {
  if (!isEnabled) return;

  // Avoid double-processing
  if (el.hasAttribute && el.hasAttribute(HIDDEN_ATTR)) return;

  const year = getVideoYear(el);

  if (year !== null && year >= cutoffYear) {
    hideElement(el, year);
  }
}

function hideElement(el, year) {
  el.setAttribute(HIDDEN_ATTR, 'true');
  el.style.setProperty('display', 'none', 'important');
}

function showAll() {
  document.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach(el => {
    el.removeAttribute(HIDDEN_ATTR);
    el.style.removeProperty('display');
  });
}

// ─── Target Selectors ────────────────────────────────────────────────────────

// These are the top-level card elements on YouTube
const VIDEO_CARD_SELECTORS = [
  'ytd-video-renderer',
  'ytd-grid-video-renderer',
  'ytd-rich-item-renderer',
  'ytd-compact-video-renderer',
  'ytd-reel-item-renderer',          // Shorts shelf
  'ytd-reel-video-renderer',
  'ytd-shorts-lockup-view-model',
  'ytd-playlist-video-renderer',
  'ytd-search-pyv-renderer',
  'ytm-video-with-context-renderer', // Mobile
].join(',');

function scanAll() {
  if (!isEnabled) return;
  document.querySelectorAll(VIDEO_CARD_SELECTORS).forEach(processElement);
}

// ─── Observer ────────────────────────────────────────────────────────────────

function startObserver() {
  if (observer) return;

  observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        // Check if the node itself is a video card
        if (node.matches && node.matches(VIDEO_CARD_SELECTORS)) {
          processElement(node);
        }
        // Check children
        node.querySelectorAll && node.querySelectorAll(VIDEO_CARD_SELECTORS)
          .forEach(processElement);
      }
    }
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

// Listen for messages from popup (toggle changes)
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'SETTINGS_CHANGED') {
    isEnabled = msg.ytEnabled;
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

// Wait for DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// YouTube is a SPA — re-scan on navigation
let lastUrl = location.href;
new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    setTimeout(scanAll, 1500); // Give YouTube time to load new results
  }
}).observe(document, { subtree: true, childList: true });
