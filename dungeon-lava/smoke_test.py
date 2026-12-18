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
 "Login loads current game": "frame.src='./game39.html'" in index,
 "Login offers guest": "id=\"guest\"" in index,
 "Account login": "'/auth/'+kind" in index,
 "Save backup": "สำรองเซฟ" in index,
 "Save restore": "นำเข้าเซฟ" in index and "JSON.parse(await file.text())" in index,
 "Backup before restore": "':backup:'" in index,
 "Restore keeps guest session": "frame.contentWindow.location.reload()" in index,
 "Remember accounts by default": "lavaRememberPreference" in index,
 "Guest periodic autosave": "frame.contentWindow.save?.(),15000" in index,
 "Session expiry preserves save": "เซสชันหมดอายุ" in index,
 "Mobile CSS linked": "nomad-final-polish.css" in index,
 "Mobile CSS safe area": "safe-area-inset-bottom" in css,
 "Dark atmosphere grade": all(x in visual for x in ["darkRender","toneMappingExposure","bg.multiplyScalar(.42)","fog.multiplyScalar(.52)"]),
 "Game content": len(game)>100000 and "id=\"sheet\"" in game,
 "Manifest installed scope": manifest.get("scope")=="./" and manifest.get("start_url")=="./",
 "Manifest icons": all((root/i["src"]).is_file() for i in manifest["icons"]),
}
for name,ok in checks.items(): print(("PASS" if ok else "FAIL")+": "+name)
raise SystemExit(0 if all(checks.values()) else 1)
