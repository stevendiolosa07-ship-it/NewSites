"""Opens every page on a phone and a laptop. Fails on a crash, a missing file, garbled letters or a page wider than the screen."""
import functools, http.server, os, re, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SITE = tempfile.mkdtemp(); os.symlink(ROOT, SITE + '/NewSites')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}/NewSites/'; pages = sorted(f for f in os.listdir(ROOT) if f.endswith('.html') and not f.startswith('google')); bad = []
for f in pages:
    for h in re.findall(r'(?:href|src)="([^"#?:{}$+]+\.(?:html|js|css|webp|png|jpg|svg))["?#]', open(f'{ROOT}/{f}', encoding='utf8').read()):
        if not h.startswith(('/', '//')) and not os.path.exists(f'{ROOT}/{h}'): bad.append(f'{f}: {h} does not exist')
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((390, 844), (1366, 768)):
        for f in pages + ['portal.html?demo=1', 'crm.html?demo=1', 'work.html?demo=1']:
            c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); e = []
            pg.on('pageerror', lambda x: e.append('crash: ' + str(x)[:160])); pg.on('response', lambda r: e.append(f'{r.status} {r.url}') if r.status >= 400 and r.url.startswith(base) else None)
            pg.goto(base + f, wait_until='load', timeout=40000); pg.wait_for_timeout(700)
            try: o, t = pg.evaluate("[document.documentElement.scrollWidth-document.documentElement.clientWidth, document.body.innerText]")
            except Exception: o, t = 0, ''
            if o > 1: e.append(f'{o}px wider than the screen')
            if re.search('â€|\\[object |\\bundefined\\b|\\bNaN\\b', t): e.append('garbled text')
            bad += [f'{f} at {w}: {x}' for x in e]; c.close()
    b.close()
print('\n'.join(bad) or f'{len(pages)} pages, all fine.'); sys.exit(bool(bad))
