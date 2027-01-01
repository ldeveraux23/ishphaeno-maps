"""Writes directory.html, the list of every page nested as the almanac nests them.
The nesting is read from each page's own breadcrumbs, and the order from the links on the page above it.
Run it after adding, renaming or moving a page: python3 build_directory.py"""
import glob, html, json, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
E = html.escape
read = lambda f: open(f, encoding='utf-8').read()
# Full-screen pages have no breadcrumbs: page -> (page above it, label)
PLACED = {'sky-map.html': ('ishphaeno.html', 'Sky map'), 'soil-map.html': ('ishphaeno.html', 'Soil map'),
          'earth-nok-sheet-music.html': ('earth-nok-music.html', 'Sheet music: Nọk songs'), 'earth-nok-quiet-thread.html': ('earth-nok-music.html', 'Sheet music: The Quiet Thread')}
GAMES = [('earth-trial-of-flame-game.html', 'Mọtènyáka: Trial of Flame ball', 'The Nok staff-and-ring sport.'),
         ('earth-irukhrikha-game.html', '‘Írukhrïkha', 'The Nok board game of Time and Rebirth.'),
         ('kanna-tuvilosa.html', 'Tuvilosa', 'The Rejfê and Lyndfe two-moons strategy game.')]
TOP = ['ishphaeno.html', 'kanna.html', 'earth.html', 'aempaera.html', 'realms.html']
kids, name, note, src = {}, {}, {}, {}
for f in sorted(glob.glob('*.html')):
    s = src[f] = read(f)
    if f in ('index.html', 'directory.html') or 'http-equiv="refresh"' in s or f in [g[0] for g in GAMES]: continue
    if f in PLACED: up, name[f] = PLACED[f]
    else:
        c = re.search(r'class="crumbs">(.*?)</div>', s, re.S)
        if not c: raise SystemExit(f'{f} has no breadcrumbs: add it to PLACED in build_directory.py')
        up = re.findall(r'href="([^"]*)"', c[1])[-1]; name[f] = html.unescape(c[1].split(' / ')[-1].strip())
    d = re.search(r'<meta name="description" content="([^"]*)"', s); d = html.unescape(d[1]).strip() if d else ''
    if d.startswith(name[f] + ': '): d = d[len(name[f]) + 2:]
    note[f] = '' if d.rstrip('.') == name[f] else d[:1].upper() + d[1:]
    kids.setdefault(up, []).append(f)
def order(up):
    body = src[up][src[up].find('<main'):]
    return sorted(kids.get(up, []), key=lambda f: (body.find(f'"{f}') < 0, body.find(f'"{f}'), name[f]))
seen = set()
def item(u, t, d='', more='', sub=''): return f'<li><div><a href="{u}">{E(t)}</a>{more}{f"<span>{E(d)}</span>" if d else ""}</div>{sub}</li>'
def tree(up):
    o = ''
    for f in order(up): seen.add(f); k = tree(f); o += item(f, name[f], note[f], sub=f'<ul>{k}</ul>' if k else '')
    return o
sec = []
def section(i, t, u, body): sec.append((i, t)); return f'<section id="{i}"><h2><a href="{u}">{E(t)}</a></h2><ul class="top">{body}</ul></section>\n'
out = ''
for f in TOP: seen.add(f); out += section(f[:-5], name[f], f, tree(f))
lost = set(name) - seen
if lost: raise SystemExit(f'not placed: {sorted(lost)}')
out += section('play', 'Play', 'index.html#play', ''.join(item(*g) for g in GAMES))
langs = json.loads(re.search(r'var LANGS=(\[.*?\]);\n', read('lang-tools/assets/shell.js'), re.S)[1]); t = ''
for l in langs:
    b = f'lang-tools/{l["id"]}/'; L = [(f'{b}{x["id"]}/index.html', x['label']) for x in l['tools']]
    for u, _ in L: assert os.path.exists(u), u
    t += item(b + 'index.html', l['name'], more=''.join(f'<a href="{u}">{E(n)}</a>' for u, n in L))
out += section('tools', 'Language tools', 'lang-tools/index.html', t)
s = src['reference.html']; s = s[:s.index('<main')]
s = re.sub(r'<title>.*?</title>', '<title>Site directory | Sekh Universe Almanac</title>', s)
s = re.sub(r'(name="description" content=")[^"]*', r'\1Every page of the almanac, nested the way the almanac is.', s).replace(' aria-current="page"', '')
CSS = '''<style>.jump{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.jump[hidden],#dl [hidden]{display:none}.jump a{font-size:14px;background:var(--chip);color:var(--ink);text-decoration:none;border-radius:99px;padding:8px 14px}
.dfind{position:sticky;top:0;z-index:2;background:var(--bg);padding:10px 0;margin:0 0 8px}.dfind label{display:block;font-weight:600;margin-bottom:4px}.dfind input{width:100%;font:inherit;min-height:46px;padding:8px 14px;border:1px solid var(--muted);border-radius:10px;background:var(--panel);color:var(--ink)}.dfind p{margin:6px 0 0;min-height:1.5em;font-size:14px;color:var(--muted)}
#dl section{scroll-margin-top:130px}#dl h2 a{text-decoration:none}#dl ul{list-style:none;margin:0;padding:0}#dl li ul{margin:0 0 6px 6px;padding-left:16px;border-left:1px solid var(--line)}
#dl li>div{display:flex;flex-wrap:wrap;gap:0 12px;align-items:baseline;padding:5px 0}#dl li>div>a{padding:3px 0}#dl li span{color:var(--muted);font-size:14.5px}#dl .top>li>div>a:first-child{font-weight:600}</style>'''
s = s.replace('<link rel="stylesheet" href="site.css">', '<link rel="stylesheet" href="site.css">' + CSS)
s += f'''<main><div class="crumbs"><a href="index.html">Home</a> / Site directory</div><h1>Site directory</h1><p class="lede">Every page of the almanac. Each page sits under the one it belongs to.</p>
<div class="dfind"><label for="df">Find a page</label><input id="df" type="search" autocomplete="off" placeholder="Name or topic"><p id="dn" role="status"></p></div>
<div class="jump" id="dj">{''.join(f'<a href="#{i}">{E(n)}</a>' for i, n in sec)}</div><div id="dl">
{out}</div><footer class="site">All rights reserved. &copy; E.N. Sinclair.</footer></main></div><script src="directory.js" defer></script><script src="search.js" defer></script></body></html>
'''
open('directory.html', 'w', encoding='utf-8').write(s); print(len(name) + len(GAMES), 'pages and', len(langs), 'languages listed')
