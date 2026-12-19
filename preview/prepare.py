import pathlib, re, shutil, sys
source, dest = map(pathlib.Path, sys.argv[1:3])
dest.mkdir(parents=True, exist_ok=True)
app = dest / "app"
app.mkdir(exist_ok=True)
for path in source.iterdir():
    if path.name in ("packs", "lib", "fonts") or (path.suffix in (".js", ".css", ".webp", ".png", ".ico", ".woff2") and path.name not in ("cloud.js","config.js","sw.js")):
        if path.is_dir(): shutil.copytree(path, app / path.name, dirs_exist_ok=True)
        else: shutil.copy2(path, app / path.name)
html = (source / "index.html").read_text()
# No production client, no auth, no service-worker registration, no manifest.
for name in ("lib/supabase.js", "config.js", "cloud.js"):
    html = html.replace(f'<script src="{name}"></script>', "")
html = re.sub(r'<link[^>]*rel=["\']manifest["\'][^>]*>', "", html, flags=re.I)
html = re.sub(r'if\("serviceWorker" in navigator\)window.addEventListener\("load",\(\)=>navigator.serviceWorker.register\("sw.js"\).catch\(\(\)=>\{\}\)\);', "", html)
csp = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' https: http:; style-src 'unsafe-inline' https: http:; img-src https: http: data: blob:; media-src https: http: blob:; font-src https: http: data:; connect-src https://kevinf29.github.io/monkey-family-test/cinema/app/packs/pop-cinema-v1/v5-model.json https://kevinf29.github.io/monkey-family-test/cinema/app/packs/pop-cinema-v1/v5-mesh.bin.gz; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'"><script src="fixture.js?v=4"></script>"""
html = re.sub(r'<head\b[^>]*>', lambda m:m.group(0)+csp, html, count=1, flags=re.I)
assert 'src="cloud.js"' not in html and 'src="config.js"' not in html and 'serviceWorker.register' not in html
html = html.replace('src="pop-booster-v5.js"', 'src="pop-booster-v5.js?v=4"').replace('src="pop-cinema.js"', 'src="pop-cinema.js?v=4"').replace('src="pop.js"', 'src="pop.js?v=4"')
(app / "index.html").write_text(html)
shutil.copy2(pathlib.Path(__file__).with_name("fixture.js"), app / "fixture.js")
(dest / "index.html").write_text('''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Monkey Family — Test Pop-Culture</title><style>html,body{margin:0;background:#100820;height:100%;overflow:hidden}iframe{display:block;width:100%;height:100%;border:0}</style></head><body><iframe title="Test isolé Monkey Family" src="app/index.html?v=4" sandbox="allow-scripts" allow="autoplay"></iframe></body></html>''')
