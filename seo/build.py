"""Turns the raw post export into the update package. Run: python3 build.py raw.json payload.json report.json"""
import sys, json, re, hashlib
from posts import POSTS
R = {p['id']: p for p in json.load(open(sys.argv[1]))}
H = lambda n, t: f'<!-- wp:heading{"" if n == 2 else " {\"level\":%d}" % n} -->\n<h{n} class="wp-block-heading">{t}</h{n}>\n<!-- /wp:heading -->'
log = {}

def rep(i, a, b, n=1):
    c = R[i]['content']
    assert c.count(a) == n, (i, c.count(a), a[:70])
    R[i]['content'] = c.replace(a, b); log.setdefault(i, []).append(f'text: "{re.sub("<[^>]+>|<!--.*?-->", "", a)[:60]}" -> "{re.sub("<[^>]+>|<!--.*?-->", "", b)[:60]}"')

def heading(i, old, new, n_from, n_to):
    """Rename or re-level an existing heading (first match only)."""
    c = R[i]['content']
    pat = re.compile(r'<!-- wp:heading[^>]*-->\s*<h%d[^>]*>%s</h%d>\s*<!-- /wp:heading -->' % (n_from, re.escape(old), n_from))
    assert pat.search(c), (i, old)
    R[i]['content'] = pat.sub(lambda m: H(n_to, new), c, count=1); log.setdefault(i, []).append(f'heading: {old[:50]} -> h{n_to} {new[:50]}')

def promote(i, level, names):
    """Bold paragraphs acting as headings become real headings."""
    for old, new in names.items():
        c = R[i]['content']
        pat = re.compile(r'<!-- wp:paragraph[^>]*-->\s*<p[^>]*>(?:<strong>)?%s(?:</strong>)?</p>\s*<!-- /wp:paragraph -->' % re.escape(old))
        assert len(pat.findall(c)) == 1, (i, old, len(pat.findall(c)))
        R[i]['content'] = pat.sub(lambda m: H(level, new or old), c); log.setdefault(i, []).append(f'bold text -> h{level}: {(new or old)[:50]}')

# Steps that were only bold text
promote(117, 2, {'1. Affirmations': None, '2. Think and act positively': None, '3. Be grateful for what you already have.': '3. Be grateful for what you already have', '4. Take actions that lead to the outcome.': '4. Take actions that lead to the outcome', '5. Raise your vibrations': None})
promote(123, 3, {'Be Clear With Your Goals': None, 'Take Care of Obstacles': None, 'Let’s Visualize, Meditate &amp; Manifest!!': 'Visualize, Meditate &amp; Manifest', 'Stay Patient &amp; Take Action!!': 'Stay Patient &amp; Take Action', 'Trust The Process!!': 'Trust the Process'})
promote(113, 3, {k: None for k in ['1. Track your money', '2. Appreciation', '3. Carry cash', '4. Journaling', '5. Make a shopping list', '6. Create a powerful vision board', '7. Write a “secret cheque”', '8. Value Experience', '9. Money visualization', '10. Law of Attraction money affirmation']})
promote(112, 3, {'1. Result Goals': None, '2. Progress Goal': '2. Progress Goals', '3. Decide What You Want': None})
promote(110, 3, {'1. Change the Mindset': None, '2. Set Goals': None, '3. Visualize your goals': None, '4. Take actions to Lead the desired outcome': '4. Take action toward the outcome', '5. Set It And Forget It': None})
promote(114, 2, {'1. BIG GOALS': '1. Set Big Goals', '2. FIND YOUR WHY': '2. Find Your Why', '3. Productive Morning Routine': '3. Build a Productive Morning Routine', '4. START SMALL': '4. Start Small', '5. CREATE POSITIVE HABITS': '5. Create Positive Habits', '6. REWARD YOURSELF': '6. Reward Yourself', '7. A Reminder for Focus.': '7. Keep a Reminder for Focus'})
promote(116, 3, {'1. If you’ve more than one goal you’ve zero': '1. Chasing too many goals at once', '2. NOT SETTING POSITIVE GOALS': '2. Not setting positive goals', '3. NOT KNOWING YOUR ‘WHY’': '3. Not knowing your “why”', '4. YOU LET YOUR “EGO” GET IN THE WAY’': '4. Letting your ego get in the way', '5. NOT USING THE “RIGHT TOOLS” FOR SETTING GOALS': '5. Not using the right tools for setting goals'})
heading(116, 'Climb onto your rocket of success and fly by avoiding these 5 dumb mistakes while setting goals! 🚀', '5 goal-setting mistakes to avoid', 3, 2)
promote(115, 3, {'1. STOP USING THESE MONEY MURDERING WORDS/SENTENCES': '1. Stop using the language of poverty', '2. CHANGE HOW YOU LOOK AT MONEY / LOOK AT MONEY AS A BLESSING!': '2. Change how you look at money', '3. EXPRESS YOUR GRATITUDE / SAY YOUR THANKS TO THE UNIVERSE': '3. Express your gratitude', '4. MAKE THE RIGHT GOALS AND THE RIGHT PLANS/ACTIONS TO ACHIEVE THEM.': '4. Set the right goals and make a plan', '5. NEVER THINK OF GIVING UP! IT’S A LONG PROCESS': '5. Don’t give up: it’s a long process'})
heading(115, 'Say Good-Bye to the Poverty Mindset with these 5 Shocking Ways!', '5 ways to get out of a poverty mindset', 3, 2)

# Broken, duplicated or unclear headings and leftovers
rep(116, '<!-- wp:paragraph -->\n<p>Tip: Give a tip here or a product related to this!</p>\n<!-- /wp:paragraph -->\n\n', '')
heading(126, 'Final Worlds', 'Final Words', 2, 2)
heading(129, 'Mediation', 'Meditation', 2, 2)
heading(110, 'Is Manifesting in Abundance is Different from Manifesting in Lack?', 'Is Manifesting in Abundance Different from Manifesting in Lack?', 2, 2)
heading(110, 'Why is Not Working for You?', 'Why Is It Not Working for You?', 2, 2)
heading(101, 'How Do Habits Work?', 'What Causes Bad Habits?', 3, 3)
heading(127, 'Last Say', 'Final Thoughts', 2, 2)

# Post 137: three sections were pasted twice, one intro paragraph too; "H3:" prefixes and capitals
c = R[137]['content']
def section(c, title, nth):
    ms = [m for m in re.finditer(r'<!-- wp:heading[^>]*-->\s*<h[23][^>]*>.*?</h[23]>', c, re.S)]
    k = [x for x, m in enumerate(ms) if title in m.group(0)][nth]
    return ms[k].start(), (ms[k+1].start() if k+1 < len(ms) else len(c))
for t in ['Affirmations for Overcoming Self-Doubt', 'Affirmations for Nurturing Inner Peace', 'Affirmations for Building Self-Confidence']:
    a, b = section(c, t, 0); a2, b2 = section(c, t, 1)
    lis = lambda s: re.findall(r'“[^”]+”', s)
    assert lis(c[a:b]) == lis(c[a2:b2]), t     # same affirmations in both copies
    assert '<img' not in c[a2:b2], (t, 'has image')
    c = c[:a2] + c[b2:]
R[137]['content'] = c; log.setdefault(137, []).append('removed 3 sections that were pasted twice')
p = '<p>In 2024, amidst a world brimming'
i2 = R[137]['content'].rfind(p); s2 = R[137]['content'].rfind('<!-- wp:paragraph', 0, i2); e2 = R[137]['content'].find('<!-- /wp:paragraph -->', i2) + len('<!-- /wp:paragraph -->')
R[137]['content'] = R[137]['content'][:s2] + R[137]['content'][e2:].lstrip('\n'); log[137].append('removed repeated intro paragraph')
e = '<!-- wp:heading {"level":3} -->\n<h3 class="wp-block-heading">Understanding the Impact of Positive Affirmations</h3>\n<!-- /wp:heading -->\n\n'
rep(137, e, '')  # its only paragraph was the repeat; the picture now sits under the section above
for old, new in {'THE POWER OF AFFIRMATIONS IN FOSTERING SELF-LOVE': 'The Power of Affirmations in Fostering Self-Love', '2024’S TOP AFFIRMATIONS FOR SELF-LOVE': 'The Best Affirmations for Self-Love', 'INCORPORATING AFFIRMATIONS INTO DAILY LIFE': 'Bringing Affirmations Into Daily Life', 'THE SCIENCE BEHIND AFFIRMATIONS AND SELF-LOVE': 'The Science Behind Affirmations and Self-Love', 'EMBRACING SELF-LOVE AFFIRMATIONS IN 2024': 'Embracing Self-Love Affirmations'}.items(): heading(137, old, new, 2, 2)
for t in ['Self-Compassion and Forgiveness', 'Celebrating Personal Growth', 'Cultivating Inner Strength', 'Embracing Change and New Beginnings']: heading(137, f'H3: Affirmations for {t}', f'Affirmations for {t}', 3, 3)

# Dates that make evergreen posts look old
rep(137, 'In 2024, amidst a world', 'In a world'); rep(137, 'As we step into 2024, it’s vital', 'It’s vital'); rep(137, 'resonate with the times and our individual journeys. Here are some of the year’s most empowering', 'resonate with our individual journeys. Here are some of the most empowering'); rep(137, 'As we venture through 2024, embracing', 'Embracing')
rep(134, 'Welcome to 2024, a year ripe with potential and new opportunities. As we embark', 'Every new season is ripe with potential and new opportunities. As we embark'); rep(134, 'wish to manifest in 2024', 'wish to manifest'); rep(134, 'As we navigate through 2024, let', 'Let')
rep(133, 'Valentine’s Day 2024 isn’t', 'Valentine’s Day isn’t'); rep(133, 'Valentine’s Day 2024 is', 'Valentine’s Day is'); rep(133, 'As Valentine’s Day 2024 nears', 'As Valentine’s Day nears')
rep(130, 'Welcome to a transformative 2024, a year of potential', 'Welcome to a season of potential'); rep(130, 'desires for 2024?', 'desires for the year ahead?'); rep(130, 'Manifesting miracles in 2024 is', 'Manifesting miracles is')
rep(112, 'by December 30th, 2021,', 'by December 30th,')
rep(117, '<a href="/how-does-the-law-of-attraction-work/" rel="nofollow">', '<a href="/how-does-the-law-of-attraction-work/">'); rep(111, '<a href="/what-is-self-care-and-its-benefit/" rel="nofollow">', '<a href="/what-is-self-care-and-its-benefit/">')

# Alt text for the inline images that had none
ALT = {'da68391-2d3541': 'Person standing on a rock before a lake at sunrise', 'da59ec1-251226': 'Man with open arms standing calmly in the rain', 'dalle24-6cb482': 'Figure leaping with joy among sunflowers, birds and a rainbow', 'the-law-of-unwavering-desire': 'Man in thought beside a glowing light bulb idea', 'the-law-of-delicate-balance': 'Tightrope walker balancing above a pocket watch in the clouds', 'laptop-with-globe': 'Desk with a laptop, globe and pinned vision pictures', 'dall-c2-b7e-2023-12-18': 'Person on a mountain peak reaching toward a glowing sun', 'world-73d8a2': 'Figure holding up a golden globe ringed by symbols of dreams', 'vision-be064d': 'Vision board with travel photos and the words Embrace Your Vision With Clarity', 'pexels-pixabay-259027': 'Metal briefcase filled with stacks of dollar bills'}
for i in (137, 132, 130, 92):
    def f(m):
        t = m.group(0)
        if re.search(r'alt="[^"]+"', t): return t
        a = next(v for k, v in ALT.items() if k in t); log.setdefault(i, []).append('alt text: ' + a)
        return re.sub(r'\salt=""', f' alt="{a}"', t) if 'alt=""' in t else t.replace('<img', f'<img alt="{a}"', 1)
    R[i]['content'] = re.sub(r'<img[^>]*>', f, R[i]['content'])

# Contextual links: at most 3 per post, first plain mention only, never in headings, lists of links or existing anchors
T = [(r'369 (?:manifestation )?method', 127), (r'gratitude journal(?:ing)?', 103), (r'millionaire mindset', 98), (r'poverty mindset', 115), (r'(?:abundance mindset|mindset of abundance|scarcity mindset)', 120), (r'inspired action', 114), (r'subconscious mind', 108), (r'negative (?:self-talk|thoughts|thinking)', 119), (r'manifest(?:ing)? money', 117), (r'vision boards?', 109), (r'(?:daily|positive) affirmations', 94), (r'soulmate', 100), (r'universal laws', 126), (r'self-care', 99), (r'self-love', 124), (r'bad habits', 101), (r'morning routine', 95), (r'manifestation techniques', 136), (r'set(?:ting)? goals', 112), (r'law of attraction', 93)]
slug = {i: p['slug'] for i, p in R.items()}
added = {}
for i, p in R.items():
    c = p['content']; have = set(re.findall(r'href="(?:https://thelawofattractionapp\.com)?/([a-z0-9-]+)/"', c)); n = 0; used_par = set()
    for pat, to in T:
        if n == 3: break
        if to == i or slug[to] in have or {i, to} == {107, 126}: continue
        for m in re.finditer(r'<p[^>]*>(?:(?!</p>).)*</p>', c, re.S):
            par = m.group(0)
            if m.start() in used_par or '<a ' in par or '<img' in par or len(re.sub('<[^>]+>', '', par)) < 90: continue
            parts = re.split(r'(<[^>]+>)', par); hit = False
            for x, s in enumerate(parts):
                if s.startswith('<'): continue
                k = re.search(r'(?<![\w-])' + pat + r'(?![\w-])', s, re.I)
                if k:
                    parts[x] = s[:k.start()] + f'<a href="/{slug[to]}/">{k.group(0)}</a>' + s[k.end():]; hit = True; txt = k.group(0); break
            if hit:
                new = ''.join(parts); c = c[:m.start()] + new + c[m.end():]; n += 1; have.add(slug[to]); added.setdefault(i, []).append((txt, slug[to]))
                used_par = {u if u < m.start() else u + len(new) - len(par) for u in used_par} | {m.start()}; break
    R[i]['content'] = c

orig = {p['id']: p for p in json.load(open(sys.argv[1]))}
out = []
for i, (title, st, sd, kw, alt) in POSTS.items():
    c = R[i]['content']
    for a in ('wp:paragraph', 'wp:heading'): assert len(re.findall(f'<!-- {a}[ -]', c)) == len(re.findall(f'<!-- /{a} -->', c)), (i, a)
    assert c.count('<a ') == c.count('</a>')
    out.append(dict(id=i, md5=hashlib.md5(orig[i]['content'].encode()).hexdigest(), title=title, old_title=orig[i]['title'], seo_title=st, seo_description=sd, focus_keyword=kw, alt=alt, file=re.sub(r'[^a-z0-9]+', '-', kw.lower()).strip('-') + f'-poster-{i}.jpg', content=c if c != orig[i]['content'] else None))
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
json.dump(dict(edits=log, links=added), open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
print('posts', len(out), 'content changed', sum(1 for o in out if o['content']), 'links added', sum(map(len, added.values())), 'posts with links', len(added))
