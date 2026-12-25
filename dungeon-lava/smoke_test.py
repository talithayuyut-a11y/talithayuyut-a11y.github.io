#!/usr/bin/env python3
"""Static smoke tests for Dungeon Lava deployment; run: python3 dungeon-lava/smoke_test.py"""
from pathlib import Path
import json
import re

root=Path(__file__).resolve().parent
index=(root/"index.html").read_text(encoding="utf-8")
game=(root/"game39.html").read_text(encoding="utf-8")
manifest=json.loads((root/"manifest.json").read_text(encoding="utf-8"))
css=(root/"nomad-final-polish.css").read_text(encoding="utf-8")
visual=(root/"visual-quality-v30.js").read_text(encoding="utf-8")
checks={
 "City models and atlas": "districts41.push(root)" in game and all((root/f).is_file() for f in ["realms41.webp","citadel41.webp"]),
 "Save backups and retry": ":beforeCloud41" in index and ":before41" in game and "addEventListener('online'" in game,
 "Background save": "addEventListener('pagehide',flush41)" in game and "document.hidden)flush41()" in game,
 "Login loads current game": re.search(r"frame\.src='\./game39\.html(\?v=\d+)?'",index) is not None,
 "Login offers guest": "id=\"guest\"" in index,
 "Account login": "'/auth/'+kind" in index,
 "Save backup": "สำรองเซฟ" in index,
 "Save restore": "นำเข้าเซฟ" in index and "JSON.parse(await file.text())" in index,
 "Backup before restore": "':backup:'" in index,
 "Restore keeps guest session": "frame.contentWindow.location.reload()" in index,
 "Remember accounts by default": "lavaRememberPreference" in index,
 "Guest periodic autosave": "setInterval(save,5000)" in game and "localStorage.setItem(SAVE,body)" in game,
 "Session expiry preserves save": "เซสชันหมดอายุ" in index,
 "Mobile CSS linked": "nomad-final-polish.css" in index,
 "Mobile CSS safe area": "safe-area-inset-bottom" in css,
 "Dark atmosphere grade": all(x in visual for x in ["darkRender","toneMappingExposure","bg.multiplyScalar(.42)","fog.multiplyScalar(.52)"]),
 "Game content": len(game)>100000 and "id=\"sheet\"" in game,
 "Manifest installed scope": manifest.get("scope")=="./" and manifest.get("start_url")=="./",
 "Manifest icons": all((root/i["src"]).is_file() for i in manifest["icons"]),
}
sw=(root/"sw.js").read_text(encoding="utf-8")
audio=json.loads((root/"audio/manifest.json").read_text(encoding="utf-8"))
files=[f"m_{k}.mp3" for k in audio["music"]]+[f"a_{k}.mp3" for k in audio["ambience"]]+[f"s_{k}.mp3" for k in audio["sfx"]]
version=re.search(r"Dungeon Lava · (V\d+(?: R\d+(?:\.\d+)?)?(?: P\d+)?)(?: TEST)?</small>",index)
frame=re.search(r"frame\.src='\./game39\.html\?v=(\d+)'",index)
cache=re.search(r"const C='(lava-[^']+)'",sw)
cache_key=("lava-"+version.group(1).lower().replace(" ","-").replace(".","")) if version else ""
def module_cached(module):
    """Verify the on-disk module and exact versioned load URL are precached."""
    source=re.search(r'src="(' + re.escape(module) + r'(?:\?v=\d+)?)"',game)
    return bool((root/module).is_file() and source and ("'"+source.group(1)+"'") in sw)

checks.update({
 "Current visual, audio and world modules present, loaded and cached offline": all(module_cached(f) for f in ["visual-quality-v30.js","visual-quality-v54.js","audio-v54.js","world-v46.js"]) and all((root/f).is_file() and f in sw for f in ["audio-v46.js","audio-v51.js","audio-v52.js"]),
 "Every audio file in the manifest exists": all((root/"audio"/f).is_file() for f in files),
 "Launcher, game title and service worker versions agree": bool(version and frame and cache and re.search(r"<title>Dungeon Lava "+re.escape(version.group(1))+r"(?: TEST)? ·",game) and cache.group(1) in (cache_key,cache_key+"-test") and ("game39.html?v="+frame.group(1)) in sw),
 "V49 outfits, UR banner and fixed 500 gold": all(x in game for x in ["DUNGEON_LAVA_V49_ART","DUNGEON_LAVA_V49_UR","const UR_GOLD49=500"]),
 "One fixed summon price": game.count("SUMMON_GOLD=500")==1 and "Math.pow(1.13" not in game,
})
for name,ok in checks.items(): print(("PASS" if ok else "FAIL")+": "+name)
raise SystemExit(0 if all(checks.values()) else 1)
