// Pre-2020 Filter — Popup Logic

const DEFAULTS = {
  yt_enabled: true,
  google_enabled: true,
  cutoff_year: 2020,
};

let settings = { ...DEFAULTS };

// ─── Load & render state ─────────────────────────────────────────────────────

function loadSettings() {
  chrome.storage.sync.get(DEFAULTS, (data) => {
    settings = data;
    renderUI();
  });
}

function renderUI() {
  // Toggles
  document.getElementById('yt-toggle').checked = settings.yt_enabled;
  document.getElementById('google-toggle').checked = settings.google_enabled;

  // Year buttons
  document.querySelectorAll('.year-btn').forEach(btn => {
    const year = parseInt(btn.dataset.year, 10);
    btn.classList.toggle('active', year === settings.cutoff_year);
  });

  // Status bar
  const anyEnabled = settings.yt_enabled || settings.google_enabled;
  const dot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  dot.className = 'status-dot' + (anyEnabled ? '' : ' off');
  statusText.textContent = anyEnabled ? 'ACTIVE' : 'PAUSED';

  // Count (approximate — just shows cutoff)
  document.getElementById('hidden-count').textContent =
    `< ${settings.cutoff_year} only`;
}

// ─── Save & broadcast ────────────────────────────────────────────────────────

function saveAndBroadcast() {
  chrome.storage.sync.set(settings, () => {
    renderUI();
    broadcastToTabs();
  });
}

function broadcastToTabs() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs.length) return;
    const tab = tabs[0];

    if (tab.url && tab.url.includes('youtube.com')) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SETTINGS_CHANGED',
        ytEnabled: settings.yt_enabled,
        cutoffYear: settings.cutoff_year,
      }).catch(() => {});
    }

    if (tab.url && tab.url.includes('google.com')) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SETTINGS_CHANGED',
        googleEnabled: settings.google_enabled,
        cutoffYear: settings.cutoff_year,
      }).catch(() => {});
    }
  });
}

// ─── Event listeners ─────────────────────────────────────────────────────────

document.getElementById('yt-toggle').addEventListener('change', (e) => {
  settings.yt_enabled = e.target.checked;
  saveAndBroadcast();
});

document.getElementById('google-toggle').addEventListener('change', (e) => {
  settings.google_enabled = e.target.checked;
  saveAndBroadcast();
});

document.querySelectorAll('.year-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    settings.cutoff_year = parseInt(btn.dataset.year, 10);
    saveAndBroadcast();
  });
});

// ─── Init ────────────────────────────────────────────────────────────────────

loadSettings();
