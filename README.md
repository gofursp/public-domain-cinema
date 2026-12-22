# Public Domain Cinema — Stremio Addon

Legal, clean Stremio addon: classic public-domain films catalogued and
streamed from the Internet Archive. No torrent indexing, no debrid,
no grey area — that is the selling point.

## Run locally
```bash
npm install
node server.js        # http://127.0.0.1:7000/manifest.json
```
Install in Stremio: Addons → search bar → paste the manifest URL.

## Catalogs
- Public Domain Classics (1920–1962 feature films)
- Film Noir (Public Domain)
- Sci-Fi & Horror Classics
Search + pagination supported. Meta and direct HTTPS streams
(mp4/mkv/webm) come from archive.org metadata.

## Monetization (built in, honest)
- **Supporter key** config field: free tier gets catalog + first
  search page; a supporter key unlocks full search pagination.
  Sell keys via Ko-fi (ko-fi.com/gofur), deliver by email.
- Donation link belongs on the configure page and README.
- Optional: debrid referral links are NOT needed here — streams are
  direct HTTPS, which is exactly why this addon is clean.

## Deploy
Any Node host (Render, Railway, Fly, VPS): `npm start`, PORT env.
Then publish to the community catalog via publishToCentral or the
stremio-addons.net submission form.

## Honest limits
- archive.org metadata quality varies; some entries lack posters/years.
- Year filter (≤1962) reduces, but does not guarantee, public-domain
  status for every upload; takedown contact should be listed publicly.
