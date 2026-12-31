"""Markdown article -> WordPress blocks. Run: python3 build_article.py manifest-on-paper.md out.html"""
import sys, re, html
def inline(t):
    t = html.escape(t, quote=False).replace("'", '’')
    t = re.sub(r'"([^"]*)"', r'“\1”', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', lambda m: f'<a href="{m[2]}">{m[1]}</a>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    return re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)', r'<em>\1</em>', t)
para = lambda t: f'<!-- wp:paragraph -->\n<p>{inline(t)}</p>\n<!-- /wp:paragraph -->'
def block(b):
    if b.startswith('['+'IMG'): return b.strip('[]').join(['{{', '}}'])
    if m := re.match(r'(#{2,3}) (.+)$', b):
        n = len(m[1]); return f'<!-- wp:heading{"" if n == 2 else " {\"level\":3}"} -->\n<h{n} class="wp-block-heading">{inline(m[2])}</h{n}>\n<!-- /wp:heading -->'
    L = b.split('\n')
    if all(l.startswith('- ') for l in L):
        return '<!-- wp:list -->\n<ul class="wp-block-list">' + '\n\n'.join(f'<!-- wp:list-item -->\n<li>{inline(l[2:])}</li>\n<!-- /wp:list-item -->' for l in L) + '</ul>\n<!-- /wp:list -->'
    if L[0].startswith('|'):
        rows = [[inline(c.strip()) for c in l.strip('|').split('|')] for l in L]
        tr = lambda r, t: '<tr>' + ''.join(f'<{t}>{c}</{t}>' for c in r) + '</tr>'
        return '<!-- wp:table {"hasFixedLayout":false} -->\n<figure class="wp-block-table"><table><thead>' + tr(rows[0], 'th') + '</thead><tbody>' + ''.join(tr(r, 'td') for r in rows[2:]) + '</tbody></table></figure>\n<!-- /wp:table -->'
    return para(' '.join(L))
src = open(sys.argv[1]).read(); out = []
for part in re.split(r'(:::\w+\n.*?\n:::)', src, flags=re.S):
    if m := re.match(r':::(\w+)\n(.*?)\n:::', part, re.S):
        out.append(f'<!-- wp:group {{"className":"is-style-callout-{m[1]}","layout":{{"type":"constrained"}}}} -->\n<div class="wp-block-group is-style-callout-{m[1]}">' + '\n\n'.join(para(x) for x in m[2].split('\n\n')) + '</div>\n<!-- /wp:group -->')
    else: out += [block(b.strip()) for b in part.split('\n\n') if b.strip()]
open(sys.argv[2], 'w').write('\n\n'.join(out))
