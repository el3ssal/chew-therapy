#!/usr/bin/env python3
import pathlib, re, sys
docs=pathlib.Path("docs"); errors=[]
html=(docs/"index.html").read_text(encoding="utf-8")
for ref in re.findall(r'(?:href|src)="([^"#]+)"',html):
    if ref.startswith("http"): continue
    if not (docs/ref).exists(): errors.append(f"missing {ref}")
for js in (docs/"js").glob("*.js"):
    if "innerHTML" in js.read_text(encoding="utf-8"): errors.append(f"innerHTML in {js}")
sw=(docs/"sw.js").read_text(encoding="utf-8")
for asset in re.findall(r'"([\w./-]+)"',re.split(r"ASSETS\s*=",sw)[1].split("]")[0]):
    if asset!="./" and not (docs/asset).exists(): errors.append(f"sw precache missing {asset}")
# SW cache name must change when precached assets change: hash guard file.
import hashlib
assets=["index.html","style.css","js/data.js","js/audio.js","js/main.js","manifest.webmanifest"]
digest=hashlib.sha256(b"".join((docs/a).read_bytes() for a in assets if (docs/a).exists())).hexdigest()[:12]
if digest not in sw: errors.append(f"sw CACHE name must embed asset hash {digest} (bump on asset change)")
print("ERRORS:",errors) if errors else print("site check OK")
sys.exit(1 if errors else 0)
