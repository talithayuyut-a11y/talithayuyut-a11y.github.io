# Runs inside build56.py (sub, read and s are the builder's).
# 1. The spell lands on the frame where combat deals the damage.
sub('function cineStart53(u,t,k,name,pat,C,mode){', read('cinema/strike56.js') + 'function cineStart53(u,t,k,name,pat,C,mode){')
sub(' const r=reel42;\n if(hero){r.baseline=', ' const r=reel42;r.impact=release+strike56(k,look,mode,hero);r.launch=Math.min(release,r.impact-.24);\n if(hero){r.baseline=')
sub("const rel=r.release,impact=rel+(r.mode==='skill'?.20:.36),cast=cineSmooth53((a-rel)/Math.max(.17,impact-rel))", "const rel=r.launch,impact=r.impact,cast=cineSmooth53((a-rel)/Math.max(.17,impact-rel))")
sub("const a=r.age,release=r.release,impact=release+(r.mode==='skill'?.20:.36),finish=r.duration-.45;", "const a=r.age,release=r.release,impact=r.impact,finish=r.duration-.45;")
sub('const phase=a<release?0:a<impact?1:', 'const phase=a<r.launch?0:a<impact?1:')

# 2. Colour: palette values are sRGB, the renderer works in linear light.
sub('const VFX=(()=>{', read('cinema/echo56.js') + 'const VFX=(()=>{')
i = s.index('const VFX=(()=>{'); j = s.index('const EC={fire:', i); v = s[i:j]
v = v.replace('const hc=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];', 'const hc=h=>{const c=lin56(h);return[c.r,c.g,c.b]};')
assert v.count('.material.color.setHex(c);') == 6, v.count('.material.color.setHex(c);')
v = v.replace('.material.color.setHex(c);', '.material.color.setHex(c).convertSRGBToLinear();')
v = v.replace('const b=take(SHARDS);', 'const b=take(SHARDS);b.c56=c;')
assert v.count('b.m.material.color.getHex?b.m.material.color.getHex():0xffffff') == 2
v = v.replace('b.m.material.color.getHex?b.m.material.color.getHex():0xffffff', 'b.c56??0xffffff')
s = s[:i] + v + s[j:]
i = s.index('const cineAdd54='); j = s.index('function cineDispose53(r){', i); v = s[i:j]
import re
v = re.sub(r'\bcolor:C\[([^\]]+)\]', r'color:lin56(C[\1])', v)
v = v.replace('MeshBasicMaterial({color,transparent', 'MeshBasicMaterial({color:lin56(color),transparent')
assert v.count('color:c,emissive:c,') == 1
v = v.replace('color:c,emissive:c,', 'color:lin56(c),emissive:lin56(c),')
assert v.count('new THREE.Color(C[i%3])') == 1
v = v.replace('new THREE.Color(C[i%3])', 'lin56(C[i%3])')
s = s[:i] + v + s[j:]

# 3. The caster's own weapon answers the cast (original heroes only).
sub('r.stage=cineStage54(p,q,C);scene.add(r.stage)}', 'r.stage=cineStage54(p,q,C);scene.add(r.stage);echoStart56(r)}')
sub(' if(!S.gfx.fx)return;\n const f=r.fx54||', ' if(!S.gfx.fx)return;echoStep56(r);\n const f=r.fx54||')

# 4. Portrait phones: look along the attack instead of across it, so both fighters are larger.
sub('const ang=-r.angle+(widescreen?1.08:.72)+(r.ur%2?-.32:.32)*charge+.48*toward;', 'const ang=-r.angle+(widescreen?.88:.62)+(r.ur%2?-.32:.32)*charge*(widescreen?.35:.55)+(widescreen?.10:-.10)*toward;')
sub('const viewRange=Math.max(5.0,formH*2.6)+(widescreen?d*.50:d*.93)*toward+(widescreen?0:2.6);', 'const viewRange=Math.max(widescreen?4.6:4.2,formH*2.3)+(widescreen?d*.42:d*.45)*toward+(widescreen?0:.5);')

# 5. Signature shapes and slash trails keep their element colour instead of clipping to white.
sub('new THREE.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.55,shininess:40,transparent:true', 'new THREE.MeshPhongMaterial({color:lin56(c),emissive:lin56(c),emissiveIntensity:.55,shininess:40,transparent:true')
sub("new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,wireframe:type==='shield'", "new THREE.MeshBasicMaterial({color:lin56(c),transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,wireframe:type==='shield'")
sub('put(oa,ob,oc,ol,.56);put(od,oe,of,ol,0);put(X,Y,Z,L,.56);put(X,Y,Z,L,.56);', 'put(oa,ob,oc,ol,.2);put(od,oe,of,ol,0);put(X,Y,Z,L,.2);put(X,Y,Z,L,.2);')
