# Contributing to Pre-2020 Filter

Thanks for wanting to help. Here's how to get started.

## Setup

```bash
git clone https://github.com/YOUR_USERNAME/pre2020-filter.git
cd pre2020-filter
```

No build step. No `npm install`. Load the folder directly in `chrome://extensions` with Developer mode on.

## Making changes

- `content-youtube.js` — all YouTube DOM logic
- `content-google.js` — all Google Search DOM logic  
- `popup.html` / `popup.js` — the toolbar popup

After editing any file, go to `chrome://extensions` and click the refresh icon on the extension card, then reload your YouTube/Google tab.

## Submitting a PR

1. Fork the repo
2. Create a branch: `git checkout -b feat/your-feature`
3. Make your changes
4. Test on YouTube and Google Search (search results, home feed, scrolling)
5. Open a PR with a short description of what you changed and why

## Reporting selector breakage

YouTube and Google update their DOM frequently. If the filter stops working, open an issue with:
- Which page broke (YouTube home / search / Shorts shelf / Google results)
- The date it stopped working
- Browser + version

That's enough for someone to debug it.
