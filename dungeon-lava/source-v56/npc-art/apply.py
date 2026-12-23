# Runs inside build56.py. Townsfolk: palette values are sRGB, so skin and cloth were rendering near white.
sub('function npc55Build(id,old,n,A,v=null){', 'const tone56=c=>{const a=new THREE.Color(c);return a.lerp(a.clone().convertSRGBToLinear(),.82)};\nfunction npc55Build(id,old,n,A,v=null){')
sub('mats.set(k,new T.MeshStandardMaterial({color:c,roughness:metallic?.35:.72,metalness:metallic?.45:.018,side:T.DoubleSide,emissive:glow?c:0x000000,', 'mats.set(k,new T.MeshStandardMaterial({color:tone56(c),roughness:metallic?.35:.72,metalness:metallic?.45:.018,side:T.DoubleSide,emissive:glow?tone56(c):0x000000,')
sub("new T.MeshPhongMaterial({color:col,shininess:12}));m.name=name;m.position.set(x,y,z);g.add(m);m.visible=false;return m;}", "new T.MeshPhongMaterial({color:tone56(col),shininess:12}));m.name=name;m.position.set(x,y,z);g.add(m);m.visible=false;return m;}")

# Monsters: parts that stuck out of, or were buried in, their own body.
sub("B('gel-base',dark,0,.35,.08,1.75,.36,1.29,0,bodyGeo)", "B('gel-base',dark,0,.33,0,1.60,.34,1.08,0,bodyGeo)")
sub("H('gills',0x77453c,0,1.59,.01,1.90,.19,1.54,0,bodyGeo)", "H('gills',0x77453c,0,1.49,-.03,1.70,.20,1.32,0,bodyGeo)")
sub("const a=j*2.4,r=.58+.10*(j%2);H('cap-spot',0xdfbc9e,Math.cos(a)*r,2.16+.15*Math.sin(a),Math.sin(a)*r*.76,.20+.05*(j%3),.10,.19,a,headGeo);", "const a=j*2.4,r=[.955,.875,.745][j%3];H('cap-spot',0xdfbc9e,Math.cos(a)*r*.97,2.0+.22*(j%3),Math.sin(a)*r*.76-.03,.25-.02*(j%3),.21,.25-.02*(j%3),0,headGeo);")
