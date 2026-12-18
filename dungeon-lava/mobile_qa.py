"""Run with python mobile_qa.py /path/to/three.r128.min.js and local Chromium."""
from pathlib import Path
import sys, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('chromium') if not Path(pw.chromium.executable_path).is_file() else None,args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block')
 errors=[]
 def handle(route):
  url=route.request.url.split('?')[0]
  if url=='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js':
   return route.fulfill(path=Path(sys.argv[1]).resolve(),content_type='application/javascript')
  if not url.startswith('http://localhost/'): return route.abort()
  path=root/url.split('/')[-1]
  if not path.is_file(): return route.abort()
  if path.name=='game39.html':
   source=path.read_text().replace("requestAnimationFrame(loop);\nif('serviceWorker'", """window.qa={S,heroes,save,recruit,usePreset,avgLv,openTab,bossPack,ultFire,act,hurt};
requestAnimationFrame(loop);
if('serviceWorker'""")
   return route.fulfill(body=source,content_type='text/html')
  route.fulfill(path=path)
 page.route('**/*',handle)
 page.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:350],flush=True)))
 page.set_default_timeout(90000)
 page.goto('http://localhost/game39.html')
 ev=page.evaluate
 print(ev("typeof qa"),flush=True)
 page.screenshot(path='start.png')
 assert not errors and ev("localStorage.getItem('lavaGuest39')===null")
 page.locator('[data-class="4"]').tap()
 page.wait_for_timeout(700)
 assert ev("qa.S.team") == [4]
 page.screenshot(path='cut.png')
 page.locator('#cutSkip').tap()
 for _ in range(30):
  if not page.locator('#dlg').is_visible():
   break
  page.locator('#dlg').tap()
 assert not page.locator('#dlg').is_visible()
 ev('qa.S.auto=false;qa.S.heroes[4].lv=50;qa.recruit()')
 assert ev('qa.heroes.length')==6
 for w,h in [(320,568),(390,844),(430,932),(844,390),(932,430)]:
  page.set_viewport_size({'width':w,'height':h})
  page.wait_for_function('document.querySelector("#view").clientWidth===innerWidth')
  page.screenshot(path=f'hud-{w}.png')
  collisions=ev("""() => {
   const ids=['hudL','hudR','nomadQuickBtn','mini','gate38','joy','hudB','tabs','strip','npcBtn','bossbar'];
   const rects=ids.map(id=>[id,document.getElementById(id).getBoundingClientRect()]).filter(([,r])=>r.width*r.height);
   return rects.flatMap(([a,r],i)=>rects.slice(i+1).filter(([,s])=>
    Math.min(r.right,s.right)-Math.max(r.left,s.left)>1 &&
    Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>1).map(([b])=>[a,b]));
  }""")
  assert not collisions,(w,h,collisions)
  page.locator('#tabs [data-t=hero]').tap()
  page.locator('#lava39 [data-hub=auto]').tap()
  page.locator('#lava39 [data-hub=x]').tap()
 assert not errors,errors
 browser.close()
