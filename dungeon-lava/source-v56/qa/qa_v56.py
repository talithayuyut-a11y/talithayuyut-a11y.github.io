#!/usr/bin/env python3
"""Dungeon Lava V56 TEST checks, run side by side with V55.

    python3 qa_v56.py --old V55_SITE_DIR --new V56_SITE_DIR [--json out.json]

Headless Chromium, local files only. No real server, account or save is touched.
"""
from pathlib import Path
import argparse, json, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--old', required=True); ap.add_argument('--new', required=True); ap.add_argument('--json')
A = ap.parse_args(); OLD, NEW = Path(A.old), Path(A.new)
KEY = "requestAnimationFrame(loop);\nif('serviceWorker'"
fails = 0; report = []


def check(name, ok, detail=''):
    global fails
    fails += not ok; report.append({'name': name, 'pass': bool(ok), 'detail': detail})
    print(('PASS' if ok else 'FAIL') + ': ' + name + (f' — {detail}' if detail != '' else ''), flush=True)


def page(b, root, vp=(390, 844), mobile=True, inject=True):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=mobile, is_mobile=mobile, service_workers='block')
    p = c.new_page(); p.errs = []

    def handle(r):
        u = r.request.url.split('?')[0]; f = Path(root) / (u.replace('http://localhost/', '') or 'index.html')
        if not u.startswith('http://localhost/') or not f.is_file(): return r.abort()
        if inject and f.name == 'game39.html':
            s = f.read_text(encoding='utf-8'); assert s.count(KEY) == 1
            return r.fulfill(body=s.replace(KEY, 'window.qa=c=>eval(c);\n' + KEY), content_type='text/html')
        r.fulfill(path=f)
    p.route('**/*', handle); p.on('pageerror', lambda e: p.errs.append(str(e)))
    p.on('console', lambda m: p.errs.append(m.text[:200]) if m.type in ('warning', 'error') and any(k in m.text for k in ('V37', 'VFX', 'Cinematic')) else None)
    p.set_default_timeout(120000); return p


def game(b, root, save=None, vp=(390, 844)):
    p = page(b, root, vp)
    if save is not None: p.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('lavaGuest39',%s)}" % json.dumps(save))
    p.goto('http://localhost/game39.html'); p.wait_for_function("typeof window.qa==='function'")
    if save is None:
        p.evaluate("document.querySelector('[data-class=\"0\"]').click()")
        for _ in range(3):
            p.wait_for_timeout(400); p.evaluate("()=>{document.querySelector('#cutSkip')?.click();const d=document.getElementById('dlg');for(let i=0;i<60&&!d.hidden;i++)d.click()}")
    return p


q = lambda p, c: p.evaluate('c=>qa(c)', c)

# Hand tracker: remembers the real palm mesh of every hero body as it is assembled.
HOOK = """{window.__palm={};window.__own={};const last=typeof hero56Refine==='function'?'hero56Refine':'hero55Assemble',f55=hero55Assemble;let ref=null;
const find=(obj,A)=>{let r=null;obj.updateMatrixWorld(true);obj.traverse(o=>{if(!o.isMesh||o.userData.arm38||o.userData.art51Part||o.parent!==obj||/finger|thumb|knuckle/.test(o.name))return;const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());if(Math.abs(c.x)>.48&&c.y>.56&&c.y<.79&&c.z>.06&&c.z<.26&&s.x>.26&&s.x<.43&&s.y>.21&&s.y<.37&&s.z>.29&&s.z<.52)(r=r||{})[c.x*A>0?'A':'B']=o});return r};
const done=(obj,id,k,r)=>{obj.updateMatrixWorld(true);const y0=obj.userData.box49.min.y,H=obj.userData.box49.max.y-y0,out={y0,H};for(const s in r)out[s]=new THREE.Box3().setFromObject(r[s]).getCenter(new THREE.Vector3()).toArray();__palm[id+k]=out;
 let best={};obj.traverse(o=>{if(!o.isMesh||!o.userData.arm38)return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,c=b.getCenter(new THREE.Vector3()),a=new THREE.Vector3(c.x,b.min.y,c.z).applyMatrix4(o.matrixWorld),e=new THREE.Vector3(c.x,b.max.y,c.z).applyMatrix4(o.matrixWorld);const side=(o.userData.bone47||'').slice(2);if(!r[side])return;const l=new THREE.Line3(a,e),h=new THREE.Vector3(...out[side]),d=l.closestPointToPoint(h,true,new THREE.Vector3()).distanceTo(h)/H;best[side]=Math.min(best[side]??9,d)});__own[id+k]=best};
if(last==='hero56Refine'){hero55Assemble=function(o,id,h,k,A){ref=null;const r=f55(o,id,h,k,A);ref=find(o,A);return r};const g=hero56Refine;hero56Refine=function(o,id,h,k,A){const r=g(o,id,h,k,A);if(ref)done(o,id,k,ref);return r}}
else hero55Assemble=function(o,id,h,k,A){const r=f55(o,id,h,k,A),p=find(o,A);if(p)done(o,id,k,p);return r}}0"""
POSES = "[['idle',{}],['walk',{spd:1,time:1.1}],['a2',{atk:.2}],['a4',{atk:.4}],['a6',{atk:.6}],['a8',{atk:.85}],['s1',{skill:.12}],['s5',{skill:.5}],['s9',{skill:.9}]]"
GRIP = """((id,k,ew,ea)=>{const i=HIDS.indexOf(id),h=S.heroes[i],o=[h.ew,h.ea];h.ew=ew;h.ea=ea;while(!__palm[id+k]&&k<4){voxHero(id,k,0);if(!__palm[id+k])k++}const v=voxHero(id,k,0);[h.ew,h.ea]=o;const P=__palm[id+k];if(!P)return {worst:9,bad:1};const eq=v.bound39.find(m=>m.userData.equipment55),H=v.h,s=H/P.H;let worst=0,bad=0;if(!eq)return {native:__own[id+k]};
 const L=new THREE.Vector3(P.A[0]*s,(P.A[1]-P.y0)*s,P.A[2]*s).applyMatrix4(v.bind39.shA);
 for(const [n,p] of %s){RIG.pose(v,Object.assign({time:1.3,dt:.03,spd:0,atk:-1,skill:-1,sp:-1,dead:-1,hit:0,stun:0},p));v.t.updateMatrixWorld(true);const hand=v.J.shA.localToWorld(L.clone()),g=eq.getWorldPosition(new THREE.Vector3()),d=hand.distanceTo(g)/H;if(!Number.isFinite(d))bad++;worst=Math.max(worst,d)}
 return {worst,bad}})""" % POSES
HASH = """(v=>{let n=7,t=0;const add=x=>{n=(n*31+Math.round(x*1e4))|0};v.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position||o.userData.volatile)return;const p=o.geometry.attributes.position;for(let i=0;i<p.array.length;i++)add(p.array[i]);const c=o.geometry.attributes.color;if(c)for(let i=0;i<c.array.length;i++)add(c.array[i]);t+=(o.geometry.index?.count||p.count)/3});return [n,t|0]})"""
RIGHASH = "(v=>{const o={h:v.h};for(const k in v.J||{})if(v.J[k]?.position)o[k]=[...v.J[k].position.toArray(),v.J[k].parent===v.g].map(x=>typeof x==='number'?+x.toFixed(5):x);return JSON.stringify(o)})"
CAST = """(()=>{window.__cast=(i,look,mode)=>{let seed=12345;const R0=Math.random;Math.random=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
 if(CUT)endCut();end42();later=[];ULTBUSY=0;choosing=false;CUT=false;PAUSED=true;TAB='world';pend=false;dlgOn=false;S.auto=false;S.autoSkill=false;S.gfx.fx=1;S.gfx.reel42=1;S.gfx.cam=0;S.speed=1;
 const h=S.heroes[i];h.owned=true;h.lv=30;h.sk=0;if(look)S.ur49=[look];h.look49=look||0;
 const f=window.__f||(window.__f=(()=>{const k=packs[0];if(!k.mobs?.some(m=>m.alive))spawnPack(k);return foes().find(x=>x.alive&&!arenaPack(x.pack))||foes()[0]})());
 for(const h of heroes){scene.remove(h.root);h.bar?.remove()}heroes.length=0;const u=mkHero(i,0);heroes.push(u);u.pos.copy(f.pos);u.pos.x-=3;u.root.position.copy(u.pos);u.hide=false;u.alive=true;u.hp=1000;u.max=100000;u.en=100;u.ug=100;u.ucd=0;u.atk=150;
 L.copy(u.pos);f.alive=true;f.aggro=true;f.hp=f.max=1e8;f.stun=99;f.curse=0;f.shield=0;for(const o of foes())if(o!==f)o.aggro=false;lastSkillScene53=-Infinity;PAUSED=false;
 let t=0,hits=[],heals=[],au=[];/* the game mutes late impacts by wall clock, so tie that clock to the simulated one */const now0=performance.now();performance.now=()=>now0+t*1000;const h0=hurt,l0=heal,s0=snd;hurt=(a,b,c)=>{const z=a.hp,r=h0(a,b,c);if(a===f)hits.push([+t.toFixed(3),Math.round(z-a.hp)]);return r};heal=(a,b)=>{heals.push([+t.toFixed(3),Math.round(b)]);return l0(a,b)};snd=(n,a,o)=>{au.push([+t.toFixed(3),n]);return true};let end=null,r=null,tris=0,calls=0;
 try{if(mode==='skill'){manualSkill53=true;skill(u,[f],f);manualSkill53=false}else ultFire(u,f);r=reel42;const dur=r?.duration||0;while(t<dur+.2){const d=1/60;t+=d;update(d);if(typeof ultTick==='function')ultTick(d);motionTime+=d;anim(d,motionTime);VFX.tick(d,d);signatureTick(d);shot42(d);if(r&&!reel42&&end==null)end=+t.toFixed(3);u.hp=1000;u.cd=9;u.atkCd=9;if(Math.abs(t-r.release)<.009&&reel42){cineRender53();tris=renderer.info.render.triangles;calls=renderer.info.render.calls}}}finally{hurt=h0;heal=l0;snd=s0;PAUSED=true;Math.random=R0;delete performance.now}
 const inside=hits.filter(x=>x[0]<=r.duration),hl=heals.filter(x=>x[0]<=r.duration);return {hits:inside,heals:hl,first:Math.min(inside[0]?.[0]??9,hl[0]?.[0]??9),hit:inside[0]?.[0]??null,impact:r.impact??r.release+(mode==='skill'?.20:.36),rel:r.release,end,dur:r.duration,cue:au.find(x=>/^(skill|ult|ur)_/.test(x[1])),bang:au.find(x=>/slam|crit|hit_|heal/.test(x[1])),form:!!u.vm.hunterActive52,left:scene.children.filter(o=>/V5[3-6]/.test(o.name)).length,tris,calls}}})();0"""

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
    P = {}
    for tag, root in (('55', OLD), ('56', NEW)):
        P[tag] = game(b, root); q(P[tag], 'PAUSED=true;' + HOOK)
    o, n = P['55'], P['56']
    both = lambda c: (q(o, c), q(n, c))

    # ---- locked content ----
    x, y = both("JSON.stringify([HEROES,EQ,FOES,UR49,ULT,SKINS,TOWNS,gachaCost(1),gachaCost(10),HEROES.map((h,i)=>heroStats(i))])")
    check('Heroes, gear, enemies, UR list, skills, skins, prices and stats are identical to V55', x == y, f'{len(x)} characters compared')
    check('UR 18 keep every ID and name', q(n, 'UR49.filter(Boolean).length') == 18 and both("UR49.filter(Boolean).map(u=>u.id+u.name).join()")[0] == both("UR49.filter(Boolean).map(u=>u.id+u.name).join()")[1])
    x, y = both(f"Array.from({{length:18}},(_,j)=>{{const v=voxHero(HIDS[0],0,j+1);const keep=[];v.g.traverse(o=>{{if(o.isMesh&&o.userData.body38)keep.push({HASH}(o))}});return JSON.stringify(keep)}})")
    check('UR 18 body meshes are unchanged, vertex for vertex', x == y, sum(a == c for a, c in zip(x, y)))
    x, y = both(f"[hunterAdult52,hunterScarlet52,hunterGuanyin52].map(f=>JSON.stringify({HASH}(f(1))))")
    check('The 3 temporary UR forms are unchanged', x == y, len(x))
    ids = q(n, "[...HIDS,...NPC55_IDS.filter(x=>!x.startsWith('npc.')),...MONSTER54_IDS]")
    x, y = both(f"{json.dumps(ids)}.map(id=>{RIGHASH}(voxHero(id)))")
    check('Native rigs, joint pivots and heights are unchanged', x == y, f'{sum(a == c for a, c in zip(x, y))}/{len(ids)} rigs')

    # ---- models ----
    x = q(n, "(()=>{const bad=[];let parts=0,tri=0;for(const id of HIDS)for(let k=0;k<5;k++){const v=voxHero(id,k,0);let t=0,fin=1;v.g.traverse(o=>{if(o.isMesh&&o.userData.body38){const a=o.geometry.attributes.position.array;t+=a.length/9;for(let i=0;i<a.length;i+=11)if(!Number.isFinite(a[i]))fin=0}});if(!fin||!v.face47||!v.aura48||!t)bad.push(id+k);tri=Math.max(tri,t);parts++}return {bad,parts,tri}})()")
    check('All 30 heroes x 5 outfits build with a face, aura and finite geometry', x['parts'] == 150 and not x['bad'], x)
    npc = "NPC55_IDS.map(id=>{const r=NomadWorld&&(id.startsWith('npc.')?{guildmaster:'n_commander',smith:'n_smith',potion:'n_alchemist',gear:'n_guild',exchange:'n_gem',innkeeper:'n_healer',priest:'n_priestess',travel:'n_portal'}[id.split('.')[2]]:0);const v=r?npc55AliasVox(id,r):voxHero(id);let y=9;v.t.updateMatrixWorld(true);v.g.traverse(o=>{if(o.isMesh&&o.visible)y=Math.min(y,new THREE.Box3().setFromObject(o).min.y)});return [id,+y.toFixed(3),!!v.dl37]})"
    x = q(n, npc); check('39 townsfolk build and stand on the ground', len(x) == 39 and all(r[2] and r[1] > -.12 for r in x), [r for r in x if not r[2] or r[1] <= -.12])
    x = q(n, "MONSTER54_IDS.map(id=>{const v=voxHero(id);let t=0;v.g.traverse(o=>{if(o.isMesh&&o.visible)t++});return t})"); check('24 monsters and bosses build', len(x) == 24 and min(x) > 0)
    x, y = both(f"[0,1,2,3,4,5].map(i=>JSON.stringify({HASH}(guardian48(i,{{rank:3,d:2,v:1}},true))))"); check('6 guardian species are unchanged', x == y)
    x = q(n, "HIDS.map((id,i)=>{const h=S.heroes[i],s=h.soul38;h.soul38={rank:3,d:1,v:1};const v=voxHero(id,0,0);h.soul38=s;return !!v.spirit38})"); check('Guardians attach to all 30 heroes', all(x))

    # ---- weapon in hand ----
    own = "HIDS.map((id,i)=>{const r=%s(id,0,null,null);return [id,r.native?Math.max(...Object.values(r.native),0):r.worst,!!r.native]})" % GRIP
    x, y = both(own)
    skip = {'hx_brawler'}  # gauntlets enclose the fist, so an axis distance does not apply
    vx, vy = [r[1] for r in x if r[0] not in skip], [r[1] for r in y if r[0] not in skip]
    out55, out56 = sum(v > .09 for v in vx), sum(v > .09 for v in vy)
    check('Default weapon of every hero runs through the fist in 9 poses', out56 == 0, f'outside the hand: V55 {out55}/29, V56 {out56}/29; worst distance {max(vx):.3f} -> {max(vy):.3f} body heights')
    combo = "(()=>{const f=%s;let w=0,bad=0,n=0,lost=0;for(const id of ['knight','rogue','mage','hy_dragonlord','hx_nun'])for(const ew of blades45)for(const ea of ['a1','a2','a3']){const r=f(id,n%%5,ew,ea);w=Math.max(w,r.worst);bad+=r.bad;lost+=r.worst>.09;n++}return {n,bad,lost,w:+w.toFixed(3)}})()" % GRIP
    x, y = both(combo)
    check('21 weapons x 3 armours x 5 body types stay in hand', y['bad'] == 0 and y['lost'] == 0, {'V55 out of hand': f"{x['lost']}/{x['n']}", 'V56': f"{y['lost']}/{y['n']}", 'worst V55': x['w'], 'worst V56': y['w']})

    # ---- portraits ----
    crop = """(async(list)=>{let cut=0;const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d',{willReadFrequently:true});for(const [i,k,l] of list){const im=new Image();im.src=skinPort(HIDS[i],k,l);await im.decode();x.clearRect(0,0,320,320);x.drawImage(im,0,0);const d=x.getImageData(0,0,320,320).data;let e=0;for(let j=0;j<320;j++)for(const p of [j,319*320+j,j*320,j*320+319])if(d[p*4+3]>200)e++;if(e>4)cut++}return cut})(%s)"""
    lst = [[i, k, 0] for i in range(30) for k in range(5)] + [[0, 0, j] for j in range(1, 19)]
    x, y = both(crop % json.dumps(lst)); check('Portraits keep wings, hats and weapons inside the frame', y == 0, f'cropped: V55 {x}/168, V56 {y}/168')

    # ---- scenery ----
    blk = "Object.keys(PSZ).map(id=>{const c=voxGeo(id).body.attributes.color.array;let n=0;for(let i=0;i<c.length;i+=9)if(c[i]+c[i+1]+c[i+2]===0)n++;return n/2}).reduce((a,b)=>a+b,0)"
    x, y = both(blk); check('Scenery has no black holes', y == 0, f'pure black faces: V55 {x:.0f}, V56 {y:.0f}')

    # ---- skills and ultimates ----
    for p in (o, n): q(p, CAST)
    late55 = []; late56 = []; dmg = []; early = []; cue = []; left = []; tri55 = []; tri56 = []; call56 = []; call55 = []
    for i, l in [(i, 0) for i in range(30)] + [(0, l) for l in range(1, 19)]:
        for m in ('skill', 'ult'):
            c = f"__cast({i},{l},'{m}')"; u, v = both(c); key = f'{"UR%d" % l if l else i}/{m}'
            ref = lambda r: (r['hit'] if r['hit'] is not None and not (r['heals'] and i not in (29, 0) and l == 0 and r['hit'] > r['heals'][0][0]) else r['first'])
            late55.append(abs(u['impact'] - ref(u))); late56.append(abs(v['impact'] - ref(v)))
            if late56[-1] > .045: early.append((key, round(v['impact'], 2), ref(v)))
            if [u['hits'], u['heals']] != [v['hits'], v['heals']]: dmg.append(key)
            if u['cue'] != v['cue'] or u['bang'] != v['bang'] or u['rel'] != v['rel'] or u['dur'] != v['dur']: cue.append((key, 'V55', u['cue'], u['bang'], u['rel'], u['dur'], 'V56', v['cue'], v['bang'], v['rel'], v['dur']))
            if v['left'] or v['form'] or v['end'] is None or v['end'] < v['dur'] - .02 or v['end'] - ref(v) < .6: left.append((key, v['end'], v['left']))
            tri55.append(u['tris']); tri56.append(v['tris']); call55.append(u['calls']); call56.append(v['calls'])
    check('96 casts: damage, healing and their timing equal V55 (seeded)', not dmg, dmg[:6])
    check('96 casts: release sound, hit sound and scene length equal V55', not cue, cue[:6])
    check('96 casts: picture lands with the damage and its sound (within 0.045 s)', not early, f'mean gap V55 {sum(late55)/96:.3f} s, max {max(late55):.3f}; V56 mean {sum(late56)/96:.3f}, max {max(late56):.3f} {early[:5]}')
    check('96 casts: the scene never cuts away before it ends and leaves nothing behind', not left, left[:4])
    check('Cutscene load', max(call56) < 400, f'triangles max {max(tri55)} -> {max(tri56)}, draw calls max {max(call55)} -> {max(call56)}')
    check('No script errors in models, poses, portraits and casts', not o.errs and not n.errs, [o.errs[:2], n.errs[:2]])
    for p in (o, n): p.context.close()

    # ---- saves ----
    STRIP = "(()=>{const c=JSON.parse(JSON.stringify(S));for(const k of ['last','pos','afk','gps','xps'])delete c[k];return c})()"
    o = game(b, OLD)
    q(o, """S.gold=54321;S.inv.gem=77;S.inv.rune=9;S.heroes.forEach((h,i)=>{if(i<12){h.owned=true;h.lv=12+i;h.star=i%5}});S.heroes[1].own=[0,2,4];S.heroes[1].skin=4;S.heroes[1].ew=blades45[2];S.heroes[1].ewl=6;S.heroes[1].ea='a2';S.heroes[1].soul38={rank:3,d:4,v:2};S.ur49=[1,5,17];S.urPulls49=3;S.heroes[3].look49=5;S.eq[blades45[4]]=2;setTeam([1,3]);save()""")
    s55 = o.evaluate("localStorage.getItem('lavaGuest39')"); a = json.loads(s55)
    n = game(b, NEW, save=s55); z = q(n, STRIP); gold = z['gold'] >= a['gold']
    diff = [k for k in a if k in z and a[k] != z[k] and k not in ('gold', 'last', 'pos')]
    check('A V55 save (fixture) opens in V56 with nothing changed', not diff and gold and not n.errs, diff + n.errs[:1])
    check('Worn UR, outfit, weapon, armour and guardian all come back', (lambda f: q(n, f) == q(o, f) == '5,4,true,a2,3,3,[0,5,1]')("[S.heroes[3].look49,S.heroes[1].skin,S.heroes[1].ew===blades45[2],S.heroes[1].ea,S.heroes[1].soul38.rank,heroes.length,JSON.stringify(S.team)].join()"), 'party of 3 in both versions')
    q(n, 'save()'); s56 = n.evaluate("localStorage.getItem('lavaGuest39')")
    check('Save schema is identical', sorted(json.loads(s56)) == sorted(json.loads(s55)) and sorted(json.loads(s56)['heroes'][1]) == sorted(json.loads(s55)['heroes'][1]))
    r = game(b, OLD, save=s56); z = q(r, STRIP); diff = [k for k in a if k in z and a[k] != z[k] and k not in ('gold', 'last', 'pos')]
    check('Rollback: a V56 save opens in V55 with nothing lost', not diff and not r.errs, diff + r.errs[:1]); r.context.close(); o.context.close()

    # ---- equip and summon ----
    q(n, "S.eq[blades45[0]]=1"); x = q(n, "(()=>{const u=heroes.find(h=>h.i===1),w=u.vm;S.heroes[1].ew=blades45[9];dress38(w,HEROES[1].id,S.heroes[1].skin,S.heroes[1]);const m=w.bound39.filter(x=>x.userData.equipment55);return [m.length,m[0]?.userData.equipment55===blades45[9],!!w.grip56].join()})()")
    check('Swapping a weapon in the world replaces exactly one mesh and keeps it held', x == '1,true,true', x)
    x = q(n, "(()=>{S.gold=5500;const a=pull(1),g1=S.gold;return [g1]})()"); check('One summon costs 500 gold', x == [5000], x)
    n.wait_for_timeout(900); x = q(n, "(()=>{pull(10);return S.gold})()"); check('Ten summons cost 5000 gold', x == 0, x)
    n.wait_for_timeout(900); x = q(n, "(()=>{const k=JSON.stringify(S.heroes.map(h=>h.owned));S.gold=499;pull(1);return [S.gold,k===JSON.stringify(S.heroes.map(h=>h.owned))]})()"); check('Too little gold buys nothing', x == [499, True], x)
    r = q(n, "(()=>{let c={};for(let i=0;i<40000;i++){const r=HEROES[rollOne(false)].rar;c[r]=(c[r]||0)+1}return c.SSR/40000})()"); check('SSR rate is still 5%', abs(r - .05) < .005, round(r, 4))
    n.context.close()

    # ---- real entry point on phone and desktop sizes ----
    for vp, mob in (((390, 844), 1), ((844, 390), 1), ((320, 568), 1), ((1366, 768), 0)):
        p = page(b, NEW, vp, bool(mob), inject=False); tag = f'{vp[0]}x{vp[1]}'
        p.goto('http://localhost/index.html'); p.check('#agree'); p.click('#guest')
        fr = p.frame_locator('iframe'); fr.locator('[data-class="0"]').click(); p.wait_for_timeout(1500)
        g = p.frames[-1]
        for _ in range(4): p.wait_for_timeout(400); g.evaluate("()=>{document.querySelector('#cutSkip')?.click();const d=document.getElementById('dlg');for(let i=0;i<60&&!d.hidden;i++)d.click()}")
        bad = []
        for t in g.evaluate("[...document.querySelectorAll('[data-t]')].map(b=>b.dataset.t)"):
            g.evaluate("t=>document.querySelector(`[data-t=\"${t}\"]`).click()", t); p.wait_for_timeout(500)
            r = g.evaluate("()=>({w:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight-innerHeight})")
            if r['w'] > 1: bad.append((t, r))
            g.evaluate("()=>{const h=document.querySelector('[data-hub=x]');if(h&&h.offsetParent)h.click();document.querySelector('#ur49 .x')?.click();document.querySelector('[data-t=world]')?.click()}")
        p.wait_for_timeout(700)
        hud = g.evaluate("()=>{const o=[...document.querySelectorAll('[data-t]')].map(b=>b.getBoundingClientRect()).filter(r=>r.width);return {n:o.length,min:Math.min(...o.map(r=>r.height)),inside:o.every(r=>r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1)}}")
        check(f'{tag}: login page → guest → game, every tab opens, menu bar fits', 'v=56' in p.locator('iframe').get_attribute('src') and not bad and hud['inside'] and hud['min'] >= 40 and not p.errs, [hud, bad[:2], p.errs[:2]]); p.context.close()
    b.close()
if A.json: Path(A.json).write_text(json.dumps({'failed': fails, 'checks': report}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'\n{len(report) - fails}/{len(report)} passed'); sys.exit(1 if fails else 0)
