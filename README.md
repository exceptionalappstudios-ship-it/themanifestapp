# themanifestapp.com

Marketing site for **The Manifest App** (law of attraction: goals, affirmations, vision board, 5-minute daily practice) by Exceptional App Studios.

A static site with no build step and no dependencies: plain HTML, CSS and a small JavaScript file.

## Structure

```
index.html                 Home page
privacy-policy/index.html  Privacy policy  (/privacy-policy/)
terms-conditions/index.html Terms          (/terms-conditions/)
404.html                   Not-found page
assets/css/site.css        All styles (pastel theme, waves, doodles, phone mockups)
assets/js/site.js          Menu, FAQ tabs, reviews marquee, click-to-load video, scroll reveals
assets/fonts/              Self-hosted Rubik, DM Sans, Caveat Brush (SIL Open Font License)
assets/img/                App icon, store badges, app screenshots, imagery
assets/guides/             Free Manifestation Starter Kit PDF
.htaccess                  Security headers, caching, 404, redirects from the old site's URLs
robots.txt, sitemap.xml
```

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy (Hostinger)

Upload everything except `.git` and `README.md` into the site's `public_html` folder (File Manager, FTP, or Hostinger's Git deploy). Keep `.htaccess`: it sets the security headers and keeps the old `/guides/manifestation-starter-kit.pdf` link working.

## Notes

- The Content-Security-Policy only allows files from this domain, plus the YouTube privacy-enhanced player, which loads only after a visitor presses play. Keep scripts and styles in their files, not inline, or the CSP will block them.
- Review copy, ratings and user counts are taken from the previous version of the site. Keep them in line with the store listings.
