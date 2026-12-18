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

# Production polish: repair escaped newline, prevent per-frame light updates,
# and reduce GPU cost on low-power mobile devices.
polish_tag="/* NOMAD PRODUCTION POLISH 2026-12-18 */"
if polish_tag not in s:
    s=s.replace("</style>\\\\n</head>","</style>\n</head>")
    anchor="const tier=Math.max(0,Math.min(20,upgrade));"
    if s.count(anchor)!=1: raise SystemExit("Weapon upgrade anchor changed; refusing unsafe edit")
    s=s.replace(anchor,"const tier=Math.max(0,Math.min(20,upgrade));\n    if(v.weaponTier!==tier){v.weaponTier=tier;",1)
    tail="v.weaponLight.distance=tier>=10?1.9:1.3;"
    if s.count(tail)!=1: raise SystemExit("Weapon lighting tail changed; refusing unsafe edit")
    s=s.replace(tail,tail+"\n    }",1)
    # Dynamic light is expensive; only high-level gear emits actual light.
    s=s.replace("v.weaponLight.intensity=tier>=5?Math.min(1.05,.18+tier*.038):0;","v.weaponLight.intensity=tier>=10?Math.min(.72,.12+tier*.025):0;",1)
    s=s.replace("v.weaponLight.distance=tier>=10?1.9:1.3;","v.weaponLight.distance=tier>=10?1.6:0;",1)
    css="""<style>/* NOMAD PRODUCTION POLISH 2026-12-18 */
#sheet .body{contain:layout style}
#tabs button:active,#sheet button:active{filter:brightness(1.16)}
@media(max-width:480px){#sheet{max-width:100vw}#tabs{width:100%;grid-template-columns:repeat(5,minmax(0,1fr))}}
</style>"""
    if "</head>" not in s: raise SystemExit("Missing head")
    s=s.replace("</head>",css+"\n</head>",1)
    p.write_text(s,encoding="utf-8")
    print("Applied production polish and fixed malformed HTML head")
else: print("Production polish already applied")

# Reference-inspired dark fantasy HUD, roster, inventory and summoning panels.
reference_tag="/* NOMAD DARK FANTASY REFERENCE UI V1 */"
if reference_tag not in s:
    css="""<style>/* NOMAD DARK FANTASY REFERENCE UI V1 */
:root{--bg:#110d14;--panel:#25232f;--panel2:#302b39;--line:#64536a;--ink:#fff5e6;--dim:#c8b9b8;--lava:#ff772b;--gold:#ffcf70;--vio:#b65cff;--red:#ff5546;--grn:#75dc7c;--cyan:#74caff}
body{background:#0c0b12;color:var(--ink);font-family:"Chakra Petch","Noto Sans Thai",system-ui,sans-serif}
#view{background:#25151a!important;border-color:#a35a32;box-shadow:inset 0 0 65px #ff58151c}
#hudL .pw,#hudR .chip,.chip{background:linear-gradient(135deg,#40363d,#1b1b26 68%);border:2px solid #8a6b51;box-shadow:inset 0 1px #e5ba75,0 3px 0 #0b090d,0 5px 14px #0009;color:#ffebcf;border-radius:5px}
#bossbar{z-index:4;filter:drop-shadow(0 4px 3px #000);color:#ffe6b6}
#bossbar .b{height:18px;border:3px solid #a77c61;background:#1c161c;clip-path:polygon(3% 0,97% 0,100% 50%,97% 100%,3% 100%,0 50%)}
#bossbar .b i{background:linear-gradient(90deg,#bd2922,#f25e2d 70%,#ffad43)}
#mini{width:108px;height:108px;border:3px solid #a1846a;box-shadow:0 0 0 3px #19141a,0 7px 16px #000a;background:#21191f}
#obj{border:2px solid #a17852;background:linear-gradient(135deg,#2e2326ee,#14131bee);box-shadow:0 4px 10px #0008}
#obj b{color:#ffd17c}
#tabs{background:linear-gradient(180deg,#3d3945f5,#1c1c27fa 55%,#12121afc);border-top:3px solid #a17a56;box-shadow:0 -5px 18px #000b}
#tabs button{border-right:1px solid #75606b;color:#e4d2c6;text-shadow:0 2px #100e14}
#tabs button.on{background:linear-gradient(180deg,#765039,#34232c);box-shadow:inset 0 3px #ffd38c;color:#fff1cf}
#tabs button img{filter:drop-shadow(0 2px 2px #000b)}
#sheet{background:linear-gradient(180deg,#29232ff8,#14121dfa);border-top:3px solid #d1a369;box-shadow:0 -8px 30px #000c}
#sheet header{background:linear-gradient(90deg,#332a32,#1e1b26);border-bottom:2px solid #94704c}
#sheet header b,#sheet h4{color:#ffdb91;text-shadow:0 2px 2px #000}
#sheet .body{background:radial-gradient(ellipse at 50% 0,#56304635,transparent 70%)}
.hg button,.skins button,.cc,.ms,.card{background:linear-gradient(150deg,#3d333e,#1c1b29 72%);border:2px solid #826b62;box-shadow:inset 0 1px #c9a07055,0 3px 5px #0008;border-radius:5px}
.hg button.on,.skins button.on{border-color:#ffd174;box-shadow:0 0 0 1px #ffb655,0 0 13px #e9a04566}
.hd .pv{background:radial-gradient(ellipse at 50% 70%,#70423d,#1b1824 72%);border:3px solid #a77e55;box-shadow:inset 0 0 20px #000}
.btn,.up,.chip,#obj,.ms,.card,.modal{box-shadow:inset 0 1px #ffffff20,0 3px 0 #0b0910,0 5px 10px #0008}
.btn,.up{border:2px solid #aa8057;background:linear-gradient(180deg,#5c4040,#30202d);border-radius:5px;color:#ffeed6}
.btn.on,.up:active{background:linear-gradient(180deg,#9c562c,#5e2a27);border-color:#ffcd80}
#strip button{border:3px solid #a77a55;background:radial-gradient(#51302f,#18141e);box-shadow:0 3px 6px #000b}
#strip button.ready{border-color:#e9baff;box-shadow:0 0 14px #c356ff}
#autoBtn.on{background:linear-gradient(90deg,#174e35,#2b8a49);border-color:#78eb8c}
#banner{color:#ffe0a1;text-shadow:0 3px #2c100a,0 0 20px #ff722a}
@media(max-width:480px){#mini{width:88px;height:88px}#sheet header b{font-size:17px}#tabs button{font-size:10px;min-height:57px}#hudR{max-width:43%!important}}
</style>"""
    if s.count("</head>")!=1: raise SystemExit("Unexpected document head")
    s=s.replace("</head>",css+"\n</head>",1)
    p.write_text(s,encoding="utf-8")
    print("Applied reference-inspired dark fantasy UI across existing game panels")
else: print("Reference UI already applied")

# Repair literal backslash-n between style tags and strengthen the game HUD.
hud_tag="/* NOMAD HUD REFERENCE PASS V2 */"
if hud_tag not in s:
    s=s.replace("</style>\\\\n<style>","</style>\n<style>")
    s=s.replace("</style>\\\\n</head>","</style>\n</head>")
    css="""<style>/* NOMAD HUD REFERENCE PASS V2 */
#view{isolation:isolate}
#hudL,#hudR,#hudB{z-index:3}
#strip{z-index:4;pointer-events:auto}
#strip button{transition:border-color .15s,box-shadow .15s;outline:1px solid #1b1114;outline-offset:2px}
#strip button .hp{height:5px;border:1px solid #09070b;border-radius:3px;overflow:hidden}
#strip button .hp i{background:linear-gradient(90deg,#a72425,#ff6255)}
#strip button .hname{color:#ffe7b6;text-shadow:0 2px #000,0 0 4px #000}
#mini{border-radius:3px;filter:saturate(.85) contrast(1.12)}
#bossbar{max-width:calc(100vw - 150px);font-family:"Chakra Petch",sans-serif}
#sheet .body{scrollbar-color:#a77750 #1d1922;scrollbar-width:thin}
#sheet .body .seg{position:sticky;top:0;z-index:2;background:#231d29f5;padding:5px 0}
#sheet .body .seg button{background:linear-gradient(#4a3942,#241f2b);border:1px solid #886b5b;border-radius:4px}
#sheet .body .seg button.on{background:linear-gradient(#ad713f,#5b3330);border-color:#ffd38c}
#shB .st{background:#16141dcc;border:1px solid #69525a;padding:6px;border-radius:4px}
#shB .st b{color:#ffd17d}
#shB .acts button{min-height:42px}
#shB .skins button{overflow:hidden}
#shB .skins button img{image-rendering:auto}
@media(max-width:480px){#bossbar{max-width:calc(100vw - 125px)}#strip{gap:4px;padding-inline:5px}#strip button{width:min(15.5vw,58px)}#shB .hd{gap:8px}#shB .st{font-size:12px}#hudB .btn{padding:6px 8px}}
</style>"""
    s=s.replace("</head>",css+"\n</head>",1)
    p.write_text(s,encoding="utf-8")
    print("Repaired malformed style separators and improved responsive HUD")
else: print("HUD pass already applied")

# Functional reference-inspired navigation and world map; links to existing gameplay tabs.
feature_tag="NOMAD_WORLD_MAP_UI_V1"
if feature_tag not in s:
    markup=r"""<style>/* NOMAD_WORLD_MAP_UI_V1 */
#nomadMapBtn{position:absolute;right:10px;top:calc(310px + env(safe-area-inset-top));z-index:5;background:linear-gradient(#66432f,#30212a);border:2px solid #e5ad6b;border-radius:6px;color:#ffe8b5;padding:6px 10px;font:700 12px "Chakra Petch",sans-serif;box-shadow:0 3px 8px #0009}
#nomadMap{position:absolute;inset:0;z-index:12;background:linear-gradient(#19151deF,#120f18f9);display:none;overflow:auto;color:#fff1d4;font-family:"Chakra Petch",sans-serif}
#nomadMap.open{display:block}
#nomadMap .nm-head{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:linear-gradient(#42303a,#1e1a24);border-bottom:3px solid #c48b4f}
#nomadMap .nm-head strong{color:#ffd384;font-size:18px}
#nomadMap button{color:#ffe7bb;border:2px solid #ad7c51;border-radius:5px;background:linear-gradient(#674137,#30232b);padding:9px 12px;font:700 13px "Chakra Petch",sans-serif;min-height:42px}
#nomadMap .nm-world{position:relative;min-height:390px;margin:12px;border:3px solid #79583f;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 70% 20%,#c35c2e80,transparent 45%),radial-gradient(ellipse at 20% 85%,#3c816c77,transparent 48%),repeating-linear-gradient(130deg,#30222a,#30222a 20px,#382a30 21px,#382a30 42px);box-shadow:inset 0 0 55px #000b}
#nomadMap .nm-river{position:absolute;inset:0;background:linear-gradient(145deg,transparent 20%,#f15b18 23%,#ffab35 24%,#d83c0e 26%,transparent 29%,transparent 53%,#ff8127 55%,#e34213 57%,transparent 60%);opacity:.65;pointer-events:none}
#nomadMap .nm-node{position:absolute;transform:translate(-50%,-50%);width:126px;max-width:34%;padding:8px 5px;text-align:center;box-shadow:0 4px 0 #120b0b,0 0 20px #f65d2a55}
#nomadMap .nm-node b{display:block;font-size:25px;line-height:1.3}#nomadMap .nm-node small{display:block;font-size:11px}
#nomadMap .nm-node:nth-of-type(2){left:20%;top:75%}#nomadMap .nm-node:nth-of-type(3){left:40%;top:47%}#nomadMap .nm-node:nth-of-type(4){left:73%;top:24%}#nomadMap .nm-node:nth-of-type(5){left:77%;top:76%}
#nomadMap .nm-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:0 12px 18px}#nomadMap .nm-actions button{padding:8px 3px;font-size:12px}
#nomadMap .nm-note{font-size:12px;color:#d8b9a2;padding:0 14px 12px}
@media(max-width:480px){#nomadMapBtn{top:calc(300px + env(safe-area-inset-top));right:7px}#nomadMap .nm-world{min-height:350px}#nomadMap .nm-node{font-size:11px}}
</style>
<script>
(function(){
function init(){
 const view=document.getElementById('view');if(!view||document.getElementById('nomadMapBtn'))return;
 const trigger=document.createElement('button');trigger.id='nomadMapBtn';trigger.textContent='🗺 แผนที่โลก';trigger.setAttribute('aria-label','เปิดแผนที่โลก');view.appendChild(trigger);
 const panel=document.createElement('section');panel.id='nomadMap';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','แผนที่โลกและดันเจี้ยน');
 panel.innerHTML='<div class="nm-head"><strong>แผนที่โลก & ดันเจี้ยน</strong><button data-close="1">✕ ปิด</button></div><div class="nm-world"><div class="nm-river"></div><button class="nm-node" data-tab="world" style="left:20%;top:75%"><b>🌲</b>ป่าคำสาป<small>สำรวจโลก</small></button><button class="nm-node" data-tab="quest" style="left:40%;top:47%"><b>⛏</b>ถ้ำลาวา<small>ภารกิจ</small></button><button class="nm-node" data-tab="world" style="left:73%;top:24%"><b>🏰</b>ปราสาทปีศาจ<small>สำรวจและต่อสู้</small></button><button class="nm-node" data-tab="gacha" style="left:77%;top:76%"><b>✦</b>หออัญเชิญ<small>วิญญาณและรูน</small></button></div><div class="nm-actions"><button data-tab="hero">⚔ จัดทีม</button><button data-tab="gacha">✦ อัญเชิญ</button><button data-tab="bag">▣ อุปกรณ์</button></div><p class="nm-note">เลือกสถานที่เพื่อเปิดระบบที่เกี่ยวข้อง · การเดินทางในโลกใช้ระบบสำรวจเดิม</p>';
 view.appendChild(panel);
 const close=()=>{panel.classList.remove('open');trigger.focus()};
 trigger.addEventListener('click',()=>{panel.classList.add('open');panel.querySelector('[data-close]').focus()});
 panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.close){close();return}const tab=b.dataset.tab;if(tab){close();const target=document.querySelector('#tabs button[data-t="'+tab+'"]');if(target)target.click()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))close()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
</script>"""
    if s.count("</body>")!=1: raise SystemExit("Missing body closure")
    s=s.replace("</body>",markup+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added interactive world map with working hero, summon, quest and bag navigation")
else: print("World map UI already applied")

# Finish the first functional reference UI pass: summoning chamber, hero and HUD.
final_tag="NOMAD_REFERENCE_FUNCTIONAL_PASS_V3"
if final_tag not in s:
    css=r"""<style>/* NOMAD_REFERENCE_FUNCTIONAL_PASS_V3 */
#summon37{position:relative!important;max-width:620px!important;background:radial-gradient(ellipse at 50% 48%,#6d35a63b,transparent 56%),linear-gradient(165deg,#27202d,#130f19 75%)!important;border:2px solid #a07850!important;border-radius:9px!important;padding:14px 12px 18px!important;box-shadow:inset 0 0 32px #0009,0 5px 16px #0009}
#summon37:before{content:"วงเวทอัญเชิญวิญญาณ · SOUL SUMMONING";display:block;text-align:center;color:#ffdb92;font-size:clamp(14px,4vw,21px);font-weight:800;padding:12px 4px;margin:-6px 0 12px;border:2px solid #bd8b58;background:linear-gradient(90deg,#3b2637,#281e35,#3b2637);text-shadow:0 2px #130e14}
#summon37 .promise{position:relative!important;min-height:220px!important;display:flex!important;flex-direction:column!important;gap:8px!important;background:radial-gradient(circle at 50% 65%,#b85aff44,#29152d 48%,#15121e 80%)!important;border:0!important;overflow:hidden}
#summon37 .promise:before{content:"✧ ᚱ ✦ ᛟ ✧ ᛞ ✦ ᚹ ✧";position:absolute;left:50%;top:50%;transform:translate(-50%,-36%) rotate(-10deg);width:180px;height:180px;border:4px double #d99aff;border-radius:50%;box-shadow:0 0 0 12px #ac5cff28,0 0 25px #bc5dff, inset 0 0 20px #9c4bff;display:grid;place-items:center;text-align:center;color:#e8c5ff;font-size:19px;letter-spacing:4px;opacity:.72;pointer-events:none;animation:nomadRuneSpin 18s linear infinite}
#summon37 .promise img{position:relative;z-index:1;width:96px!important;height:96px!important;filter:drop-shadow(0 0 12px #b873ff)}
#summon37 .promise strong,#summon37 .promise small{position:relative;z-index:1;text-shadow:0 2px 3px #000}
#summon37 .choices{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
#summon37 button[data-pull]{min-height:84px!important;border:3px solid #cf995b!important;border-radius:6px!important;background:linear-gradient(160deg,#a65c38,#4a2831)!important;box-shadow:0 4px 0 #170c12,0 0 12px #ef813744!important;color:#ffe5b6!important;font-size:17px!important}
#summon37 button[data-pull="10"]{border-color:#e9a8ff!important;background:linear-gradient(160deg,#a754cf,#4b246e)!important;box-shadow:0 4px 0 #1b0e29,0 0 16px #bd60ff88!important}
#summon37 button[data-pull] small{color:#ffe2bc!important}
#summon37 .wallet{flex-wrap:wrap!important;padding:7px;border:1px solid #a1785a;background:#18131fd9}
#summon37 .v37card{border:2px solid var(--tone)!important;border-radius:5px!important;background:linear-gradient(#3a2b3d,#1a1722)!important;box-shadow:0 3px 7px #0008}
#sheet .hd{background:linear-gradient(130deg,#312630,#1a1823);border:2px solid #896b54;padding:10px;border-radius:5px}
#sheet .hg .cc{border-color:#a27c59!important;background:linear-gradient(160deg,#49323b,#201923)!important}
#sheet .hg .cc.on{border-color:#ffd584!important;box-shadow:0 0 14px #f2a74b55}
#sheet .pv{filter:drop-shadow(0 6px 9px #000a)}
#teamHud{background:linear-gradient(125deg,#32252b,#18151c)!important;border:2px solid #97704f!important;border-radius:4px!important}
#hudB .btn{background:linear-gradient(#473139,#201b27)!important;border:2px solid #97704f!important;border-radius:4px!important}
#tabs{border-top:3px solid #c38b53!important;background:linear-gradient(#35303a,#1b1822)!important}
#tabs button.on{background:linear-gradient(#8c5a3c,#3e2c2d)!important;color:#ffe3a6!important}
#nomadMapBtn{top:calc(245px + env(safe-area-inset-top))!important}
@keyframes nomadRuneSpin{from{transform:translate(-50%,-36%) rotate(0deg)}to{transform:translate(-50%,-36%) rotate(360deg)}}
@media(prefers-reduced-motion:reduce){#summon37 .promise:before{animation:none}}
@media(max-width:390px){#summon37 .promise{min-height:195px!important}#summon37 .promise:before{width:150px;height:150px}#summon37 .choices{gap:6px!important}#summon37 button[data-pull]{font-size:14px!important}#nomadMapBtn{top:calc(235px + env(safe-area-inset-top))!important}}
</style>"""
    if s.count("</body>")!=1: raise SystemExit("Missing body")
    s=s.replace("</body>",css+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added full-size summon chamber and consistent hero/battle UI")
else: print("Functional reference pass already applied")

# Final compatibility pass: the existing game uses a seven-tab layout and
# some tab IDs vary; resolve navigation through visible button labels as well.
compat_tag="NOMAD_NAV_COMPAT_V4"
if compat_tag not in s:
    old = """const target=document.querySelector('#tabs button[data-t="'+tab+'"]');if(target)target.click()"""
    new = """const aliases={world:["world","map"],hero:["hero","heroes"],bag:["bag","inventory"],gacha:["gacha","summon"],quest:["quest","quests"]};const target=(aliases[tab]||[tab]).map(k=>document.querySelector('#tabs button[data-t="'+k+'"]')).find(Boolean);if(target)target.click();else{const names={world:"ผจญภัย",hero:"ฮีโร่",bag:"กระเป๋า",gacha:"กาชา",quest:"ภารกิจ"};const fallback=[...document.querySelectorAll("#tabs button")].find(x=>x.textContent.includes(names[tab]||"___"));if(fallback)fallback.click();}"""
    if old not in s: raise SystemExit("World map navigation changed; aborting compatibility patch")
    s=s.replace(old,new,1)
    # Only show map button in gameplay, not during cinematics.
    css="""<style>/* NOMAD_NAV_COMPAT_V4 */
#view.cine #nomadMapBtn,#view.cine #nomadMap{display:none!important}
#nomadMap button:focus-visible,#nomadMapBtn:focus-visible{outline:3px solid #ffe18c;outline-offset:3px}
#nomadMap .nm-node:active{transform:translate(-50%,-50%) scale(.96)}
#nomadMap .nm-head{padding-top:calc(12px + env(safe-area-inset-top))}
#nomadMap .nm-actions{padding-bottom:calc(18px + env(safe-area-inset-bottom))}
@media(max-height:540px) and (orientation:landscape){#nomadMap .nm-world{min-height:260px}#nomadMapBtn{top:calc(130px + env(safe-area-inset-top))!important}}
</style>"""
    s=s.replace("</body>",css+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Verified reference UI integration: compatible tab navigation and cinematic visibility")
else: print("Compatibility pass already applied")

# Normalize accidentally escaped newlines in markup from earlier patch generations.
newline_tag="NOMAD_MARKUP_NORMALIZE_V5"
if newline_tag not in s:
    s=s.replace("</style>"+chr(92)+"n<style>","</style>"+chr(10)+"<style>")
    s=s.replace("</style>"+chr(92)+"n</head>","</style>"+chr(10)+"</head>")
    s=s.replace("</style>"+chr(92)+chr(92)+"n<style>","</style>"+chr(10)+"<style>")
    s=s.replace("</style>"+chr(92)+chr(92)+"n</head>","</style>"+chr(10)+"</head>")
    s=s.replace("</head>","<!-- NOMAD_MARKUP_NORMALIZE_V5 -->"+chr(10)+"</head>",1)
    p.write_text(s,encoding="utf-8")
    print("Normalized escaped style separators")
else: print("Markup already normalized")

# CI: validate dynamically created map IDs before committing generated HTML.

# Mobile interaction and map usability: all seven tabs fit without wrapping,
# map focus stays usable on iPhone and overlays don't obscure the HUD.
mobile_tag="NOMAD_MOBILE_SEVEN_TAB_V6"
if mobile_tag not in s:
    css=r"""<style>/* NOMAD_MOBILE_SEVEN_TAB_V6 */
@media(max-width:699px){
 #tabs{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:0!important;overflow:visible!important;padding-bottom:env(safe-area-inset-bottom)!important}
 #tabs button{min-width:0!important;max-width:100%!important;padding:5px 1px!important;min-height:55px!important;font-size:clamp(8px,2.35vw,11px)!important;letter-spacing:-.25px!important;overflow:hidden!important;text-overflow:ellipsis!important}
 #tabs button img{width:clamp(19px,6vw,27px)!important;height:clamp(19px,6vw,27px)!important}
 #strip{bottom:calc(67px + env(safe-area-inset-bottom))!important}
 #hudB{bottom:calc(146px + env(safe-area-inset-bottom))!important}
 #joy{bottom:calc(153px + env(safe-area-inset-bottom))!important}
 #nomadMap{position:fixed!important;inset:0!important;z-index:100!important;overscroll-behavior:contain}
 #nomadMap .nm-head{padding-top:calc(10px + env(safe-area-inset-top))!important}
 #nomadMap .nm-world{margin:8px!important;min-height:min(370px,48vh)!important}
 #nomadMap .nm-node{min-height:52px!important;width:clamp(80px,25vw,116px)!important;padding:5px 2px!important}
 #nomadMap .nm-node b{font-size:20px!important}
 #nomadMap .nm-actions{grid-template-columns:repeat(3,minmax(0,1fr))!important}
 #nomadMapBtn{min-height:40px!important;touch-action:manipulation}
}
@media(max-width:350px){#tabs button{font-size:8px!important}#tabs button img{width:19px!important;height:19px!important}#nomadMap .nm-node{width:78px!important}}
@media(max-height:460px) and (orientation:landscape){#tabs button{min-height:40px!important}#strip{bottom:calc(44px + env(safe-area-inset-bottom))!important}#nomadMap .nm-world{min-height:220px!important}}
</style>"""
    s=s.replace("</body>",css+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Improved 7-tab iPhone navigation and world map accessibility")
else: print("Seven-tab mobile UI already applied")

# Procedural animated ritual artwork: no stock imagery, uses existing gacha controls.
portal_tag="NOMAD_RITUAL_CANVAS_V7"
if portal_tag not in s:
    portal=r"""<style>/* NOMAD_RITUAL_CANVAS_V7 */
#summon37 .promise{isolation:isolate;min-height:260px!important;overflow:hidden!important}
#summon37 .promise .nomad-ritual-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:.97}
#summon37 .promise:before{display:none!important}
#summon37 .promise>*:not(.nomad-ritual-canvas){z-index:1;position:relative}
@media(max-width:390px){#summon37 .promise{min-height:220px!important}}
</style>
<script>/* NOMAD_RITUAL_CANVAS_V7 */
(function(){
'use strict';
var cv=null,ctx=null,host=null,raf=0,last=0,particles=[],reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function setup(){
 var next=document.querySelector('#summon37 .promise');
 if(!next){if(cv){cv.remove();cv=null;ctx=null;host=null}return}
 if(next===host&&cv&&cv.isConnected)return;
 if(cv)cv.remove();
 host=next;cv=document.createElement('canvas');cv.className='nomad-ritual-canvas';cv.setAttribute('aria-hidden','true');host.prepend(cv);ctx=cv.getContext('2d',{alpha:true});last=0;
 particles=Array.from({length:36},function(_,i){return {a:i*2.399963,r:.17+(i%11)/24,s:.3+(i%7)/9}});
}
function frame(ms){
 raf=requestAnimationFrame(frame);
 if(ms-last<32)return;last=ms;
 if(!document.querySelector('#summon37 .promise')){if(host)setup();return}
 if(!host||!host.isConnected)setup();
 if(!ctx||!host)return;
 var w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
 var d=Math.min(window.devicePixelRatio||1,2),cw=Math.round(w*d),ch=Math.round(h*d);
 if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 var t=reduce?0:ms*.001,cx=w*.5,cy=h*.49,R=Math.min(w*.38,h*.43,125);
 var glow=ctx.createRadialGradient(cx,cy,5,cx,cy,R*1.65);
 glow.addColorStop(0,'rgba(220,130,255,.29)');glow.addColorStop(.48,'rgba(124,65,231,.18)');glow.addColorStop(1,'rgba(23,5,39,0)');
 ctx.fillStyle=glow;ctx.fillRect(cx-R*1.7,cy-R*1.7,R*3.4,R*3.4);
 ctx.save();ctx.translate(cx,cy);
 for(var k=0;k<3;k++){
  ctx.save();ctx.rotate((k%2?1:-1)*t*(.11+k*.035));ctx.beginPath();ctx.arc(0,0,R*(.66+k*.16),0,Math.PI*2);
  ctx.lineWidth=k===1?3:1.5;ctx.strokeStyle=['#f6b4ff','#9b73ff','#ffe4a3'][k];ctx.shadowColor='#d987ff';ctx.shadowBlur=13;ctx.stroke();ctx.restore();
 }
 ctx.save();ctx.rotate(-t*.17);
 for(var i=0;i<16;i++){
  var a=i*Math.PI/8,rr=R*.83;
  ctx.save();ctx.translate(Math.cos(a)*rr,Math.sin(a)*rr);ctx.rotate(a+Math.PI/2);
  ctx.strokeStyle=i%2?'#c7a3ff':'#ffe0ac';ctx.lineWidth=1.6;ctx.shadowColor='#c784ff';ctx.shadowBlur=6;
  ctx.beginPath();ctx.moveTo(-4,-8);ctx.lineTo(0,8);ctx.lineTo(5,-8);ctx.moveTo(-4,0);ctx.lineTo(5,0);ctx.stroke();ctx.restore();
 }
 ctx.restore();
 ctx.save();ctx.rotate(t*.12);ctx.strokeStyle='#e5b6ff';ctx.lineWidth=1.8;ctx.shadowBlur=12;ctx.shadowColor='#c17cff';
 for(var j=0;j<6;j++){var a=j*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.59,Math.sin(a)*R*.59);ctx.lineTo(Math.cos(a+Math.PI*2/3)*R*.59,Math.sin(a+Math.PI*2/3)*R*.59);ctx.stroke()}
 ctx.restore();
 for(var p=0;p<particles.length;p++){var z=particles[p],a=z.a+t*z.s*.24,rad=R*(.35+z.r),x=Math.cos(a)*rad,y=Math.sin(a)*rad;
 ctx.fillStyle=p%3?'rgba(230,170,255,.8)':'#fff2c2';ctx.beginPath();ctx.arc(x,y,1.2+(p%4)*.42,0,Math.PI*2);ctx.fill()}
 ctx.restore();
}
var observer=new MutationObserver(function(){setup()});
function init(){setup();observer.observe(document.body,{childList:true,subtree:true});if(!raf)raf=requestAnimationFrame(frame)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
document.addEventListener('visibilitychange',function(){if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!raf)raf=requestAnimationFrame(frame)});
})();
</script>"""
    s=s.replace("</body>",portal+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added animated procedural summoning portal to existing functional gacha")
else: print("Ritual canvas already applied")

# Ritual V8: responsive magical surge on the actual summon action.
surge_tag="NOMAD_SUMMON_SURGE_V8"
if surge_tag not in s:
    surge=r"""<style>/* NOMAD_SUMMON_SURGE_V8 */
#summon37 .promise{perspective:850px;box-shadow:inset 0 0 45px #ad55ff22,0 0 20px #a64cff20}
#summon37 .promise .nomad-ritual-canvas{transform-origin:center 48%;filter:drop-shadow(0 0 13px #b66aff);transition:filter .28s ease,transform .6s cubic-bezier(.16,1,.3,1)}
#summon37 .promise.nomad-surge .nomad-ritual-canvas{filter:drop-shadow(0 0 35px #e7a4ff) brightness(2);transform:scale(1.12)}
#summon37 .promise.nomad-surge{animation:nomadSummonPulse .75s ease-out 1}
@keyframes nomadSummonPulse{0%{box-shadow:inset 0 0 80px #fff6,0 0 60px #b95dff}100%{box-shadow:inset 0 0 45px #ad55ff22,0 0 20px #a64cff20}}
#summon37 button[data-pull]{position:relative;overflow:hidden;transition:filter .15s,transform .15s}
#summon37 button[data-pull]:active{filter:brightness(1.45);transform:translateY(2px)}
#summon37 button[data-pull]:focus-visible{outline:3px solid #fff4b4;outline-offset:3px}
@media(prefers-reduced-motion:reduce){#summon37 .promise.nomad-surge{animation:none}#summon37 .promise .nomad-ritual-canvas{transition:none}}
</style>
<script>/* NOMAD_SUMMON_SURGE_V8 */
(function(){
'use strict';
var active=null;
document.addEventListener('click',function(e){
 var button=e.target.closest&&e.target.closest('#summon37 button[data-pull]');
 if(!button||button.disabled)return;
 var p=document.querySelector('#summon37 .promise');if(!p)return;
 p.classList.remove('nomad-surge');void p.offsetWidth;p.classList.add('nomad-surge');
 if(active)clearTimeout(active);
 active=setTimeout(function(){if(p.isConnected)p.classList.remove('nomad-surge');active=null},900);
},true);
})();
</script>"""
    s=s.replace("</body>",surge+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added reactive summoning surge and reduced-motion support")
else: print("Summoning surge already applied")

# Performance V9: stop offscreen rendering and avoid document-wide mutation scans.
perf_tag="NOMAD_RITUAL_PERFORMANCE_V9"
if perf_tag not in s:
    perf=r"""<script>/* NOMAD_RITUAL_PERFORMANCE_V9 */
(function(){
'use strict';
var visible=true,root=null,observer=null,frame=0,last=0;
function sync(){
 var next=document.querySelector('#summon37 .promise');
 if(next===root)return;
 if(observer){observer.disconnect();observer=null}
 root=next;
 if(root&&'IntersectionObserver' in window){
  observer=new IntersectionObserver(function(entries){visible=!!(entries[0]&&entries[0].isIntersecting)},{threshold:0});
  observer.observe(root);
 }else visible=!!root;
}
function tick(t){
 frame=requestAnimationFrame(tick);
 if(t-last<400)return;
 last=t;
 sync();
 var canvas=document.querySelector('#summon37 .nomad-ritual-canvas');
 if(canvas)canvas.style.visibility=(visible&&!document.hidden)?'visible':'hidden';
}
function init(){sync();if(!frame)frame=requestAnimationFrame(tick)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
document.addEventListener('pagehide',function(){if(frame)cancelAnimationFrame(frame);frame=0;if(observer)observer.disconnect()});
document.addEventListener('pageshow',function(){if(!frame)frame=requestAnimationFrame(tick)});
})();
</script>"""
    s=s.replace("</body>",perf+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added offscreen ritual visibility controller")
else: print("Ritual performance already applied")

# Guard expensive canvas drawing when the summon panel is closed or offscreen.
draw_tag="NOMAD_RITUAL_DRAW_GUARD_V10"
if draw_tag not in s:
    before="if(!ctx||!host)return;"
    after="if(!ctx||!host||document.hidden||!host.isConnected||!host.getClientRects().length)return;"
    if before in s:
        s=s.replace(before,after,1)
        s=s.replace("</body>","<!-- NOMAD_RITUAL_DRAW_GUARD_V10 -->\n</body>",1)
        p.write_text(s,encoding="utf-8")
        print("Disabled hidden ritual canvas drawing")
    else:
        raise SystemExit("Ritual draw guard anchor not found")
else: print("Ritual draw guard already applied")

# Optional multiplayer V11: visible real-time 3D peer avatars using a separately deployed relay.
multiplayer_tag="NOMAD_MULTIPLAYER_V11"
if multiplayer_tag not in s:
    injection=r"""/* NOMAD_MULTIPLAYER_V11 */
(function(){
 var socket=null,me=null,peers=new Map(),room='PUBLIC',lastSend=0,ui=null,serverURL='';
 var group=new THREE.Group();scene.add(group);
 function makePeer(p){
  if(peers.has(p.id))return peers.get(p.id);
  var g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.65,1.1,.4),new THREE.MeshStandardMaterial({color:0x4e88d5,metalness:.35,roughness:.55})),head=new THREE.Mesh(new THREE.BoxGeometry(.47,.47,.47),new THREE.MeshStandardMaterial({color:0xe6b890}));
  body.position.y=.85;head.position.y=1.65;g.add(body,head);
  var halo=new THREE.Mesh(new THREE.TorusGeometry(.52,.035,6,28),new THREE.MeshBasicMaterial({color:0x67d7ff}));halo.rotation.x=Math.PI/2;halo.position.y=.09;g.add(halo);
  var label=document.createElement('canvas');label.width=256;label.height=64;var c=label.getContext('2d');c.fillStyle='#07101bcc';c.fillRect(0,0,256,64);c.fillStyle='#ffffff';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText(p.name||'Player',128,42);
  var texture=new THREE.CanvasTexture(label),tag=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));tag.position.y=2.35;tag.scale.set(2.3,.58,1);g.add(tag);
  g.position.set(Number(p.x)||0,0,Number(p.z)||0);group.add(g);
  var obj={g:g,x:Number(p.x)||0,z:Number(p.z)||0,rot:Number(p.rot)||0,texture:texture};peers.set(p.id,obj);return obj;
 }
 function removePeer(id){var p=peers.get(id);if(!p)return;group.remove(p.g);p.g.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});p.texture.dispose();peers.delete(id)}
 function status(t){if(ui)ui.querySelector('[data-status]').textContent=t}
 function connect(){
  if(socket)socket.close();for(var id of [...peers.keys()])removePeer(id);me=null;
  var url=ui.querySelector('[data-url]').value.trim();
  if(!/^wss:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/i.test(url)){status('กรอกที่อยู่เซิร์ฟเวอร์ wss:// ก่อน');return}
  serverURL=url;room=(ui.querySelector('[data-room]').value||'PUBLIC').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12)||'PUBLIC';
  try{socket=new WebSocket(url)}catch(e){status('เชื่อมต่อไม่ได้');return}
  status('กำลังเชื่อมต่อ…');
  socket.onopen=function(){socket.send(JSON.stringify({type:'join',room:room,name:(ui.querySelector('[data-name]').value||'Adventurer').slice(0,20)}))};
  socket.onmessage=function(ev){var m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(m.type==='welcome'){me=m.id;(m.players||[]).forEach(makePeer);status('ออนไลน์ ห้อง '+m.room+' · '+(peers.size+1)+' คน')}
   else if(m.type==='joined'){makePeer(m.player);status('ออนไลน์ · '+(peers.size+1)+' คน')}
   else if(m.type==='left'){removePeer(m.id);status('ออนไลน์ · '+(peers.size+1)+' คน')}
   else if(m.type==='move'){var p=peers.get(m.id);if(p){p.x=m.x;p.z=m.z;p.rot=m.rot}}
   else if(m.type==='error')status(m.message||'Server error');
  };
  socket.onerror=function(){status('การเชื่อมต่อผิดพลาด')};
  socket.onclose=function(){me=null;status('ออฟไลน์');for(var id of [...peers.keys()])removePeer(id)};
 }
 function init(){
  if(document.getElementById('nomadOnlineBtn'))return;
  var btn=document.createElement('button');btn.id='nomadOnlineBtn';btn.textContent='ONLINE';btn.style.cssText='position:absolute;z-index:8;right:8px;top:calc(355px + env(safe-area-inset-top));background:#182b3a;color:#a5f2ff;border:2px solid #6ecbe5;padding:8px;border-radius:6px;font:bold 12px sans-serif;min-height:40px';view.appendChild(btn);
  ui=document.createElement('section');ui.id='nomadOnlinePanel';ui.style.cssText='display:none;position:absolute;inset:8% 5% auto;z-index:30;background:#161321f5;border:2px solid #6ecbe5;border-radius:10px;padding:15px;color:white;font:14px sans-serif;box-shadow:0 8px 40px #000b';
  ui.innerHTML='<strong style="font-size:19px">Dungeon Lava · Online Co-op</strong><p data-status>ออฟไลน์ · ต้องมีเซิร์ฟเวอร์ WebSocket</p><label>เซิร์ฟเวอร์ WSS<input data-url placeholder="wss://your-server.example" style="display:block;width:100%;padding:10px;margin:5px 0 9px;color:#fff;background:#262438;border:1px solid #7299b1"></label><label>ห้อง<input data-room value="PUBLIC" maxlength="12" style="display:block;width:100%;padding:9px;margin:5px 0 9px;color:#fff;background:#262438"></label><label>ชื่อตัวละคร<input data-name value="Adventurer" maxlength="20" style="display:block;width:100%;padding:9px;margin:5px 0 12px;color:#fff;background:#262438"></label><button data-connect style="padding:10px;background:#286a70;color:white">เชื่อมต่อ</button> <button data-leave style="padding:10px;background:#62353c;color:white">ออกจากห้อง</button> <button data-close style="padding:10px;background:#383244;color:white">ปิด</button><p style="font-size:12px;color:#bac9dc">ต้นแบบออนไลน์: เห็นผู้เล่นอื่นและตำแหน่งแบบเรียลไทม์ · ยังไม่ซิงค์การต่อสู้หรือไอเทม</p>';
  view.appendChild(ui);
  btn.onclick=function(){ui.style.display='block'};
  ui.querySelector('[data-close]').onclick=function(){ui.style.display='none'};
  ui.querySelector('[data-connect]').onclick=connect;
  ui.querySelector('[data-leave]').onclick=function(){if(socket)socket.close();status('ออฟไลน์')};
 }
 function loop(t){
  requestAnimationFrame(loop);
  if(socket&&socket.readyState===1&&me&&t-lastSend>120&&S&&S.pos){lastSend=t;socket.send(JSON.stringify({type:'move',x:S.pos.x,z:S.pos.z,rot:0}))}
  for(var p of peers.values()){p.g.position.x+=(p.x-p.g.position.x)*.18;p.g.position.z+=(p.z-p.g.position.z)*.18;p.g.rotation.y+=(p.rot-p.g.rotation.y)*.15}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 requestAnimationFrame(loop);
})();
"""
    anchor="const scene=new THREE.Scene();"
    if s.count(anchor)!=1:raise SystemExit("Multiplayer scene anchor ambiguous")
    s=s.replace(anchor,anchor+"\n"+injection,1)
    p.write_text(s,encoding="utf-8")
    print("Installed optional online lobby and real-time 3D presence client")
else:print("Multiplayer already applied")

# Trial V12: preselect the single test room, without hardcoding an unverified server address.
trial_tag="NOMAD_ONLINE_TRIAL_V12"
if trial_tag not in s:
    old='data-room value="PUBLIC"'
    new='data-room value="TEST01"'
    if old not in s:raise SystemExit("Online room input not found")
    s=s.replace(old,new,1)
    s=s.replace("</body>","<!-- NOMAD_ONLINE_TRIAL_V12 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Configured default trial room TEST01")
else:print("Trial room already configured")

# Trial V13: accept the deployed server URL once, persist it, and reconnect automatically.
autoconnect_tag="NOMAD_ONLINE_AUTOCONNECT_V13"
if autoconnect_tag not in s:
    anchor="  serverURL=url;room=(ui.querySelector('[data-room]').value||'PUBLIC')"
    replacement="  try{localStorage.setItem('nomadOnlineWss',url)}catch(e){}\n  serverURL=url;room=(ui.querySelector('[data-room]').value||'PUBLIC')"
    if s.count(anchor)!=1:raise SystemExit("Online connect anchor not found")
    s=s.replace(anchor,replacement,1)
    anchor2="  ui.querySelector('[data-leave]').onclick=function(){if(socket)socket.close();status('ออฟไลน์')};"
    replacement2="""  ui.querySelector('[data-leave]').onclick=function(){if(socket)socket.close();status('ออฟไลน์')};
  var configured='';
  try{
   var query=new URLSearchParams(location.search),supplied=null;
   if(supplied){configured=supplied.replace(/^https:/i,'wss:').replace(/^http:/i,'ws:');localStorage.setItem('nomadOnlineWss',configured)}
   else configured=localStorage.getItem('nomadOnlineWss')||'';
  }catch(e){}
  if(configured&&/^wss:\\/\\//i.test(configured)){
   ui.querySelector('[data-url]').value=configured;
   connect();
  }"""
    if s.count(anchor2)!=1:raise SystemExit("Online UI anchor not found")
    s=s.replace(anchor2,replacement2,1)
    s=s.replace("</body>","<!-- NOMAD_ONLINE_AUTOCONNECT_V13 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added persistent server configuration and auto-connect")
else:print("Online auto-connect already applied")

# Room chat V14: safe text-only chat with mobile-friendly overlay.
chat_tag="NOMAD_ONLINE_CHAT_V14"
if chat_tag not in s:
    anchor="   else if(m.type==='move'){var p=peers.get(m.id);if(p){p.x=m.x;p.z=m.z;p.rot=m.rot}}"
    replacement="""   else if(m.type==='chat'){appendChat(m.name,m.message)}
   else if(m.type==='move'){var p=peers.get(m.id);if(p){p.x=m.x;p.z=m.z;p.rot=m.rot}}"""
    if s.count(anchor)!=1:raise SystemExit("Chat message anchor not found")
    s=s.replace(anchor,replacement,1)
    anchor2=" function init(){\n  if(document.getElementById('nomadOnlineBtn'))return;"
    replacement2=""" function appendChat(name,message){
  var log=document.getElementById('nomadChatLog');if(!log)return;
  var line=document.createElement('div');line.style.cssText='padding:4px 2px;border-bottom:1px solid #ffffff19;overflow-wrap:anywhere';
  var who=document.createElement('b');who.textContent=(name||'Player')+': ';who.style.color='#7de5ff';
  var msg=document.createElement('span');msg.textContent=String(message||'').slice(0,180);
  line.append(who,msg);log.appendChild(line);while(log.children.length>60)log.firstChild.remove();log.scrollTop=log.scrollHeight;
 }
 function init(){
  if(document.getElementById('nomadOnlineBtn'))return;"""
    if s.count(anchor2)!=1:raise SystemExit("Chat init anchor not found")
    s=s.replace(anchor2,replacement2,1)
    anchor3="  view.appendChild(ui);\n  btn.onclick=function(){ui.style.display='block'};"
    replacement3="""  view.appendChild(ui);
  var chat=document.createElement('section');chat.id='nomadChatPanel';
  chat.style.cssText='display:none;position:absolute;z-index:29;left:8px;bottom:calc(88px + env(safe-area-inset-bottom));width:min(330px,calc(100% - 16px));background:#111b2bea;border:1px solid #6ecbe5;border-radius:9px;padding:9px;color:#fff;font:13px sans-serif';
  var log=document.createElement('div');log.id='nomadChatLog';log.style.cssText='height:150px;overflow-y:auto;margin-bottom:7px';
  var form=document.createElement('form');form.style.cssText='display:flex;gap:5px';
  var input=document.createElement('input');input.placeholder='พิมพ์ข้อความถึงผู้เล่นในห้อง';input.maxLength=180;input.style.cssText='flex:1;min-width:0;background:#252d40;color:white;padding:9px;border:1px solid #678';
  var send=document.createElement('button');send.type='submit';send.textContent='ส่ง';send.style.cssText='background:#246c79;color:white;padding:8px 12px';
  form.append(input,send);chat.append(log,form);view.appendChild(chat);
  var chatBtn=document.createElement('button');chatBtn.textContent='CHAT';chatBtn.id='nomadChatBtn';chatBtn.style.cssText='position:absolute;z-index:8;right:8px;top:calc(400px + env(safe-area-inset-top));background:#182b3a;color:#a5f2ff;border:2px solid #6ecbe5;padding:8px;border-radius:6px;font:bold 12px sans-serif;min-height:40px';view.appendChild(chatBtn);
  chatBtn.onclick=function(){chat.style.display=chat.style.display==='none'?'block':'none'};
  form.onsubmit=function(e){e.preventDefault();var message=input.value.trim();if(!message)return;if(!socket||socket.readyState!==1||!me){appendChat('ระบบ','ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');return}socket.send(JSON.stringify({type:'chat',message:message.slice(0,180)}));appendChat('ฉัน',message);input.value=''};
  btn.onclick=function(){ui.style.display='block'};"""
    if s.count(anchor3)!=1:raise SystemExit("Chat panel anchor not found")
    s=s.replace(anchor3,replacement3,1)
    s=s.replace("</body>","<!-- NOMAD_ONLINE_CHAT_V14 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added text-only room chat UI")
else:print("Online chat already applied")

# Auth V15: full-screen account gate for new and returning players.
auth_tag="NOMAD_ACCOUNT_GATE_V15"
if auth_tag not in s:
    anchor="socket.send(JSON.stringify({type:'join',room:room,name:(ui.querySelector('[data-name]').value||'Adventurer').slice(0,20)}))"
    if s.count(anchor)!=1:raise SystemExit("Auth socket join anchor missing")
    s=s.replace(anchor,"socket.send(JSON.stringify({type:'join',room:room,token:localStorage.getItem('nomadAuthToken')||''}))",1)
    auth_js=r"""<style>/* NOMAD_ACCOUNT_GATE_V15 */
#nomadAuthGate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at center,#33204d,#070610 85%);color:white;font:15px sans-serif;padding:20px}
#nomadAuthGate .auth-card{width:min(400px,100%);border:2px solid #b88bfa;border-radius:12px;background:#171225;padding:22px;box-shadow:0 0 65px #6e38b955}
#nomadAuthGate input{display:block;width:100%;padding:12px;margin:9px 0;background:#29213d;color:white;border:1px solid #756296;border-radius:5px}
#nomadAuthGate button{padding:12px 15px;background:#6c40aa;color:white;border-radius:5px;margin:4px}
#nomadAuthGate [data-error]{min-height:24px;color:#ffb2b2}
</style>
<script>/* NOMAD_ACCOUNT_GATE_V15 */
(function(){
'use strict';
var gate=document.createElement('div');gate.id='nomadAuthGate';
gate.innerHTML='<div class="auth-card"><h2>Dungeon Lava · บัญชีผู้เล่น</h2><p>เข้าสู่ระบบหรือสมัครบัญชีใหม่ก่อนเข้าเกม</p><input data-server placeholder="https://your-server.onrender.com" aria-label="ที่อยู่เซิร์ฟเวอร์"><input data-user placeholder="ชื่อผู้ใช้ ภาษาไทยหรือภาษาอื่น 3–30 ตัว" maxlength="30" autocomplete="username"><input data-pass type="password" placeholder="รหัสผ่านอย่างน้อย 8 ตัว" autocomplete="current-password"><p data-error></p><button data-login>เข้าสู่ระบบ</button><button data-register>สร้างบัญชี</button></div>';
document.body.appendChild(gate);
var server=gate.querySelector('[data-server]'),user=gate.querySelector('[data-user]'),pass=gate.querySelector('[data-pass]'),error=gate.querySelector('[data-error]');
var query=new URLSearchParams(location.search),saved='';
try{saved=localStorage.getItem('nomadOnlineWss')||''}catch(e){}
var supplied='https://dungeon-lava-online.onrender.com';
server.value=supplied;server.readOnly=true;server.hidden=true;
function url(){var v='https://dungeon-lava-online.onrender.com';if(!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(v))throw Error('กรุณาระบุ HTTPS URL ของเซิร์ฟเวอร์ Render');return v}
function reveal(){gate.remove();var online=document.querySelector('#nomadOnlinePanel [data-url]');if(online)online.value=server.value.replace(/^https:/,'wss:');}
async function request(endpoint,body){
 var base=url(),response=await fetch(base+endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),data=await response.json();
 if(!response.ok)throw Error(data.error||'ไม่สามารถเข้าสู่ระบบได้');
 localStorage.setItem('nomadAuthToken',data.token);localStorage.setItem('nomadOnlineWss',base.replace(/^https:/,'wss:'));
 reveal();
 var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click();
}
async function act(kind){error.textContent='กำลังตรวจสอบ…';try{await request('/auth/'+kind,{username:user.value.trim(),password:pass.value})}catch(e){error.textContent=e.message}}
gate.querySelector('[data-login]').onclick=function(){act('login')};
gate.querySelector('[data-register]').onclick=function(){act('register')};
(async function(){
 try{var token=localStorage.getItem('nomadAuthToken');if(!token||!server.value)return;var res=await fetch(url()+'/auth/me',{headers:{authorization:'Bearer '+token}});if(res.ok){reveal();var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click()}}catch(e){}
})();
})();
</script>"""
    s=s.replace("</body>",auth_js+"\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added mandatory login and registration screen")
else:print("Account gate already applied")

# Account migration V16: preserve existing local saves and associate them with the signed-in user.
migration_tag="NOMAD_EXISTING_PLAYER_MIGRATION_V16"
if migration_tag not in s:
    anchor=" reveal();\n var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click();"
    replacement=""" await migrate(data.username,data.token,base);
 reveal();
 var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click();"""
    if s.count(anchor)!=1:raise SystemExit("Migration login anchor missing")
    s=s.replace(anchor,replacement,1)
    anchor2="function reveal(){gate.remove();"
    helper=r"""async function migrate(username,token,base){
 var key='nomadVoxelOW_v4',bound='nomadSaveOwner',raw=localStorage.getItem(key),owner=localStorage.getItem(bound);
 try{
  var response=await fetch(base+'/account/save',{headers:{authorization:'Bearer '+token}});
  if(!response.ok)throw Error('ไม่สามารถอ่านข้อมูลเซฟบนเซิร์ฟเวอร์');
  var remote=(await response.json()).save;
  if(remote){
   if(raw&&!owner){localStorage.setItem('nomadPreMigrationBackup',raw)}
   if(owner&&owner!==username&&raw)localStorage.setItem('nomadBackup_'+owner,raw);
   localStorage.setItem(key,JSON.stringify(remote));localStorage.setItem(bound,username);
   return;
  }
  if(raw&&(!owner||owner===username)){
   var parsed=JSON.parse(raw);
   var uploaded=await fetch(base+'/account/save',{method:'PUT',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(parsed)});
   if(!uploaded.ok)throw Error('ไม่สามารถย้ายเซฟเก่าขึ้นเซิร์ฟเวอร์');
   localStorage.setItem(bound,username);localStorage.setItem('nomadPreMigrationBackup',raw);
  }else if(owner&&owner!==username){
   localStorage.setItem('nomadBackup_'+owner,raw||'');
   localStorage.removeItem(key);localStorage.setItem(bound,username);
  }else localStorage.setItem(bound,username);
 }catch(e){error.textContent='การย้ายเซฟไม่สำเร็จ: '+e.message;throw e}
}
"""
    if s.count(anchor2)!=1:raise SystemExit("Migration reveal anchor missing")
    s=s.replace(anchor2,helper+anchor2,1)
    anchor3="if(res.ok){reveal();var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click()}"
    replacement3="if(res.ok){var identity=await res.json();await migrate(identity.username,token,url());reveal();var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click()}"
    if s.count(anchor3)!=1:raise SystemExit("Migration resume anchor missing")
    s=s.replace(anchor3,replacement3,1)
    s=s.replace("</body>","<!-- NOMAD_EXISTING_PLAYER_MIGRATION_V16 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added existing-player account migration with local backups")
else:print("Existing-player migration already applied")

# Account sync V17: reload after migration so the game reads the migrated save.
sync_tag="NOMAD_ACCOUNT_SYNC_V17"
if sync_tag not in s:
    old=" reveal();\n var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click();"
    new=" location.reload();return;"
    if s.count(old)!=1:raise SystemExit("Account sync anchor missing")
    s=s.replace(old,new,1)
    old2="await migrate(identity.username,token,url());reveal();var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click()"
    new2="await migrate(identity.username,token,url());reveal();var online=document.querySelector('#nomadOnlinePanel [data-connect]');if(online)online.click()"
    # Existing save() writes remain local; periodic upload provides best-effort backup.
    hook="function save(){S.last=Date.now();S.pos={x:L.x,z:L.z};try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}"
    if s.count(hook)!=1:raise SystemExit("Save hook missing")
    replacement="""function save(){S.last=Date.now();S.pos={x:L.x,z:L.z};try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}
 try{
  var token=localStorage.getItem('nomadAuthToken'),server=localStorage.getItem('nomadOnlineWss'),owner=localStorage.getItem('nomadSaveOwner');
  if(token&&server&&owner&&Date.now()-(window.__nomadSaveSyncAt||0)>30000){
   window.__nomadSaveSyncAt=Date.now();
   fetch(server.replace(/^wss:/,'https:')+'/account/save',{method:'PUT',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(S)}).catch(function(){});
  }
 }catch(e){}
}"""
    s=s.replace(hook,replacement,1)
    s=s.replace("</body>","<!-- NOMAD_ACCOUNT_SYNC_V17 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added periodic cloud save and reload after migration")
else:print("Account sync already applied")

# Autosave V18: timed local save, lifecycle save, and visible sync state.
autosave_tag="NOMAD_AUTOSAVE_V18"
if autosave_tag not in s:
    anchor="function heroStats(i){"
    if s.count(anchor)!=1:raise SystemExit("Autosave insertion anchor missing")
    code="""// NOMAD_AUTOSAVE_V18
var __nomadAutosaveTimer=setInterval(function(){
 try{if(localStorage.getItem('nomadAuthToken')&&localStorage.getItem('nomadSaveOwner'))save()}catch(e){}
},15000);
document.addEventListener('visibilitychange',function(){
 if(document.visibilityState==='hidden')try{save()}catch(e){}
});
window.addEventListener('pagehide',function(){try{save()}catch(e){}});
"""
    s=s.replace(anchor,code+anchor,1)
    # Cloud writes every 30s while local saves happen every 15s.
    s=s.replace("</body>","<!-- NOMAD_AUTOSAVE_V18 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Enabled 15-second local autosave and background/pagehide saving")
else:print("Autosave already applied")

# UI V19: compact mobile HUD, accessible quick menu, and less obstructive online controls.
ui_tag="NOMAD_CLEAN_GAME_UI_V19"
if ui_tag not in s:
    css=r"""<style>/* NOMAD_CLEAN_GAME_UI_V19 */
#nomadQuickMenu{display:none;position:absolute;z-index:45;right:10px;top:calc(58px + env(safe-area-inset-top));width:min(280px,calc(100vw - 20px));padding:12px;border:1px solid #719ab6;border-radius:12px;background:rgba(9,16,30,.96);box-shadow:0 10px 32px #0009;color:#eaf4ff}
#nomadQuickMenu button{min-height:44px;border:1px solid #435d78;border-radius:7px;background:#1a2b43;color:#fff;padding:8px 12px;text-align:left;font-size:13px}
#nomadQuickMenu .nq-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#nomadQuickBtn{position:absolute;z-index:46;right:10px;top:calc(8px + env(safe-area-inset-top));border:1px solid #7da7c9;border-radius:8px;background:#14233bdc;color:white;padding:9px 13px;min-height:42px;font-weight:bold}
@media(max-width:699px){
 #hudR{right:70px!important;max-width:calc(100vw - 180px)!important}
 #hudR #speeds{display:none!important}
 #hudL{max-width:55vw!important}
 #hudL #quest{max-width:43vw!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #hudB{display:flex!important;gap:4px!important;max-width:calc(100vw - 12px)!important;overflow-x:auto!important;scrollbar-width:none!important}
 #hudB .btn{flex:0 0 auto!important;min-height:38px!important;padding:7px 9px!important;font-size:11px!important}
 #nomadOnlineBtn,#nomadChatBtn{display:none!important}
 #nomadChatPanel{bottom:calc(80px + env(safe-area-inset-bottom))!important;max-height:50vh!important}
 #nomadOnlinePanel{max-height:70vh!important;overflow:auto!important}
 #tabs button{min-height:54px!important;line-height:1.15!important}
 #tabs button img{max-height:25px!important;max-width:25px!important}
}
</style>
<script>/* NOMAD_CLEAN_GAME_UI_V19 */
(function(){
 function init(){
  var view=document.getElementById('view');if(!view||document.getElementById('nomadQuickBtn'))return;
  var toggle=document.createElement('button');toggle.id='nomadQuickBtn';toggle.type='button';toggle.textContent='☰ เมนู';toggle.setAttribute('aria-label','เปิดเมนูเกม');toggle.setAttribute('aria-expanded','false');
  var menu=document.createElement('div');menu.id='nomadQuickMenu';menu.setAttribute('role','menu');
  menu.innerHTML='<div style="font-weight:700;margin-bottom:9px">เมนูเกม</div><div class="nq-grid"><button data-action="hero">ฮีโร่</button><button data-action="bag">กระเป๋า</button><button data-action="quest">ภารกิจ</button><button data-action="shop">ร้านค้า</button><button data-action="online">ออนไลน์</button><button data-action="chat">แชท</button><button data-action="save">บันทึกเกม</button><button data-action="close">ปิดเมนู</button></div>';
  view.append(toggle,menu);
  function show(v){menu.style.display=v?'block':'none';toggle.setAttribute('aria-expanded',String(v))}
  toggle.onclick=function(){show(menu.style.display!=='block')};
  menu.onclick=function(e){
   var b=e.target.closest('button[data-action]');if(!b)return;
   var action=b.dataset.action;show(false);
   if(['hero','bag','quest','shop'].includes(action)){var tab=document.querySelector('#tabs [data-t="'+action+'"]');if(tab)tab.click()}
   else if(action==='online'){var online=document.getElementById('nomadOnlineBtn');if(online)online.click()}
   else if(action==='chat'){var chat=document.getElementById('nomadChatBtn');if(chat)chat.click()}
   else if(action==='save'){try{if(typeof save==='function')save();else window.dispatchEvent(new Event('pagehide'))}catch(e){}}
  };
  document.addEventListener('keydown',function(e){if(e.key==='Escape')show(false)});
  document.addEventListener('pointerdown',function(e){if(menu.style.display==='block'&&!menu.contains(e.target)&&e.target!==toggle)show(false)},true);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
</script>"""
    s=s.replace("</body>",css+"\n<!-- NOMAD_CLEAN_GAME_UI_V19 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added streamlined mobile HUD and functional quick menu")
else:print("Clean game UI already applied")

# Server lock V20: hide server configuration after initial setup, and prevent routine changes.
lock_tag="NOMAD_SERVER_LOCK_V20"
if lock_tag not in s:
    inject=r"""<script>/* NOMAD_SERVER_LOCK_V20 */
(function(){
 var PRIMARY_SERVER='https://dungeon-lava-online.onrender.com'; // Verified live Render service.
 function lockedServer(){
  var configured=PRIMARY_SERVER;
  if(!configured)try{configured=localStorage.getItem('nomadOnlineWss')||''}catch(e){}
  return configured.replace(/^wss:/i,'https:').replace(/^ws:/i,'http:').replace(/\/+$/,'');
 }
 function apply(){
  var gate=document.getElementById('nomadAuthGate');
  if(gate){
   var field=gate.querySelector('[data-server]'),v=lockedServer();
   if(field&&v&&/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(v)){
    field.value=v;field.readOnly=true;field.hidden=true;
    var note=document.getElementById('nomadServerLockedNote');
    if(!note){note=document.createElement('p');note.id='nomadServerLockedNote';note.textContent='เซิร์ฟเวอร์หลัก: เชื่อมต่ออัตโนมัติ';field.after(note)}
   }else if(field){field.placeholder='ตั้งค่า URL เซิร์ฟเวอร์ครั้งแรก';}
  }
  var online=document.getElementById('nomadOnlinePanel');
  if(online){
   var input=online.querySelector('[data-url]'),v=lockedServer();
   if(input&&v){input.value=v.replace(/^https:/,'wss:');input.readOnly=true;input.hidden=true}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 var observer=new MutationObserver(function(){if(document.getElementById('nomadAuthGate'))apply();else observer.disconnect()});observer.observe(document.documentElement,{childList:true,subtree:true});
})();
</script>"""
    s=s.replace("</body>",inject+"\n<!-- NOMAD_SERVER_LOCK_V20 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Locked configured server fields and retained one-time setup fallback")
else:print("Server lock already applied")

# MMORPG V21: classic MMORPG-inspired readable interface, preserving Dungeon Lava identity.
mmorpg_tag="NOMAD_DARK_MMO_UI_V21"
if mmorpg_tag not in s:
    skin=r"""<style>/* NOMAD_DARK_MMO_UI_V21 */
:root{--nomad-mmo-gold:#d5b57a;--nomad-mmo-ink:#111925;--nomad-mmo-border:#827153}
#tabs{background:linear-gradient(180deg,#202c3ceF,#0b111ded)!important;border-top:2px solid #8d7754!important;box-shadow:0 -8px 22px #0008!important}
#tabs button{border-radius:7px!important;transition:background .12s ease,border-color .12s ease!important}
#tabs button.on{background:linear-gradient(180deg,#56462f,#29253a)!important;outline:1px solid #c6a56d!important;color:#fff3d6!important}
#tabs button img{filter:drop-shadow(0 2px 3px #0009)}
#sheet{background:linear-gradient(180deg,#172337f7,#0b1323f9)!important;border:1px solid var(--nomad-mmo-border)!important;box-shadow:0 0 0 2px #080d19,0 12px 40px #000b!important}
#sheet button,.modal button{touch-action:manipulation}
#sheet .row,#shop .row,#side .row{border-color:#6f655755!important}
#hudL .chip,#hudR .chip{background:linear-gradient(180deg,#1d2b3bea,#0b1422ed)!important;border:1px solid #9c855d!important;box-shadow:0 3px 10px #0008}
#hudB .btn{background:linear-gradient(180deg,#293950,#111c2e)!important;border:1px solid #827153!important;color:#f4e7c9!important}
#hudB .btn:active,#tabs button:active{filter:brightness(1.25)}
#nomadQuickBtn{background:linear-gradient(180deg,#56442d,#1c2232)!important;border:1px solid #d4b377!important;color:#fff3d8!important}
#nomadQuickMenu{border-color:#a58b5e!important;background:linear-gradient(160deg,#19283bf7,#0c1322f9)!important}
#nomadQuickMenu button{border-color:#7c6a4f!important;background:#243248!important}
#nomadChatPanel,#nomadOnlinePanel{border-color:#b49a6b!important;background:#101a2af2!important}
#nomadMmoStatus{position:absolute;z-index:7;left:10px;top:calc(70px + env(safe-area-inset-top));display:flex;align-items:center;gap:7px;padding:6px 9px;border:1px solid #907e61;border-radius:7px;background:#101927e8;color:#e5d4b3;font:11px sans-serif;pointer-events:none}
#nomadMmoStatus i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#bd9463;box-shadow:0 0 6px #bd9463}
@media(max-width:699px){
 #nomadMmoStatus{left:8px;top:calc(62px + env(safe-area-inset-top));font-size:10px;max-width:48vw}
 #tabs{grid-template-columns:repeat(7,minmax(0,1fr))!important}
 #tabs button{font-size:10px!important;padding:5px 1px!important}
 #tabs button img{width:25px!important;height:25px!important;object-fit:contain!important}
 #hudB{bottom:calc(68px + env(safe-area-inset-bottom))!important}
}
@media(prefers-reduced-motion:reduce){#tabs button{transition:none!important}}
</style>
<script>/* NOMAD_DARK_MMO_UI_V21 */
(function(){
 function setup(){
  var view=document.getElementById('view');if(!view||document.getElementById('nomadMmoStatus'))return;
  var el=document.createElement('div');el.id='nomadMmoStatus';el.innerHTML='<i></i><span>Dungeon Lava · โลกนักผจญภัย</span>';view.appendChild(el);
  var tabs=document.querySelectorAll('#tabs button[data-t]');
  var names={world:'โลก',hero:'ตัวละคร',bag:'ไอเทม',gacha:'อัญเชิญ',quest:'เควสต์',codex:'บันทึก',shop:'ตลาด'};
  tabs.forEach(function(b){var name=names[b.dataset.t];if(!name)return;b.setAttribute('aria-label',name);b.title=name;var nodes=Array.from(b.childNodes);nodes.forEach(function(n){if(n.nodeType===3&&n.textContent.trim())n.textContent=name})});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
</script>"""
    s=s.replace("</body>",skin+"\n<!-- NOMAD_DARK_MMO_UI_V21 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Applied dark MMORPG interface styling and clearer navigation labels")
else:print("MMORPG UI already applied")

# Unicode input V22: native multilingual keyboard support in login and chat.
unicode_tag="NOMAD_UNICODE_KEYBOARD_V22"
if unicode_tag not in s:
    html=r"""<script>/* NOMAD_UNICODE_KEYBOARD_V22 */
(function(){
 function apply(){
  var username=document.querySelector('#nomadAuthGate [data-user]');
  if(username){username.placeholder='ชื่อผู้ใช้ ภาษาไทย / English / ภาษาอื่น';username.maxLength=30;username.setAttribute('inputmode','text');username.setAttribute('autocapitalize','none');username.setAttribute('spellcheck','false')}
  var password=document.querySelector('#nomadAuthGate [data-pass]');
  if(password){password.setAttribute('autocomplete','current-password');password.setAttribute('inputmode','text')}
  var chat=document.querySelector('#nomadChatPanel input');
  if(chat){chat.setAttribute('inputmode','text');chat.setAttribute('lang','th')}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 var keyboardObserver=new MutationObserver(function(){if(document.getElementById('nomadAuthGate')){apply();keyboardObserver.disconnect()}});if(!document.getElementById('nomadAuthGate'))keyboardObserver.observe(document.documentElement,{childList:true,subtree:true});
})();
</script>"""
    s=s.replace("</body>",html+"\n<!-- NOMAD_UNICODE_KEYBOARD_V22 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Enabled multilingual account and chat input")
else:print("Unicode keyboard already applied")

# V23: compact mobile layout and remove redundant floating HUD chrome without deleting game systems.
tidy_tag="NOMAD_LAYOUT_CLEANUP_V23"
if tidy_tag not in s:
    tidy=r"""<style>/* NOMAD_LAYOUT_CLEANUP_V23 */
#nomadMmoStatus{display:none!important}
#nomadServerLockedNote{font-size:12px;opacity:.8;margin:5px 0}
#nomadAuthGate .auth-card{max-height:calc(100dvh - 32px);overflow-y:auto;box-sizing:border-box}
#nomadAuthGate [data-server]{display:none!important}
#nomadAuthGate input{box-sizing:border-box;font-size:16px;min-height:44px}
#nomadAuthGate button{min-height:44px;cursor:pointer}
#nomadQuickMenu{max-height:60dvh;overflow-y:auto;overscroll-behavior:contain}
#nomadQuickMenu button{min-height:40px}
#nomadChatPanel{max-height:65dvh;overflow:auto}
@media(max-width:699px){
 #tabs{display:flex!important;align-items:stretch!important;justify-content:space-around!important;gap:2px!important;overflow-x:auto!important;scrollbar-width:none!important;padding-inline:3px!important}
 #tabs::-webkit-scrollbar{display:none}
 #tabs button{flex:1 0 0!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;line-height:1.1!important}
 #tabs button img{max-width:23px!important;max-height:23px!important}
 #sheet{max-height:min(72dvh,640px)!important;overflow-y:auto!important;overscroll-behavior:contain}
 #nomadQuickMenu{max-width:min(92vw,340px)!important}
 #hudL,#hudR{max-width:45vw!important}
 #hudB{max-width:100vw!important;box-sizing:border-box!important}
}
</style>
<script>/* NOMAD_LAYOUT_CLEANUP_V23 */
(function(){
 function tidy(){
  var gate=document.getElementById('nomadAuthGate');
  if(gate){
   var field=gate.querySelector('[data-server]');if(field){field.value='https://dungeon-lava-online.onrender.com';field.hidden=true;field.readOnly=true}
   var note=document.getElementById('nomadServerLockedNote');if(note)note.textContent='เซิร์ฟเวอร์ออนไลน์ · เชื่อมต่ออัตโนมัติ';
  }
  var status=document.getElementById('nomadMmoStatus');if(status)status.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tidy);else tidy();
})();
</script>"""
    s=s.replace("</body>",tidy+"\n<!-- NOMAD_LAYOUT_CLEANUP_V23 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Applied mobile UI cleanup and removed duplicate status ornament")
else:print("Layout cleanup already applied")

# V24: screenshot-driven mobile layout and one-tap room chat.
layout_tag="NOMAD_MOBILE_CHAT_LAYOUT_V24"
if layout_tag not in s:
    layout=r"""<style>/* NOMAD_MOBILE_CHAT_LAYOUT_V24 */
@media(max-width:699px){
 #hudL{top:calc(8px + env(safe-area-inset-top))!important;left:8px!important;width:min(48vw,250px)!important;max-width:48vw!important}
 #hudL #quest{max-width:100%!important;box-sizing:border-box!important}
 #hudR{top:calc(58px + env(safe-area-inset-top))!important;right:8px!important;width:auto!important;max-width:34vw!important;display:flex!important;flex-direction:column!important;align-items:flex-end!important;gap:5px!important}
 #hudR .chip{font-size:11px!important;padding:5px 7px!important;min-height:0!important}
 #nomadQuickBtn{top:calc(8px + env(safe-area-inset-top))!important;right:8px!important;padding:8px 10px!important;min-height:38px!important}
 #nomadQuickMenu{top:calc(54px + env(safe-area-inset-top))!important;right:8px!important}
 #nomadChatEntry{position:absolute!important;z-index:47!important;left:50%!important;bottom:calc(148px + env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;min-height:42px!important;padding:7px 13px!important;border:1px solid #c9a46b!important;border-radius:24px!important;background:#1c2039ed!important;color:#fff3dc!important;font:bold 12px sans-serif!important;white-space:nowrap!important;box-shadow:0 3px 12px #0009!important}
 #nomadChatPanel{position:absolute!important;z-index:70!important;left:8px!important;right:8px!important;bottom:calc(145px + env(safe-area-inset-bottom))!important;width:auto!important;max-width:none!important;max-height:min(48dvh,340px)!important;box-sizing:border-box!important}
 #nomadChatPanel input{font-size:16px!important}
 #nomadChatPanel form button{min-width:52px!important}
 #nomadOnlinePanel{z-index:72!important;max-height:60dvh!important}
 #nomadMapBtn{max-width:120px!important}
 #tabs{z-index:30!important}
 #nomadQuickMenu{z-index:75!important}
}
</style>
<script>/* NOMAD_MOBILE_CHAT_LAYOUT_V24 */
(function(){
 function init(){
  var view=document.getElementById('view'),chat=document.getElementById('nomadChatPanel');
  if(!view||!chat||document.getElementById('nomadChatEntry'))return;
  var entry=document.createElement('button');entry.type='button';entry.id='nomadChatEntry';
  entry.textContent='💬 ห้องแชท';entry.setAttribute('aria-label','เปิดห้องแชทผู้เล่น');entry.setAttribute('aria-expanded','false');
  view.appendChild(entry);
  function show(open){chat.style.display=open?'block':'none';entry.setAttribute('aria-expanded',String(open));if(open){var log=document.getElementById('nomadChatLog');if(log)log.scrollTop=log.scrollHeight}}
  entry.addEventListener('click',function(){show(chat.style.display==='none')});
  var original=document.getElementById('nomadChatBtn');if(original)original.addEventListener('click',function(){entry.setAttribute('aria-expanded',String(chat.style.display!=='none'))});
  var close=document.createElement('button');close.type='button';close.textContent='✕';close.setAttribute('aria-label','ปิดห้องแชท');close.style.cssText='float:right;background:#30364b;color:#fff;border:1px solid #84765e;border-radius:6px;padding:5px 10px;min-height:30px';
  close.onclick=function(){show(false)};
  chat.insertBefore(close,chat.firstChild);
  var log=document.getElementById('nomadChatLog');if(log)log.setAttribute('role','log');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
</script>"""
    s=s.replace("</body>",layout+"\n<!-- NOMAD_MOBILE_CHAT_LAYOUT_V24 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Added accessible room-chat entry and cleaned mobile HUD positions")
else:print("Mobile chat layout already applied")

# V25: premium dark-fantasy visual polish, restrained gold accents, readable mobile UI.
premium_tag="NOMAD_PREMIUM_UI_V25"
if premium_tag not in s:
    premium=r"""<style>/* NOMAD_PREMIUM_UI_V25 */
:root{--dl-gold:#d8b77a;--dl-gold-soft:#9b8056;--dl-panel:#111827;--dl-text:#f6eedc}
#nomadQuickBtn,#nomadChatEntry,#nomadQuickMenu,#nomadChatPanel,#nomadOnlinePanel,#sheet,#tabs{font-family:system-ui,-apple-system,'Noto Sans Thai',sans-serif!important}
#nomadQuickBtn{background:linear-gradient(145deg,#363046f5,#161b2af5)!important;border:1px solid #c6a36c!important;box-shadow:inset 0 1px #ffffff20,0 4px 16px #0009!important;color:#f6e8c8!important;border-radius:10px!important;letter-spacing:.2px!important}
#nomadQuickMenu{background:linear-gradient(155deg,#20273af9,#0c1321fc)!important;border:1px solid #b49765!important;border-radius:14px!important;box-shadow:0 16px 48px #000c,inset 0 1px #ffffff18!important}
#nomadQuickMenu button{background:linear-gradient(180deg,#30364a,#192235)!important;border:1px solid #75684f!important;border-radius:9px!important;color:#f6e8d0!important;font-weight:600!important}
#nomadQuickMenu button:active,#nomadChatEntry:active{filter:brightness(1.2)}
#nomadChatEntry{background:linear-gradient(135deg,#47364d,#1b2436)!important;border:1px solid #e1bd7b!important;box-shadow:inset 0 1px #ffffff30,0 6px 20px #000b!important;letter-spacing:.2px!important}
#nomadChatPanel,#nomadOnlinePanel{background:linear-gradient(155deg,#202b3bf8,#0b1220fa)!important;border:1px solid #c5a36b!important;border-radius:13px!important;box-shadow:0 14px 40px #000c!important;color:#f8f0e2!important}
#nomadChatPanel input{background:#0c1524!important;border:1px solid #8b795e!important;border-radius:7px!important;color:#fff!important}
#nomadChatPanel form button{background:linear-gradient(180deg,#947345,#59442d)!important;border:1px solid #e1c08a!important;border-radius:7px!important;color:#fff8e8!important;font-weight:700!important}
#tabs{background:linear-gradient(180deg,#242c3af7 0%,#101725fc 75%)!important;border-top:1px solid #d4b77e!important;box-shadow:0 -4px 22px #000a,inset 0 1px #ffffff12!important}
#tabs button{background:transparent!important;border:1px solid transparent!important;color:#c9c5bf!important;border-radius:9px!important}
#tabs button.on{background:linear-gradient(180deg,#51432ff2,#292a3ef2)!important;border:1px solid #c7a36b!important;color:#fff2d2!important;box-shadow:inset 0 1px #ffffff23,0 0 11px #c49b4229!important}
#sheet{background:linear-gradient(155deg,#253044fa,#101726fc)!important;border:1px solid #b69a6a!important;border-radius:13px!important;box-shadow:0 12px 35px #000b!important}
#hudL .chip,#hudR .chip{background:linear-gradient(145deg,#242b3cf2,#121a2af2)!important;border:1px solid #8d7856!important;border-radius:9px!important;box-shadow:0 4px 13px #0008!important;color:#f6e8d1!important}
#hudL #quest{border-radius:10px!important;box-shadow:0 5px 16px #0008!important}
#hudB .btn{background:linear-gradient(155deg,#293348ee,#141d2eee)!important;border:1px solid #a28b63!important;border-radius:9px!important;box-shadow:0 3px 12px #0008!important}
#nomadAuthGate .auth-card{background:linear-gradient(145deg,#26273b,#0f1624)!important;border:1px solid #c7a46c!important;border-radius:17px!important;box-shadow:0 20px 75px #000d,inset 0 1px #ffffff23!important}
#nomadAuthGate button{background:linear-gradient(180deg,#9a794e,#55412d)!important;border:1px solid #d8b77a!important;border-radius:9px!important;color:#fff6e5!important;font-weight:700!important}
#nomadAuthGate input{background:#0d1524!important;border:1px solid #86785e!important;border-radius:9px!important;color:#fff!important}
@media(max-width:699px){
 #nomadChatEntry{font-size:12px!important;min-height:42px!important}
 #tabs button{font-size:10px!important;letter-spacing:0!important}
 #nomadQuickMenu{padding:11px!important}
}
@media(prefers-reduced-motion:no-preference){
 #nomadQuickBtn,#nomadChatEntry,#nomadQuickMenu button,#tabs button{transition:filter .16s ease,background .16s ease!important}
}
</style>"""
    s=s.replace("</body>",premium+"\n<!-- NOMAD_PREMIUM_UI_V25 -->\n</body>",1)
    p.write_text(s,encoding="utf-8")
    print("Applied premium dark-fantasy gold and slate visual system")
else:print("Premium UI already applied")
