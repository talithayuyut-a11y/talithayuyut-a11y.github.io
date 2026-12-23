#!/usr/bin/env python3
"""Dungeon Lava V49 QA: outfits, faces, UR banner, saves and V48 regression.

    python3 qa_v49.py --old V48_DIR [--shots DIR]

Runs the shipped files in headless Chromium. It never contacts the real server
and only touches the browser profile it creates.
"""
from pathlib import Path
import argparse, base64, json, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=str(Path(__file__).resolve().parent))
ap.add_argument('--old', required=True)
ap.add_argument('--shots')
A = ap.parse_args()
NEW, OLD = Path(A.root), Path(A.old)
SHOTS = Path(A.shots) if A.shots else None
if SHOTS: SHOTS.mkdir(parents=True, exist_ok=True)
KEY = "requestAnimationFrame(loop);\nif('serviceWorker'"
fails = 0


def check(name, ok, detail=''):
    global fails
    fails += not ok
    print(('PASS' if ok else 'FAIL') + ': ' + name + (f' — {detail}' if detail != '' else ''), flush=True)


def game(b, root, vp=(390, 844), save=None, mobile=True, start=True, dpr=1):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=mobile, is_mobile=mobile,
                      service_workers='block', device_scale_factor=dpr)
    p = c.new_page(); p.errs = []

    def handle(r):
        u = r.request.url.split('?')[0]
        f = Path(root) / u.replace('http://localhost/', '')
        if not u.startswith('http://localhost/') or not f.is_file(): return r.abort()
        if f.name == 'game39.html':
            s = f.read_text(encoding='utf-8'); assert s.count(KEY) == 1
            return r.fulfill(body=s.replace(KEY, 'window.qa=c=>eval(c);\n' + KEY), content_type='text/html')
        r.fulfill(path=f)
    p.route('**/*', handle)
    p.on('pageerror', lambda e: p.errs.append(str(e)))
    p.on('console', lambda m: p.errs.append(m.text[:200]) if m.type in ('warning', 'error') and 'V37' in m.text else None)
    p.set_default_timeout(90000)
    if save is not None:
        p.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('lavaGuest39',%s)}" % json.dumps(save))
    p.goto('http://localhost/game39.html'); ready(p)
    if save is None and start:
        p.evaluate("document.querySelector('[data-class=\"1\"]').click()"); clear(p)
    return p


def ready(p): p.wait_for_function("typeof window.qa==='function'", timeout=90000)


def clear(p):
    for _ in range(3):
        p.wait_for_timeout(400)
        p.evaluate("()=>{document.querySelector('#cutSkip')?.click();const d=document.getElementById('dlg');for(let i=0;i<60&&!d.hidden;i++)d.click()}")


def q(p, code): return p.evaluate('c=>qa(c)', code)


STRIP = """(()=>{const c=JSON.parse(JSON.stringify(S));for(const k of ['last','pos','ur49','urPulls49'])delete c[k];
 c.heroes.forEach(h=>delete h.look49);return JSON.stringify(c)})()"""

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--enable-unsafe-swiftshader'])

    # ---------- fresh game ----------
    p = game(b, NEW)
    check('new game starts with no page errors', not p.errs, p.errs[:2])
    check('page is labelled V49', 'V49' in p.title() and 'V49' in (NEW / 'index.html').read_text(encoding='utf-8'))
    check('one-hero start is unchanged', q(p, 'S.team.length===1&&S.heroes.filter(h=>h.owned).length===1'))
    q(p, 'PAUSED=true')

    # ---------- outfits ----------
    d = q(p, """(()=>{const lab=h=>{const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92},[r,g,b]=[h>>16,h>>8&255,h&255].map(f),
      t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,x=t((.4124*r+.3576*g+.1805*b)/.9505),y=t(.2126*r+.7152*g+.0722*b),z=t((.0193*r+.1192*g+.9505*b)/1.089);return [116*y-16,500*(x-y),200*(y-z)]},
      dist=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]));let main=1e9,trim=1e9,aura=1e9,all=1e9,seen=new Set(),names=new Set();
      for(let i=0;i<30;i++)for(let k=0;k<5;k++){seen.add(dye49(i,k).slice(1,4).join());names.add(i+outfit49(i,k));
       for(let m=0;m<k;m++){const a=dye49(i,k),c=dye49(i,m);main=Math.min(main,dist(a[1],c[1]));trim=Math.min(trim,dist(a[2],c[2]));aura=Math.min(aura,dist(a[3],c[3]))}
       for(let j=0;j<30;j++)for(let m=0;m<5;m++)if(j*5+m<i*5+k){const a=dye49(i,k),c=dye49(j,m);all=Math.min(all,dist(a[1],c[1])+dist(a[2],c[2])+dist(a[3],c[3]))}}
      return {heroes:HIDS.length,sets:seen.size,names:names.size,main:+main.toFixed(1),trim:+trim.toFixed(1),aura:+aura.toFixed(1),all:+all.toFixed(1)}})()""")
    check('30 heroes x 5 outfits give 150 different colour sets', d['heroes'] == 30 and d['sets'] == 150 and d['names'] == 150, d)
    check('within a hero, cloth, trim and aura all differ clearly between outfits (Lab distance)', min(d['main'], d['trim'], d['aura']) > 18 and d['all'] > 50, d)
    n = q(p, """(()=>{const urls=new Set();for(let i=0;i<30;i++)for(let k=0;k<5;k++)urls.add(skinPort(HIDS[i],k,0));return urls.size})()""")
    check('all 150 portraits render and are different pictures', n == 150, n)
    n = q(p, """(()=>{let bad=[],geo=v=>{const o=[];v.g.traverse(m=>{if(m.isMesh&&m.userData.body38)o.push(m.geometry.uuid)});return o.sort().join()};
      const u=heroes[0],i=u.i;S.heroes[i].own=[0,1,2,3,4];S.ur49=[1,2,3,4];
      for(let k=0;k<5;k++){setSkin(i,k);if(geo(u.vm)!==geo(voxHero(u.kind,k,0))||!geo(u.vm))bad.push(k)}
      for(let n=1;n<5;n++){wearUR49(i,n);if(geo(u.vm)!==geo(voxHero(u.kind,0,n)))bad.push('UR'+n)}
      setSkin(i,0);S.ur49=[];return bad})()""")
    check('the body worn in the world is the same mesh the portrait and preview draw', not n, n)
    n = q(p, """(()=>{const bad=[];for(let i=0;i<30;i++)for(let k=0;k<5;k++){const v=voxHero(HIDS[i],k,0);if(!v.aura48||!v.face47&&![13].includes(-1))bad.push(HIDS[i]+k)}return bad})()""")
    check('every outfit has an aura and a face', not n, n)
    n = q(p, """(()=>{const o=[];for(const id of HIDS){const v=voxHero(id,0,0),m=v.face47.mesh;o.push([m.position.x,m.position.y,m.position.z,m.scale.x].map(x=>x.toFixed(4)).join())}return o.join('|')})()""")
    po = game(b, OLD); q(po, 'PAUSED=true')
    m = q(po, """(()=>{const o=[];for(const id of HIDS){const v=voxHero(id,0),m=v.face47.mesh;o.push([m.position.x,m.position.y,m.position.z,m.scale.x].map(x=>x.toFixed(4)).join())}return o.join('|')})()""")
    same = sum(x == y for x, y in zip(n.split('|'), m.split('|')))
    check('face position and size match V48 for all heroes', same == 30, f'{same}/30')

    # ---------- UR banner ----------
    tap = "(()=>{urAt49=-1e9;return pullUR49()})()"
    q(p, 'S.gold=0;S.ur49=[];S.urPulls49=0')
    first = q(p, tap)
    check('first UR summon is free with 0 gold', first in (1, 2, 3, 4) and q(p, 'S.gold') == 0, first)
    q(p, 'S.gold=499')
    check('499 gold is refused and nothing is taken', q(p, tap) == 0 and q(p, 'S.gold') == 499 and q(p, 'S.ur49.length') == 1)
    q(p, 'S.gold=1500')
    s2 = q(p, tap); g2 = q(p, 'S.gold'); s3 = q(p, tap); g3 = q(p, 'S.gold'); s4 = q(p, tap); g4 = q(p, 'S.gold')
    check('second, third and fourth cost exactly 500 each', (g2, g3, g4) == (1000, 500, 0), (g2, g3, g4))
    check('no duplicate before the set is complete', sorted([first, s2, s3, s4]) == [1, 2, 3, 4], [first, s2, s3, s4])
    q(p, 'S.gold=9999')
    check('with all four owned, a summon is refused and free of charge', q(p, tap) == 0 and q(p, 'S.gold') == 9999)
    q(p, 'S.ur49=[];S.urPulls49=0;S.gold=5000;urAt49=-1e9')
    check('a double tap counts once', q(p, '[pullUR49(),pullUR49(),S.ur49.length].slice(1).join()') == '0,1')
    for bad in ('NaN', 'undefined', '-50'):
        q(p, f'S.ur49=[1];S.urPulls49=1;S.gold={bad}')
        check(f'gold = {bad} cannot buy', q(p, tap) == 0 and q(p, 'S.ur49.length') == 1)
    c = q(p, "(()=>{const c=[0,0,0,0,0];const s=snd;for(let i=0;i<900;i++){S.ur49=[];S.urPulls49=0;S.gold=0;urAt49=-1e9;c[pullUR49()]++}return c})()")
    check('each of the four is equally likely (900 first summons)', c[0] == 0 and min(c[1:]) > 165, c[1:])

    # ---------- wearing ----------
    q(p, "S.ur49=[2];S.urPulls49=1;S.gold=700;S.heroes[1].skin=0;S.heroes[2].owned=true;S.heroes[1].lv=7")
    st = q(p, 'JSON.stringify(heroStats(1))')
    check('a character not owned cannot be worn', q(p, 'wearUR49(1,3)') is False and q(p, "wear49('berserker')") == 0)
    q(p, 'wearUR49(1,2)')
    check('wearing works and keeps the hero\'s stats', q(p, "wear49('berserker')") == 2 and q(p, 'JSON.stringify(heroStats(1))') == st)
    q(p, 'wearUR49(2,2)')
    check('one character is worn by one hero at a time', q(p, "[wear49('berserker'),wear49('rogue')].join()") == '0,2')
    q(p, 'wearUR49(2,0);wearUR49(1,2)')
    q(p, 'save()'); before = q(p, STRIP)
    p.reload(); ready(p)
    after = q(p, STRIP)
    check('ownership and worn character survive close and reopen', q(p, "S.ur49.join()+'/'+S.urPulls49+'/'+wear49('berserker')") == '2/1/2')
    a, z = json.loads(before), json.loads(after)
    diff = [k for k in a if a[k] != z.get(k) and k not in ('afk', 'gps', 'xps', 'gold')]
    check('nothing else in the save changed on reopen', not diff, diff)
    check('buying a normal outfit takes the UR body off', q(p, "setSkin(1,0);wear49('berserker')") == 0)
    check('no page errors in banner and wearing tests', not p.errs, p.errs[:3])

    # ---------- UR combat ----------
    q(p, 'PAUSED=false;S.auto=false;S.ur49=[1,2,3,4];S.gfx.fx=1')
    clear(p)
    for look in (1, 2, 3, 4):
        r = q(p, f"""(()=>{{wearUR49(1,{look});const u=heroes.find(h=>h.i===1),p=u.pos.clone();p.x+=2;const ids=[];
          for(const m of [0,1,2]){{update45(9);cast45(u,p,m);const f=pool45.find(x=>x.obj.visible);let ok=0;
           for(let j=0;j<8;j++){{update45(f.dur*.11);const a=f.a.array.slice(0,f.obj.geometry.drawRange.count*3);if(a.length&&a.every(Number.isFinite))ok++}}ids.push([f.id,ok].join(':'))}}
          for(const [a,s] of [[.2,-1],[.55,-1],[.9,-1],[-1,.1],[-1,.5],[-1,.9]])RIG.pose(u.vm,{{time:1,dt:.03,spd:0,atk:a,skill:s,sp:-1,dead:-1,hit:0,stun:0}});
          let bad=0;u.vm.g.updateMatrixWorld(true);u.vm.g.traverse(o=>{{if(!o.matrixWorld.elements.every(Number.isFinite))bad++}});return ids.join()+' bad '+bad}})()""")
        base = 117 + look * 3
        check(f'UR {look} has its own attack, skill and ultimate effects', r == f'{base}:8,{base+1}:8,{base+2}:8 bad 0', r)
        r = q(p, """(()=>{const u=heroes.find(h=>h.i===1);u.ulting=0;ULTBUSY=0;const k=packs[0];if(!k.mobs?.some(m=>m.alive))spawnPack(k);const t=foes().find(f=>f.alive);if(!t)return 'no foe';t.aggro=true;const ok=ultFire(u,t);skill(u,foes(),t);
          return ok+'/'+u.vm.look49})()""")
        p.wait_for_timeout(1500)
        check(f'UR {look} fires a real skill and ultimate in the world', r == f'true/{look}' and not p.errs, [r, p.errs[:2]])
    p.context.close()

    # ---------- old saves ----------
    q(po, """S.gold=4321;S.inv.gem=77;S.inv.rune=9;S.heroes.forEach((h,i)=>{if(i<9){h.owned=true;h.lv=12+i;h.star=i%5}});S.heroes[1].own=[0,2,4];S.heroes[1].skin=4;S.heroes[3].own=[0,1];S.heroes[3].skin=1;
      S.heroes[1].ew=blades45[2];S.heroes[1].ewl=6;S.heroes[1].ea='a2';S.heroes[1].soul38={rank:3,d:4,v:2};S.heroes[1].paint38=1;S.eq[blades45[4]]=2;setTeam([1,3]);save()""")
    old = po.evaluate("localStorage.getItem('lavaGuest39')"); ref = q(po, STRIP)
    check('the V48 save used for this test has no V49 fields', 'ur49' not in old and 'look49' not in old)
    p = game(b, NEW, save=old)
    a, z = json.loads(ref), json.loads(q(p, STRIP))
    diff = [k for k in a if a[k] != z.get(k) and k not in ('afk', 'gps', 'xps', 'gold')]
    check('a V48 save opens in V49 with heroes, levels, stars, gear, spirits, outfits and team intact', not diff and z['gold'] >= a['gold'], diff)
    check('an old save gets an empty UR set and a free first summon', q(p, "S.ur49.length===0&&urCost49()===0"))
    q(p, 'pullUR49();wearUR49(1,S.ur49[0]);save()')
    new = p.evaluate("localStorage.getItem('lavaGuest39')")
    check('the first backup still holds the untouched V48 save', p.evaluate("localStorage.getItem('lavaGuest39:before41')") is not None)
    check('no page errors on the migrated save', not p.errs, p.errs[:2]); p.context.close()
    p = game(b, OLD, save=new)
    z = json.loads(q(p, STRIP))
    diff = [k for k in a if a[k] != z.get(k) and k not in ('afk', 'gps', 'xps', 'gold')]
    check('rollback: a V49 save opens in V48 with nothing lost', not diff and not p.errs, [diff, p.errs[:1]]); p.context.close()
    broken = json.loads(old); broken.update(ur49=[2, 2, 9, 'x', None], urPulls49=-4)
    broken['heroes'][1]['look49'] = 2; broken['heroes'][3]['look49'] = 2; broken['heroes'][0]['look49'] = 3
    p = game(b, NEW, save=json.dumps(broken))
    r = q(p, "[S.ur49.join(),S.urPulls49,S.heroes[1].look49,S.heroes[3].look49,S.heroes[0].look49,urCost49()].join('/')")
    check('damaged UR data is repaired instead of trusted', q(p, 'S.ur49.join()') == '2' and q(p, 'S.urPulls49') == 1 and q(p, 'S.heroes.filter(h=>h.look49===2).length') == 1 and q(p, 'S.heroes[0].look49') == 0 and not p.errs, r)

    # ---------- V48 systems, compared with V48 itself ----------
    probe = """(()=>{let r=[0,0,0],guards=[];for(let i=0;i<40000;i++)r[['R','SR','SSR'].indexOf(HEROES[rollOne(false)].rar)]++;
      return {arms:blades45.length,heroes:HEROES.length,spirits:new Set(HEROES.map((h,i)=>{const g=guardian48(i,{rank:3},true);g.updateMatrixWorld(true);let n=7;g.traverse(o=>{if(!o.isMesh)return;for(const k of ['position','color'])for(const v of o.geometry.attributes[k]?.array||[])n=(n*31+Math.round(v*1e3))|0;for(const v of o.matrixWorld.elements)n=(n*31+Math.round(v*1e3))|0;n=(n*31+(o.material.color?.getHex()||0))|0});guards.push(n);return n})).size,guards,price:[gachaCost(1),gachaCost(10)].join(),skins:SKINS.map(s=>s.p+':'+s.b).join(),
      ssr:r[2]/40000,sr:r[1]/40000,ults:Object.keys(ULT).length,foes:Object.keys(FOES).length,towns:TOWNS.length,quests:JSON.stringify(typeof CONTRACTS44==='undefined'?0:CONTRACTS44).length,eq:JSON.stringify(EQ),stats:JSON.stringify(HEROES.map((h,i)=>heroStats(i)))}})()"""
    x, y = q(p, probe), q(po, probe)
    for s in (x, y): s['ssr'], s['sr'] = round(s['ssr'], 2), round(s['sr'], 2)
    p.context.close()
    check('30 spirits, 21 arms, 30 heroes, towns and enemies match V48', all(x[k] == y[k] for k in ('arms', 'heroes', 'spirits', 'guards', 'ults', 'foes', 'towns', 'quests', 'eq')) and x['arms'] == 21 and x['spirits'] == 30, {k: x[k] for k in ('arms', 'heroes', 'spirits', 'ults', 'foes', 'towns')})
    check('normal summon is still 500 / 5000 gold, SSR 5%', x['price'] == '500,5000' and x['ssr'] == .05 and abs(x['sr'] - .27) < .011, (x['price'], x['ssr'], x['sr']))
    check('outfit prices and bonuses did not move', x['skins'] == y['skins'], x['skins'])
    ma, mb = [(r / 'audio/manifest.json').read_bytes() for r in (NEW, OLD)]
    check('audio manifest is untouched', ma == mb)
    p = game(b, NEW, save=old)
    check('all 21 arms attach and swing, 60 hero effects and the boss effects still draw', bool(q(p, (Path(__file__).parent / 'tools/v49/prof45.js').read_text() + ';JSON.stringify(testWeapons45())')), q(p, 'JSON.stringify(testWeapons45())'))
    clear(p); p.wait_for_timeout(500)
    q(p, "openTab('bag')"); p.wait_for_timeout(500)
    p.evaluate("document.querySelector('#vaultOpen45').click()"); p.wait_for_timeout(700)
    r = p.evaluate("()=>{const d=document.querySelector('#vault45');d.querySelector('#try46').click();d.querySelector('#hit46').click();const n=d.querySelectorAll('section button').length;return n}")
    p.wait_for_timeout(600); p.evaluate("document.querySelector('#vault45 header button').click()")
    check('weapon gallery opens, tries on and strikes', r == 21 and not p.errs, [r, p.errs[:1]])
    p.evaluate("document.querySelector('[data-t=quest]').click()"); p.wait_for_timeout(500)
    r = p.evaluate("document.querySelectorAll('#contracts44 article').length")
    q(po, "PAUSED=false"); clear(po); po.evaluate("document.querySelector('[data-t=quest]').click()"); po.wait_for_timeout(500)
    check('quest board matches V48', r > 0 and r == po.evaluate("document.querySelectorAll('#contracts44 article').length"), r)
    p.evaluate("document.querySelector('[data-t=gacha]').click()"); p.wait_for_timeout(500)
    q(p, "S.gold=9000;S.inv.rune=8")
    p.evaluate("document.querySelector('[data-hub=f4]').click()"); p.wait_for_timeout(600)
    r0 = q(p, 'S.heroes[S.team[0]].soul38?.rank||0'); p.evaluate("document.querySelector('#forge38 [data-z38=wake]').click()"); p.wait_for_timeout(900)
    check('spirit ritual still ranks up', q(p, 'S.heroes[S.team[0]].soul38.rank') == r0 + 1)
    p.evaluate("document.querySelector('#forge38 [data-z38=p0]').click()"); p.wait_for_timeout(600)
    if SHOTS: p.screenshot(path=SHOTS / 'workshop-outfits.png')
    p.evaluate("document.querySelector('#forge38 [data-z38=ur]').click()"); p.wait_for_timeout(900)
    check('workshop opens the UR banner', p.locator('#ur49').count() == 1 and p.evaluate("document.querySelector('#forge38').hidden"))
    p.evaluate("document.querySelector('#ur49 .x').click()"); p.wait_for_timeout(300)
    check('closing it returns the game to play', p.locator('#ur49').count() == 0 and q(p, 'PAUSED') is False)
    check('no page errors in the V48 regression', not p.errs and not po.errs, [p.errs[:2], po.errs[:2]])
    p.context.close(); po.context.close()

    # ---------- login page ----------
    c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); p = c.new_page(); errs = []

    def site(r):
        u = r.request.url.split('?')[0]; f = NEW / (u.replace('http://localhost/', '') or 'index.html')
        r.fulfill(path=f) if u.startswith('http://localhost/') and f.is_file() else r.abort()
    p.route('**/*', site); p.on('pageerror', lambda e: errs.append(str(e))); p.set_default_timeout(90000)
    p.goto('http://localhost/index.html'); p.check('#agree'); p.click('#guest')
    p.frame_locator('iframe').locator('[data-class="1"]').wait_for()
    check('login page opens V49 as a guest', 'v=49' in p.locator('iframe').get_attribute('src') and 'V49' in p.locator('#legal small').text_content() and not errs, errs[:2])
    c.close()

    # ---------- screens ----------
    for vp, mob in (((320, 568), 1), ((390, 844), 1), ((430, 932), 1), ((844, 390), 1), ((1366, 768), 0), ((1920, 1080), 0)):
        p = game(b, NEW, vp=vp, mobile=bool(mob)); tag = f'{vp[0]}x{vp[1]}'
        q(p, 'S.gold=2000')
        p.evaluate("document.querySelector('[data-t=gacha]').click()"); p.wait_for_timeout(700)
        entry = p.evaluate("(()=>{const r=document.querySelector('[data-hub=ur]').getBoundingClientRect();return [r.width,r.height,r.left,r.right-innerWidth]})()")
        if SHOTS: p.screenshot(path=SHOTS / f'summon-{tag}.png')
        p.locator('[data-hub=ur]').scroll_into_view_if_needed(); p.locator('[data-hub=ur]').click(); p.wait_for_timeout(1500)
        lay = p.evaluate("""()=>{const d=document.querySelector('#ur49'),r=d.getBoundingClientRect(),bs=[...d.querySelectorAll('button,select')].map(b=>b.getBoundingClientRect()),P=d.querySelector('.pull').getBoundingClientRect();
          return {in:r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,wide:d.scrollWidth-d.clientWidth,min:Math.min(...bs.map(b=>Math.min(b.width,b.height))),pull:P.bottom<=innerHeight&&P.top>=0,
           cut:[...d.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+1).length}}""")
        blank = p.evaluate("()=>{const c=document.querySelector('#ur49 canvas'),a=c.getContext('2d').getImageData(0,0,560,560).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>200)n++;return n}")
        check(f'{tag}: banner fits, buttons are at least 44 px, summon button is on screen', lay['in'] and lay['wide'] <= 0 and lay['min'] >= 43.5 and not lay['cut'] and entry[1] >= 44 and entry[2] >= 0 and entry[3] <= .5, [lay, [round(v) for v in entry]])
        for n in (1, 2, 3, 4):
            p.evaluate(f"document.querySelector('#ur49 [data-n=\"{n}\"]').click()"); p.wait_for_timeout(450)
            if SHOTS and vp in ((390, 844), (1366, 768)): p.screenshot(path=SHOTS / f'ur{n}-{tag}.png')
        before = p.evaluate("document.querySelector('#ur49 canvas').toDataURL()")
        p.locator('#ur49 [data-act="1"]').click(); p.wait_for_timeout(500)
        moved = before != p.evaluate("document.querySelector('#ur49 canvas').toDataURL()")
        p.locator('#ur49 .pull').click(); p.wait_for_timeout(900)
        free = q(p, 'S.gold') == 2000 and q(p, 'S.ur49.length') == 1
        p.locator('#ur49 .pull').click(); p.wait_for_timeout(900)
        paid = q(p, 'S.gold') == 1500 and q(p, 'S.ur49.length') == 2
        p.locator('#ur49 .put').scroll_into_view_if_needed(); p.locator('#ur49 .put').click(); p.wait_for_timeout(900)
        worn = q(p, 'S.heroes.filter(h=>h.look49).length') == 1
        p.locator('#ur49 .x').click(); p.wait_for_timeout(300)
        check(f'{tag}: preview draws and moves; tap free, tap paid, tap wear', blank > 9000 and moved and free and paid and worn and not p.errs, [blank, moved, free, paid, worn, p.errs[:1]])
        p.evaluate("document.querySelector('[data-hub=x]').click()"); clear(p); p.wait_for_timeout(1200)
        if SHOTS: p.screenshot(path=SHOTS / f'world-{tag}.png')
        p.context.close()
    b.close()
print(f'\n{fails} failed'); sys.exit(1 if fails else 0)
