# themanifestapp.com

Marketing site for **The Manifest App** (law of attraction: goals, affirmations, vision board, 5-minute daily practice) by Exceptional App Studios.

A static site with no build step and no dependencies: plain HTML, CSS and a small JavaScript file.

## Structure

```
index.html                 Home page
law-of-attraction/         Guide: what the law of attraction is   (/law-of-attraction/)
how-to-manifest/           Guide: 7-step manifestation method      (/how-to-manifest/)
affirmations/              Guide: 60 law of attraction affirmations (/affirmations/)
privacy-policy/index.html  Privacy policy  (/privacy-policy/)
terms-conditions/index.html Terms          (/terms-conditions/)
404.html                   Not-found page
assets/css/site.css        All styles (pastel sections, waves, phone mockups)
assets/js/site.js          Menu, FAQ tabs, reviews marquee, click-to-load video, scroll reveals
assets/fonts/              Self-hosted Fraunces and Plus Jakarta Sans (SIL Open Font License)
assets/img/                App icon, store badges, app screenshots, imagery
assets/guides/             Free Manifestation Starter Kit PDF
.htaccess                  Security headers, caching, 404, redirects from the old site's URLs
robots.txt, sitemap.xml     Crawling; update <lastmod> in sitemap.xml when a page changes
llms.txt                   Plain-text summary of the app and guides for AI search engines
manifest.webmanifest       Web app manifest (links the App Store and Google Play apps)
assets/img/og-image.jpg    1200x630 image used when pages are shared
```

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy (Hostinger)

Upload everything except `.git` and `README.md` into the site's `public_html` folder (File Manager, FTP, or Hostinger's Git deploy). Keep `.htaccess`: it sets the security headers and keeps the old `/guides/manifestation-starter-kit.pdf` link working.

## SEO maintenance

- Each target keyword has one page: the homepage targets "manifestation app" and "law of attraction app"; the guides target "law of attraction", "how to manifest" and "law of attraction affirmations". Don't create other pages aimed at the same searches.
- Ratings and download counts appear in page text and in the structured data (`MobileApplication` in index.html and `llms.txt`). Keep them in line with the App Store and Google Play; as of 24 December 2026: 4.6 average from 7,575 ratings, 1M+ downloads.
- FAQ answers are repeated in each page's `FAQPage` structured data. When you edit a visible FAQ, edit the JSON-LD too.
- When you update a guide, change its "Updated" date, the `dateModified` in its JSON-LD and its `<lastmod>` in sitemap.xml.

## Notes

- The Content-Security-Policy only allows files from this domain, plus the YouTube privacy-enhanced player, which loads only after a visitor presses play. Keep scripts and styles in their files, not inline, or the CSP will block them.
- Review copy, ratings and user counts are taken from the previous version of the site. Keep them in line with the store listings.

## Analytics

`assets/js/analytics.js` loads Google Tag Manager when `<meta name="gtm-id" content="GTM-...">` is
set in a page's head (container GTM-NSGZV7DG today), or Google Analytics 4 directly when only
`<meta name="ga4-id" content="G-...">` is set. It respects Do Not Track and Global Privacy
Control, and pushes these dataLayer events: `store_click` (store, placement, device),
`kit_download`, `blog_click`, `video_play`, `online_session_complete`. In GTM, catch them with
Custom Event triggers. The CSP (meta tags and `.htaccess`) allows only the Google tag hosts, so a
GTM tag that loads another vendor's script needs that host added to the CSP first; Custom HTML
tags with inline code are blocked.
Google Play links carry `utm_source`, `utm_medium` and `utm_campaign=<page>` for Play Console's
acquisition report.

On phones, `site.js` adds an install bar after the first scroll with a single store button
chosen for the visitor's OS; it hides when store badges are on screen and can be dismissed.

## CSS source

`assets/css/site.css` is generated. Edit `src/css/site.css`, then rebuild it (drops unused rules and minifies):

```bash
npm i --no-save purgecss csso && node src/build-css.js
```

`src/` is not deployed: leave it out of the upload zip.
