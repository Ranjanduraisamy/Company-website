# Usage: start `npx vite --port 5199`, then `python3 tools/render/run.py` (needs Playwright).
import base64, pathlib
from playwright.sync_api import sync_playwright
out = pathlib.Path('public/images/renders')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page()
    pg.on('pageerror', lambda e: print(e))
    pg.goto('http://localhost:5199/tools/render/index.html')
    pg.wait_for_function('() => !!window.render')
    for n in ['hero', 'storage', 'office', 'truck', 'van', 'custom', 'fabrication', 'structure', 'materials', 'casting']:
        data = pg.evaluate('n => window.render(n)', n)
        (out / f'{n}.webp').write_bytes(base64.b64decode(data.split(',')[1]))
        print(n)
