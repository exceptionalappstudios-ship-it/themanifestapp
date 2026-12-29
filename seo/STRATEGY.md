# SEO audit and strategy: thelawofattractionapp.com

Audit date: 29 December 2026. Sources: Semrush (site audit, US keyword and backlink data), direct checks of every article, and a lab speed test. No Search Console or Analytics data was available, so nothing here is based on real click numbers.

## Where the site stands

| Measure | Value |
|---|---|
| US keywords in Google's top 100 | 6, best position 57 |
| Estimated monthly search visits | 0 |
| Authority Score | 2 out of 100 |
| Published articles | 49 |
| Semrush crawl before the fixes | 98 pages: 55 errors, 155 warnings, 164 notices |
| Semrush crawl after the fixes | 98 pages: 0 errors, 127 warnings, 162 notices |

The technical base is good: fast pages, correct canonicals, a sitemap and structured data. The site doesn't rank because it has almost no trusted links, its articles are thin or overlap, and titles weren't written for what people search.

## Fixed on 29 December 2026

| Problem | Evidence | Fix |
|---|---|---|
| All three author pages returned 404, and all 49 articles linked to one | Accounts for all 55 Semrush errors (3 + 49 + 3) | URL rules rebuilt; the theme now repairs them itself |
| Journal search box and `/llms-full.txt` returned 404 | Same cause | Same fix |
| Stock, dated or misspelled posters; 2 articles had none | Visual check | 49 new posters in one style, with alt text |
| Weak titles and descriptions (up to 106 characters, some cut off mid-sentence) | Page check | New search title, description and focus keyword for all 49 |
| Out-of-date wording ("2024" in titles and text) | Page check | 4 articles made evergreen |
| Leftover template text, sections pasted twice, "H3:" shown in headings, typos | Page check | Cleaned up |
| Numbered steps typed as bold text, not headings | 8 articles | Turned into real headings, so contents lists work |
| Few links between articles | 6 articles had none | 61 links added; every article now has at least one |
| 10 images without alt text; 2 internal links marked nofollow | Page check, Semrush 123 | Fixed |
| No HTTPS enforcement header (HSTS) | Semrush 205 | Added, with three standard security headers |

All 49 articles are now credited to Silas Davis (8 were under two other names).

The app rating was 4.8 from 4,500 ratings, which matched neither app store. The site, its structured data and the starter kit PDF now show the Google Play figure (4.5; 4.53 from 7,210 ratings on 29 December 2026). Refresh it now and then in the theme's `inc/site.php`.

Semrush notices left alone on purpose: H1 matching the title (105), text-to-HTML ratio (112), nofollow on share buttons (202), thin tag pages hidden from search (4) and one unminified stylesheet (135). None is worth changing for ranking.

## Needs a decision

1. **Spam links.** Linking domains went from 238 to 1,778 between September and October 2026. About 2,250 of 2,366 use link-seller adverts as their text ("premium seo authority links for…"). If anyone was paid for link building, stop. If not, it is unsolicited spam that Google normally ignores. Check Search Console for a manual action, and only disavow if there is one.
2. **Health claims.** The "medical miracles" line in "How does the law of attraction work" was replaced on 29 December 2026. Two others remain:
   - The weight-loss article says readers will lose weight "not by diet or exercise, but by the Law of Attraction".
   - The self-love article calls isolation "the number one cause of depression".

   The trauma and self-healing articles should also point readers to professional help. Google holds health topics to a higher standard.
3. **Overlapping articles.** These compete with each other. Merge the weaker one into the stronger one and redirect it.

| Keep | Merge in |
|---|---|
| The 12 Spiritual Laws of the Universe | 12 Universal Laws Will Help You to Manifest Everything |
| How to Manifest Money: 5 Effective Ways | Manifest Money with Law of Attraction; 5 Easy Steps to Manifest Money Like Millionaire |
| How to Manifest Anything in 3 Easy Steps | How to Manifest Anything in 24 Hours; Manifesting Your Dreams in 4 Easy Steps |

## Strategy

With this little authority, the site can't win "law of attraction" (difficulty 58) or "positive affirmations" (66) yet. Win specific, low-difficulty questions first, then use those pages to lift the bigger ones.

### 1. Rebuild the articles closest to ranking (January)

Most are 550 to 900 words of general advice. Rewrite each to fully answer the search, with real examples, a worked template and an FAQ.

| Article | Target search | US searches a month | Difficulty |
|---|---|---|---|
| Host a Vision Board Party | vision board party | 1,000 | 15 |
| How to Manifest Money | how to manifest money | 1,000 | 13 |
| 369 Method | 369 manifestation method / 369 method | 1,000 / 2,400 | 24 / 30 |
| Make a Wish Come True (now position 57) | how to make a wish come true | 480 | 21 |
| Journal Scripting | scripting manifestation | 590 | 30 |
| Poverty Mindset | poverty mindset | 590 | 15 |
| Miracle Morning | miracle morning routine | 480 | 13 |
| Think and Grow Rich | think and grow rich summary | 590 | 20 |
| Conscious vs Subconscious | conscious vs subconscious mind | 720 | 25 |

Do the vision board party article first: its searches peak early in the year.

### 2. Publish what people ask and the site doesn't cover (January to March)

| New article | US searches a month | Difficulty |
|---|---|---|
| Is manifestation real? What the evidence says | 2,400 | 19 |
| Is manifesting a sin? | 1,900 | 13 |
| How to manifest a specific person | 1,600 | 22 |
| How to manifest something on paper | 1,300 | 21 |
| What does the Bible say about manifestation? | 590 | 16 |
| How to make a manifestation list | 480 | 9 |
| How to manifest a job | 390 | 24 |
| Do vision boards work? | 320 | 29 |
| Manifestation journal prompts | 320 | 5 |

Aim for one or two well-checked articles a week. Three finished drafts are waiting for review, including "Vision Board Not Working?", which suits January.

### 3. Build two strong hubs (February to April)

- **Vision boards:** "how to make a vision board" gets 165,000 searches a month (difficulty 46), but the site has two articles on it. Build one main guide linked to the party, app, ideas, Pinterest and "do they work" pages. It also leads straight to the app's vision board feature.
- **Money:** one main guide after the merges, supported by the "broke", "abundance mindset" and "millionaire mindset" articles.

### 4. Earn trust (ongoing)

- Give Silas Davis a real bio, photo and relevant background. The author page has none, and every article now points to it.
- Earn links with things worth citing: the free starter kit, printable vision board and 369 templates, or a survey of app users.
- Link to these articles from themanifestapp.com (Authority Score 15) and the app store listings.
- Never buy link packages.

### 5. Turn readers into app users

"Vision board app" gets 1,000 searches a month (difficulty 37) and "manifestation app" 140 (24). Create one landing page for each feature people search for, and compare app installs by article topic.

## Measuring it

| | Now | 90-day target |
|---|---|---|
| US keywords in top 100 | 6 | 80 or more |
| Keywords in top 20 | 0 | 8 or more |
| Semrush errors | 0 (was 55) | 0 |

The targets are goals, not forecasts. Connect Google Search Console first, since only it shows real impressions and clicks. Submit `https://thelawofattractionapp.com/wp-sitemap.xml` there, then re-run the Semrush audit monthly (the project is set up).

## Files here

- `posts.py`: title, description, focus keyword and alt text for each article
- `build.py`: every edit made to article text
- `apply.php`: the script that updated the live site
- `changes.json`: log of each text edit and link added
