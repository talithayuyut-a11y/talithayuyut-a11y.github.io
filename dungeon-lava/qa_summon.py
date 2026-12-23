#!/usr/bin/env python3
"""Summon price QA on a throwaway browser profile.  python3 qa_summon.py"""
from pathlib import Path;import sys;from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parent;res=[]
def check(n,ok,d=''):res.append(bool(ok));print(('PASS' if ok else 'FAIL')+': '+n+f' — {d}')
def h(r):
    u=r.request.url.split('?')[0];f=D/u.split('/')[-1]
    if not u.startswith('http://localhost/') or not f.is_file():return r.abort()
    if f.name=='game39.html':return r.fulfill(body=f.read_text(encoding='utf-8').replace("requestAnimationFrame(loop);\nif('serviceWorker'","window.qa={S,pull,gachaCost,openTab,avgLv,save,HEROES,rollOne};\nrequestAnimationFrame(loop);\nif('serviceWorker'"),content_type='text/html')
    r.fulfill(path=f)
W="await new Promise(r=>setTimeout(r,750));"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader']);c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block');p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.route('**/*',h);p.set_default_timeout(60000)
    p.goto('http://localhost/game39.html');p.wait_for_function("typeof qa==='object'");p.locator('[data-class="0"]').tap();p.wait_for_timeout(500);p.evaluate("()=>{document.querySelector('#cutSkip')?.click();qa.S.auto=false}")
    paid=p.evaluate("async()=>{const o=[];qa.S.gold=1e5;for(let i=0;i<10;i++){const g=qa.S.gold;qa.pull(1);o.push(g-qa.S.gold);"+W+"}return o}");check('summons 1 to 10 each cost 500',paid==[500]*10,paid)
    t=p.evaluate("async()=>{const g=qa.S.gold;qa.pull(10);const x=g-qa.S.gold;"+W+"return x}");check('a ten-summon costs exactly ten times one',t==5000,t)
    v=p.evaluate("()=>{const o=[],h=qa.S.heroes;for(const l of [1,10,30,80]){h.forEach(x=>{x.lv=l;x.gear=l/2|0});o.push([l,+qa.avgLv().toFixed(0),qa.gachaCost(1)])}h.forEach(x=>{x.lv=1;x.gear=0});return o}");check('price ignores level and gear',all(x[2]==500 for x in v),v)
    d=p.evaluate("async()=>{"+W+"qa.S.gold=5000;const r=[qa.pull(1),qa.pull(1),qa.pull(1)];const g=qa.S.gold;"+W+"return [r,g]}");check('triple tap charges once',d==[[True,False,False],4500],d)
    n=p.evaluate("async()=>{const o=[];for(const [g,k] of [[499,1],[0,1],[4999,10],[NaN,1],[500,1],[9e9,-5],[9e9,1.5]]){"+W+"qa.S.gold=g;const ok=qa.pull(k);o.push([ok,qa.S.gold])}return o}");check('too little gold or a bad amount never charges; exact gold works',[x[0] for x in n]==[False]*4+[True,False,False] and n[0][1]==499 and n[4][1]==0,n)
    k=p.evaluate("async()=>{"+W+"qa.S.ticket=1;qa.S.gold=0;const a=qa.pull('t');"+W+"return [a,qa.pull('t'),qa.S.ticket,qa.S.gold]}");check('an earned ticket still gives ten and costs no gold',k==[True,False,0,0],k)
    p.evaluate("()=>{qa.S.gold=1234;qa.openTab('gacha')}");txt=p.locator('#summon37').inner_text();check('price is shown before tapping and matches',('500' in txt) and ('5,000' in txt) and 'ผลึก' not in txt.split('ฮีโร่และกติกา')[0].split('ราคาเดียว')[1][:160],txt[:150].replace('\n',' | '))
    ok=p.evaluate("()=>[...document.querySelectorAll('#summon37 [data-pull]')].map(b=>[b.dataset.pull,b.disabled])");check('buttons you cannot afford are disabled',ok==[['1',False],['10',True],['t',True]],ok)
    p.wait_for_timeout(750);p.locator('#summon37 [data-pull="1"]').tap();p.wait_for_timeout(200);g=p.evaluate("[qa.S.gold,JSON.parse(localStorage.getItem('lavaGuest39')).gold]");check('a real tap deducts 500 and saves the same balance',g==[734,734],g)
    own=p.evaluate("qa.S.heroes.filter(h=>h.owned).length");p.reload();p.wait_for_function("typeof qa==='object'");a=p.evaluate("[qa.S.gold,qa.S.heroes.filter(h=>h.owned).length]");check('gold and heroes survive a reload',a[0]>=734 and a[1]==own,[a,own])
    q=p.evaluate("()=>{const c={R:0,SR:0,SSR:0};for(let i=0;i<60000;i++)c[qa.HEROES[qa.rollOne(false)].rar]++;return c}");check('drop rates unchanged (68 / 27 / 5)',abs(q['R']/600-68)<1 and abs(q['SR']/600-27)<1 and abs(q['SSR']/600-5)<.5,q);check('no page errors',not errs,errs[:2]);b.close()
print(f'{sum(res)}/{len(res)} passed');sys.exit(0 if all(res) else 1)
