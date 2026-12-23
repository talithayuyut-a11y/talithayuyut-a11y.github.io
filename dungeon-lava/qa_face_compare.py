#!/usr/bin/env python3
"""Same hero, same skin, same spot, same incoming light: build A vs build B.

Draws through each build's REAL renderer (its grade, shadows and canvas filter)
and reads the pixels back in the same task. Brightness is measured only on face
skin: pixels that are skin-coloured in a flat, unlit render from the same camera.

  python3 qa_face_compare.py --a V45_DIR --b V46_DIR --out OUT [--level N]
"""
from pathlib import Path
import argparse,base64,io,json,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageChops
HOOK="window.qa={S,HEROES,voxHero,portOf,scene,renderer,cam,L,gY,setPause:v=>{PAUSED=v}};window.THREE=THREE;\nrequestAnimationFrame(loop);\nif('serviceWorker'"
PROBE=r"""async ({id,skin,level,views})=>{
 const T=THREE,R=qa.renderer,sc=qa.scene,out={views:{}};
 if(level!=null&&window.NomadVisualV46)NomadVisualV46.setLevel(level);
 const v=qa.voxHero(id,skin),m=v.t;
 let h=2166136261;const mix=n=>{h=Math.imul(h^(Math.round(n*1e4)|0),16777619)};
 let meshes=0,verts=0;m.updateMatrixWorld(true);
 m.traverse(o=>{if(!o.isMesh)return;meshes++;o.matrixWorld.elements.forEach(mix);
  for(const k of ['position','color']){const a=o.geometry.attributes[k];if(a){if(k==='position')verts+=a.count;for(let i=0;i<a.array.length;i++)mix(a.array[i])}}
  for(const q of [].concat(o.material))if(q.color)mix(q.color.getHex()/1e4)});
 out.geom={meshes,verts,hash:h>>>0};
 if(!views)return out;
 const hidden=sc.children.filter(o=>!o.isLight&&o.visible&&o!==m);
 const px=qa.L.x,pz=qa.L.z,root=new T.Group();root.add(m);root.position.set(px,qa.gY(px,pz),pz);sc.add(root);
 // identical incoming light for both builds; each build then applies its grade
 const keep=[];
 sc.children.filter(o=>o.isLight&&o.name!=='nomadRimV46').forEach(o=>{keep.push([o,o.intensity]);
  if(o.isHemisphereLight)o.intensity=.75;else if(o.isDirectionalLight)o.intensity=o.castShadow?.95:.58;else o.intensity=0});
 root.updateMatrixWorld(true);
 const bb=new T.Box3().setFromObject(m),H=bb.max.y-bb.min.y,cx=px,cz=pz;
 const cv=R.domElement,oldSize=new T.Vector2();R.getSize(oldSize);const pr=R.getPixelRatio();
 R.setPixelRatio(1);R.setSize(480,480,false);
 const cam=new T.PerspectiveCamera(30,1,.1,200),filter=getComputedStyle(cv).filter;
 // both builds pace their draws by the clock, so step it past the next slot
 const real=window.__now||(window.__now=performance.now.bind(performance));let skew=window.__skew||0;performance.now=()=>real()+skew;
 const grab=(f)=>{const c=document.createElement('canvas');c.width=c.height=480;const g=c.getContext('2d');g.filter=f;g.drawImage(cv,0,0);return c.toDataURL()};
 hidden.forEach(o=>o.visible=false);
 for(const [name,a] of [['front',0],['threequarter',.7854],['side',1.5708]]){
  const y=bb.min.y+H*.60,d=H*1.35;
  cam.position.set(cx+Math.cos(a)*d,y+H*.10,cz+Math.sin(a)*d);cam.lookAt(cx,y,cz);cam.updateMatrixWorld();
  for(let i=0;i<2;i++){skew+=1000;R.render(sc,cam)}
  out.views['game:'+name]=grab(filter);
  // unlit pass from the same camera: palette and silhouette only
  const flat=new T.Scene();flat.background=new T.Color(0x0000ff);flat.add(new T.AmbientLight(0xffffff,1));flat.add(root);
  const tm=R.toneMapping,sh=R.shadowMap.enabled;R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=false;
  skew+=1000;R.render(flat,cam);
  out.views['flat:'+name]=grab('none');R.toneMapping=tm;R.shadowMap.enabled=sh;sc.add(root);
 }
 window.__skew=skew;hidden.forEach(o=>o.visible=true);keep.forEach(([o,i])=>o.intensity=i);sc.remove(root);
 R.setPixelRatio(pr);R.setSize(oldSize.x,oldSize.y,false);
 let p=qa.portOf(id);out.portrait=null;
 if(p){const im=new Image();im.src=p;await im.decode().catch(()=>{});if(im.width){const c=document.createElement('canvas');c.width=c.height=480;const g=c.getContext('2d');g.fillStyle='#202028';g.fillRect(0,0,480,480);const k=Math.min(480/im.width,480/im.height);g.drawImage(im,(480-im.width*k)/2,(480-im.height*k)/2,im.width*k,im.height*k);out.portrait=c.toDataURL()}}
 out.shadows=R.shadowMap.enabled;out.filter=filter;return out;
}"""
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',',1)[1]))).convert('RGB')
def lum(p):return (.2126*p[0]+.7152*p[1]+.0722*p[2])/255
def skin_mask(im):
    # flat-lit skin is one constant colour: take the most common warm pale tone
    from collections import Counter
    px=list(im.getdata());c=Counter(p for i,p in enumerate(px) if 170<i//480 and i//480<360 and p[0]>190 and p[1]>165 and 8<p[0]-p[2]<70 and p[0]>=p[1]-3)
    if not c:return []
    t=c.most_common(1)[0][0]
    return [i for i,p in enumerate(px) if i//480<360 and max(abs(p[k]-t[k]) for k in range(3))<7]
def session(pw,root):
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block')
    p.set_default_timeout(120000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
    def h(r):
        u=r.request.url.split('?')[0];f=root/u.split('/')[-1]
        if not u.startswith('http://localhost/') or not f.is_file():return r.abort()
        if f.name=='game39.html':return r.fulfill(body=f.read_text(encoding='utf-8').replace("requestAnimationFrame(loop);\nif('serviceWorker'",HOOK),content_type='text/html')
        r.fulfill(path=f)
    p.route('**/*',h);p.goto('http://localhost/game39.html');p.wait_for_function("typeof window.qa==='object'")
    p.locator('[data-class="4"]').tap();p.wait_for_timeout(800);p.evaluate("document.querySelector('#cutSkip')?.click()");p.wait_for_timeout(1200);p.evaluate("qa.setPause(true)")
    return b,p,errs
ap=argparse.ArgumentParser()
for k in ('--a','--b','--out'):ap.add_argument(k,type=Path,required=True)
ap.add_argument('--level',type=int);ap.add_argument('--heroes',default='knight,berserker,rogue,archer,mage,cleric');A=ap.parse_args()
A.out.mkdir(parents=True,exist_ok=True);show=A.heroes.split(',');res={};fails=0
with sync_playwright() as pw:
    for tag,root in (('A',A.a),('B',A.b)):
        b,p,errs=session(pw,root);ids=p.evaluate("qa.HEROES.map(h=>h.id)")
        for i in ids:
            for sk in (0,1):res[tag,i,sk]=p.evaluate(PROBE,{'id':i,'skin':sk,'level':A.level,'views':i in show and sk==0})
        print(tag,'page errors:',errs[:2],'| shadows',res[tag,show[0],0]['shadows'],'| filter',res[tag,show[0],0]['filter']);b.close()
bad=[(i,s) for i in ids for s in (0,1) if res['A',i,s]['geom']!=res['B',i,s]['geom']]
print(('FAIL' if bad else 'PASS')+f': geometry, rig transforms and palette identical for {len(ids)} heroes x 2 skins',bad);fails+=bool(bad)
C=200;sheet=Image.new('RGB',(7*C,len(show)*(C+22)+4),(14,12,18));d=ImageDraw.Draw(sheet)
for n,i in enumerate(show):
    y=n*(C+22);x=0;d.text((4,y+5),i,fill='white')
    for v in ('front','threequarter','side'):
        fa=img(res['B',i,0]['views']['flat:'+v]);ga,gb=(img(res[t,i,0]['views']['game:'+v]) for t in 'AB')
        m=skin_mask(fa)
        L=[]
        for im in (ga,gb):
            q=list(im.getdata());w=sorted(lum(q[k]) for k in m);L.append((sum(w)/len(w),w[len(w)//10]) if w else (0,0))
        # too few skin pixels means nothing was measured: a failure, except from the side
        ok=len(m)>400 and L[1][0]>=L[0][0]*.92 if v!='side' else True;fails+=not ok
        print(('INFO' if v=='side' else 'PASS' if ok else 'FAIL')+f': {i:9s} {v:12s} skin px={len(m):5d} face mean A={L[0][0]:.3f} B={L[1][0]:.3f}  darkest 10% A={L[0][1]:.3f} B={L[1][1]:.3f}')
        for t,im in (('V45',ga),('V46',gb)):
            sheet.paste(im.resize((C,C)),(x,y+22));d.text((x+4,y+24),f'{t} {v}',fill=(255,220,150));x+=C
    if res['B',i,0]['portrait']:sheet.paste(img(res['B',i,0]['portrait']).resize((C,C)),(x,y+22));d.text((x+4,y+24),'portrait (V46)',fill=(255,220,150))
sheet.save(A.out/'face-compare.png');print('failures:',fails);sys.exit(bool(fails))
