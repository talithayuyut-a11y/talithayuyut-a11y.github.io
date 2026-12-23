#!/usr/bin/env python3
"""Build Dungeon Lava V56 TEST from the V55 release.

    python3 V56/integration/build56.py V55_DIR OUT_DIR

Every edit must match V55 exactly once. Combat, prices, catalogues, saves and UR
sources are compared byte for byte with V55 at the end; any difference stops the build.
"""
from pathlib import Path
import hashlib, json, re, sys

HERE = Path(__file__).resolve().parents[1]
src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
base = (src / 'game39.html').read_text(encoding='utf-8')
assert hashlib.sha256(base.encode()).hexdigest() == '6c1df92d48e44667e36dd8c95330c214680b5765b40d9b747dbd2a973b1e14bc', 'not the V55 baseline'
s = base
read = lambda p: (HERE / p).read_text(encoding='utf-8')


def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:140])
    s = s.replace(a, b)


# ---- heroes ----
sub('const DL37=(()=>{', read('hero-art/hero56.js') + '\nconst DL37=(()=>{')
sub('if(h!=null&&!look)hero55Assemble(obj,id,h,skin47,J.shA?.position.x>0?1:-1);',
    'if(h!=null&&!look){const A=J.shA?.position.x>0?1:-1;hero55Assemble(obj,id,h,skin47,A);hero56Refine(obj,id,h,skin47,A)}')
sub('scale=v.h/(b.max.y-b.min.y),parts={};', 'scale=v.h/(b.max.y-b.min.y),parts={};if(obj.userData.grip56){const [x,y,z]=obj.userData.grip56;GRIP56.set(key,[x*scale,(y-b.min.y)*scale,z*scale])}')
sub('v.dl37=true;return v}', 'v.palm56=GRIP56.get(key)||null;v.dl37=true;return v}')

# ---- equipment ----
sub('blade.scale.setScalar(.74*H/Math.max(size.x,size.y,size.z));', 'blade.scale.setScalar((LENGTH56[type]||.74)*H/Math.max(size.x,size.y,size.z));')
sub('  v.J.wrA.add(blade);v.bound39.push(blade);', '  v.J.wrA.add(blade);v.bound39.push(blade);if(v.palm56&&v.bind39?.shA){v.grip56={blade,local:new THREE.Vector3(...v.palm56).applyMatrix4(v.bind39.shA)};hold56(v)}')
sub(' v.bound39=[];\n if(v.fx38)', ' v.bound39=[];v.grip56=null;\n if(v.fx38)')
sub('const mat=lit?new THREE.MeshBasicMaterial({color}):new THREE.MeshPhongMaterial({color,shininess:tier===3?65:40,', 'color=new THREE.Color(color).convertSRGBToLinear();const mat=lit?new THREE.MeshBasicMaterial({color}):new THREE.MeshPhongMaterial({color,shininess:tier===3?65:40,')
sub(' PCAM.position.set(0,H*.78,H*2.51);PCAM.lookAt(0,H*.52,0);\n let url;', ' portraitFit56(v,H);\n let url;')

for name in ('cinema/apply.py', 'npc-art/apply.py', 'world/apply.py'):
    if (HERE / name).exists():
        exec(compile(read(name), name, 'exec'))

# ---- HUD: eight 44 px tabs need 352 px, so 320 px phones could not see the last one ----
sub('html.dl-ui49 body #view #tabs button{height:100%!important;', '@media(max-width:351px){html.dl-ui49 body #view #tabs#tabs{grid-template-columns:repeat(8,minmax(0,1fr))!important}html.dl-ui49 body #view #tabs#tabs button{min-width:0!important}}\nhtml.dl-ui49 body #view #tabs button{height:100%!important;')

# ---- HUD: the talk button covered the joystick on narrow phones and the travel button in landscape ----
sub('@media(max-width:350px){html.dl-ui49 body #view #tabs button{font-size:9px!important}}\n',
    '@media(max-width:350px){html.dl-ui49 body #view #tabs button{font-size:9px!important}}\n'
    '@media(orientation:portrait) and (max-width:480px){html.dl-ui49 body #view #npcBtn{left:calc(140px + var(--safeL))!important;right:auto!important;transform:none!important;width:calc(100% - 230px - var(--safeL) - var(--safeR))!important;max-width:none!important;padding:6px 4px!important}}\n'
    '@media(orientation:landscape) and (max-height:540px){html.dl-ui49 body #view #spot46{bottom:calc(178px + var(--safeB))!important}}\n')

# The holder runs after every existing pose layer.
sub('function loop(now){requestAnimationFrame(loop);', '{const pose55=RIG.pose;RIG.pose=function(v){const r=pose55.apply(this,arguments);cast56(v,arguments[1]);hold56(v);return r}}\nfunction loop(now){requestAnimationFrame(loop);')
s = s.replace('Dungeon Lava V55', 'Dungeon Lava V56 TEST')

# ---- locked content ----
def region(t, a, b):
    i = t.index(a); return t[i:t.index(b, i + len(a))]
LOCK = [('const HEROES=', '];'), ('const EQ=', '};'), ('const FOES=', '};'), ('const UR49=', '];'), ('function skill(u,en,t)', 'function stepTo'),
        ('let ULTBUSY=', 'let SLOWT=0;'), ('const skillResolve53=skill;', 'const SIG_DESC={'), ('function hurt(u,d,kind)', '\nfunction '), ('function costume49(', '\nfunction ')]
for a, b in LOCK:
    assert region(base, a, b) == region(s, a, b), ('locked region changed', a)

(out / 'game39.html').write_text(s, encoding='utf-8')
i = (src / 'index.html').read_text(encoding='utf-8')
assert i.count('game39.html?v=55') == 1
(out / 'index.html').write_text(i.replace('game39.html?v=55', 'game39.html?v=56').replace('Dungeon Lava · V55', 'Dungeon Lava · V56 TEST'), encoding='utf-8')
w = (src / 'sw.js').read_text(encoding='utf-8')
assert w.count('lava-v55') == 1
(out / 'sw.js').write_text(w.replace('lava-v55', 'lava-v56-test').replace('game39.html?v=55', 'game39.html?v=56'), encoding='utf-8')
print('built', {f: hashlib.sha256((out / f).read_bytes()).hexdigest()[:12] for f in ('game39.html', 'index.html', 'sw.js')})
