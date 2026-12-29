#!/usr/bin/env python3
"""fresh.py <slug>...: writes the build time (owner's time, UTC+2) into games/test/<slug>/index.html and lets the page load the newest version by itself.
Owner, 29 Dec 00:50: "No the examples above are old": a browser keeps a page for 10 minutes. Run by the renew-*.py scripts."""
import datetime, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parents[3]
NEWLOOK = '<script id="newlook">{const U=new URL(location.href);if(!U.searchParams.has("look")){for(const [k,v] of [["look","new"],["street","new"],["sky","avenue"],["film","0"],["shot","1"],["shots","2"]])U.searchParams.set(k,v);history.replaceState(null,"",U)}}</script>'   # owner, 29 Dec 01:34: "still old": the short link showed the old drawn game
for s in sys.argv[1:]:
    p = R / 'games/test' / s / 'index.html'; h = re.sub(r'<script id="(fresh|newlook)">.*?</script>', '', p.read_text('utf8'), flags=re.S); n = datetime.datetime.now(datetime.timezone.utc); v = n.strftime('%m%d%H%M%S'); t = (n + datetime.timedelta(hours=2)).strftime('%H:%M')
    js = '<script id="fresh">{const V="%s",T="%s",U=new URL(location.href);fetch(location.pathname+"?ask="+Date.now(),{cache:"no-store",headers:{Range:"bytes=0-20000"}}).then(r=>r.body.getReader().read()).then(x=>{const m=/const V="(\\d+)"/.exec(new TextDecoder().decode(x.value));if(m&&m[1]>V&&U.searchParams.get("v")!==m[1]){U.searchParams.set("v",m[1]);location.replace(U)}}).catch(()=>{});addEventListener("DOMContentLoaded",()=>{const d=document.createElement("div");d.textContent="build "+T;d.style.cssText="position:fixed;left:50%%;bottom:1px;transform:translateX(-50%%);z-index:99999;font:600 11px/1.2 system-ui;color:#fff;background:#0009;padding:1px 6px;border-radius:5px;pointer-events:none";document.body.append(d);setTimeout(()=>d.remove(),6000)})}</script>' % (v, t)
    if s == 'nightrun-new': js = NEWLOOK + js
    m = re.search(r'<head(\s[^>]*)?>', h) or re.search(r'<meta charset="?utf-8"?>', h, re.I); p.write_text(h[:m.end()] + js + h[m.end():], 'utf8'); print(s, 'build', t)
