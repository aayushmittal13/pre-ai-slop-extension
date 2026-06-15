<div align="center">

# 📺 Pre-2020 Filter

### Block AI slop. Watch classics. Browse with intention.

A browser extension that hides post-2020 content on YouTube and Google Search — so your feed stays human-made.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

</div>

---

## Why?

The internet post-2022 is flooded with AI-generated videos, SEO content farms, and algorithmically recycled takes. This extension gives you a hard cutoff — show me content from before the slop era, or don't show me anything.

## Features

- **YouTube**: Hides videos, Shorts, and recommendations uploaded after your cutoff year
- **Google Search**: Hides articles and news results published after your cutoff year  
- **Configurable cutoff**: Choose 2016 / 2018 / 2020 / 2022 / 2023
- **Per-site toggle**: Control YouTube and Google independently
- **Smart date parsing**: Handles explicit dates *and* relative ones ("3 years ago")
- **MutationObserver**: Catches dynamically loaded content as you scroll

## Screenshots

> *(Add screenshots here once installed)*

## Installation

### From source (Developer Mode)

1. Clone this repo:
   ```bash
   git clone https://github.com/YOUR_USERNAME/pre2020-filter.git
   ```

2. Open Chrome/Brave/Edge and navigate to `chrome://extensions`

3. Enable **Developer mode** (toggle, top-right)

4. Click **Load unpacked** → select the cloned folder

5. The 🟢 lime icon appears in your toolbar. You're done.

> **Firefox**: Coming soon (MV3 support pending)

## Usage

Click the extension icon to open the popup:

- **Toggle YouTube / Google** on or off independently
- **Pick a cutoff year** — content from that year onwards gets hidden
- Reload the page after changing settings for best results

### Cutoff Year Guide

| Preset | What it blocks |
|--------|----------------|
| `2016+` | Post-GPT-1 era — extreme purist mode |
| `2018+` | Pre-mass AI tools era |
| `2020+` | Pre-ChatGPT explosion *(default)* |
| `2022+` | Hides most post-ChatGPT content |
| `2023+` | Only the most recent AI wave |

## How It Works

```
Page loads / user scrolls
        ↓
MutationObserver fires on new DOM nodes
        ↓
Extension finds video cards / search result elements
        ↓
Reads date metadata (explicit or relative)
        ↓
Year >= cutoff? → display: none
```

**Date detection strategy:**
1. Parses explicit dates from metadata spans (`Dec 14, 2019`)
2. Converts relative dates (`3 years ago` → current year − 3)
3. Treats `X weeks/days/hours ago` as current year
4. Falls back to year patterns in `aria-label` attributes

## Contributing

PRs are very welcome. Some ideas if you want to help:

- [ ] Firefox (MV2/MV3) support
- [ ] Reddit filter (post dates)
- [ ] Twitter/X filter (tweet dates)  
- [ ] Spotify / podcast filter
- [ ] Counter showing how many items were hidden
- [ ] Allowlist: whitelist specific channels regardless of date
- [ ] Better Shorts detection
- [ ] Export/import settings

### Dev setup

```bash
git clone https://github.com/YOUR_USERNAME/pre2020-filter.git
cd pre2020-filter
# Load unpacked in chrome://extensions — no build step needed
```

The extension is plain JS / HTML / CSS with no bundler or dependencies.

## File Structure

```
pre2020-filter/
├── manifest.json          # Extension manifest (MV3)
├── popup.html             # Toolbar popup UI
├── popup.js               # Popup logic + settings persistence
├── content-youtube.js     # YouTube DOM filter
├── content-google.js      # Google Search DOM filter
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## Known Limitations

- YouTube doesn't always show dates on every card (some livestreams, playlists) — those may slip through
- YouTube is a SPA — reload the page after changing the cutoff year for cleanest results
- Google Search result selectors may break if Google updates their DOM structure

## License

MIT — do whatever you want with it.

---

<div align="center">
Made because the internet used to be better.
</div>
