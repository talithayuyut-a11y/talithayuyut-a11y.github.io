/* NOMAD RAID ULTS — every ultimate from Dungeon Lava, THE ASHEN WORLD and Nomad Skill FX, remade on Nomad Raid FX.
   Load after nomad-raid-fx.js:   NomadRaidUlts(raid);   then   raid.playSkill('dl:knight', from, to, { hostile, onHit })
   Ids:  dl:<hero kind>  (Dungeon Lava class heroes and monsters, same keys as the game's ULT table)
         dl:ur1 … dl:ur18 (the UR roster, same order as UR49, so look49 = the number)
         dl:boss:p2 etc.  (second phase of a boss)
         aw:kael, aw:vex, aw:nyx, aw:mekha, aw:krieng  (THE ASHEN WORLD)
   Every ultimate has four beats: wind-up at the caster, a warning on the ground, the signature move, then impact and what stays behind.
   Original effects built from code; the names are the games' own Thai names. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.NomadRaidUlts = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/* ---------- the catalogue: [id, game group, hero, ultimate name, old pattern, element, colours (body, bright, accent), radius, signature] ---------- */
const H = 'dl-hero', U = 'dl-ur', M = 'dl-foe', A = 'aw';
const LIST = [
  // Dungeon Lava · class heroes (signature from the game's own hero signature table)
  ['dl:knight', H, 'อัศวิน', 'คลื่นดาบศักดิ์สิทธิ์', 'slash', 'light', ['#ffd56a', '#fff2a0', '#ffffff'], 4.5, 'shield'],
  ['dl:berserker', H, 'นักดาบเพลิง', 'โหมดคลั่งเพลิง', 'nova3', 'fire', ['#ff4d15', '#ffb02a', '#ffe066'], 3.5, 'flame'],
  ['dl:rogue', H, 'นักฆ่า', 'เงาพันทิศ', 'dash', 'dark', ['#ff3656', '#9a3aff', '#ff9ab4'], 3, 'blades'],
  ['dl:archer', H, 'นักธนู', 'ฝนธนูพายุ', 'rain', 'wind', ['#70f348', '#d8ffd0', '#3ac06a'], 4, 'arrows'],
  ['dl:mage', H, 'จอมเวท', 'อุกกาบาตทมิฬ', 'meteor', 'arcane', ['#c056ff', '#5ad0ff', '#ff7ae0'], 3.5, 'spirit'],
  ['dl:cleric', H, 'นักบวช', 'แสงศักดิ์สิทธิ์นิรันดร์', 'holy', 'light', ['#ffe297', '#ffd34d', '#ffffff'], 4.5, 'cross'],
  ['dl:hx_spear', H, 'ทหารถือโล่', 'กำแพงหอกวารี', 'slash', 'water', ['#51a8ff', '#8ad8ff', '#ffffff'], 4, 'spearwall'],
  ['dl:hx_brawler', H, 'นักมวยหมัดเหล็ก', 'หมัดภูเขาไฟ', 'quake', 'fire', ['#ff7a50', '#ffb02a', '#ffe066'], 3.5, 'fist'],
  ['dl:hx_thief', H, 'โจรน้อย', 'ระบำมีดสายลม', 'dash', 'wind', ['#7aff8a', '#d8ffd0', '#3ac06a'], 3, 'blades'],
  ['dl:hx_hunter', H, 'นายพรานป่า', 'ลูกธนูทะลวงฟ้า', 'beam', 'wind', ['#9aff7a', '#e8ffd0', '#3ac06a'], 3.4, 'arrows'],
  ['dl:hx_apprentice', H, 'เด็กฝึกเวท', 'ลูกไฟยักษ์', 'meteor', 'fire', ['#6aa0ff', '#ffb02a', '#ff5a1a'], 3, 'spirit'],
  ['dl:hx_nun', H, 'แม่ชีฝึกหัด', 'บทสวดคุ้มครอง', 'holy', 'light', ['#ffe9a0', '#fff2c0', '#ffffff'], 4.5, 'halo'],
  ['dl:hx_samurai', H, 'ซามูไรพเนจร', 'ดาบวารีพันใบ', 'dash', 'water', ['#4a6ad0', '#8ad8ff', '#ffffff'], 3, 'petals'],
  ['dl:hx_paladin', H, 'พาลาดินทอง', 'ค้อนแห่งแสง', 'pillar', 'light', ['#f0d070', '#fff2a0', '#ffffff'], 3.5, 'hammer'],
  ['dl:hx_gunner', H, 'มือปืนโจรสลัด', 'ปืนใหญ่ทลายเรือ', 'beam', 'fire', ['#c04050', '#ffb02a', '#ffe066'], 3.6, 'cannon'],
  ['dl:hx_druid', H, 'ดรูอิดป่า', 'ป่าพิษคืนชีพ', 'poison', 'poison', ['#70c060', '#c0ff6a', '#3a8a1a'], 4, 'thorns'],
  ['dl:hx_valkyrie', H, 'วัลคีรีปีกเงิน', 'หอกสวรรค์ทลายฟ้า', 'lightning', 'lightning', ['#e0e6ff', '#8ad8ff', '#ffffff'], 4, 'spear'],
  ['dl:hx_archmage', H, 'ปราชญ์ดวงดาว', 'ดาวตกจักรวาล', 'meteor3', 'arcane', ['#a080ff', '#5ad0ff', '#ffffff'], 4, 'stars'],
  ['dl:hy_lancer', H, 'หอกล่า', 'หอกพายุน้ำวน', 'vortex', 'water', ['#51c4ff', '#8ad8ff', '#ffffff'], 3.5, 'spear'],
  ['dl:hy_berserker', H, 'นักรบเถื่อน', 'ขวานแยกพสุธา', 'quake', 'fire', ['#ff663c', '#ffb02a', '#ffe066'], 3.5, 'axe'],
  ['dl:hy_gunner', H, 'นักยิงปืน', 'กระสุนพายุสายฟ้า', 'lightning', 'lightning', ['#ffc959', '#fff27a', '#8ad8ff'], 4, 'bullet'],
  ['dl:hy_alchemist', H, 'นักเล่นแร่', 'ขวดพิษระเบิด', 'poison', 'poison', ['#ff58d8', '#c0ff6a', '#7aff3a'], 3.5, 'potion'],
  ['dl:hy_engineer', H, 'ช่างกล', 'ป้อมปืนเลเซอร์', 'beam', 'arcane', ['#ffc642', '#5ad0ff', '#ffffff'], 3.2, 'turret'],
  ['dl:hy_healer', H, 'นักบวชแห่งแสง', 'สายน้ำชำระล้าง', 'holy', 'water', ['#75e6ff', '#d8f8ff', '#ffffff'], 4.5, 'water'],
  ['dl:hy_dragonknight', H, 'อัศวินมังกร', 'ลมหายใจมังกรแดง', 'beam', 'fire', ['#ff5524', '#ffb02a', '#ffe066'], 3.8, 'dragon'],
  ['dl:hy_icemage', H, 'จอมเวทน้ำแข็ง', 'พายุหิมะนิรันดร์', 'blizzard', 'ice', ['#7be7ff', '#e8faff', '#4ab0ff'], 4.5, 'crystal'],
  ['dl:hy_shadow', H, 'นักฆ่าเงา', 'หลุมดำเงามรณะ', 'vortex', 'dark', ['#b261ff', '#3a0a5a', '#ff3a9a'], 3.5, 'void'],
  ['dl:hy_holypriest', H, 'นักบวชศักดิ์สิทธิ์', 'ปีกแห่งพรสวรรค์', 'holy', 'light', ['#ffdc8e', '#fff2a0', '#ffffff'], 5, 'halo'],
  ['dl:hy_dragonlord', H, 'จ้าวมังกรเพลิง', 'อัคคีมังกรล้างโลก', 'meteor3', 'fire', ['#ff4e15', '#ffb02a', '#ffe066'], 4.5, 'inferno'],
  ['dl:hy_archangel', H, 'เทพธิดาแห่งแสง', 'รุ่งอรุณแห่งสวรรค์', 'holy', 'light', ['#ffeb9d', '#fff6d0', '#ffffff'], 5, 'wings'],
  // Dungeon Lava · UR roster (look49 1-18)
  ['dl:ur1', U, 'กังสดาล', 'วิญญาณจิ้งจอกเพลิง', 'vortex', 'fire', ['#ff5a14', '#ffb040', '#fff0c0'], 3.6, 'foxtails'], // R8.2: fox-fire ember, matches the re-sculpted orb (was a cyan wind whirl)
  ['dl:ur2', U, 'กาฬธาร', 'มังกรอัสนีทมิฬ', 'lightning', 'lightning', ['#a982ff', '#84ddff', '#eddfff'], 3.8, 'stormdragon'],
  ['dl:ur3', U, 'ไกรเหล็ก', 'อสูรดาบเพลิง', 'slash', 'fire', ['#ff532f', '#ffb34b', '#8bb9ff'], 3.6, 'chainblades'],
  ['dl:ur4', U, 'โสมราตรี', 'พายุเงาแดง', 'dash', 'dark', ['#de1641', '#7d123e', '#ff7f8d'], 3.4, 'redclaws'],
  ['dl:ur5', U, 'นิลนภา', 'ม่านมิติสีหมอก', 'vortex', 'arcane', ['#61dfff', '#ff4a7a', '#9b65ff'], 3.8, 'pushpull'],
  ['dl:ur6', U, 'ราหูกรรม', 'วิหารกระดูก', 'slash', 'dark', ['#ff325d', '#991737', '#ffa468'], 3.8, 'bonetemple'],
  ['dl:ur7', U, 'ธาราอัคนี', 'ระบำเพลิงอรุณ', 'slash', 'fire', ['#ff7a32', '#3dbfff', '#ffd05a'], 3.6, 'dawndance'],
  ['dl:ur8', U, 'อสนีบาต', 'เขี้ยวอัสนีทอง', 'lightning', 'lightning', ['#ffd449', '#fef3bc', '#72c4ff'], 3.6, 'goldfang'],
  ['dl:ur9', U, 'วายุภักษ์', 'หมัดยักษ์ภูผา', 'quake', 'wind', ['#ff6b45', '#ffd2ac', '#f8f8ff'], 3.8, 'giantfist'],
  ['dl:ur10', U, 'พยัคฆ์ไพร', 'อสูรเก้าคม', 'slash', 'wind', ['#59e88a', '#d2ffd6', '#2f9f62'], 3.6, 'nineblades'],
  ['dl:ur11', U, 'สุริยัน', 'ลำแสงสุริยะ', 'beam', 'light', ['#ffc23d', '#fff2b0', '#5ad0ff'], 3.6, 'sunbeam'],
  ['dl:ur12', U, 'ราชันย์คราม', 'แสงพิพากษาคราม', 'beam', 'lightning', ['#ffdf55', '#8bafff', '#ffffff'], 3.6, 'bluestar'],
  ['dl:ur13', U, 'ไพรวัลย์', 'ไพรเติบใหญ่ · หมัดสุดท้าย', 'quake', 'wind', ['#95f437', '#ffd03c', '#fff9be'], 3.8, 'wildfist'],
  ['dl:ur14', U, 'เมฆินทร์', 'ร่างอัสนีเทพ', 'lightning', 'lightning', ['#6ce4ff', '#7b7dff', '#f8f0ff'], 3.6, 'godspeed'],
  ['dl:ur15', U, 'อรุณกาญจน์', 'โซ่พิพากษา', 'vortex', 'dark', ['#f4cc70', '#db233d', '#f6f3de'], 3.6, 'goldchains'],
  ['dl:ur16', U, 'มายาวิน', 'ไพ่ลวงตา', 'dash', 'dark', ['#ff4da9', '#a956e3', '#fee0ee'], 3.4, 'cards'],
  ['dl:ur17', U, 'ฤๅษีตะวัน', 'พันกร · ฝ่ามือสุดท้าย', 'pillar', 'light', ['#ffd779', '#ffb73f', '#fff5d2'], 3.8, 'thousandpalms'],
  ['dl:ur18', U, 'เวชกร', 'หมัดทะลุพื้น · ประสานทีม', 'pillar', 'wind', ['#1fb0ca', '#44dfb3', '#c3f3ff'], 3.6, 'groundfist'],
  // Dungeon Lava · bosses, guardians and monsters (cast at the heroes: red raid warnings)
  ['dl:boss', M, 'บอสลาวา', 'รอยแยกลาวา', 'quake', 'fire', ['#ff5a1a', '#ffb02a', '#ffe066'], 5, 'lavarift', 1],
  ['dl:boss:p2', M, 'บอสลาวา (เฟส 2)', 'ภูเขาไฟปะทุ', 'meteor3', 'fire', ['#ff3a10', '#ffb02a', '#fff0a0'], 5.4, 'volcano', 1],
  ['dl:lk_king', M, 'ราชาลิช', 'วงเวทอาร์เคนทมิฬ', 'meteor', 'arcane', ['#b06aff', '#5ad0ff', '#ff7ae0'], 4.5, 'arcanecircle', 1],
  ['dl:lk_king:p2', M, 'ราชาลิช (เฟส 2)', 'สายฟ้าอาร์เคน', 'lightning', 'arcane', ['#b06aff', '#5ad0ff', '#ffffff'], 5, 'arcanecircle', 1],
  ['dl:lk_queen', M, 'ราชินีลิช', 'ลมหายใจมังกรมืด', 'beam', 'dark', ['#9a3aff', '#3a0a5a', '#ff3a9a'], 4, 'darkdragon', 1],
  ['dl:lk_queen:p2', M, 'ราชินีลิช (เฟส 2)', 'พายุปีกมรณะ', 'storm', 'dark', ['#9a3aff', '#ff3a9a', '#ffffff'], 5, 'deathwings', 1],
  ['dl:g_sin', M, 'ผู้คุมบาป', 'บาปทั้งเจ็ดลงทัณฑ์', 'vortex', 'dark', ['#9a3aff', '#ff3a9a', '#ffd0ff'], 5, 'sevensins', 1],
  ['dl:g_sin:p2', M, 'ผู้คุมบาป (เฟส 2)', 'หลุมดำแห่งบาป', 'meteor3', 'dark', ['#7414ff', '#dc46ff', '#ffe6ff'], 5.4, 'sevensins', 1],
  ['dl:g_sakura', M, 'ผู้พิทักษ์ซากุระ', 'พายุกลีบซากุระ', 'storm', 'wind', ['#ff7ab4', '#ffc2dc', '#ffffff'], 4.5, 'petals', 1],
  ['dl:g_sun', M, 'ผู้พิทักษ์สุริยะ', 'ลำแสงสุริยะ', 'beam', 'light', ['#ffd34d', '#fff2a0', '#ffffff'], 4, 'sunbeam', 1],
  ['dl:g_pumpkin', M, 'ผู้พิทักษ์ฟักทอง', 'ฝนฟักทองเพลิง', 'rain', 'fire', ['#ff8a1a', '#ffd04a', '#5aff5a'], 4, 'pumpkins', 1],
  ['dl:g_yeti', M, 'เยติ', 'พายุหิมะคลั่ง', 'blizzard', 'ice', ['#9ae6ff', '#e8faff', '#4ab0ff'], 4.5, 'crystal', 1],
  ['dl:imp', M, 'อิมป์', 'พุ่งไฟนรก', 'dash', 'fire', null, 2.5, 0, 1],
  ['dl:golem', M, 'โกเลม', 'ทุบพสุธาแยก', 'quake', 'wind', null, 3, 'fist', 1],
  ['dl:wraith', M, 'วิญญาณร้าย', 'พายุวิญญาณดูดชีวิต', 'vortex', 'dark', null, 3, 0, 1],
  ['dl:lv_m', M, 'ทหารลาวา', 'คบเพลิงล้อมกรอบ', 'nova', 'fire', null, 3, 'flame', 1],
  ['dl:lv_f', M, 'นักบวชลาวา', 'โล่ศักดิ์สิทธิ์', 'holy', 'light', null, 3, 'shield', 1],
  ['dl:thug', M, 'อันธพาล', 'ระเบิดคบเพลิง', 'meteor', 'fire', null, 2.5, 0, 1],
  ['dl:slime', M, 'สไลม์', 'คลื่นวารี', 'vortex', 'water', null, 2.5, 0, 1],
  ['dl:bat', M, 'ค้างคาว', 'เงาปีกมืด', 'dash', 'dark', null, 2.3, 0, 1],
  ['dl:skeleton', M, 'โครงกระดูก', 'ฟันกระดูก', 'slash', 'dark', null, 2.6, 0, 1],
  ['dl:goblin', M, 'ก็อบลิน', 'พายุมีด', 'dash', 'wind', null, 2.6, 'blades', 1],
  ['dl:mushroom', M, 'เห็ดพิษ', 'กลุ่มสปอร์', 'poison', 'poison', null, 3, 0, 1],
  ['dl:icegolem', M, 'โกเลมน้ำแข็ง', 'คริสตัลแยกพื้น', 'blizzard', 'ice', null, 3.4, 'crystal', 1],
  ['dl:firewolf', M, 'หมาป่าไฟ', 'เขี้ยวไฟ', 'dash', 'fire', null, 2.6, 0, 1],
  ['dl:ent', M, 'ภูตไม้', 'รากไม้พิฆาต', 'quake', 'poison', null, 3.2, 'thorns', 1],
  ['dl:darkknight', M, 'อัศวินทมิฬ', 'ดาบเงา', 'slash', 'dark', null, 3, 0, 1],
  ['dl:witch', M, 'แม่มด', 'คำสาปม่วง', 'meteor', 'arcane', null, 3, 'spirit', 1],
  // THE ASHEN WORLD
  ['aw:kael', A, 'KAEL ผู้เดินบนเถ้า', 'มหาวิบัติเถ้าถ่าน', 'quake', 'fire', ['#ff5a1a', '#ffb02a', '#fff0b0'], 5, 'cataclysm'],
  ['aw:vex', A, 'VEX-09 ภูตนีออน', 'พายุเคียวนีออน', 'storm', 'arcane', ['#9a3cff', '#ff4ae0', '#7af0ff'], 4.4, 'neonscythe'],
  ['aw:nyx', A, 'NYX นักปรุงวิญญาณ', 'วังวนวิญญาณ', 'vortex', 'dark', ['#5ad0ff', '#b48aff', '#ffffff'], 4.2, 'soulvortex'],
  ['aw:mekha', A, 'MEKHA พรานตาเหยี่ยว', 'พายุศรเมฆา', 'lightning', 'lightning', ['#6ad0ff', '#ffee8a', '#ffffff'], 4.4, 'falconstorm'],
  ['aw:krieng', A, 'KRIENG ศิษย์ไม้เท้าทองแดง', 'ครุฑคุ้มเมือง', 'holy', 'light', ['#ffb02a', '#ffe07a', '#ffffff'], 4.6, 'garuda']
];
/* Nomad Skill FX (the earlier lab page) showed these 15 ultimates; each is the same move as a Dungeon Lava hero, so it plays that remake */
const SKILLFX = { 'คลื่นดาบ': 'dl:knight', 'เงาพันทิศ': 'dl:rogue', 'คลั่งเพลิง': 'dl:berserker', 'แยกพสุธา': 'dl:hy_berserker', 'อุกกาบาต': 'dl:hx_apprentice', 'ดาวตกล้างโลก': 'dl:hx_archmage', 'สายฟ้าทลายฟ้า': 'dl:hx_valkyrie', 'พายุหิมะ': 'dl:hy_icemage', 'หลุมดำ': 'dl:hy_shadow', 'ลำแสงมังกร': 'dl:hy_dragonknight', 'ฝนธนู': 'dl:archer', 'พายุซากุระ': 'dl:g_sakura', 'ค้อนสวรรค์': 'dl:hx_paladin', 'แสงศักดิ์สิทธิ์': 'dl:cleric', 'ขวดพิษ': 'dl:hy_alchemist' };
const GROUPS = { 'dl-hero': 'Dungeon Lava · ฮีโร่', 'dl-ur': 'Dungeon Lava · UR', 'dl-foe': 'Dungeon Lava · บอส/มอน', 'aw': 'THE ASHEN WORLD' };

function install(raid) {
  const fx = raid.fx, P = fx.prim;
  const V3 = fx.group.position.constructor, v3 = (x, y, z) => new V3(x, y, z), add = (p, x, y, z) => v3(p.x + x, p.y + y, p.z + z);
  const R = Math.random, rr = (a, b) => a + (b - a) * R(), TAU = Math.PI * 2;
  const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(((n >> c) & 255) * k); return '#' + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, '0'); };
  const mixw = (h, k) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(((n >> c) & 255) * (1 - k) + 255 * k); return '#' + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, '0'); };
  const mix2 = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = c => Math.round(((A >> c) & 255) * (1 - k) + ((B >> c) & 255) * k); return '#' + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, '0'); };
  /* hue-keeping palette for pale colours (gold, white light): saturated body, a core that never reaches white, so stacked additive light stays gold instead of a white blob */
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const hsl = h => { const [r, g, b] = rgb(h), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let H = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(H * 60 + 360) % 360, s, l]; };
  const hex = (H, S, L) => { const C = (1 - Math.abs(2 * L - 1)) * S, X = C * (1 - Math.abs((H / 60) % 2 - 1)), m = L - C / 2, k = Math.floor(H / 60) % 6, [r, g, b] = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][k], f = v => Math.round((v + m) * 255); return '#' + ((f(r) << 16) | (f(g) << 8) | f(b)).toString(16).padStart(6, '0'); };
  const pale = cols => cols.reduce((a, c) => a + hsl(c)[2], 0) / cols.length > .7;
  const keepHue = cols => { const h0 = hsl(cols[0]), hs = cols.map(hsl).filter(x => x[1] > .25 && x[2] < .97); const [H] = h0[1] > .25 && h0[2] < .97 ? h0 : hs.length ? hs.sort((a, b) => b[1] - a[1])[0] : [44]; const white = cols.filter(c => hsl(c)[2] > .85).length >= 2; /* a white-light hero keeps a soft ivory, not gold */
    return white ? [hex(H, .7, .1), hex(H, .8, .56), hex(H, .85, .66), hex(H, .8, .76)] : [hex(H, .9, .1), hex(H, .95, .48), hex(H, 1, .58), hex(H, 1, .7)]; };
  const gold = c => { const [H, S] = hsl(c); return S > .25 && H > 25 && H < 70; }, GOLD = keepHue(['#ffc23d']);
  const along = (a, b, k) => a.clone().lerp(b, k);
  const side = d => v3(-d.z, 0, d.x);

  /* ---------- signature moves: the part that makes each hero's ultimate theirs. (c, t) => schedule at time t ---------- */
  const SIG = {
    shield(c, t) { c.at(t, () => { raid.shield({ at: c.F, r: 1.9, el: c.el, time: 2.2, follow: c.o.follow }); P.decal(P.D.SHOCK, c.F, 2.6, .5, c.el); }); },
    flame(c, t) { for (let i = 0; i < 6; i++) c.at(t + i * .1, () => P.flames(c.F, 10, c.el, { shape: 'ring', even: 1, r: 1.6 + i * .15, up: [2, 4.4], size: [.8, .3], swirl: 3, center: c.F })); },
    blades(c, t) { for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .16 + c.yaw; c.at(t + i * .045, () => P.blade(add(c.F, 0, 1.1, 0), add(c.F, Math.sin(a) * c.dist * 1.05, .9, Math.cos(a) * c.dist * 1.05), .22, [.16, .9, .16], c.el, { ci: 2, spin: 0 })); } },
    arrows(c, t) { for (let i = 0; i < 12; i++) c.at(t + i * .04, () => { const e = add(c.D, rr(-1.4, 1.4), .1, rr(-1.4, 1.4)); P.blade(add(c.F, 0, 1.4, 0).lerp(e, .2).setY(6.5), e, .24, [.1, 1.1, .1], c.el, { ci: 2 }); }); },
    spirit(c, t) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.at(t + i * .07, () => raid.orb(add(c.F, Math.cos(a) * 1.4, 2.2, Math.sin(a) * 1.4), add(c.D, 0, 1, 0), .42, c.el, .8)); } },
    stars(c, t) { for (let i = 0; i < 7; i++) c.at(t + i * .06, () => { const s = add(c.D, rr(-2, 2), 7, rr(-2, 2)); raid.orb(s, add(c.D, rr(-1.2, 1.2), .3, rr(-1.2, 1.2)), .32, c.el, .55); }); },
    cross(c, t) { c.at(t, () => { for (const [x, z] of [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) P.vol(P.V.PILLAR, add(c.F, x, 3, z), [.32, 6], .9, c.el, { a: 3 }); P.decal(P.D.RUNE, c.F, 2.8, 1.4, c.el); }); },
    halo(c, t) { for (let i = 0; i < 4; i++) c.at(t + i * .18, () => P.decal(P.D.SHOCK, add(c.F, 0, .6 + i * .55, 0), 1.2 + i * .5, .6, c.el, { y: 0 })); },
    spearwall(c, t) { const d = c.dir, s = side(d); for (let i = 0; i < 9; i++) c.at(t + i * .035, () => { const p = c.F.clone().addScaledVector(d, 1.2 + i * (c.dist / 9)).addScaledVector(s, (i % 2 ? 1 : -1) * .5); P.crystal(add(p, 0, -.1, 0), rr(1.4, 2.2), .22, v3(d.x * .4, 1, d.z * .4), c.el, 1.2, { ci: 2, heat: 1 }); }); },
    fist(c, t) { for (let i = 0; i < 6; i++) c.at(t + i * .07, () => { const p = add(c.D, rr(-.8, .8), 1 + rr(-.3, .5), rr(-.8, .8)); P.pop(p, c.el, .7); P.streaks(p, 6, c.el, { spd: [4, 9] }); raid.cue('kick', .25); }); },
    petals(c, t) { for (let i = 0; i < 6; i++) c.at(t + i * .12, () => P.spr({ type: P.S.PETAL, p: c.D, n: 14, shape: 'ring', r: c.R * .8, life: [.7, 1.2], size: [.16, .12], add: .2, col: [c.pal[2], c.pal[1]], swirl: 6, rEnd: .4, h: 2.4, up: [.4, 2], center: c.D, spin: 6 })); },
    hammer(c, t) { c.at(t, () => P.blade(add(c.D, 0, 9, 0), add(c.D, 0, 1.4, 0), .26, [1.6, 2.4, 1.6], c.el, { ci: 3 })); c.at(t + .26, () => { P.decal(P.D.CRACK, c.D, c.R, 2.4, c.el, { a: 3 }); raid.cue('stop', 90); }); },
    cannon(c, t) { c.at(t, () => { const m = add(c.F, c.dir.x, 1.1, c.dir.z); P.pop(m, c.el, 1.4); P.smoke(m, 10, c.el, { r: .5, size: [.6, 1.4] }); raid.orb(m, add(c.D, 0, 1, 0), .28, c.el, 1.6); raid.cue('kick', .8); }); },
    thorns(c, t) { for (let i = 0; i < 14; i++) c.at(t + i * .03, () => { const a = i * 2.4, q = Math.sqrt((i + .5) / 14) * c.R * .8; P.crystal(add(c.D, Math.cos(a) * q, -.1, Math.sin(a) * q), rr(.9, 1.7), .18, v3(Math.cos(a) * .4, 1, Math.sin(a) * .4), c.el, 2, { ci: 1, heat: .4 }); }); },
    spear(c, t) { c.at(t, () => { P.blade(add(c.D, -2, 10, -1), add(c.D, 0, 1.2, 0), .22, [.5, 4.4, .5], c.el, { ci: 3 }); }); c.at(t + .22, () => { P.bolt(add(c.D, 0, 8, 0), c.D, c.el, { w: 1, d: .35, jag: .15, floor: c.D.y }); raid.cue('stop', 80); }); },
    axe(c, t) { c.at(t, () => P.slash(add(c.D, 0, 1.6, 0), c.R * .7, c.el, { yaw: c.yaw, pitch: 1.35, arc: 3.4, width: .7, d: .4 })); c.at(t + .14, () => P.decal(P.D.FISSURE, c.D, c.R * 1.1, 2.4, c.el, { w: .8, rot: c.yaw - Math.PI / 2 })); },
    bullet(c, t) { for (let i = 0; i < 10; i++) c.at(t + i * .05, () => { const e = add(c.D, rr(-1, 1), 1, rr(-1, 1)); P.spr({ type: P.S.STREAK, p: add(c.F, c.dir.x * .8, 1.2, c.dir.z * .8), to: e, n: 4, shape: 'line', r: .05, dir: c.dir, spread: .05, spd: [16, 20], life: [.1, .2], size: [.1, .03], add: 1, col: [c.pal[3], c.pal[1]], stretch: .3, g: -99 }); P.pop(e, c.el, .45); }); },
    potion(c, t) { for (let i = 0; i < 4; i++) { const e = add(c.D, rr(-1.6, 1.6), 0, rr(-1.6, 1.6)); c.at(t + i * .12, () => raid.orb(add(c.F, 0, 1.6, 0), add(e, 0, .2, 0), .36, c.el, .7)); c.at(t + i * .12 + .36, () => { P.pop(add(e, 0, .3, 0), c.el, .9); P.spr({ type: P.S.BUBBLE, p: e, n: 10, r: .8, up: [.6, 2], spd: [0, .4], life: [.5, 1], size: [.12, .3], add: .35, col: [c.pal[2], c.pal[1]] }); }); } },
    turret(c, t) { const s = side(c.dir); for (const k of [-1, 0, 1]) c.at(t + (k + 1) * .08, () => { const a = add(c.F, s.x * k * 1.3, 2.2 + (k ? 0 : .6), s.z * k * 1.3); P.pop(a, c.el, .6); P.bolt(a, add(c.D, 0, 1, 0), c.el, { w: .26, d: .5, jag: 0 }); }); },
    water(c, t) { c.at(t, () => { P.decal(P.D.WHIRL, c.F, c.R * .9, 2.2, c.el, { a: .7 }); P.spr({ type: P.S.BUBBLE, p: c.F, n: 26, r: c.R * .7, up: [.8, 2.4], spd: [0, .3], life: [.8, 1.5], size: [.1, .28], add: .4, col: [c.pal[2], c.pal[1]], gap: .6 }); }); },
    dragon(c, t) { serpent(c, t, add(c.F, 0, 1.4, 0), add(c.D, 0, 1.2, 0), 1.2, .55, 'flames'); },
    crystal(c, t) { for (let i = 0; i < 10; i++) c.at(t + i * .04, () => { const a = i / 10 * TAU; P.crystal(add(c.D, Math.cos(a) * c.R * .75, -.1, Math.sin(a) * c.R * .75), rr(1.4, 2.3), .3, v3(Math.cos(a) * .5, 1, Math.sin(a) * .5), c.el, 2.2, { ci: 2, heat: .6 }); }); },
    void(c, t) { c.at(t, () => { P.vol(P.V.VOID, add(c.D, 0, 1.6, 0), [.9, .9], 1.4, c.el, { move: (x, k) => x.m.scale.setScalar(Math.max(.01, .9 * Math.sin(Math.PI * k))) }); }); },
    inferno(c, t) { serpent(c, t, add(c.F, 0, 3, 0), add(c.D, 0, 5, 0), 2.2, .8, 'flames'); SIG.flame(c, t); },
    wings(c, t) { c.at(t, () => { for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = .2 + i * .17, L = 1.6 + i * .2, o = add(c.F, 0, 1.6, 0); P.blade(add(o, s * Math.cos(a) * L * .6, Math.sin(a) * L * .6, 0), add(o, s * Math.cos(a) * L * 1.1, Math.sin(a) * L * 1.1 + .4, 0), 1.6, [.3, L, .3], c.el, { ci: i % 2 ? 2 : 3, delay: i * .03 }); } P.vol(P.V.PILLAR, add(c.F, 0, 4, 0), [1, 8], 1.6, c.el, { a: 3 }); }); },

    /* UR roster */
    foxtails(c, t) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.at(t + i * .05, () => { const s = add(c.F, Math.cos(a) * 1.2, 1 + i * .12, Math.sin(a) * 1.2); serpent(c, 0, s, add(c.D, 0, 1.2, 0), .7, .45, 'tail', i % 2 ? c.el : 'fire'); }); } c.at(t + .55, () => P.decal(P.D.WHIRL, c.D, c.R * 1.1, 1.8, c.el, { a: 1 })); },
    stormdragon(c, t) { serpent(c, t, add(c.F, 0, 2, 0), add(c.D, 0, 2.2, 0), 1.6, .7, 'bolt'); c.at(t + .7, () => { for (let i = 0; i < 4; i++) P.bolt(add(c.D, rr(-2, 2), 7, rr(-2, 2)), add(c.D, rr(-1, 1), 0, rr(-1, 1)), c.el, { w: .8, d: .3, fork: 2, floor: c.D.y }); }); },
    chainblades(c, t) { orbit(c, t, c.F, 1.7, 8, 1.1, [.16, 1.1, .16]); c.at(t + .9, () => { for (let i = 0; i < 3; i++) P.slash(add(c.D, 0, 1.2, 0), c.R * (.7 + i * .12), c.el, { yaw: c.yaw + i * .9, tilt: (i - 1) * .7, arc: 4.2, width: .6, d: .42 }); }); },
    redclaws(c, t) { for (let i = 0; i < 6; i++) c.at(t + i * .07, () => { for (let k = 0; k < 3; k++) P.slash(add(c.D, (k - 1) * .25, 1.2, 0), c.R * .6, c.el, { yaw: i * 1.05 + k * .15, tilt: 1.1, arc: 2.4, width: .25, thick: .2, d: .26 }); P.smoke(c.D, 3, c.el, { r: 1.2, size: [.6, 1.4] }); }); },
    pushpull(c, t) { const s = side(c.dir), a = add(c.D, s.x * 3, 2, s.z * 3), b = add(c.D, -s.x * 3, 2, -s.z * 3), m = add(c.D, 0, 2, 0), blue = raid.fx.tint('pp_blue', 'water', ['#021a48', '#2a7aff', '#61dfff', '#ffffff']), red = raid.fx.tint('pp_red', 'fire', ['#3a0218', '#ff2a5a', '#ff7a9a', '#fff0f4']);
      c.at(t, () => { P.gather(a, 14, blue, { d: .4 }); P.gather(b, 14, red, { d: .4 }); }); c.at(t + .4, () => { raid.orb(a, m, .5, blue, 1.3); raid.orb(b, m, .5, red, 1.3); }); c.at(t + .9, () => { P.pop(m, c.el, 1.4); raid.wave(m, 1.4, .8); raid.cue('stop', 120); }); },
    bonetemple(c, t) { const bone = ['#3a2a20', '#d8c8a8', '#f4ead2', '#ffffff']; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.at(t + i * .02, () => P.crystal(add(c.D, Math.cos(a) * c.R * .95, -.2, Math.sin(a) * c.R * .95), rr(2, 3.2), .26, v3(-Math.cos(a) * .35, 1, -Math.sin(a) * .35), c.el, 2.6, { cols: bone, ci: 1 + (i % 2), heat: .2 })); }
      for (let i = 0; i < 12; i++) c.at(t + .3 + i * .05, () => P.slash(add(c.D, rr(-.6, .6), rr(.8, 2), rr(-.6, .6)), c.R * rr(.4, .7), c.el, { yaw: R() * TAU, tilt: rr(-1.2, 1.2), pitch: rr(-.4, .4), arc: 2, width: .2, d: .2 })); },
    dawndance(c, t) { const wat = raid.fx.tint('dawn_water', 'water', ['#021a48', '#2a8aff', '#7ad8ff', '#ffffff']); for (let i = 0; i < 6; i++) c.at(t + i * .1, () => P.slash(add(c.D, 0, 1.1, 0), c.R * (.6 + i * .05), i % 2 ? wat : c.el, { yaw: c.yaw + i * 1.05, tilt: (i % 2 ? -1 : 1) * .5, arc: 4.6, width: .5, d: .4 })); c.at(t + .7, () => P.decal(P.D.SHOCK, c.D, c.R * 1.3, .7, c.el)); },
    goldfang(c, t) { zigzag(c, t, 7, .05); c.at(t + .45, () => P.bolt(add(c.F, 0, 1, 0), add(c.D, c.dir.x * 2.5, 1, c.dir.z * 2.5), c.el, { w: 1.4, d: .45, jag: .05, taper: .2 })); },
    giantfist(c, t) { SIG.fist(c, t); c.at(t + .45, () => P.blade(add(c.D, -1, 7, -1), add(c.D, 0, 1.4, 0), .22, [2.2, 2.2, 2.2], c.el, { ci: 1 })); c.at(t + .67, () => { P.debris(c.D, 30, c.el, { r: 1.4 }); raid.cue('stop', 130); }); },
    nineblades(c, t) { for (let i = 0; i < 9; i++) c.at(t + i * .06, () => P.slash(add(c.D, 0, 1.2, 0), c.R * .8, c.el, { yaw: i / 9 * TAU, tilt: rr(-.4, .4), arc: 3, width: .4, d: .3 })); c.at(t, () => P.smoke(c.D, 16, c.el, { r: c.R * .8, size: [.8, 1.8], life: [1.2, 2] })); },
    sunbeam(c, t) { c.at(t, () => { const h = add(c.F, c.dir.x, 1.3, c.dir.z); P.gather(h, 30, c.el, { r: 2.4, d: .6, s: 2 }); P.vol(P.V.WARD, h, [.6, .6], .7, c.el, { move: (x, k) => x.m.scale.setScalar(.2 + k * .7) }); }); },
    bluestar(c, t) { c.at(t, () => { const h = add(c.F, c.dir.x * 1.2, 1.6, c.dir.z * 1.2); for (const s of [-1, 1]) P.gather(add(h, side(c.dir).x * s * .5, 0, side(c.dir).z * s * .5), 16, c.el, { d: .5 }); P.vol(P.V.BLAST, h, [.5, .5], .7, c.el, { move: (x, k) => x.m.scale.setScalar(.3 + k * .9) }); }); },
    wildfist(c, t) { c.at(t, () => P.spr({ type: P.S.PETAL, p: c.F, n: 30, shape: 'ring', r: 2, life: [.8, 1.4], size: [.18, .1], add: .2, col: [c.pal[2], c.pal[1]], swirl: 3, rEnd: .2, h: 3, up: [1, 3], center: c.F, spin: 4 })); SIG.giantfist(c, t + .2); },
    godspeed(c, t) { zigzag(c, t, 10, .04); c.at(t, () => raid.shield({ at: c.F, r: 1.1, el: c.el, time: 1, follow: c.o.follow })); },
    goldchains(c, t) { orbit(c, t, c.D, c.R * .9, 10, 1.4, [.12, .9, .12]); c.at(t + 1.1, () => { P.vol(P.V.PILLAR, add(c.D, 0, 4, 0), [c.R * .3, 8], .9, c.el, { a: 4 }); raid.cue('stop', 110); }); },
    cards(c, t) { for (let i = 0; i < 14; i++) { const a = c.yaw + (i - 6.5) * .12; c.at(t + i * .03, () => P.blade(add(c.F, 0, 1.3, 0), add(c.D, Math.sin(a) * 1.5, 1, Math.cos(a) * 1.5), .3, [.32, .44, .04], c.el, { ci: 3, spin: 14 })); } },
    thousandpalms(c, t) { for (let i = 0; i < 18; i++) c.at(t + i * .05, () => { const a = R() * TAU, q = R() * c.R * .8, p = add(c.D, Math.cos(a) * q, 0, Math.sin(a) * q); P.blade(add(p, 0, 6, 0), add(p, 0, .4, 0), .18, [.9, .9, .2], c.el, { ci: 3 }); P.decal(P.D.SHOCK, p, .9, .35, c.el); }); c.at(t, () => P.vol(P.V.WARD, add(c.F, 0, 0, 0), [2.4, 2.4], 1.6, c.el, { add: .5 })); },
    groundfist(c, t) { const n = 8; for (let i = 0; i < n; i++) c.at(t + i * .05, () => { const p = along(c.F, c.D, (i + 1) / n); P.decal(P.D.SHOCK, p, .9, .4, c.el); P.debris(p, 3, c.el, { s1: 2, u1: 4 }); }); SIG.water(c, t); },

    /* bosses and Ashen World */
    lavarift(c, t) { for (let i = 0; i < 3; i++) c.at(t + i * .25, () => { for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i, q = c.R * (.4 + i * .25), p = add(c.D, Math.cos(a) * q, 0, Math.sin(a) * q); P.vol(P.V.PILLAR, add(p, 0, 1.6, 0), [.5, 3.2], .5, c.el, { a: 4 }); P.flames(p, 5, c.el, { r: .4, up: [3, 5] }); } }); },
    volcano(c, t) { c.at(t, () => { P.vol(P.V.PILLAR, add(c.F, 0, 3, 0), [1.4, 6], 1.4, c.el, { a: 5 }); P.smoke(add(c.F, 0, 3, 0), 22, c.el, { r: 1, up: [3, 6], size: [1, 2.4], life: [1.6, 2.6], g: -99 }); }); SIG.lavarift(c, t + .9); },
    arcanecircle(c, t) { c.at(t, () => { for (let i = 0; i < 3; i++) P.decal(P.D.RUNE, add(c.D, 0, .05 + i * 2.2, 0), c.R * (1.1 - i * .25), 2, c.el, { y: 0 }); }); },
    darkdragon(c, t) { serpent(c, t, add(c.F, 0, 3, 0), add(c.D, 0, 1.5, 0), 1.8, .7, 'smoke'); },
    deathwings(c, t) { SIG.wings(c, t); SIG.petals(c, t + .3); },
    sevensins(c, t) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; c.at(t + i * .1, () => raid.orb(add(c.D, Math.cos(a) * c.R, 4, Math.sin(a) * c.R), add(c.D, 0, 1.5, 0), .5, c.el, 1)); } },
    pumpkins(c, t) { for (let i = 0; i < 6; i++) c.at(t + i * .1, () => raid.orb(add(c.F, 0, 3, 0), add(c.D, rr(-2, 2), .3, rr(-2, 2)), .45, c.el, 1.1)); },
    cataclysm(c, t) { c.at(t, () => P.decal(P.D.FISSURE, c.F, c.R * 1.6, 3.4, c.el, { a: 9, b: 10 })); for (let i = 0; i < 3; i++) c.at(t + .4 + i * .28, () => { for (let j = 0; j < 6; j++) { const a = j * 1.05 + i * .6, q = add(c.F, Math.cos(a) * (2.2 + i * 2), 0, Math.sin(a) * (2.2 + i * 2)); P.vol(P.V.PILLAR, add(q, 0, 1.8, 0), [.7, 3.8], .5, c.el, { a: 4 }); P.flames(q, 7, c.el, { r: .6, up: [3, 6], size: [1, .4], gap: .2 }); raid.scorch(q, 1.2, c.el, 5); } raid.cue('kick', .6); }); },
    neonscythe(c, t) { for (let i = 0; i < 7; i++) c.at(t + i * .2, () => { fx.swing(c.F.clone(), i * 1.7, c.el, { r: 4.2, y: 1.2, tilt: rr(-.3, .3) }); P.decal(P.D.SHOCK, c.F, 2 + i * .35, .4, c.el); }); },
    soulvortex(c, t) { const E = ['fire', 'ice', 'lightning']; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.at(t + i * .08, () => raid.orb(add(c.F, Math.cos(a) * 1.3, 1.6, Math.sin(a) * 1.3), add(c.D, 0, 1.5, 0), .5, E[i % 3], .7)); } },
    falconstorm(c, t) { c.at(t, () => raid.orb(add(c.F, -2, 7, -2), add(c.D, 0, 1, 0), .5, c.el, 1.6)); c.at(t + .5, () => { P.pop(add(c.D, 0, 1, 0), c.el, 1.6); raid.wave(add(c.D, 0, 1, 0), 1, .6); }); },
    garuda(c, t) { SIG.wings(c, t); c.at(t, () => raid.shield({ at: c.F, r: 2.2, el: c.el, time: 3, follow: c.o.follow })); }
  };

  /* helpers for curved and repeated moves */
  function serpent(c, t, a, b, amp, dur, kind, el) { el = el || c.el; const n = 14, s = side(b.clone().sub(a).setY(0).normalize()), ph = R() * TAU;
    for (let i = 0; i <= n; i++) c.at(t + dur * i / n, () => { const k = i / n, p = along(a, b, k).addScaledVector(s, Math.sin(k * Math.PI * 2.2 + ph) * amp * (1 - k * .6)); p.y += Math.sin(k * Math.PI) * amp * .6;
      if (kind === 'flames') { P.flames(p, 3, el, { r: .3, up: [.4, 1.2], size: [1.1, .5], g: -99 }); P.spr({ type: P.S.GLOW, p, n: 1, keep: 1, life: [.3, .3], size: [1.4, .4], add: 1, col: [c.pal[2], c.pal[1]], g: -99 }); }
      else if (kind === 'smoke') { P.smoke(p, 3, el, { r: .4, size: [.8, 1.8], g: -99 }); P.spr({ type: P.S.GLOW, p, n: 1, keep: 1, life: [.3, .3], size: [1.2, .3], add: 1, col: [c.pal[2], c.pal[1]], g: -99 }); }
      else if (kind === 'tail') P.spr({ type: P.S.STREAK, p, n: 3, r: .1, spd: [.2, .8], life: [.2, .4], size: [.3, .05], add: 1, col: [fx.palette[el][3], fx.palette[el][1]], g: -99 });
      if (i && (kind === 'bolt')) { const q = along(a, b, (i - 1) / n).addScaledVector(s, Math.sin((i - 1) / n * Math.PI * 2.2 + ph) * amp); q.y += Math.sin((i - 1) / n * Math.PI) * amp * .6; P.bolt(q, p, el, { w: .5, d: .25, jag: .3 }); }
      if (i === n) { P.pop(p, el, kind === 'tail' ? .4 : 1.3); } }); }
  function orbit(c, t, center, r, n, dur, size) { for (let i = 0; i < n; i++) { const a0 = i / n * TAU; for (let k = 0; k < 6; k++) c.at(t + k * dur / 6, () => { const a = a0 + k * .6, b = a + .6; P.blade(add(center, Math.cos(a) * r, 1.2, Math.sin(a) * r), add(center, Math.cos(b) * r, 1.2, Math.sin(b) * r), dur / 6, size, c.el, { ci: 2 }); }); } c.at(t, () => P.decal(P.D.RUNE, center, r * 1.2, dur + .4, c.el)); }
  function zigzag(c, t, n, gap) { let p = add(c.F, 0, 1, 0); for (let i = 0; i < n; i++) { const q = add(c.D, rr(-c.R * .7, c.R * .7), 1 + rr(-.3, .4), rr(-c.R * .7, c.R * .7)); const a = p.clone(); c.at(t + i * gap, () => { P.bolt(a, q, c.el, { w: .5, d: .18, jag: .2 }); P.pop(q, c.el, .5); P.streaks(q, 5, c.el, { spd: [4, 9] }); }); p = q; } }

  /* ---------- one builder for every ultimate: wind-up, warning, signature, base move, aftermath ---------- */
  const TELE = { slash: 'cone', dash: 'line', beam: 'line', holy: 'circle', nova: 'circle', nova3: 'circle', quake: 'cone', rain: 'circle', meteor: 'circle', meteor3: 'circle', lightning: 'circle', vortex: 'circle', blizzard: 'donut', storm: 'circle', pillar: 'circle', poison: 'circle' };
  const SELF = { holy: 1, nova3: 1, storm: 0 };
  const BASEEL = { light: 'light', water: 'water', fire: 'fire', wind: 'wind', dark: 'dark', arcane: 'arcane', lightning: 'lightning', ice: 'ice', poison: 'poison' };
  LIST.forEach(([id, group, hero, name, pat, el, cols, Rad, sig, foe]) => {
    const tn = 'u_' + id.replace(/[^a-z0-9]/gi, '_'), tint = cols ? fx.tint(tn, BASEEL[el] || 'fire', el === 'light' || (pale(cols) && gold(cols[0])) ? keepHue(cols) : [shade(cols[0], .16), cols[0], mix2(cols[0], cols[1], .5), mixw(cols[0], .5)]) : el === 'light' ? fx.tint(tn, 'light', GOLD) : el; /* the hot core keeps its hue, so stacked light reads as gold or blue instead of a white blob */
    const ult = group !== 'dl-foe' || /boss|lk_|g_sin/.test(id), big = /boss|lk_|g_sin|dl:ur|aw:|hx_valkyrie|hx_archmage|hy_dragonlord|hy_archangel/.test(id), Rr = Math.min(Rad, 5.4);
    raid.define(id, { name, th: name, hero, group, tag: hero, el: tint, base: BASEEL[el] || 'fire', R: Rr, ult, foe: !!foe, pat, sig: sig || null, own: true, noImpact: pat === 'holy',
      run(c) {
        c.pal = fx.palette[c.el]; const self = SELF[pat] || /aw:kael|aw:vex|lv_m/.test(id), tgt = self ? c.F : c.D, wind = foe ? (ult ? .9 : .55) : (big ? .75 : .55), R0 = c.R;
        /* 1. wind-up at the caster */
        P.decal(P.D.RUNE, c.F, big ? 2.2 : 1.5, wind + .5, c.el); P.gather(add(c.F, 0, 1.2, 0), big ? 28 : 16, c.el, { r: big ? 2.4 : 1.7, d: wind * .9, s: big ? 1.6 : 1.1 });
        P.vol(P.V.PILLAR, add(c.F, 0, 2.2, 0), [.25, 4.4], wind + .2, c.el, { a: 2, add: .6 }); P.embers(c.F, big ? 18 : 10, c.el, { r: 1.2, up: [1.5, 3] });
        if (big || ult) raid.cue('dim', { k: big ? .6 : .4, dur: wind + 2.4 });
        if (big) raid.cue('zoom', { k: 1.1, dur: wind + 2 });
        /* 2. warning on the ground, sized to the real hit area */
        const shape = TELE[pat] || 'circle', lead = wind + ((({ meteor: 1.17, meteor3: .91, beam: .72, pillar: .7, quake: .46, slash: .42, dash: .32, lightning: .62, vortex: .6, blizzard: .6, holy: .6, nova: .52, nova3: .52, rain: .85, storm: .6, poison: .46 })[pat]) || .6);
        if (shape === 'cone') c.tele({ shape, at: c.F, yaw: c.yaw, r: c.dist + R0 * .5, angle: pat === 'quake' ? .3 : .55, time: lead });
        else if (shape === 'line') c.tele({ shape, at: c.F, yaw: c.yaw, len: c.dist + 1.5, wid: pat === 'beam' ? .9 : .6, time: lead });
        else if (shape === 'donut') c.tele({ shape, at: tgt, r: R0, r0: 1.1, time: lead });
        else c.tele({ shape, at: tgt, r: R0 * (pat === 'meteor3' ? 1.05 : .9), time: lead, hold: .1 });
        /* 3. the signature move, timed to land with the base move */
        if (sig && SIG[sig]) SIG[sig](c, Math.max(.05, wind * .55));
        /* 4. the base move, bigger than before, from or onto the right point */
        const extra = { topdown: true }; if (self) extra.to = c.F; if (pat === 'nova' || pat === 'nova3') extra.from = self ? c.F : c.D;
        const r = c.cast(pat, extra, wind); const last = r.hits[r.hits.length - 1];
        /* 4b. a short inward pull right before the last blow, so the climax has a beat of held breath */
        if (last > .3) c.at(last - .16, () => P.gather(add(tgt, 0, 1, 0), big ? 18 : 10, c.el, { r: Math.min(3, R0 * .7), d: .15, s: big ? 1.2 : .9 }));
        /* 5. what stays behind */
        c.at(last + .05, () => { P.embers(tgt, big ? 30 : 16, c.el, { r: R0 * .9, up: [.6, 2], gap: .8 }); P.smoke(add(tgt, 0, .3, 0), big ? 6 : 3, c.el, { r: R0 * .7, size: [.6, 1.5], life: [1.1, 1.9], gap: .4 }); /* thin: the target must stay visible for the next decision */ if (big) raid.cue('stop', 120); });
        r.dur = Math.max(r.dur, last + 1.6); return r;
      }, hitAt: c => (SELF[pat] || /aw:kael|aw:vex|lv_m/.test(id) ? c.F : c.D) });
  });
  return { list: LIST.map(x => ({ id: x[0], group: x[1], groupName: GROUPS[x[1]], hero: x[2], name: x[3], old: x[4], el: x[5], sig: x[8] || null, foe: !!x[9] })), groups: GROUPS, skillFx: SKILLFX };
}
install.LIST = LIST; install.GROUPS = GROUPS; install.SKILLFX = SKILLFX;
return install;
});
