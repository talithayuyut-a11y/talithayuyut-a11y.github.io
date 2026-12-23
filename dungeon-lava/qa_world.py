#!/usr/bin/env python3
"""World, travel, quest and save QA on throwaway profiles.  python3 qa_world.py [--old V45_DIR] [--shots DIR]"""
from pathlib import Path;import argparse,json,sys;from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parent;ap=argparse.ArgumentParser();ap.add_argument('--old',type=Path);ap.add_argument('--shots',type=Path);A=ap.parse_args();res=[]
def check(n,ok,d=''):res.append(bool(ok));print(('PASS' if ok else 'FAIL')+': '+n+(f' — {str(d)[:260]}' if d!='' else ''),flush=True)
HOOK="window.qa={S,L,heroes,foes,packs,TOWNS,CAS,NPCS,chests,JOY,hurt,reward,warpTo,save,update,objective,avgLv,HEROES,gY,LV,cell,get combat(){return combat},setPause:v=>{PAUSED=v},get paused(){return PAUSED}};\nrequestAnimationFrame(loop);\nif('serviceWorker'"
def page(b,root,save=None,size=(390,844)):
    c=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)));p.set_default_timeout(60000)
    def h(r):
        u=r.request.url.split('?')[0];f=root/u[len('http://localhost/'):]
        if not u.startswith('http://localhost/') or not f.is_file():return r.abort()
        if f.name=='game39.html':
            s=f.read_text(encoding='utf-8');return r.fulfill(body=s.replace("requestAnimationFrame(loop);\nif('serviceWorker'",HOOK),content_type='text/html')
        r.fulfill(path=f)
    p.route('**/*',h)
    if save is not None:p.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('lavaGuest39',%s)}"%json.dumps(json.dumps(save)))
    p.goto('http://localhost/game39.html');p.wait_for_function("typeof qa==='object'");return p
CLEAR="()=>{document.querySelector('#cutSkip')?.click();const d=document.getElementById('dlg');for(let i=0;i<80&&!d.hidden;i++)d.click()}"
def new(b,root,**k):
    p=page(b,root,**k);p.locator('[data-class="0"]').tap();p.wait_for_timeout(500);p.evaluate(CLEAR);p.wait_for_timeout(500);p.evaluate(CLEAR);p.evaluate("()=>{qa.S.auto=false}");return p
spot="(document.getElementById('spot46').hidden?null:document.getElementById('spot46').textContent)"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader']);p=new(b,D)
    go=lambda x,z:(p.evaluate("([x,z])=>qa.warpTo(x,z)",[x,z]),p.wait_for_timeout(450))
    m=p.evaluate("NomadWorld.data");ids=[x['id'] for k in ('cities','districts','dungeons','portals','npcs','quests') for x in m[k]]
    check('manifest: unique IDs, 5 cities, 5 dungeons, 9 portals, 5 quests',len(ids)==len(set(ids)) and (len(m['cities']),len(m['dungeons']),len(m['portals']),len(m['quests']))==(5,5,9,5),len(ids))
    check('manifest coordinates equal the original towns and guardian arenas',p.evaluate("()=>{const d=NomadWorld.data;return qa.TOWNS.every((t,i)=>{const c=d.cities[i+1],g=d.dungeons[i];return c.x===t.x&&c.z===t.z&&g.x===t.g.x&&g.z===t.g.z&&g.boss===t.kind})&&d.dungeons[4].x===qa.CAS.x}"))
    # a finger on the real thumb stick, from Sakura to its portal
    go(-48,-45);j=p.locator('#joy').bounding_box();cx,cy=j['x']+j['width']/2,j['y']+j['height']/2;cdp=p.context.new_cdp_session(p);z0=p.evaluate("[qa.L.x,qa.L.z]")
    # stick direction that means world +z at the default camera yaw (36 degrees)
    import math;yaw=math.pi/5;dx,dy=-math.sin(yaw),math.cos(yaw)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx+dx*38,'y':cy+dy*38}]})
    try:p.wait_for_function("NomadWorld.data&&"+spot+"?.includes('Citadel')",timeout=30000);reached=True
    except Exception:reached=False
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});z1=p.evaluate("[qa.L.x,qa.L.z]");check('walking with the thumb stick reaches the Sakura portal',reached and z1[1]-z0[1]>3,[z0,z1])
    p.locator('#spot46').tap();p.wait_for_timeout(600);check('portal: Sakura to the Citadel',p.evaluate("world46.place(qa.L.x,qa.L.z)")=='NOMAD Citadel',p.evaluate("[qa.L.x,qa.L.z]"))
    check('Citadel plays its own theme and stone footsteps',p.evaluate("(s=>s.m==='citadel'&&s.mat==='stone')(soundScene46())"))
    # every resident is reachable and does something real
    svc=p.evaluate("""async()=>{const o={};for(const n of qa.NPCS.filter(n=>n.d[0].startsWith('npc.citadel'))){qa.warpTo(n.pos.x+(NomadWorld.hub.x-n.pos.x)*.2,n.pos.z+(NomadWorld.hub.z-n.pos.z)*.2);qa.heroes[0].hp=1;await new Promise(r=>setTimeout(r,350));const b=document.getElementById('npcBtn');if(b.hidden||!b.textContent.includes(n.d[1])){o[n.d[4]]='button: '+b.textContent;continue}b.click();const d=document.getElementById('dlg');for(let i=0;i<20&&!d.hidden;i++){d.click()}await new Promise(r=>setTimeout(r,350));
      const sheet=document.getElementById('sheet'),t=sheet.classList.contains('on')?document.getElementById('shT').textContent:null;o[n.d[4]]=t||(!document.getElementById('panel46').hidden?'panel':document.getElementById('mapM').classList.contains('on')?'map':document.querySelector('#trade29')?.classList.contains('on')?'trade':qa.heroes[0].hp===qa.heroes[0].max?'healed':qa.S.npc.title||'nothing');
      world46.close();document.getElementById('mapX').click();document.getElementById('trade29')?.classList.remove('on');if(t)document.querySelector('#tabs [data-t=world]').click();await new Promise(r=>setTimeout(r,120))}return o}""")
    check('all 8 residents open a working service',len(svc)==8 and not any(v=='nothing' or v.startswith('button') for v in svc.values()),svc)
    # quests, start to finish, through the real game events
    q=p.evaluate("""async()=>{const S=qa.S,o=[],panel=()=>[...document.querySelectorAll('#panel46 button.go')][0],W=t=>new Promise(r=>setTimeout(r,t));o.push([S.city46.q,S.city46.n]);const g0=S.gold;world46.board();panel().click();o.push([S.city46.q,S.gold-g0]);
      S.inv.horn=4;world46.board();o.push(panel().disabled);S.inv.horn=9;world46.board();panel().click();panel()?.click();o.push([S.city46.q,S.inv.horn]);world46.close();
      S.gold+=500;S.inv.rune=9;document.querySelector('#tabs [data-t=bag]').click();await W(200);const c=[...document.querySelectorAll('#shB [data-craft]')].find(b=>!b.disabled);c.click();await W(100);o.push([c.dataset.craft,S.city46.n]);document.querySelector('#tabs [data-t=world]').click();world46.board();panel().click();o.push(S.city46.q);world46.close();
      for(const g of world46.gates.slice(0,3)){qa.warpTo(g.x+Math.cos(g.a)*2,g.z+Math.sin(g.a)*2);world46.tick();world46.tick()}o.push([S.city46.n,S.city46.seen.length]);world46.board();panel().click();o.push(S.city46.q);world46.close();
      const B=qa.packs.find(x=>x.guard===1).mobs[0];qa.reward(B);o.push(S.city46.n);world46.board();panel().click();o.push(S.city46.q);const g1=S.gold;panel()?.click();o.push(S.gold===g1);world46.close();return o}""")
    check('quest chain: talk, deliver, craft, scout, boss; each pays once',q==[[0,1],[1,200],True,[2,4],[q[4][0],1],3,[3,3],4,1,5,True],q)
    # locked portals, then the unlock rule
    p.evaluate("()=>{setInterval("+CLEAR+",60)}");p.wait_for_timeout(300)  # story dialogue follows the guardian; read past it like a player
    go(*p.evaluate("NomadWorld.polar(149,8.4)"));p.evaluate("()=>{qa.S.q.ch=0}");p.locator('#spot46').tap();p.wait_for_timeout(300);lock=p.evaluate("world46.place(qa.L.x,qa.L.z)");p.evaluate("()=>{qa.S.q.ch=4}");p.locator('#spot46').tap();p.wait_for_timeout(400);check('a locked portal refuses, an unlocked one travels',lock=='NOMAD Citadel' and p.evaluate("Math.hypot(qa.L.x+30,qa.L.z+9)")<6,lock)
    # five dungeons: gate, information panel, enter, warning, return
    out=[]
    for i in range(5):
        p.evaluate("i=>{qa.foes().forEach(f=>{f.aggro=false});const g=world46.gates[i];qa.warpTo(g.x+Math.cos(g.a)*1,g.z+Math.sin(g.a)*1);qa.heroes.forEach(h=>{h.max=h.hp=1e9})}",i)
        try:p.wait_for_function(spot+"?.startsWith('⚔')",timeout=8000)
        except Exception:print('   gate',i,p.evaluate("[qa.combat,qa.paused,qa.L.x,qa.L.z,qa.foes().filter(f=>f.aggro&&f.alive).map(f=>f.kind+Math.round(Math.hypot(f.pos.x-qa.L.x,f.pos.z-qa.L.z)))]"))
        s=p.evaluate(spot);p.evaluate("()=>{const b=document.getElementById('spot46');b.click()}");p.wait_for_timeout(200);txt=p.evaluate("document.getElementById('panel46').innerText");pz=p.evaluate("qa.paused");lava=p.evaluate("i=>{const g=world46.gates[i];return qa.LV[qa.cell(g.x,g.z)]}",i)
        p.evaluate("()=>document.querySelector('#panel46 button.go')?.click()");p.wait_for_timeout(500);inside=p.evaluate("i=>{const d=NomadWorld.data.dungeons[i];return world46.place(qa.L.x,qa.L.z)===d.name}",i)
        p.evaluate("()=>{qa.foes().forEach(f=>{f.aggro=false;f.alive=false})}");p.wait_for_function(spot+"?.startsWith('⌂')",timeout=8000);back=p.evaluate(spot);p.evaluate("()=>document.getElementById('spot46').click()");p.wait_for_timeout(500);safe=p.evaluate("world46.place(qa.L.x,qa.L.z)==='NOMAD Citadel'||qa.TOWNS.some(t=>Math.hypot(qa.L.x-t.x,qa.L.z-t.z)<9)")
        out.append([bool(s and s.startswith('⚔')),'แนะนำ Lv' in txt,pz,inside,back=='⌂ กลับเมือง',safe,not lava]);p.evaluate("()=>{qa.foes().forEach(f=>{f.alive=true})}")
    check('5 dungeons: gate, recommended level, pause, enter, return to town, gate not in lava',all(all(o) for o in out),out);check('leaving the panel restores the clock',p.evaluate("qa.paused")==False)
    # safety of the Citadel
    a=p.evaluate("""()=>{qa.warpTo(NomadWorld.hub.x+11,NomadWorld.hub.z);qa.setPause(true);const f=qa.foes().find(f=>f.kind==='imp');f.alive=true;f.hp=f.max;f.aggro=true;f.pos.set(NomadWorld.hub.x+13,2,NomadWorld.hub.z);for(let i=0;i<20;i++)qa.update(.05);const r=[f.aggro,qa.combat,qa.packs.filter(p=>!p.ch&&NomadWorld.inHub(p.home.x,p.home.z,5)).length];qa.setPause(false);return r}""");check('monsters cannot start or keep a fight inside the Citadel',a==[False,False,0],a)
    w=p.evaluate("""()=>{const o=[];for(const t of qa.TOWNS)for(const dz of [3,8.7])o.push(qa.packs.filter(p=>!p.ch).reduce((m,p)=>Math.min(m,Math.hypot(p.home.x-t.x,p.home.z-t.z-dz)),99)|0);return o}""");check('no pack lives within reach of a town arrival point or portal',min(w)>=12,w)
    # waypoint + maps
    p.evaluate("()=>{document.querySelector('#way46 button').click()}");o=p.evaluate("qa.objective().t");p.evaluate("()=>{document.querySelector('#way46 button:last-child').click()}");check('a map waypoint replaces the guide arrow and can be cleared',o=='มหานครโนแมด' and p.evaluate("qa.objective().t")!=o,o)
    # layout with both context buttons showing
    for s in ((320,568),(375,667),(390,844),(430,932),(844,390)):
        p.set_viewport_size({'width':s[0],'height':s[1]});go(*p.evaluate("NomadWorld.polar(134,7.7)"));p.wait_for_timeout(350)
        c=p.evaluate("""()=>{const R=s=>[...document.querySelectorAll(s)].filter(e=>!e.hidden&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.id||e.dataset.i||e.textContent.slice(0,8),e.getBoundingClientRect()]),all=[...R('#spot46'),...R('#npcBtn'),...R('#joy'),...R('#hudB button'),...R('#strip button'),...R('#tabs button'),...R('#nomadQuickBtn'),...R('#gate38')],o=[];for(let i=0;i<2;i++)for(let j=i+1;j<all.length;j++){const [a,r]=all[i],[b,q]=all[j];if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)o.push([a,b])}return [all[0]?.[0],o]}""");check(f'travel and talk buttons do not overlap anything at {s[0]}x{s[1]}',c[0]=='spot46' and not c[1],c)
        if A.shots:A.shots.mkdir(exist_ok=True,parents=True);p.screenshot(path=str(A.shots/f'city-{s[0]}.png'))
    p.evaluate("qa.save()");sv=p.evaluate("JSON.parse(localStorage.getItem('lavaGuest39'))");p.reload();p.wait_for_function("typeof qa==='object'");check('quest progress and gold survive a reload',p.evaluate("[qa.S.city46.q,qa.S.gold]")[0]==5 and p.evaluate("qa.S.gold")>=sv['gold'],p.evaluate("[qa.S.city46,qa.S.gold]"));check('no page errors in the world run',not p.errs,p.errs[:3]);p.context.close()
    # ---- saves made by the real V45 build ----
    if A.old:
        o=new(b,A.old);base=o.evaluate("()=>{const S=qa.S;S.gold=54321;S.heroes[0].lv=23;S.heroes[0].gear=4;S.heroes[3].owned=true;S.inv.gem=77;S.q.ch=2;S.chests=[2,5];S.eq={w1:2};qa.save();return JSON.parse(localStorage.getItem('lavaGuest39'))}");ch=o.evaluate("qa.chests.map(c=>[c.id,c.x,c.z])");o.context.close()
        old6=json.loads(json.dumps(base));old6.pop('journey',None);old6['team']=[0,1,2,3,4,5]
        for name,sv in (('V45 one-hero save',base),('older six-hero save',old6)):
            n=page(b,D,save=sv);n.wait_for_timeout(1200);n.evaluate(CLEAR);g=n.evaluate("()=>{qa.S.auto=false;qa.save();return JSON.parse(localStorage.getItem('lavaGuest39'))}")
            for x in (sv,g):x.get('side',{}).pop('gi',None)  # a story flag that turns itself on with time, in V45 too
            keep=['gold','chests','eq','inv','q','tower','side','login'];d={k:[sv.get(k),g.get(k)] for k in keep if k in sv and k!='gold' and json.dumps(sv[k],sort_keys=True)!=json.dumps(g.get(k),sort_keys=True)}
            hs=all(x['lv']==y['lv'] and x['gear']==y['gear'] and (y['owned'] or not x['owned']) for x,y in zip(sv['heroes'],g['heroes'])) if 'journey' in sv else all(h['owned'] for h in g['heroes'][:6]) and g['heroes'][0]['lv']==23
            check(f'{name} loads in V46 with nothing lost',g['gold']>=sv['gold'] and hs and not d and not n.errs,[g['gold'],len(g['team']),d,n.errs[:1]]);bk=n.evaluate("localStorage.getItem('lavaGuest39:before41')!==null");check(f'{name}: the original is kept as a backup',bk);cc=n.evaluate("qa.chests.map(c=>[c.id,c.x,c.z])");check(f'{name}: chest IDs and positions unchanged',cc==ch);v46=g;n.context.close()
        r=page(b,A.old,save=v46);r.wait_for_timeout(1000);check('rollback: a V46 save opens in V45',not r.errs and r.evaluate("qa.S.gold")>=v46['gold'] and r.evaluate("qa.S.heroes[0].lv")==23,r.errs[:1]);r.context.close()
    b.close()
print(f'{sum(res)}/{len(res)} passed');sys.exit(0 if all(res) else 1)
