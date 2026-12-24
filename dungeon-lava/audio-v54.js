/* Dungeon Lava V46 audio engine. WebAudio only, no libraries, no game state.
   Buses: Master <- Music / SFX / Ambience. Files load on demand and a missing or
   broken file is recorded and skipped: audio can never stop the game. */
(function(){
'use strict';
try{ // the game runs in a frame of the login page: share its unlocked context
 if(window.parent!==window&&window.parent.NomadAudio){window.NomadAudio=window.parent.NomadAudio;window.NomadAudio.attach(window);return}
}catch(e){}
const BASE=new URL('audio/',(document.currentScript&&document.currentScript.src)||location.href).href,V='?v=46',KEY='lavaAudio46';
const AC=window.AudioContext||window.webkitAudioContext,OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const set={master:.8,music:.6,sfx:.85,ambience:.55,mute:false};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['master','music','sfx','ambience'])if(o[k]>=0&&o[k]<=1)set[k]=+o[k];set.mute=o.mute===true}catch(e){}
let ctx=null,bus={},man=null,manP=null,unlocked=false,hidden=false,listen=null,want=null,cur=null,amb=new Map(),wantAmb={},duckT=0;
const index={},buf=new Map(),pend=new Map(),bad=new Map(),voices=[],last=new Map(),errors=[],stats={played:0,limited:0,debounced:0,notReady:0,far:0,fallback:0};
const catalogue51={"version":52,"sampleRate":32000,"music":{"menu":{"start":0.125,"len":40.0},"cutscene":{"start":0.125,"len":32.0},"town_sakura":{"start":0.125,"len":34.28571875},"town_sun":{"start":0.125,"len":32.3076875},"town_pumpkin":{"start":0.125,"len":31.30434375},"town_snow":{"start":0.125,"len":36.363625},"lava":{"start":0.125,"len":31.5789375},"explore":{"start":0.125,"len":36.52175},"battle":{"start":0.125,"len":27.4285625},"dungeon":{"start":0.125,"len":33.1034375},"citadel":{"start":0.125,"len":32.72728125},"boss_sakura_1":{"start":0.125,"len":19.2},"boss_sakura_2":{"start":0.125,"len":19.2},"boss_sun_1":{"start":0.125,"len":21.17646875},"boss_sun_2":{"start":0.125,"len":21.17646875},"boss_pumpkin_1":{"start":0.125,"len":19.56521875},"boss_pumpkin_2":{"start":0.125,"len":19.56521875},"boss_yeti_1":{"start":0.125,"len":19.59184375},"boss_yeti_2":{"start":0.125,"len":19.59184375},"boss_malgrath_1":{"start":0.125,"len":25.45453125},"boss_malgrath_2":{"start":0.125,"len":25.45453125},"boss_cult_1":{"start":0.125,"len":24.40678125},"boss_cult_2":{"start":0.125,"len":24.40678125},"boss_sin_1":{"start":0.125,"len":27.63159375},"boss_sin_2":{"start":0.125,"len":27.63159375},"dungeon_sakura_garden":{"start":0.125,"len":28.23528125},"dungeon_sun_field":{"start":0.125,"len":24.615375},"dungeon_pumpkin_yard":{"start":0.125,"len":25.9459375},"dungeon_frost_hall":{"start":0.125,"len":30.0},"dungeon_lava_castle":{"start":0.125,"len":22.85715625}},"ambience":{"sakura":{"start":0.125,"len":11.0},"sun":{"start":0.125,"len":11.0},"autumn":{"start":0.125,"len":11.0},"snow":{"start":0.125,"len":11.0},"lava":{"start":0.125,"len":11.0},"wild":{"start":0.125,"len":11.0},"town":{"start":0.125,"len":11.0},"dungeon":{"start":0.125,"len":11.0},"fire":{"start":0.125,"len":11.0},"water":{"start":0.125,"len":11.0}},"sfx":{"ui":{"tap":[0.0,0.085],"open":[0.175,0.3593],"close":[0.6243,0.2005],"error":[0.9148,0.4805],"notify":[1.4853,1.6223],"quest":[3.1976,2.4524],"quest_done":[5.74,2.7321],"chat":[8.5621,0.2004],"dialog":[8.8525,0.0503],"coin":[8.9928,0.472],"buy":[9.5548,0.5891],"sell":[10.2339,0.7192],"equip":[11.0432,0.4658],"craft":[11.599,2.5636],"upgrade":[14.2526,1.8791],"potion":[16.2218,0.5605],"pickup":[16.8723,1.5469],"gem":[18.5092,1.7646],"summon":[20.3638,3.4365],"levelup":[23.8903,2.216],"victory":[26.1963,4.0575],"defeat":[30.3438,4.9854],"mute":[35.4192,0.0805]},"world":{"step_stone_0":[0.0,0.0905],"step_stone_1":[0.1805,0.0905],"step_stone_2":[0.361,0.0917],"step_grass_0":[0.5427,0.1272],"step_grass_1":[0.7598,0.125],"step_grass_2":[0.9749,0.1237],"step_snow_0":[1.1886,0.182],"step_snow_1":[1.4605,0.194],"step_snow_2":[1.7446,0.1732],"step_leaves_0":[2.0078,0.1643],"step_leaves_1":[2.2621,0.198],"step_leaves_2":[2.5501,0.1756],"step_basalt_0":[2.8158,0.2226],"step_basalt_1":[3.1283,0.2243],"step_basalt_2":[3.4426,0.2242],"step_wood_0":[3.7568,0.1603],"step_wood_1":[4.0071,0.1605],"step_wood_2":[4.2576,0.1605],"armor_light":[4.5081,0.1324],"armor_heavy":[4.7305,0.193],"dodge":[5.0135,0.253],"chest":[5.3565,2.3354],"door":[7.7819,2.0247],"gate":[9.8966,2.268],"portal":[12.2545,2.6684],"hit_flesh":[15.013,0.1605],"hit_flesh2":[15.2635,0.1805],"hit_metal":[15.534,0.3694],"hit_stone":[15.9933,0.2297],"hit_magic":[16.313,0.2985],"crit":[16.7016,0.5669],"block":[17.3585,0.7059],"miss":[18.1544,0.1938],"hero_hurt":[18.4382,0.1971],"hero_down":[18.7253,0.9952],"heal":[19.8105,1.9778],"shield":[21.8783,1.7913],"debuff":[23.7597,1.277],"charge":[25.1267,0.9005],"telegraph":[26.1172,0.7005],"slam":[26.9077,1.3796],"phase":[28.3772,2.9193]},"weapon":{"atk_w1":[0.0,0.544],"atk_w2":[0.634,0.6546],"atk_w3":[1.3787,0.8471],"atk_v29_iron_sword":[2.3157,0.4587],"atk_v29_battle_axe":[2.8644,0.5388],"atk_v29_steel_spear":[3.4932,0.462],"atk_v29_wood_bow":[4.0452,0.4005],"atk_v29_pistol":[4.5357,0.4093],"atk_v29_magic_staff":[5.0349,1.1405],"atk_v29_dragon_sword":[6.2654,0.6375],"atk_v29_demon_axe":[6.9928,0.5404],"atk_v29_ice_spear":[7.6233,0.5273],"atk_v29_wind_bow":[8.2406,0.52],"atk_v29_energy_gun":[8.8505,0.685],"atk_v29_light_staff":[9.6256,1.7873],"atk_v29_flame_sword":[11.5029,0.6611],"atk_v29_titan_axe":[12.254,1.6841],"atk_v29_thunder_spear":[14.0281,0.5399],"atk_v29_moon_bow":[14.658,0.5387],"atk_v29_divine_gun":[15.2867,1.7046],"atk_v29_heaven_staff":[17.0813,1.7844]},"skill":{"skill_knight":[0.0,1.1505],"skill_berserker":[1.2405,1.0029],"skill_rogue":[2.3334,1.1173],"skill_archer":[3.5407,1.0687],"skill_mage":[4.6994,1.1505],"skill_cleric":[5.9399,1.1505],"skill_hx_spear":[7.1804,1.0754],"skill_hx_brawler":[8.3459,1.0908],"skill_hx_thief":[9.5267,1.0353],"skill_hx_hunter":[10.652,1.0712],"skill_hx_apprentice":[11.8132,1.1505],"skill_hx_nun":[13.0537,1.1505],"skill_hx_samurai":[14.2942,1.1113],"skill_hx_paladin":[15.4955,1.1505],"skill_hx_gunner":[16.736,1.0034],"skill_hx_druid":[17.8294,1.15],"skill_hx_valkyrie":[19.0694,0.7271],"skill_hx_archmage":[19.8865,1.1505],"skill_hy_lancer":[21.127,1.1505],"skill_hy_berserker":[22.3674,1.0591],"skill_hy_gunner":[23.5166,0.6919],"skill_hy_alchemist":[24.2984,1.1431],"skill_hy_engineer":[25.5316,1.1505],"skill_hy_healer":[26.7721,1.1505],"skill_hy_dragonknight":[28.0126,1.1502],"skill_hy_icemage":[29.2528,1.1505],"skill_hy_shadow":[30.4933,1.1497],"skill_hy_holypriest":[31.733,1.1505],"skill_hy_dragonlord":[32.9735,1.1505],"skill_hy_archangel":[34.214,1.1505]},"ult":{"ult_knight":[0.0,2.4992],"ult_berserker":[2.5892,2.4203],"ult_rogue":[5.0995,2.4204],"ult_archer":[7.6099,2.4204],"ult_mage":[10.1203,2.4984],"ult_cleric":[12.7088,2.4965],"ult_hx_spear":[15.2953,2.4203],"ult_hx_brawler":[17.8056,2.4203],"ult_hx_thief":[20.3159,2.4204],"ult_hx_hunter":[22.8264,2.4204],"ult_hx_apprentice":[25.3368,2.4984],"ult_hx_nun":[27.9252,2.5002],"ult_hx_samurai":[30.5154,2.4204],"ult_hx_paladin":[33.0259,2.4203],"ult_hx_gunner":[35.5362,2.4203],"ult_hx_druid":[38.0465,2.4204],"ult_hx_valkyrie":[40.5569,2.4203],"ult_hx_archmage":[43.0672,2.4984],"ult_hy_lancer":[45.6557,2.4204],"ult_hy_berserker":[48.1661,2.4203],"ult_hy_gunner":[50.6764,2.4203],"ult_hy_alchemist":[53.1867,2.4204],"ult_hy_engineer":[55.6972,2.4204],"ult_hy_healer":[58.2076,2.4984],"ult_hy_dragonknight":[60.796,2.4204],"ult_hy_icemage":[63.3065,2.4204],"ult_hy_shadow":[65.8169,2.4204],"ult_hy_holypriest":[68.3273,2.4956],"ult_hy_dragonlord":[70.913,2.4318],"ult_hy_archangel":[73.4347,2.5005]},"monster":{"imp_attack":[0.0,0.3557],"imp_hurt":[0.4457,0.1568],"imp_die":[0.6925,0.8703],"golem_attack":[1.6528,0.5437],"golem_hurt":[2.2865,0.3245],"golem_die":[2.701,1.1473],"wraith_attack":[3.9383,0.5913],"wraith_hurt":[4.6196,0.3545],"wraith_die":[5.0641,1.2776],"slime_attack":[6.4317,0.4482],"slime_hurt":[6.9699,0.2129],"slime_die":[7.2728,0.9336],"bat_attack":[8.2963,0.3255],"bat_hurt":[8.7118,0.1517],"bat_die":[8.9535,0.7666],"skeleton_attack":[9.8101,0.3211],"skeleton_hurt":[10.2212,0.1573],"skeleton_die":[10.4685,0.8073],"goblin_attack":[11.3658,0.277],"goblin_hurt":[11.7328,0.1425],"goblin_die":[11.9653,0.7396],"mushroom_attack":[12.7949,0.4079],"mushroom_hurt":[13.2928,0.1918],"mushroom_die":[13.5746,1.0197],"icegolem_attack":[14.6842,0.4877],"icegolem_hurt":[15.2619,0.2991],"icegolem_die":[15.651,1.1094],"firewolf_attack":[16.8504,0.422],"firewolf_hurt":[17.3624,0.2495],"firewolf_die":[17.7019,0.9989],"ent_attack":[18.7908,0.5893],"ent_hurt":[19.4701,0.3526],"ent_die":[19.9127,1.2629],"darkknight_attack":[21.2655,0.3573],"darkknight_hurt":[21.7129,0.237],"darkknight_die":[22.0399,0.8676],"witch_attack":[22.9975,0.4181],"witch_hurt":[23.5056,0.2362],"witch_die":[23.8318,1.0347],"lv_m_attack":[24.9565,0.3864],"lv_m_hurt":[25.4329,0.1776],"lv_m_die":[25.7005,0.9059],"lv_f_attack":[26.6964,0.3583],"lv_f_hurt":[27.1447,0.2561],"lv_f_die":[27.4908,0.8136],"thug_attack":[28.3944,0.3873],"thug_hurt":[28.8717,0.1782],"thug_die":[29.1399,0.9214]},"boss":{"boss_roar":[0.0,2.6329],"boss_attack":[2.7229,0.844],"boss_hurt":[3.6569,0.2958],"boss_die":[4.0427,4.0005],"g_sakura_roar":[8.1333,2.6754],"g_sakura_attack":[10.8987,0.8435],"g_sakura_hurt":[11.8321,0.2952],"g_sakura_die":[12.2173,4.0005],"g_sun_roar":[16.3078,2.6098],"g_sun_attack":[19.0076,1.8067],"g_sun_hurt":[20.9043,0.2963],"g_sun_die":[21.2905,4.0005],"g_pumpkin_roar":[25.381,2.594],"g_pumpkin_attack":[28.065,0.8283],"g_pumpkin_hurt":[28.9833,0.298],"g_pumpkin_die":[29.3713,4.0005],"g_yeti_roar":[33.4618,2.5823],"g_yeti_attack":[36.1341,0.8675],"g_yeti_hurt":[37.0916,0.2952],"g_yeti_die":[37.4768,4.0005],"lk_king_roar":[41.5673,2.619],"lk_king_attack":[44.2763,0.8788],"lk_king_hurt":[45.245,0.2953],"lk_king_die":[45.6303,4.0005],"lk_queen_roar":[49.7208,2.7425],"lk_queen_attack":[52.5533,0.8778],"lk_queen_hurt":[53.5211,0.2966],"lk_queen_die":[53.9076,4.0005],"g_sin_roar":[57.9981,2.5801],"g_sin_attack":[60.6682,0.8606],"g_sin_hurt":[61.6187,0.2967],"g_sin_die":[62.0054,4.0005]},"ur51":{"ur_naruto_atk":[0.16,0.52],"ur_naruto_skill":[0.8,1.18],"ur_naruto_ult":[2.1,2.24],"ur_sasuke_atk":[4.46,0.52],"ur_sasuke_skill":[5.1,1.18],"ur_sasuke_ult":[6.4,2.24],"ur_chain_atk":[8.76,0.52],"ur_chain_skill":[9.4,1.18],"ur_chain_ult":[10.7,2.24],"ur_kaneki_atk":[13.06,0.52],"ur_kaneki_skill":[13.7,1.18],"ur_kaneki_ult":[15.0,2.24],"ur_gojo_atk":[17.36,0.52],"ur_gojo_skill":[18.0,1.18],"ur_gojo_ult":[19.3,2.24],"ur_sukuna_atk":[21.66,0.52],"ur_sukuna_skill":[22.3,1.18],"ur_sukuna_ult":[23.6,2.24],"ur_tanjiro_atk":[25.96,0.52],"ur_tanjiro_skill":[26.6,1.18],"ur_tanjiro_ult":[27.9,2.24],"ur_zenitsu_atk":[30.26,0.52],"ur_zenitsu_skill":[30.9,1.18],"ur_zenitsu_ult":[32.2,2.24],"ur_luffy_atk":[34.56,0.52],"ur_luffy_skill":[35.2,1.18],"ur_luffy_ult":[36.5,2.24],"ur_zoro_atk":[38.86,0.52],"ur_zoro_skill":[39.5,1.18],"ur_zoro_ult":[40.8,2.24],"ur_goku_atk":[43.16,0.52],"ur_goku_skill":[43.8,1.18],"ur_goku_ult":[45.1,2.24],"ur_vegeta_atk":[47.46,0.52],"ur_vegeta_skill":[48.1,1.18],"ur_vegeta_ult":[49.4,2.24],"guardian_0":[51.76,1.18],"guardian_1":[53.06,1.18],"guardian_2":[54.36,1.18],"guardian_3":[55.66,1.18],"guardian_4":[56.96,1.18],"guardian_5":[58.26,1.18]},"hunter52":{"ur_gon_atk":[0.16,0.54],"ur_gon_skill":[0.82,1.22],"ur_gon_ult":[2.16,2.32],"ur_killua_atk":[4.6,0.54],"ur_killua_skill":[5.26,1.22],"ur_killua_ult":[6.6,2.32],"ur_kurapika_atk":[9.04,0.54],"ur_kurapika_skill":[9.7,1.22],"ur_kurapika_ult":[11.04,2.32],"ur_hisoka_atk":[13.48,0.54],"ur_hisoka_skill":[14.14,1.22],"ur_hisoka_ult":[15.48,2.32],"ur_netero_atk":[17.92,0.54],"ur_netero_skill":[18.58,1.22],"ur_netero_ult":[19.92,2.32],"ur_leorio_atk":[22.36,0.54],"ur_leorio_skill":[23.02,1.22],"ur_leorio_ult":[24.36,2.32]}}};const fresh51=file=>file==='s_ur51'||file.startsWith('m_dungeon_');
const MAXV=20,SAME=3,GAP=.055;let duckUntil54=0,duckFloor54=1;
const fail=(w,e)=>{errors.push(w+': '+(e&&e.message||e));if(errors.length>40)errors.shift()};
const ramp=(p,v,t)=>{const n=ctx.currentTime;try{p.cancelScheduledValues(n);p.setValueAtTime(p.value,n);p.linearRampToValueAtTime(v,n+t)}catch(e){p.value=v}};
function graph(){
 if(ctx||!AC)return;
 try{ctx=new AC({latencyHint:'interactive'})}catch(e){try{ctx=new AC()}catch(x){return fail('context',x)}}
 const lim=ctx.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;
 bus.master=ctx.createGain();bus.master.connect(lim);const headroom=ctx.createGain();headroom.gain.value=.72;lim.connect(headroom);headroom.connect(ctx.destination);bus.out=headroom;
 for(const k of ['music','sfx','ambience']){bus[k]=ctx.createGain();bus[k].connect(bus.master)}
 bus.duck=ctx.createGain();bus.duck.connect(bus.music);levels(0);
}
function levels(t){if(!ctx)return;ramp(bus.master.gain,set.mute?0:set.master,t);for(const k of ['music','sfx','ambience'])ramp(bus[k].gain,set[k],t)}
// Verified V46 catalogue plus original V51 extensions; usable offline without a manifest fetch.
const manifest=()=>{if(!man){man=catalogue51;for(const g in man.sfx)for(const k in man.sfx[g])index[k]=[g,...man.sfx[g][k]]}return Promise.resolve(man)};
manifest();
let remote51=false;
function verifyCatalogue51(){
 if(remote51)return;remote51=true;
 const get=(name,v)=>fetch(BASE+name+'?v='+v).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
 // Exact embedded catalogue is retained if network is absent or a partial
 // deployment delivers stale metadata. Do not start audio with incomplete rows.
 quiet(get('manifest-v52.json',52).then(m=>{if(m.version!==52||!m.sfx?.hunter52||Object.keys(m.sfx.hunter52).length!==18||!m.sfx?.ur51||Object.keys(m.music||{}).length!==Object.keys(catalogue51.music).length)throw Error('stale catalogue');return true}).catch(()=>get('manifest-v51.json',51).then(m=>m.version===51).catch(()=>get('manifest.json',46).then(m=>m.version===46))));
}

function load(file){
 if(buf.has(file))return Promise.resolve(buf.get(file));
 if(pend.has(file))return pend.get(file);
 if((bad.get(file)||0)>Date.now())return Promise.reject(Error('retry later'));
 const p=fetch(BASE+file+'.mp3'+(file==='s_hunter52'?'?v=52':fresh51(file)?'?v=51':V)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>{
  // decode below the phone's 48 kHz: effects need 24 kHz, music its own 32 kHz
  let d=ctx;try{d=new OAC(1,1,file[0]==='s'?24000:file[0]==='a'?22050:32000)}catch(e){}const q=d.decodeAudioData(b,ok,no);if(q&&q.catch)q.catch(no)
 })).then(b=>{pend.delete(file);buf.set(file,b);return b},e=>{pend.delete(file);bad.set(file,Date.now()+30000);fail(file,e);throw e});
 pend.set(file,p);return p;
}
const quiet=p=>p.catch(()=>{});
function preload(groups){if(ctx)quiet(manifest().then(()=>Promise.all([].concat(groups).filter(g=>man.sfx[g]&&!buf.has('s_'+g)&&!pend.has('s_'+g)&&(bad.get('s_'+g)||0)<Date.now()).map(g=>quiet(load('s_'+g))))))}
function start(){return ctx&&unlocked&&!hidden&&ctx.state==='running'}
// Cold-start safety: lightweight original transient. Real sprites replace it as soon as decoded.
const fallback51=new Map();
function fallbackBuffer51(name,group){
 const key=group==='ui'?'ui':name.includes('step')?'foot':name.startsWith('ur_')?name.split('_').slice(0,2).join('_')+'_'+name.split('_').pop():group==='boss'?'boss':group;
 if(fallback51.has(key))return fallback51.get(key);
 let seed=0;for(const c of key)seed=(seed*31+c.charCodeAt(0))>>>0;
 const isUI=group==='ui',isStep=key==='foot',long=name.includes('ult')||group==='boss',dur=isUI?.13:isStep?.12:long?.42:.23;
 const sr=24000,n=Math.floor(sr*dur),b=ctx.createBuffer(1,n,sr),x=b.getChannelData(0),f=isUI?440+seed%300:isStep?65:110+seed%170;let phase=0,low=0,r=seed||1;
 for(let i=0;i<n;i++){const t=i/sr,u=i/n;r=(Math.imul(r,1664525)+1013904223)>>>0;const noise=r/2147483648-1;low=.72*low+.28*noise;phase+=Math.PI*2*f*(1.6-u*.8)/sr;const a=Math.min(1,i/70)*Math.pow(1-u,2);
  x[i]=a*(isStep?.28*low:isUI?.13*(Math.sin(phase)+.22*Math.sin(2*phase)):.16*(Math.sin(phase)+.3*Math.sin(phase*1.7))+.18*low)}
 fallback51.set(key,b);return b;
}
// ---- one-shots ----
function play(name,at,o){
 o=o||{};if(!start())return false;
 const e=index[name];if(!e){if(man)fail('unknown sound',name);else quiet(manifest());return false}
 let b=buf.get('s_'+e[0]),offset=e[1],length=e[2],useFallback=false;
 if(!b){stats.notReady++;quiet(load('s_'+e[0]));b=fallbackBuffer51(name,e[0]);offset=0;length=b.duration;useFallback=true}
 if(!useFallback&&Number.isFinite(o.span))length=Math.max(.035,Math.min(length,o.span));
 const now=ctx.currentTime,key=o.key||name;if(now-(last.get(key)??-9)<(o.gap??GAP)){stats.debounced++;return false}
 let vol=o.vol??1,pan=0;
 if(at&&listen){let l;try{l=listen()}catch(x){}
  if(l){const dx=at.x-l.x,dz=at.z-l.z,d=Math.hypot(dx,dz);if(d>(o.range||26)){stats.far++;return false}vol*=1/(1+Math.pow(d/(o.near||9),2));pan=Math.max(-.85,Math.min(.85,(dx*Math.cos(l.yaw)-dz*Math.sin(l.yaw))/12))}}
 const pr=o.pri??1,focus=Math.max(0,Math.min(3,o.focus||0));let same=0;
 // A new release replaces an older release from the same hero rather than silently failing at voice limit.
 if(o.replace)for(const v of voices.slice())if(v.key===key)end(v);
 const fg=voices.filter(v=>v.focus>0);
 if(focus){if(fg.length>=3)end(fg.sort((a,b)=>a.focus-b.focus||a.t-b.t)[0]);
  for(const v of voices)if(!v.focus&&v.pr<3)ramp(v.g.gain,v.vol*.55,.04);
 }else if(fg.length&&pr<3)vol*=.56;
 for(const v of voices)if(v.key===key)same++;
 if(same>=(o.max||SAME)){stats.limited++;return false}
 if(voices.length>=MAXV){let low=null;for(const v of voices)if(!low||v.pr<low.pr||(v.pr===low.pr&&v.t<low.t))low=v;if(low.pr>pr){stats.limited++;return false}end(low)}
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=(o.rate||1)*(1+(Math.random()-.5)*(o.vary??.07));g.gain.value=vol;s.connect(g);
 let panner=null;if(ctx.createStereoPanner){panner=ctx.createStereoPanner();panner.pan.value=pan;g.connect(panner);panner.connect(bus.sfx)}else g.connect(bus.sfx);
 const span=Math.min(length,b.duration-offset),playTime=span/s.playbackRate.value;
 if(Number.isFinite(o.fade)){const f=Math.min(playTime*.5,o.fade);g.gain.setValueAtTime(vol,Math.max(now,now+playTime-f));g.gain.linearRampToValueAtTime(0,now+playTime)}
 const v={s,g,key,pr,t:now,focus,vol};s.onended=()=>{const i=voices.indexOf(v);if(i>=0)voices.splice(i,1);try{g.disconnect();panner?.disconnect()}catch(x){}};
 s.start(now,offset,span);voices.push(v);last.set(key,now);stats.played++;if(useFallback)stats.fallback++;if(o.duck)duck(o.duck,playTime);return true;
}
function end(v){const i=voices.indexOf(v);if(i>=0)voices.splice(i,1);try{ramp(v.g.gain,0,.02);v.s.stop(ctx.currentTime+.03)}catch(e){}}
function duck(a,d){const now=ctx.currentTime;if(now>=duckUntil54)duckFloor54=1;duckFloor54=Math.min(duckFloor54,a);duckUntil54=Math.max(duckUntil54,now+Math.min(d,2.8));ramp(bus.duck.gain,duckFloor54,.08);clearTimeout(duckT);duckT=setTimeout(()=>{if(ctx){duckUntil54=0;duckFloor54=1;ramp(bus.duck.gain,1,.55)}},Math.max(0,duckUntil54-now)*1000)}
// ---- music and ambience loops ----
function loopNode(b,meta,when,dest,rate){
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopStart=meta.start;s.loopEnd=Math.min(b.duration,meta.start+meta.len);s.playbackRate.value=rate||1;g.gain.value=0;s.connect(g);g.connect(dest);s.start(when,meta.start);return {s,g}
}
function drop(n,t){ramp(n.g.gain,0,t);try{n.s.stop(ctx.currentTime+t+.05)}catch(e){}setTimeout(()=>{try{n.g.disconnect()}catch(e){}},t*1000+200)}
/* music('battle') or music('boss_yeti',2): boss themes are two synchronised
   stems, so a phase change swaps the arrangement without missing a beat. */
function music(name,phase){want=name?{name,phase:phase||0}:null;pump()}
let pumping=false;
async function pump(){
 if(pumping||!start())return;
 if(cur&&want&&cur.name===want.name){if(cur.phase!==want.phase)mix(cur,want.phase,1.1);return}
 pumping=true;const w=want;
 try{
  if(!w){if(cur)cur.n.forEach(n=>drop(n,1.5));cur=null}
  else{
   await manifest();const files=man.music[w.name]?[w.name]:[w.name+'_1',w.name+'_2'];if(!man.music[files[0]])throw Error('unknown music '+w.name);
   const bs=await Promise.all(files.map(f=>load('m_'+f)));
   if(want&&want.name===w.name&&start()){
    const old=cur,t=ctx.currentTime+.06,c={name:w.name,phase:-1,n:bs.map((b,i)=>loopNode(b,man.music[files[i]],t,bus.duck))};
    const boss=files.length>1,fade=boss?.5:/battle/.test(w.name)?.8:2.2;cur=c;mix(c,want.phase,fade);if(old)old.n.forEach(n=>drop(n,boss?.7:fade));
    const keep=new Set(files.map(f=>'m_'+f));const songs=[...buf.keys()].filter(k=>k[0]==='m'&&!keep.has(k));while(songs.length)buf.delete(songs.shift());
   }
  }
 }catch(e){if(!/retry later/.test(e.message))fail('music',e)}
 pumping=false;if((want&&want.name)!==(w&&w.name))pump();
}
function mix(c,ph,t){c.phase=ph;if(c.n.length<2)return ramp(c.n[0].g.gain,1,t);ramp(c.n[0].g.gain,ph<2?1:0,t);ramp(c.n[1].g.gain,ph<2?0:1,t);const r=ph>=3?1.06:1;c.n.forEach(n=>ramp(n.s.playbackRate,r,1.5))}
function ambience(m){wantAmb=m||{};if(!start())return;
 for(const [k,a] of amb)if(!wantAmb[k]){amb.delete(k);if(a.n)drop(a.n,2);buf.delete('a_'+k)}
 for(const k in wantAmb){const v=wantAmb[k];let a=amb.get(k);if(a){if(a.n&&a.v!==v){a.v=v;ramp(a.n.g.gain,v,1.5)}continue}
  a={v,n:null};amb.set(k,a);manifest().then(()=>amb.get(k)===a&&wantAmb[k]?load('a_'+k):null).then(b=>{
   if(!b)return;
   if(amb.get(k)!==a){if(!amb.has(k)&&!wantAmb[k])buf.delete('a_'+k);return;}
   if(!start()){amb.delete(k);if(!wantAmb[k])buf.delete('a_'+k);return;}
   a.n=loopNode(b,man.ambience[k],ctx.currentTime+.03,bus.ambience);ramp(a.n.g.gain,wantAmb[k]||0,2)}).catch(()=>{if(amb.get(k)===a)setTimeout(()=>{if(amb.get(k)===a)amb.delete(k)},30000)})}
}
// ---- lifecycle: iOS only allows sound after a touch, and interrupts it for calls ----
function resume(){if(ctx&&unlocked&&!hidden&&ctx.state!=='running')Promise.resolve(ctx.resume()).then(()=>{pump();ambience(wantAmb)}).catch(e=>fail('resume',e))}
function unlock(){
 graph();if(!ctx)return;
 if(!unlocked){unlocked=true;try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch(e){}
  verifyCatalogue51();quiet(manifest().then(()=>preload(['ui','world','ur51','hunter52'])));ctx.onstatechange=()=>{if(ctx.state==='running'){pump();ambience(wantAmb)}}}
 resume();if(ctx.state==='running'){if(!cur)pump();ambience(wantAmb);}
}
function vis(d){hidden=d;if(!ctx)return;if(hidden){if(ctx.state==='running')quiet(ctx.suspend())}else resume()}
function attach(w){
 for(const e of ['pointerdown','touchstart','pointerup','touchend','keydown','click'])w.addEventListener(e,unlock,{capture:true,passive:true});
 if(w===window){w.document.addEventListener('visibilitychange',()=>vis(w.document.hidden));w.addEventListener('pagehide',()=>vis(true));w.addEventListener('pageshow',()=>vis(w.document.hidden));}
}
function volume(k,v){if(k==='mute')set.mute=!!v;else if(k in set)set[k]=Math.max(0,Math.min(1,+v||0));levels(.05);try{localStorage.setItem(KEY,JSON.stringify(set))}catch(e){}}
const unload=g=>{for(const v of voices)if(index[v.key]&&index[v.key][0]===g)return;buf.delete('s_'+g)};
window.NomadAudio={catalogueVersion:52,attach,unload,unlock,play,music,ambience,preload,volume,settings:set,setListener:f=>{listen=f},
 debug:()=>({state:ctx?ctx.state:'none',unlocked,hidden,voices:voices.length,music:cur&&cur.name,phase:cur&&cur.phase,want,ambience:[...amb.keys()],loaded:[...buf.keys()],bytes:[...buf.values()].reduce((a,b)=>a+b.length*b.numberOfChannels*4,0),errors:[...errors],stats:{...stats}}),_:{bus,ctx:()=>ctx,index}};
attach(window);
})();
