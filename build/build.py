import re, base64, pathlib, sys
from markdown_it import MarkdownIt
md=MarkdownIt('commonmark').enable('table')
root = pathlib.Path(__file__).resolve().parent.parent
src = root/'guide'
out_dir = root/'dist'; out_dir.mkdir(exist_ok=True)
files = sorted(src.glob('0[1-7]-*.md'))
mode = sys.argv[1] if len(sys.argv)>1 else 'web'
footer = None
toc = []; body = []
def slug(t): return re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
for f in files:
    t = f.read_text(encoding='utf-8')
    m = re.search(r'\n---\s*\n\s*<small>(.*?)</small>', t, re.S)
    if m and footer is None: footer = m.group(1)
    t = re.sub(r'\n---\s*\n\s*<small>.*?</small>\s*', '\n', t, flags=re.S)
    t = re.sub(r'\n#{2,3} Notes for the reviewer.*?(?=\n---\s*\n|\Z)', '\n', t, flags=re.S)
    t = re.sub(r'<!--.*?-->', '', t, flags=re.S)
    t = re.sub(r'\n---\s*$', '\n', t.rstrip()+'\n')
    html = md.render(t)
    def hd(m):
        lvl, txt = m.group(1), m.group(2)
        plain = re.sub('<[^>]+>','',txt)
        sid = 's-'+slug(plain)
        if lvl in '12': toc.append((lvl, sid, plain))
        return f'<h{lvl} id="{sid}">{txt}</h{lvl}>'
    html = re.sub(r'<h([1-3])>(.*?)</h\1>', hd, html)
    def img(m):
        p = src/m.group(1); ext = p.suffix[1:].replace('jpg','jpeg')
        data = base64.b64encode(p.read_bytes()).decode()
        return f'src="data:image/{ext};base64,{data}"'
    html = re.sub(r'src="(img/[^"]+)"', img, html)
    html = re.sub(r'<p>(<img [^>]*alt="([^"]*)"[^>]*/?>)</p>', r'<figure>\1<figcaption>\2</figcaption></figure>', html)
    body.append(f'<section class="chapter">{html}</section>')
tochtml = ''
for lvl,sid,txt in toc:
    tochtml += f'<li class="l{lvl}"><a href="#{sid}">{txt}</a></li>'
css = open(root/'build'/'style.css', encoding='utf-8').read()
out = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Power Testmation Quick Help Guide</title>
<meta name="claude:search" content="Power Testmation (PT8N) Quick Help Guide: getting started, first test plan, Alicia, AI agent runs, Knowledge, Playwright export, troubleshooting">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>{css}</style></head>
<body class="{mode}">
<header class="cover"><div class="kicker">Power Testmation · PT8N</div><h1 class="title">Quick Help Guide</h1>
<p class="sub">Onboarding for Power Testmation and Alicia, your AI tester, in Azure DevOps. Based on release 1.0.0.388, December 2026.</p></header>
<div class="layout"><nav class="toc"><div class="tochead">Contents</div><ol>{tochtml}</ol></nav>
<main>{''.join(body)}
<footer><small>{footer}</small></footer></main></div></body></html>'''
name = 'pt8n-quick-help-guide.html' if mode=='web' else 'print.html'
(out_dir/name).write_text(out, encoding='utf-8')
print(name, len(out)//1024, 'KB', len(toc), 'toc entries')
