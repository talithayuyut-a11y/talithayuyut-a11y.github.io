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

# Mobile UI refinement: prevent horizontal overflow and improve touch interaction.
ui_tag="/* NOMAD MOBILE UI PASS 2026-12-18 */"
if ui_tag not in s:
    if "</head>" not in s: raise SystemExit("Missing document head; refusing UI edit")
    css='''<style>/* NOMAD MOBILE UI PASS 2026-12-18 */
html,body{max-width:100%;overflow-x:hidden}
#sheet,#shB{box-sizing:border-box}
#shB{min-width:0;overflow-x:hidden;overscroll-behavior-y:contain}
#shB img{max-width:100%}
#sheet button,#tabs button{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
@media(max-width:480px){#shB .cg,#shB .hg{min-width:0}#shB button{min-width:0}}
@media(prefers-reduced-motion:reduce){#sheet *,#tabs *{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style>'''
    s=s.replace("</head>",css+"\\n</head>",1)
    p.write_text(s,encoding="utf-8")
    print("Applied mobile UI refinement")
else: print("Mobile UI refinement already applied")
