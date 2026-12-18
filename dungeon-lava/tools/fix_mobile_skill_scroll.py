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

# Weapon equipment visual pass: follow the animated hand rig and reflect upgrades.
weapon_tag="/* NOMAD EQUIPPED WEAPON VISUAL 2026-12-18 */"
if weapon_tag not in s:
    old="RIG.pose(v,st);v.t.position.y="
    new="""/* NOMAD EQUIPPED WEAPON VISUAL 2026-12-18 */
   if(u.side==='h'&&v.J&&v.J.weapon){
    const upgrade=(S.heroes&&S.heroes[u.i]&&S.heroes[u.i].gear)||0;
    if(!v.weaponLight){
     const glow=new THREE.PointLight(0xffca64,0,1.65,2);
     glow.position.set(0,0.06,0.13);
     v.J.weapon.add(glow);
     v.weaponLight=glow;
    }
    const tier=Math.max(0,Math.min(20,upgrade));
    v.weaponLight.color.setHex(tier>=15?0xc66aff:tier>=10?0x55ddff:tier>=5?0xffb84a:0xffdca0);
    v.weaponLight.intensity=tier>=5?Math.min(1.05,.18+tier*.038):0;
    v.weaponLight.distance=tier>=10?1.9:1.3;
   }
   RIG.pose(v,st);v.t.position.y="""
    if s.count(old)!=1: raise SystemExit("Unexpected rig pose call; refusing weapon edit")
    s=s.replace(old,new,1)
    # Keep the HTML document valid after the previous mobile CSS insertion.
    s=s.replace("</style>\\\\n</head>","</style>\\n</head>")
    p.write_text(s,encoding="utf-8")
    print("Equipped weapons now carry upgrade-dependent lighting on their hand joint")
else: print("Weapon visual pass already applied")
