#!/usr/bin/env python3
"""Build Dungeon Lava V49 from the V48 release.

    python3 build49.py V48_DIR OUT_DIR

Every edit must match V48 exactly once, otherwise the build stops. It writes
game39.html, index.html and sw.js, the only shipped files V49 changes.
"""
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
read = lambda n: (here / n).read_text(encoding='utf-8')
g = (src / 'game39.html').read_text(encoding='utf-8')


def sub(a, b):
    global g
    assert g.count(a) == 1, (g.count(a), a[:120])
    g = g.replace(a, b)


def span(a, b, s):
    global g
    assert g.count(a) == 1, (g.count(a), a)
    n = g.index(a)
    g = g[:n] + s + g[g.index(b, n):]


sub('Dungeon Lava V48', 'Dungeon Lava V49')
sub('const DL37=(()=>{', read('art49.js') + '\nconst DL37=(()=>{')

# ---- faces ----
sub(" const closed=['blink'", read('faces49.js') + " const closed=['blink'")
sub("let h=mood==='stun'?.30:focus?.204:.272;", "let h=mood==='stun'?.30:focus?.168:mask?.182:.244;")

sub('  beat<.115?', '  !s.still49&&beat<.115?')  # a still portrait must not land on a blink
sub('if(v.rig)RIG.pose(v,{time:0,dt:0,', 'if(v.rig)RIG.pose(v,{time:0,still49:1,dt:0,')

# ---- outfits: 30 x 5 palettes on the real model ----
span(' const palettes=[', 'cl=HEROES[HIDS.indexOf(id)]?.cls',
     ' const idx=HIDS.indexOf(id),[deep,main,edge,stone,shine]=dye49(idx,k),')
sub(' if(k){\n  const map=new Map();', ' {\n  const map=new Map();')
# Hair keeps the hero's own colour in every outfit (V48 dyed only some of the strands).
sub('const P=plate,L=loft,S=[-1,1],robe=', 'root.userData.hair49=[hair,new THREE.Color(hair).multiplyScalar(.78).getHex()];root.userData.pale49=suit===white;\nconst P=plate,L=loft,S=[-1,1],robe=')
sub("   const t=o.material.color,br=.24*t.r", """   if((h?root.userData.hair49:[0x45191a,0x67281b,0x76301d,0x91371e,0x612015,0x501c15,0x53211b,0x81301d,0x61211a,0x95371e,0x8e321e,0x6c2117,0x9f4025]).includes(hex)){
    o.geometry.computeBoundingBox();const q=o.geometry.boundingBox;
    if((q.min.y+q.max.y)/2+high>1.5){if(!map.has(hex))map.set(hex,new THREE.MeshBasicMaterial({color:new THREE.Color(hex).lerp(color(hex),.78)}));o.material=map.get(hex);return}
   }
   const t=o.material.color,br=.24*t.r""")
sub('part(k?edge:0xca8a39', 'part(edge')
# White robes would hide the outfit colour, so they take a tint of it.
sub('if(hex===0xffb323)c=edge;', 'if(hex===0xffb323)c=edge;if(c===shine&&k&&root.userData.pale49)c=new THREE.Color(shine).lerp(new THREE.Color(main),high===0||hex===0xf0f3ff&&high<1.6?.5:.22).getHex();')
sub('healer?.32:.243,k?stone:iris);', 'healer?.32:.243,stone);\n' + read('crest49.js'))

# The samurai has no mask, yet V48 drew him with the masked mouth.
sub('h===5||h===14,false]', "(h===5||h===14)&&id!=='hx_samurai',false]")

# ---- UR bodies ----
sub('function make(id,v,skin47=0){', 'function make(id,v,skin47=0,look=0){')
sub("const J=v.J||{},key=id+'-'+v.h+'-'+skin47;", "const J=v.J||{},key=id+'-'+v.h+'-'+(look?'UR'+look:skin47);v.look49=look;")
sub('let obj=h!=null?hero(h,id):figure(e!=null?25+e:n);if(h!=null)regalia47',
    'let obj=look?costume49(look,J.shA?.position.x>0?1:-1):h!=null?hero(h,id):figure(e!=null?25+e:n);if(h!=null&&!look)regalia47')
sub('let b=new THREE.Box3().setFromObject(obj),scale=', 'let b=obj.userData.box49||new THREE.Box3().setFromObject(obj),scale=')
sub('let spec=h!=null?[1.906', 'let spec=look?[1.924,.576,1,UR49[look].tint,false,false]:h!=null?[1.906')
sub('voxHero=function(id,sk=0){', 'voxHero=function(id,sk=0,look=wear49(id)){')
sub('DL37.make(id,v,sk).dl37', 'DL37.make(id,v,sk,look).dl37')
sub('function skinPort(id,k=0){', 'function skinPort(id,k=0,look=wear49(id)){')
sub('key=[id,k,h.ea', 'key=[id,k,look,h.ea')
sub('const v=voxHero(id,k);\n if(i>=0)', 'const v=voxHero(id,k,look);\n if(i>=0)')
sub('if(SKP.size>=86)', 'if(SKP.size>=190)')
sub('function setSkin(i,k){const h=S.heroes[i],u=heroes.find(x=>x.i===i);h.skin=k;',
    'function setSkin(i,k,look=0){const h=S.heroes[i],u=heroes.find(x=>x.i===i);if(look||h.look49)h.look49=owned49(look)?look:0;h.skin=k;')
sub('skinPort(b.id,k)', 'skinPort(b.id,k,0)')
sub("cacheKey=p.id+'-'+(h.skin||0)", "cacheKey=p.id+'-'+(h.skin||0)+'-'+wear49(p.id)")
sub('if(!avatar){avatar=voxHero(id,h.skin||0);', 'if(!avatar){avatar=voxHero(id,h.skin||0,0);')
sub('let skin=page===0?k:h.skin;dispose38();', 'let skin=page===0?k:h.skin||0;dispose38();')
sub('model=voxHero(HEROES[i].id,skin);', 'model=voxHero(HEROES[i].id,skin,page===0?0:wear49(HEROES[i].id));')

# ---- gear and aura on a dressed hero ----
sub('const held45=appearance45(id,h.ew);v.action39=EQ[held45]?.model||HEROES[HIDS.indexOf(id)]?.cls;',
    "const held45=v.look49?null:appearance45(id,h.ew);v.action39=v.look49?'ur'+v.look49:EQ[held45]?.model||HEROES[HIDS.indexOf(id)]?.cls;")
sub('c=new C([0xffffff,0x965eff,0x66edff,0xffbf34,a.c][k||0])', 'c=new C(v.look49?UR49[v.look49].fx[0]:dye49(i,k||0)[3])')
sub('if(k===4){\n  for(let n=0;n<4+a.j;n++)', 'if(!v.look49&&k===4){\n  for(let n=0;n<4+a.j;n++)')
sub('n%2?0xff5722:0xffd99a', 'dye49(i,k)[n%2?2:3]')
sub(' if(h.ea){\n let metal=', ' if(!v.look49&&h.ea){\n let metal=')
sub('if(k===4){let r=v.circle38=rune38(a.c,5+a.j)', 'if(!v.look49&&k===4){let r=v.circle38=rune38(c,5+a.j)')
sub('v.aura48=aura48(k,i);', 'v.aura48=aura48(k||0,i,v.look49);')
span('function aura48(k,i){', ' let geo=new THREE.BufferGeometry(),attr=', """function aura48(k,i,look=0){
 const colors=look?UR49[look].fx:dye49(i,k).slice(2,4).reverse();
 let pos=[],rgb=[],n=look?[0,27,14,24][look]:[7,20,12,14,27][k];
""")
sub('t*[0,.52,.29,.314,.72][k]', 't*[.2,.52,.29,.314,.72][k]')
sub('   if(k===1){x=Math.cos(a+p*3)', """   if(look===1){ // Bronze sound: dashed rings that widen as they climb.
    const g=Math.floor(j/9),q=(t*.42+g/3)%1,b=j%9*.698+g*.35;p=q;r=.33+.25*q;x=Math.cos(b)*r;z=Math.sin(b)*r;y=.05+.62*q;w=.042;h=.013;sk=0
   }else if(look===2){ // Moths: two wings opening and closing on wandering loops.
    const b=a+t*.5;x=(.42+.1*Math.sin(t*.9+j*2))*Math.cos(b);z=(.42+.1*Math.cos(t*.7+j))*Math.sin(b);y=.5+.36*Math.sin(t*.8+j*1.7);p=.5;w=.008+.03*Math.abs(Math.sin(t*9+j*1.3));h=.025;sk=.016
   }else if(look===3){ // A dial of twelve marks. One lights up each half second.
    const c=j%12,b=c*Math.PI/6,now=Math.floor(t*2)%12===c,inner=j>11;p=.5;r=inner?.4:.54;x=Math.cos(b)*r;z=Math.sin(b)*r;y=inner?.035:.05+(now?.06:0);w=now?.014:.009;h=inner?.014:now?.1:.034;sk=0
   }else if(k===0){x=Math.cos(a)*.41;z=Math.sin(a)*.41;y=.07+.5*p;w=.0075;h=.021;sk=.004}
   else if(k===1){x=Math.cos(a+p*3)""")
sub('rgb.push(col.r,col.g,col.b)\n }\n geo.setAttribute', 'rgb.push(col.r,col.g,col.b)\n }\n geo.setAttribute')
sub('new THREE.Color(colors[(i+j)%2])', 'new THREE.Color(colors[look===3?(j%3?0:1):look?j%3:(i+j)%2])')

# ---- UR attacks ----
sub("  const plate=['knight','berserker'].includes(id);", "  const plate=!v.look49&&['knight','berserker'].includes(id);")
sub('specular:w?0x827766:plate?0x393b48:0x11101a', 'specular:w?0x827766:v.look49?0x040404:plate?0x393b48:0x11101a')
sub(" // Give ranged weapons a draw and release", """ if(v.look49){ // The big UR weapons stay above the body in a cast and swing through in a strike.
  if(s.skill>=0){const c=s.skill<.25?ease(s.skill/.25):s.skill<.8?1:1-ease((s.skill-.8)/.2);J.wrA.rotation.x=2.75*c;J.wrB.rotation.x=(v.look49===3?2.3:0)*c;J.torso.rotation.y=(v.look49===3?Math.sin(s.skill*12.566)*.5:0)*c}
  else if(s.atk>=0){const k=s.atk,c=ease(cl((k-.34)/.2))*(1-ease(cl((k-.68)/.32)));J.wrA.rotation.x=[0,2.15,1.15,1.7][v.look49]*c;if(v.look49===3)J.wrB.rotation.x=1.5*c}
 }
 // Give ranged weapons a draw and release""")
sub("   case 'axe':J.torso.rotation.y+=.52*pull", """   case 'ur1':J.shB.rotation.x=J.shA.rotation.x*.8;J.elB.rotation.y=.9*pull;J.shA.rotation.z=-.5*pull;J.torso.rotation.x+=.42*snap;J.hips.position.y-=.12*snap;J.knA.rotation.x+=.5*snap;J.knB.rotation.x+=.5*snap;break;
   case 'ur2':v.g.position.y+=.2*pull;J.shA.rotation.x=-1.5*pull;J.shA.rotation.z=-.75*pull;J.shB.rotation.x=-.5*pull;J.shB.rotation.z=1.25*pull;J.torso.rotation.x=-.16*pull;J.torso.rotation.y=.35*Math.sin(k*6.283);J.hpA.rotation.x+=.3*pull;J.hpB.rotation.x+=.45*pull;break;
   case 'ur3':J.torso.rotation.y=1.05*pull-1.9*snap;J.shA.rotation.x=-1.45*pull;J.shA.rotation.z=-1.2*pull+1.5*snap;J.shB.rotation.x=-1.3*pull;J.shB.rotation.z=1.15*pull-1.4*snap;J.elB.rotation.x=-.2;J.hips.position.z+=.18*snap;break;
   case 'axe':J.torso.rotation.y+=.52*pull""")
sub("id=mode===0?blades45.indexOf(weapon):hero?forms45[u.kind]", "look=hero?u.vm?.look49|0:0,id=look?117+look*3+mode:mode===0?blades45.indexOf(weapon):hero?forms45[u.kind]")
sub('color=mode===0?E.col:', 'color=look?UR49[look].fx[0]:mode===0?E.col:')
sub('let n=counts45[id]||3+id%5;', 'let n=trail49[id]||counts45[id]||3+id%5;if(look)burst49(u,t,mode);')
sub('dur:mode===0?.26+id*.006:mode===1?.63+id%6*.04:1.12+id%7*.064,', 'dur:look?[.42,.85,1.35][mode]:mode===0?.26+id*.006:mode===1?.63+id%6*.04:1.12+id%7*.064,')
sub('    let x=0,y=1,z=0,beam=false;\n    switch(id){', '    let x=0,y=1,z=0,beam=false;\n    if(id>=120&&id<=128)[x,y,z]=curve49(id,j,n,u,k,i);else switch(id){')
sub("if(!u||u.side!=='h')return;const sig=V29_SIG[u.kind];", "if(!u||u.side!=='h'||u.vm?.look49)return;const sig=V29_SIG[u.kind];")
sub('c=V29_SIG[u.kind][2],p=t.pos.clone();', 'c=u.vm?.look49?UR49[u.vm.look49].fx[0]:V29_SIG[u.kind][2],p=t.pos.clone();')
sub(" if(S.gfx.fx&&!reduced42.matches){\n  const self=['shield'", " if(S.gfx.fx&&!reduced42.matches&&!u.vm?.look49){\n  const self=['shield'")
sub("name=p2?D[5]:D[0],pat=p2?D[6]:D[1],el=D[2],C=EC[el]", "ur=u.side==='h'&&UR49[u.vm?.look49],name=ur?ur.act[2]:p2?D[5]:D[0],pat=p2?D[6]:D[1],el=D[2],C=ur?ur.fx:EC[el]")

sub('.altar:is(.revealed40,.altar){width:min(100%,340px)}', '.altar:is(.revealed40,.altar){width:min(100%,340px);margin-inline:auto}')

# ---- summon, wear and workshop screens ----
sub("if(S.autoSkill==null)S.autoSkill=true;if(!S.afk)", read('ur49.js') + "if(S.autoSkill==null)S.autoSkill=true;if(!S.afk)")
sub('<div class="flex">${button(\'f4\',\'ปลุกผู้พิทักษ์\')}', '''<div class="flex">${button('ur','แท่นอัญเชิญ UR<small>'+(!urLeft49().length?'ได้ครบทั้ง 3 ตัวแล้ว':urCost49()?'ครั้งละ '+fmt(UR_GOLD49)+' ทอง · ไม่ซ้ำ':'ครั้งแรกฟรี · มี 3 ตัว ไม่ซ้ำ')+'</small>','gold')}</div>
 <div class="flex">${button('f4','ปลุกผู้พิทักษ์')}''')
sub(" if(z==='x')return leave();\n", " if(z==='x')return leave();\n if(z==='ur')return openUR49(focus,()=>{if(!hub.hidden)paint(true)});\n")
sub("if(!z)return;if(z==='close')return close();", "if(!z)return;if(z==='close')return close();if(z==='ur'){close();return openUR49(i)}")
sub(" let list=page?paints:SKINS.map(s=>s.n),", " let list=page?paints:SKINS.map((s,j)=>outfit49(i,j)),")
sub("""'<span style="color:'+((page?['#eee','#ff8350','#63faff','#fe96ff']:['#eee','#af87ff','#82edff','#ffce65','#'+a.c.getHexString()])[j])+'">◆</span> '""",
    """(page?'<span style="color:'+['#eee','#ff8350','#63faff','#fe96ff'][j]+'">◆</span> ':dye49(i,j).slice(1,4).map(c=>'<span style="color:'+hex49(c)+'">◆</span>').join('')+'<br>')""")
sub("own,'go38')\n }else if(page===2){", "own,'go38');if(!page)body+=btn('ur',(wear49(HEROES[i].id)?'กำลังสวมร่าง '+UR49[wear49(HEROES[i].id)].name+' · ':'')+'เปิดแท่น UR',own,'link38')\n }else if(page===2){")
sub('alt="">${s.n}<br>${own?(h.skin===k?', 'alt="">${outfit49(SEL,k)}<br>${own?(h.skin===k&&!wear49(b.id)?')
sub("""class="${h.skin===k?'on':''} ${own""", """class="${h.skin===k&&!wear49(b.id)?'on':''} ${own""")
sub("toast('gem','ปลดล็อกสกิน '+s.n)", "toast('gem','ปลดล็อกสกิน '+outfit49(SEL,k))")

(out / 'game39.html').write_text(g, encoding='utf-8')
i = (src / 'index.html').read_text(encoding='utf-8')
assert i.count('V48') == 1 and i.count('game39.html?v=48') == 1
i = i.replace('game39.html?v=48', 'game39.html?v=49')  # otherwise phones keep the old game
(out / 'index.html').write_text(i.replace('V48', 'V49'), encoding='utf-8')
w = (src / 'sw.js').read_text(encoding='utf-8')
assert w.count("const C='lava-v46';") == 1
(out / 'sw.js').write_text(w.replace("const C='lava-v46';", "const C='lava-v49';"), encoding='utf-8')
print('built', out)
