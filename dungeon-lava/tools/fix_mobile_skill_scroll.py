from pathlib import Path
p=Path("dungeon-lava/index.html")
s=p.read_text(encoding="utf-8")
tag="/* NOMAD BUGFIX 2026-12-18 */"
if tag not in s:
    old="const v29Render=render;render=function(){const B=$('#shB'),top=B.scrollTop;v29Render();"
    new="const v29Render=render;render=function(){const B=$('#shB'),top=B.scrollTop,oldX=window.scrollX,oldY=window.scrollY;v29Render();"
    if s.count(old)!=1: raise SystemExit("Unexpected render function: refusing unsafe edit")
    s=s.replace(old,new,1)
    old2="if(TAB==='hero'||TAB==='bag')B.scrollTop=top;\n};"
    new2="if(TAB==='hero'||TAB==='bag'){B.scrollTop=top;requestAnimationFrame(()=>{if(TAB==='hero'||TAB==='bag')B.scrollTop=top;if(window.scrollX!==oldX||window.scrollY!==oldY)window.scrollTo(oldX,oldY);});}\n};"
    if s.count(old2)!=1: raise SystemExit("Unexpected scroll restoration: refusing unsafe edit")
    s=s.replace(old2,new2,1)
    s=s.replace("</head>",'<style>'+tag+'\n#sheet .body{overflow-anchor:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#sheet button{touch-action:manipulation}</style>\n</head>',1)
    p.write_text(s,encoding="utf-8")
    print("Patched mobile upgrade panel")
else: print("Already patched")

# Trigger automated guarded repair after workflow installation.
