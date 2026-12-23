#!/usr/bin/env python3
"""Audio QA in a real browser.  python3 qa_audio.py
Loads the login page AND the game frame, with autoplay blocked as on a phone."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent;HOOK="window.qa={S,L,heroes,foes,packs,TOWNS,CAS,HEROES,FOES,EQ,blades45,hurt,act,skill,ultFire,telegraph,BIG,dV,biomeOf,toast,openTab,spawnPack,setAuto:v=>{S.auto=v},setPause:v=>{PAUSED=v},end:()=>endCut()};\nrequestAnimationFrame(loop);\nif('serviceWorker'"
res=[]
def check(n,ok,d=''):res.append(bool(ok));print(('PASS' if ok else 'FAIL')+': '+n+(f' — {d}' if d!='' else ''),flush=True)
block=set()
def handler(r):
    u=r.request.url.split('?')[0]
    if not u.startswith('http://localhost/'):return r.abort()
    f=ROOT/u[len('http://localhost/'):]
    if f.name in block or not f.is_file():return r.fulfill(status=404,body='')
    if f.name=='game39.html':return r.fulfill(body=f.read_text(encoding='utf-8').replace("requestAnimationFrame(loop);\nif('serviceWorker'",HOOK),content_type='text/html')
    r.fulfill(path=f)
RMS="""async(ms)=>{const A=NomadAudio._,c=A.ctx(),n=c.createAnalyser();n.fftSize=2048;A.bus.out.connect(n);const b=new Float32Array(2048);let s=0,k=0,p=0;const t=performance.now();while(performance.now()-t<ms){n.getFloatTimeDomainData(b);for(const v of b){s+=v*v;k++;p=Math.max(p,Math.abs(v))}await new Promise(r=>setTimeout(r,25))}A.bus.out.disconnect(n);return {rms:+Math.sqrt(s/k).toFixed(4),peak:+p.toFixed(3)}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required'])
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();errs=[]
    p.on('pageerror',lambda e:errs.append(str(e)));p.route('**/*',handler);p.set_default_timeout(90000)
    p.goto('http://localhost/index.html');p.wait_for_timeout(600)
    check('silent before the first touch',p.evaluate("NomadAudio.debug().state")=='none')
    p.locator('#agree').check();p.wait_for_timeout(2500);d=p.evaluate("NomadAudio.debug()")
    check('first touch unlocks audio and the menu theme plays',d['state']=='running' and d['music']=='menu',d['errors'])
    r=p.evaluate(RMS,900);check('menu theme is audible and not clipping',r['rms']>.01 and r['peak']<.99,r)
    p.locator('#guest').tap();p.wait_for_function("document.querySelector('iframe')?.contentWindow?.qa");g=[f for f in p.frames if 'game39' in f.url][0]
    check('the game frame shares one audio context',g.evaluate("NomadAudio===parent.NomadAudio"))
    # every asset decodes, and the sprite table lines up with the decoded sound
    a=g.evaluate("""async()=>{const m=await(await fetch('audio/manifest.json')).json(),bad=[];let n=0,worst=0;const dec=async f=>{const b=await(await fetch('audio/'+f+'.mp3')).arrayBuffer();return new OfflineAudioContext(1,1,32000).decodeAudioData(b)};
     for(const [t,q] of [['music','m_'],['ambience','a_']])for(const k in m[t]){const b=await dec(q+k),i=Math.round(m[t][k].start*32000),L=Math.round(m[t][k].len*32000);if(b.duration<m[t][k].start+m[t][k].len)bad.push(k+' short');for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c);let big=0;for(let j=1;j<L;j++)big=Math.max(big,Math.abs(x[i+j]-x[i+j-1]));const r=Math.abs(x[i]-x[i+L-1])/big;let s=0,e=0,f=0;for(let j=0;j<3200;j++){s+=x[i+j]*x[i+L+j];e+=x[i+j]**2;f+=x[i+L+j]**2}const co=s/Math.sqrt(e*f);if(r>worst)worst=r;if(co<.75)bad.push(k+' loop mismatch '+co.toFixed(2))}n++}
     for(const g in m.sfx){const b=await dec('s_'+g),x=b.getChannelData(0),R=(a,l)=>{let s=0;const i=Math.max(0,Math.round(a*32000)),n=Math.round(l*32000);for(let j=0;j<n;j++)s+=x[i+j]**2;return Math.sqrt(s/n)};
      for(const k in m.sfx[g]){const [o,l]=m.sfx[g][k];const on=R(o,l),gap=R(o+l+.03,.04);if(on<.004||gap>on*.2)bad.push(k+' '+on.toFixed(4)+'/'+gap.toFixed(4));n++}}return{n,bad,worst}}""")
    check('every file decodes, every effect sits in its slot',not a['bad'],f"{a['n']} assets {a['bad'][:6]}")
    check('jump at every loop point is no larger than the sound itself contains',a['worst']<=1,round(a['worst'],3))
    miss=g.evaluate("""()=>{const need=[];for(const h of qa.HEROES)need.push('skill_'+h.id,'ult_'+h.id);for(const k of qa.blades45)need.push('atk_'+k);for(const k in qa.FOES){need.push(k+'_attack',k+'_hurt',k+'_die');if(qa.BIG(k))need.push(k+'_roar')}return need.filter(n=>!NomadAudio._.index[n])}""")
    check('every hero, weapon and monster in the game has its own sounds',not miss,miss[:8])
    src=(ROOT/'game39.html').read_text(encoding='utf-8');import re
    lit=set(re.findall(r"snd\('([a-z_0-9]+)'[,)]",src));bad=g.evaluate("n=>n.filter(x=>!NomadAudio._.index[x])",sorted(lit));check('every literal sound name exists',not bad,f'{len(lit)} names {bad}')
    g.locator('[data-class="0"]').tap()
    for _ in range(20):
        p.wait_for_timeout(500)
        if g.evaluate("NomadAudio.debug().music")=='cutscene':break
    check('intro uses the cutscene theme',g.evaluate("NomadAudio.debug().music")=='cutscene')
    g.evaluate("document.querySelector('#cutSkip')?.click()");p.wait_for_timeout(300);g.evaluate("()=>{const d=document.getElementById('dlg');for(let i=0;i<60&&!d.hidden;i++)d.click();qa.setAuto(false)}")
    g.evaluate("NomadAudio.preload(['weapon','monster','skill','boss','ult'])");p.wait_for_function("NomadAudio.debug().loaded.filter(x=>x[0]==='s').length>=7")
    want={'0':'town_sakura','1':'town_sun','2':'town_pumpkin','3':'town_snow'};got={}
    for t in want:
        got[t]=g.evaluate("t=>{const T=qa.TOWNS[t];qa.foes().forEach(f=>f.aggro=false);qa.L.set(T.x+2,2,T.z+2);qa.setPause(true);return soundScene46().m}",int(t))
    # explore/battle hysteresis is 3.5 s, so read the choice with no recent combat
    check('each town has its own theme',all(got[t] in (want[t],'battle') for t in want) and len(set(got.values()))>=3,got)
    p.wait_for_timeout(3800);got={t:g.evaluate("t=>{const T=qa.TOWNS[t];qa.foes().forEach(f=>f.aggro=false);qa.L.set(T.x+2,2,T.z+2);return soundScene46().m}",int(t)) for t in want};check('town themes with no recent combat',got==want,got)
    lava=g.evaluate("()=>{qa.L.set(60,2,30);const s=soundScene46();return [s.m,Object.keys(s.a),s.mat]}");check('lava realm: own music, ambience and basalt footsteps',lava[0]=='lava' and 'lava' in lava[1] and lava[2]=='basalt',lava)
    # boss phases
    ph=[]
    for hp in (1,2,3):
        ph.append(g.evaluate("""async h=>{const P=qa.packs.find(p=>p.boss),m=P.mobs.find(x=>qa.BIG(x.kind));qa.L.set(P.home.x,2,P.home.z);m.alive=true;m.hp=m.max;m.aggro=true;m.pos.set(P.home.x+2,2,P.home.z);m.phase2=h>1?1:0;m.phase3=h>2?1:0;await new Promise(r=>setTimeout(r,2600));const d=NomadAudio.debug();return [d.music,d.phase]}""",hp))
    check('boss theme follows all three phases',ph==[['boss_malgrath',1],['boss_malgrath',2],['boss_malgrath',3]],ph)
    r=p.evaluate(RMS,900);check('boss music level is safe',.01<r['rms']<.4 and r['peak']<=1,r)
    s=g.evaluate("""async()=>{const A=NomadAudio,q0={...A.debug().stats};let ok=0;for(let i=0;i<40;i++)ok+=A.play('hit_flesh',null,{})?1:0;const names=Object.keys(A._.index);let mx=0;for(const n of names){A.play(n,null,{gap:0});mx=Math.max(mx,A.debug().voices)}const far=A.play('hit_metal',{x:qa.L.x+60,z:qa.L.z});await new Promise(r=>setTimeout(r,700));return{same:ok,mx,far,n:names.length}}""")
    check('40 identical hits in one frame play once',s['same']==1,s['same']);check('simultaneous voices are capped',s['mx']<=20,s);check('sounds beyond range are skipped',s['far'] is False)
    r=p.evaluate(RMS,500);check('stress test does not exceed full scale',r['peak']<=1.0,r);p.wait_for_timeout(4500);check('voices are released',g.evaluate("NomadAudio.debug().voices")<=4,g.evaluate("NomadAudio.debug().voices"))
    # sliders + mute
    g.evaluate("document.getElementById('setOpen').click()");n=g.locator('#setB input[type=range]').count();check('four volume sliders are in settings',n==4,n)
    g.evaluate("()=>{const e=document.querySelector('[data-au46=music]');e.value=30;e.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-mute46]').click()}");p.wait_for_timeout(300)
    r=p.evaluate(RMS,500);check('mute is silent',r['rms']<.0005,r);st=p.evaluate("JSON.parse(localStorage.getItem('lavaAudio46'))");check('volumes persist outside the save file',st['music']==.3 and st['mute'] is True and 'lavaAudio' not in json.dumps(g.evaluate("Object.keys(qa.S)")),st)
    p.evaluate("NomadAudio.volume('mute',false)")
    # background
    setv="v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))}"
    p.evaluate(setv,True);p.wait_for_timeout(400);h=p.evaluate("NomadAudio.debug().state");p.evaluate(setv,False);p.wait_for_timeout(500);v=p.evaluate("NomadAudio.debug()")
    check('background suspends, return resumes',h=='suspended' and v['state']=='running',[h,v['state'],v['music']])
    m=p.evaluate("NomadAudio.debug()");check('decoded audio memory stays under 70 MB with every effect bank loaded',m['bytes']<70e6,f"{m['bytes']/1e6:.1f} MB: {len(m['loaded'])} buffers")
    check('no engine errors in normal play',not m['errors'],m['errors'][:4])
    # missing file must not hurt the game
    block.add('m_town_snow.mp3');g.evaluate("()=>{qa.foes().forEach(f=>f.aggro=false)}");g.evaluate("()=>{const T=qa.TOWNS[3];qa.L.set(T.x+2,2,T.z+2)}");p.wait_for_timeout(6000);x=p.evaluate("NomadAudio.debug()")
    check('a missing music file is reported, not thrown',any('town_snow' in e for e in x['errors']) or 'm_town_snow' in x['loaded'],x['errors'][-1:]);check('no page errors',not errs,errs[:3]);b.close()
print(f'{sum(res)}/{len(res)} passed');sys.exit(0 if all(res) else 1)
