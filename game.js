/* 原始人、採用。  — 叩く・噛む・投げる・こするだけのコンビニ物理コメディ
   座標は「1単位 = 1/100m くらい」。床は y=940、画面に入る横幅は x=0〜940。 */
{
const { Engine, Bodies, Body, Composite, Events } = Matter;
const $ = id => document.getElementById(id);
const cv = $('cv'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FLOOR = 940, VW = 940, SHELF1 = 565, SHELF2 = 342;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const yen = n => (n < 0 ? '-¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('ja-JP');

/* ---------- 画像 ---------- */
// 画像の実寸（単位）。足元は画像の下端から10単位上。
const SIZE = { microwave: [180, 130], coffee: [150, 175], oden: [190, 145], register: [160, 150], copier: [180, 195], freezer: [200, 150], ext: [110, 145], bento: [130, 100], cola: [60, 100], hanabi: [100, 120], ice: [60, 95], daikon: [65, 60], egg: [60, 60], coin: [40, 40],
  bana: [120, 100], peel: [110, 70], kara: [90, 90], ener: [50, 95], mag: [90, 115], steam: [160, 160], niku: [70, 65], fry: [170, 145], age: [55, 55], fan: [180, 220], fanb: [130, 130], heli: [90, 160], gacha: [130, 175], caps: [50, 50], chick: [65, 80], atm: [150, 200], log: [130, 180], soft: [150, 190], softc: [62, 100], kuji: [170, 155], dan: [124, 106], neko: [130, 105], nekoj: [150, 90], nekoa: [130, 110], nekos: [150, 150],
  fish: [125, 60], sakana: [200, 145], wien: [70, 70], shoku: [165, 140], egg2: [50, 50], tama: [165, 125], suika: [100, 115], suik2: [100, 90], tuna: [290, 120], kome: [100, 120], cart: [180, 150], robo: [140, 55],
  pc: [150, 130], tel: [120, 90], shred: [135, 145], hanko: [85, 125], shorui: [100, 115], plant: [155, 150], zou: [110, 110], zouh: [80, 80], chair: [120, 165], water: [100, 195], key: [42, 42], mail: [62, 50], zura: [110, 55],
  yasai: [190, 165], negi: [45, 105], kyabe: [74, 74], jihan: [160, 235], kinko: [160, 145], kin: [72, 56], kusu: [96, 110],
  yubune: [220, 225], shishi: [170, 170], onta: [150, 155], takkyu: [240, 170], karaoke: [160, 200], massage: [190, 200], gyunyu: [62, 115], oke: [110, 95], makura: [130, 80], zen: [190, 185], tanuki: [130, 165], tama2: [44, 44], manju: [64, 64], geyser: [200, 260], sen: [90, 85],
  panel: [160, 150], xray: [200, 205], kanchi: [180, 235], hakari: [220, 215], suit: [110, 160], suity: [110, 160], suito: [150, 140], kinai: [160, 130], mokei: [170, 115], engine: [230, 220], pants: [84, 72], flap: [136, 222], toin: [160, 150], hone: [290, 340], hiko: [900, 620],
  sosa: [170, 202], antena: [150, 212], robarm: [190, 230], utoi: [165, 182], sanso: [84, 168], pouch: [130, 128], ueki: [120, 146], helm: [120, 122], tsuki: [120, 115], ueki2: [190, 260], tape: [220, 220], ana: [260, 260], chikyu: [600, 600], eisei: [240, 130], capsule: [620, 516] };
const WHO = ['sara', 'baba', 'hai', 'rock', 'goto', 'riki', 'nin', 'ali', 'gho', 'rob', 'ric', 'perm', 'bucho', 'sha', 'tetsu', 'ol', 'okami', 'saru', 'yukata', 'kicho', 'hoan', 'kanko', 'sencho', 'uchu', 'hakase'];
const IMG = {}, VAR = {};
const poses = w => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `${w}_${i}`);
const FILES = [ // 職場ごとに必要な絵。0は全職場共通＋コンビニ
  ['shop', 'fx', 'smile', ...['roar', 'bite', 'happy', 'shock', 'grit', 'bliss'].map(k => 'h_' + k), ...Object.keys(SIZE).slice(0, Object.keys(SIZE).indexOf('fish')), 'negi', 'meat', 'p_torso', 'p_thigh', 'p_shin', 'p_arm', 'p_head', 'front', 'back', 'ten_0', 'ten_1', 'rub_a', 'rub_b', 'me_sit', 'campf', 'ufo', 'mam0', 'mam1', ...WHO.slice(0, 11).flatMap(poses)],
  ['shop2', 'fish', 'sakana', 'wien', 'shoku', 'egg2', 'tama', 'suika', 'suik2', 'tuna', 'kome', 'cart', 'robo', 'yasai', 'kyabe', 'kusu', ...['perm', 'ol'].flatMap(poses)],
  ['shop3', 'leaf', 'pc', 'tel', 'shred', 'hanko', 'shorui', 'plant', 'zou', 'zouh', 'chair', 'water', 'key', 'mail', 'zura', 'jihan', 'kinko', 'kin', ...['bucho', 'sha', 'tetsu', 'ol'].flatMap(poses)],
  ['shop4', 'fish', 'yubune', 'shishi', 'onta', 'takkyu', 'karaoke', 'massage', 'gyunyu', 'oke', 'makura', 'zen', 'tanuki', 'tama2', 'manju', 'geyser', 'sen', ...['okami', 'saru', 'yukata', 'perm', 'ol'].flatMap(poses)],
  ['shop5', 'panel', 'xray', 'kanchi', 'hakari', 'suit', 'suity', 'suito', 'kinai', 'mokei', 'engine', 'pants', 'flap', 'toin', 'hone', 'hiko', 'wien', 'hanko', 'softc', ...['kicho', 'hoan', 'kanko', 'ol', 'sha'].flatMap(poses)],
  ['shop6', 'sosa', 'antena', 'robarm', 'utoi', 'sanso', 'pouch', 'ueki', 'helm', 'tsuki', 'ueki2', 'tape', 'ana', 'chikyu', 'eisei', 'capsule', 'wien', 'softc', ...['sencho', 'uchu', 'hakase', 'ol'].flatMap(poses)]
];
const LOAD = {}, prog = [0, 0, 0, 0, 0, 0];
const BLANK = new Image(); BLANK.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const loadImg = n => LOAD[n] = LOAD[n] || new Promise(ok => {
  // 読み込みに失敗した絵を描くとゲームが止まるため、透明な絵に替えてから2回読み直す
  const go = c => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => { IMG[n] = BLANK; if (c < 2) setTimeout(go, 400 * (c + 1), c + 1); else ok(); }; i.src = `img/${n}.webp${c ? '?' + c : ''}`; if (!c) IMG[n] = i; };
  go(0);
});
const sets = [];
const loadSet = k => sets[k] = sets[k] || Promise.all(FILES[k].map(n => loadImg(n).then(() => { prog[k]++; startLabel(); }))).then(() => { sets[k].ok = 1; for (const n of FILES[k]) if (DEF[n] || /^p_|^front$|^back$|_[01]$/.test(n)) vr(n, 'soot'); startLabel(); });
function sooty(img, n) { // すすとヒビ
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 16; i++) { const x = rnd(c.width), y = rnd(c.height), r = rnd(.1, .3) * c.width, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(25,18,14,.62)'); q.addColorStop(1, 'rgba(25,18,14,0)'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); }
  if (n) { const q = SIZE[n] ? c.width / SIZE[n][0] / 1.5 : 1; g.strokeStyle = 'rgba(15,10,8,.85)'; g.lineWidth = 2.5 * q; for (let k = 0; k < 4; k++) { let x = rnd(.2, .8) * c.width, y = rnd(.2, .8) * c.height; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += rnd(-22, 22) * q; y += rnd(-22, 22) * q; g.lineTo(x, y); } g.stroke(); } }
  return c;
}

function vr(n, k) { // 色ちがい: soot=すす dark=奥の手足 ink=感電の影 red=爆発寸前
  if (!k) return IMG[n]; const key = n + k; if (VAR[key]) return VAR[key]; if (!IMG[n].width) return IMG[n]; if (k === 'soot') return VAR[key] = sooty(IMG[n], !!DEF[n]);
  const c = document.createElement('canvas'); c.width = IMG[n].width; c.height = IMG[n].height; const g = c.getContext('2d'); g.drawImage(IMG[n], 0, 0);
  if (k === 'gold') { const f = (m, s) => { g.globalCompositeOperation = m; g.fillStyle = s; g.fillRect(0, 0, c.width, c.height); }, self = (m, a) => { g.globalCompositeOperation = m; g.globalAlpha = a; g.drawImage(c, 0, 0); g.globalAlpha = 1; };
    f('saturation', '#777'); f('multiply', '#c6c6c6'); self('overlay', 1); f('screen', 'rgba(255,255,255,.11)'); f('multiply', '#ffbe3c'); self('color-dodge', .8); f('screen', 'rgba(110,50,0,.3)'); g.globalCompositeOperation = 'destination-in'; g.drawImage(IMG[n], 0, 0); return VAR[key] = c; } // 全身金箔
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = { dark: 'rgba(70,22,0,.34)', ink: '#141a3c', red: 'rgba(255,50,10,.6)', lit: 'rgba(255,255,255,.8)' }[k]; g.fillRect(0, 0, c.width, c.height); return VAR[key] = c;
}

/* ---------- 音 ---------- */
// 音そのものは sound.js。sfx.名前(横位置) で鳴らす
const sfx = new Proxy({}, { get: (_, k) => x => SND.play(k, x) });
let tickS = 0;
function sounds() { // 場面に合わせて曲の表情と、鳴り続ける音を変える
  const s = Math.ceil(clock), last = run && !fin && clock <= 10 && clock > 0; SND.rush(last ? 1.18 : run && spec === ENDLESS ? 1 + Math.min(.2, stats.n * .005) : 1); if (last && s !== tickS) sfx[s % 2 ? 'tick' : 'tock'](); tickS = s;
  SND.dim(run && ev && ev.k === 'dark' ? 1 : 0); SND.bed('rainL', !!(run && (storm || (ev && ev.k === 'spr')))); SND.bed('fireL', !!(fin && fin.camp && run) || run && objs.some(o => o.burn > 0 && !o.d.bit));
}

/* ---------- 世界 ---------- */
const DEF = { // w,h: 当たり判定  burn: 燃える  m: 機械
  oden: { n: 'おでん鍋', w: 158, h: 68, m: 1 }, microwave: { n: '電子レンジ', w: 148, h: 92, m: 1 }, coffee: { n: 'コーヒーマシン', w: 110, h: 138, m: 1 }, register: { n: 'レジ', w: 124, h: 112, m: 1 },
  copier: { n: 'コピー機', w: 146, h: 156, m: 1, burn: 1 }, freezer: { n: 'アイス冷凍庫', w: 168, h: 110, m: 1 }, ext: { n: '消火器', w: 50, h: 104 },
  bento: { n: 'お弁当', w: 96, h: 58, burn: 1, food: 1 }, cola: { n: 'コーラ', w: 34, h: 82, food: 1 }, hanabi: { n: '花火セット', w: 78, h: 98, burn: 1 },
  ice: { n: 'アイス', w: 32, h: 74, food: 1, bit: 1 }, daikon: { n: '大根', r: 20, food: 1, bit: 1, cz: 22 }, egg: { n: 'たまご', r: 17, food: 1, bit: 1, cz: 20 }, coin: { n: '小銭', r: 12, bit: 1, cz: 15 },
  steam: { n: '肉まん蒸し器', w: 130, h: 134, m: 1 }, fry: { n: 'フライヤー', w: 146, h: 116, m: 1, burn: 1 }, fan: { n: '巨大扇風機', w: 112, h: 194, m: 1 }, gacha: { n: 'ガチャガチャ', w: 104, h: 156, m: 1 }, atm: { n: 'ATM', w: 126, h: 180, m: 1 },
  heli: { n: '浮くガス', w: 62, h: 136, metal: 1 }, bana: { n: 'バナナ', w: 92, h: 58, food: 1 }, kara: { n: '激辛カップ麺', w: 70, h: 68, food: 1 }, ener: { n: '原始ドリンク', w: 34, h: 72, food: 1 }, mag: { n: '巨大磁石', w: 74, h: 92 },
  chick: { n: 'ひよこ', w: 40, h: 54 }, peel: { n: 'バナナの皮', w: 70, h: 20 }, log: { n: '丸太', w: 66, h: 150, burn: 1 },
  niku: { n: '肉まん', r: 24, food: 1, bit: 1, cz: 22 }, age: { n: 'からあげ', r: 20, food: 1, bit: 1, cz: 18 }, caps: { n: 'カプセル', r: 19, bit: 1, cz: 20 }, bill: { n: 'お札', w: 58, h: 28, bit: 1, burn: 1 },
  sakana: { n: '鮮魚コーナー', w: 156, h: 78, m: 1 }, shoku: { n: '試食コーナー', w: 140, h: 58, m: 1, burn: 1 }, tama: { n: 'たまご売り場', w: 140, h: 100, m: 1 }, fish: { n: '生魚', w: 74, h: 36, bit: 1, food: 1 }, wien: { n: 'ウインナー', w: 52, h: 26, bit: 1, food: 1 }, egg2: { n: '生たまご', r: 17, bit: 1, food: 1, cz: 17 },
  suika: { n: 'スイカ', r: 42, food: 1, cz: 42 }, suik2: { n: 'スイカのかけら', w: 70, h: 66, bit: 1, food: 1 }, tuna: { n: '冷凍マグロ', w: 230, h: 76, slide: 1 }, kome: { n: '米袋', w: 76, h: 88 }, cart: { n: 'カート', w: 128, h: 112, slide: 1, metal: 1 }, robo: { n: '掃除ロボ', w: 112, h: 28, metal: 1 },
  pc: { n: 'パソコン', w: 104, h: 104, m: 1 }, tel: { n: '電話', w: 86, h: 62, m: 1 }, shred: { n: 'シュレッダー', w: 110, h: 118, m: 1 }, water: { n: 'ウォーターサーバー', w: 72, h: 168, m: 1 }, hanko: { n: '巨大ハンコ', w: 64, h: 104 }, shorui: { n: '書類の山', w: 76, h: 90, burn: 1 }, plant: { n: '観葉植物', w: 66, h: 120, food: 1 },
  zou: { n: '社長の像', w: 76, h: 88 }, zouh: { n: '社長の頭', r: 28, cz: 30 }, chair: { n: '椅子', w: 78, h: 142, slide: 1 }, zura: { n: 'カツラ', w: 80, h: 36 }, key: { n: 'キー', r: 11, bit: 1, cz: 11 }, mail: { n: 'メール', w: 46, h: 32, bit: 1, burn: 1 },
  soft: { n: 'ソフトクリーム機', w: 100, h: 152, m: 1 }, softc: { n: 'ソフトクリーム', w: 34, h: 72, food: 1, bit: 1 }, kuji: { n: 'くじ引き', w: 114, h: 122, m: 1 }, ken: { n: 'くじ', w: 50, h: 30, bit: 1, burn: 1 }, dan: { n: '段ボール', w: 104, h: 84, burn: 1 }, neko: { n: '野良猫', w: 88, h: 62 },
  yasai: { n: '青果コーナー', w: 148, h: 92, m: 1, burn: 1 }, negi: { n: 'ネギ', w: 20, h: 90, food: 1, bit: 1 }, kyabe: { n: 'キャベツ', r: 27, food: 1, bit: 1, cz: 28 },
  jihan: { n: '自販機', w: 134, h: 212, m: 1 }, kinko: { n: '金庫', w: 138, h: 122, m: 1 }, kin: { n: '金塊', w: 54, h: 36, bit: 1 },
  yubune: { n: '檜風呂', w: 196, h: 150, m: 1 }, shishi: { n: 'ししおどし', w: 140, h: 128, m: 1 }, onta: { n: '温泉たまご', w: 126, h: 118, m: 1 }, takkyu: { n: '卓球台', w: 214, h: 128, m: 1 }, karaoke: { n: 'カラオケ', w: 122, h: 156, m: 1 }, massage: { n: 'マッサージ椅子', w: 150, h: 160, m: 1 },
  gyunyu: { n: '牛乳', w: 36, h: 92, food: 1 }, oke: { n: '湯おけ', w: 86, h: 66 }, makura: { n: '枕', w: 106, h: 50 }, zen: { n: 'お膳', w: 160, h: 96, food: 1 }, tanuki: { n: 'たぬきの置物', w: 88, h: 130 }, tama2: { n: 'ピンポン球', r: 17, bit: 1, cz: 20 }, manju: { n: '温泉まんじゅう', r: 23, food: 1, bit: 1, cz: 32 },
  panel: { n: 'ベルト操作盤', w: 130, h: 126, m: 1 }, xray: { n: '手荷物検査機', w: 168, h: 126, m: 1 }, kanchi: { n: '金属探知機', w: 150, h: 200, m: 1 }, hakari: { n: '重量計', w: 188, h: 104, m: 1 }, engine: { n: 'ジェットエンジン', w: 182, h: 178, m: 1 },
  suit: { n: 'スーツケース', w: 76, h: 116 }, suity: { n: 'スーツケース', w: 76, h: 116 }, suito: { n: '空のケース', w: 118, h: 100, bit: 1 }, kinai: { n: '機内食', w: 130, h: 70, food: 1 }, mokei: { n: '飛行機の模型', w: 138, h: 64 }, pants: { n: 'パンツ', w: 62, h: 44, bit: 1, cz: 31 },
  sosa: { n: '重力装置', w: 140, h: 140, m: 1 }, antena: { n: '通信機', w: 116, h: 172, m: 1 }, robarm: { n: 'ロボットアーム', w: 130, h: 186, m: 1 }, utoi: { n: '宇宙トイレ', w: 134, h: 142, m: 1 },
  sanso: { n: '酸素ボンベ', w: 54, h: 124, metal: 1 }, pouch: { n: '宇宙食', w: 100, h: 98, food: 1 }, ueki: { n: '実験の植物', w: 84, h: 112 }, ueki2: { n: '育った植物', w: 120, h: 220 }, helm: { n: 'ヘルメット', w: 94, h: 90 }, tsuki: { n: '月の石', w: 92, h: 88 },
  paper: { n: 'コピー用紙', w: 40, h: 52, bit: 1, burn: 1 }, rec: { n: 'レシート', w: 22, h: 50, bit: 1, burn: 1 }
};
const DAYS = [ // low=棚の機械 up=上の棚 fl=床 feat=その日の目玉の注文 ev=起きる出来事
  { n: '初出勤', low: ['oden', 'microwave', 'coffee', 'register'], up: ['bento', 'bento', 'cola', 'cola', 'hanabi'], fl: ['copier', 'freezer', 'ext'], feat: ['pay'], ev: ['hat'], add: 'まずは普通のコンビニ' },
  { n: '激辛フェア', low: ['soft', 'microwave', 'coffee', 'register'], up: ['bento', 'bana', 'kara', 'cola', 'hanabi'], fl: ['copier', 'freezer', 'ext'], feat: ['kara', 'soft', 'bana', 'keiko'], ev: ['neko', 'quake'], add: '激辛カップ麺、ソフトクリーム、力士、野良猫' },
  { n: '肉まん始めました', low: ['steam', 'microwave', 'coffee', 'register'], up: ['bento', 'bana', 'cola', 'kara', 'hanabi'], fl: ['fan', 'freezer', 'ext'], feat: ['niku', 'suiton', 'wind', 'niku3'], ev: ['mam', 'hat'], add: '蒸し器、巨大扇風機、忍者、マンモス' },
  { n: 'ふわふわ週間', low: ['oden', 'microwave', 'soft', 'register'], up: ['bento', 'ener', 'bana', 'cola', 'hanabi'], fl: ['gacha', 'freezer', 'heli'], feat: ['high', 'neko', 'banaA', 'gacha', 'boomA'], ev: ['neko', 'dark'], add: '浮くガス、ガチャ、宇宙人、野良猫' },
  { n: '揚げ物と磁石', low: ['fry', 'microwave', 'oden', 'register'], up: ['mag', 'bento', 'kara', 'cola', 'hanabi'], fl: ['fan', 'freezer', 'ext'], feat: ['age', 'jobutsu', 'wind', 'keiko'], ev: ['dark', 'hat', 'quake'], add: 'フライヤー、巨大磁石、幽霊' },
  { n: '給料日', low: ['steam', 'microwave', 'kuji', 'register'], up: ['mag', 'ener', 'bento', 'kara', 'hanabi'], fl: ['atm', 'gacha', 'heli'], feat: ['kuji', 'atm', 'charge', 'neko', 'rich', 'high'], ev: ['mam', 'neko'], add: 'くじ引き、ATM、ロボット、大富豪' },
  { n: '毎日カオス', rand: 1, feat: ['rich', 'jobutsu', 'charge', 'suiton', 'boomA', 'neko', 'keiko'], ev: ['mam', 'dark', 'quake', 'hat', 'neko'], add: '品ぞろえも客も全部ランダム。最後は店が…', last: 1 },
  { pl: 1, mode: 'crowd', n: '開店セール', low: ['sakana', 'shoku', 'tama', 'register'], up: ['suika', 'cola', 'kome', 'cola'], fl: ['cart', 'freezer'], waves: [3, 3, 'sale', 3, 3], ev: [], add: '客は行列で来る。ひどさは行列の間ずっとたまる' },
  { pl: 1, mode: 'crowd', n: '冷凍マグロの日', low: ['sakana', 'yasai', 'tama', 'register'], up: ['tuna', 'suika', 'cola'], fl: ['cart', 'freezer'], robo: 1, waves: [3, 3, 4, 'sale', 4], ev: ['carts', 'quake'], add: '冷凍マグロ、青果、掃除ロボ。カートの大群' },
  { pl: 1, mode: 'crowd', n: '大感謝祭', low: ['yasai', 'shoku', 'tama', 'register'], up: ['suika', 'kara', 'kome', 'hanabi'], fl: ['cart', 'fan'], robo: 1, waves: [4, 'sale', 4, 5, 'sale'], ev: ['mam', 'dark', 'carts'], add: '大行列とマンモス。最後は店が…', last: 1 },
  { pl: 2, mode: 'kabu', n: '初出社', low: ['pc', 'tel', 'coffee', 'pc'], up: ['hanko', 'shorui', 'plant', 'zou'], fl: ['copier', 'chair', 'shred'], feat: ['o_hanko', 'o_tel', 'o_shred', 'o_kata', 'o_meet'], ev: ['crash'], add: 'ひどさが株価に。手を止めると下がる' },
  { pl: 2, mode: 'kabu', n: '働き方改革', low: ['pc', 'tel', 'coffee', 'pc'], up: ['hanko', 'zou', 'ener', 'shorui'], fl: ['water', 'jihan', 'shred'], feat: ['o_nemui', 'o_pc', 'o_nomi', 'o_cool', 'o_spy', 'o_mail'], ev: ['dark', 'crash'], add: '徹夜明けの社員、産業スパイ、自販機' },
  { pl: 2, mode: 'kabu', n: '決算日', low: ['pc', 'tel', 'coffee', 'kinko'], up: ['zou', 'hanko', 'kara', 'shorui', 'hanabi'], fl: ['water', 'chair', 'fan'], feat: ['o_deal', 'o_yosan', 'o_ai', 'o_tea', 'o_meet', 'o_hanko'], ev: ['mam', 'crash', 'quake'], add: 'AI社員、女社長、金庫。最後は本社が…', last: 1 },
  { pl: 3, mode: 'yu', n: '一番風呂', low: ['onta', 'karaoke', 'steam', 'oke'], up: ['makura', 'gyunyu', 'gyunyu', 'makura'], fl: ['yubune', 'shishi'], feat: ['y_furo', 'y_egg', 'y_milk', 'y_makura', 'y_shizu'], ev: ['geyser'], add: '叩くと湯がたまる。湯が深いほど高給料' },
  { pl: 3, mode: 'yu', n: '卓球大会', low: ['onta', 'zen', 'karaoke', 'coffee'], up: ['tanuki', 'gyunyu', 'makura', 'bana'], fl: ['yubune', 'takkyu'], feat: ['y_pin', 'y_kara', 'y_saru', 'y_zen', 'y_nagare'], ev: ['neko', 'geyser', 'dark'], add: '卓球台、たぬき、お膳、サルの客' },
  { pl: 3, mode: 'yu', n: '大宴会', low: ['steam', 'zen', 'karaoke', 'onta'], up: ['makura', 'gyunyu', 'kara', 'tanuki', 'hanabi'], fl: ['yubune', 'massage'], feat: ['rich', 'y_nagare', 'y_zen', 'keiko', 'jobutsu', 'y_omo', 'o_kata'], ev: ['mam', 'geyser', 'quake'], add: '宴会とマッサージ椅子。最後は旅館が…', last: 1 },
  { pl: 4, mode: 'ku', n: '初フライト', low: ['panel', 'suit', 'xray', 'suity'], up: ['suity', 'kinai', 'suit', 'bana'], fl: ['hakari', 'kanchi'], feat: ['k_ni', 'k_kin', 'k_hone', 'k_gyaku', 'k_omo'], ev: ['hiko'], add: '叩くとベルトが動く。速いほど高給料' },
  { pl: 4, mode: 'ku', n: '乗り遅れ', low: ['panel', 'coffee', 'suit', 'xray'], up: ['mokei', 'suity', 'hanko', 'kinai'], fl: ['kanchi', 'hakari'], feat: ['k_isogu', 'k_mokei', 'k_stamp', 'k_mai', 'k_tobu'], ev: ['neko', 'hiko', 'dark'], add: '機内食、模型、ハンコ、保安検査員' },
  { pl: 4, mode: 'ku', n: '全便欠航', low: ['xray', 'suit', 'kinai', 'panel'], up: ['mokei', 'suity', 'kara', 'cola', 'hanabi'], fl: ['hakari', 'engine'], feat: ['k_kaze', 'k_isogu', 'k_hoan', 'k_tobu', 'rich', 'keiko', 'k_pan'], ev: ['mam', 'hiko', 'quake'], add: '本物のエンジンが届いた。最後は空港が…', last: 1 },
  { pl: 5, mode: 'uc', n: '無重力の研修', low: ['sosa', 'pouch', 'sanso', 'utoi'], up: ['helm', 'pouch', 'tsuki', 'bana'], fl: ['robarm', 'antena'], feat: ['u_fuwa', 'u_ochi', 'u_shoku', 'u_arm', 'u_toi'], ev: ['inseki'], add: '機械を叩くと、重力が入ったり切れたり' },
  { pl: 5, mode: 'uc', n: '船外に注意', low: ['sosa', 'coffee', 'sanso', 'tsuki'], up: ['ueki', 'helm', 'pouch', 'cola'], fl: ['robarm', 'utoi'], feat: ['u_ana', 'u_soto', 'u_jikken', 'u_sanso', 'u_ueki'], ev: ['neko', 'inseki', 'dark'], add: '爆発で壁に穴。何かを詰めれば止まる' },
  { pl: 5, mode: 'uc', n: '帰還命令', low: ['antena', 'sanso', 'pouch', 'sosa'], up: ['ueki', 'helm', 'kara', 'hanabi'], fl: ['robarm', 'utoi'], feat: ['u_tsushin', 'u_ali', 'u_ana', 'u_kaeru', 'u_ijo', 'rich', 'u_ochi'], ev: ['mam', 'inseki', 'quake'], add: '地球に帰る日。乗ったまま、全部で', last: 1 }
];
const PLACE = [
  { n: 'コンビニ', bg: 'shop', who: ['sara', 'baba', 'hai', 'rock'], unit: 'ひどさ', letter: ['コンビニ勤務を解き、スーパーマンモス店長代理を命ずる。', '前の店舗が無くなったため。'], go: 'スーパーへ出勤' },
  { n: 'スーパー', bg: 'shop2', who: ['perm', 'baba', 'sara', 'hai', 'ol', 'rock'], unit: 'ひどさ', letter: ['スーパー勤務を解き、株式会社マンモス本社の部長を命ずる。', '前の店舗も無くなったため。'], go: '本社へ出勤' },
  { n: 'オフィス', bg: 'shop3', who: ['bucho', 'ol', 'sara', 'tetsu', 'sha'], unit: '株価', letter: ['部長の任を解き、温泉旅館マンモスの番頭を命ずる。', '本社が無くなり、休養も必要なため。'], go: '旅館へ出勤' },
  { n: '温泉旅館', bg: 'shop4', who: ['yukata', 'baba', 'ol', 'hai', 'yukata', 'okami', 'perm', 'sara'], unit: 'ひどさ', letter: ['番頭の任を解き、マンモス空港の空港長を命ずる。', '旅館も無くなり、空いているのは空だけのため。'], go: '空港へ出勤' },
  { n: '空港', bg: 'shop5', who: ['kanko', 'baba', 'sara', 'hoan', 'ol', 'kicho', 'hai', 'kanko'], unit: 'ひどさ', letter: ['空港長の任を解き、宇宙ステーションの船長を命ずる。', '空港も無くなり、地上に空きが無いため。'], go: '宇宙へ出勤' },
  { n: '宇宙ステーション', tab: '宇宙', bg: 'shop6', who: ['uchu', 'sara', 'hakase', 'baba', 'ali', 'sencho', 'rob', 'uchu', 'ol'], unit: 'ひどさ', letter: ['船長の任を解き、代表取締役社長を命ずる。', '地球には帰れたが、ほかに誰も残っていないため。'], go: '就任式へ' }
];
const D0 = () => spec === DAILY ? today : spec === ENDLESS ? enDay : DAYS[day], PL = () => PLACE[DAYS[day].pl || 0], inPl = i => (DAYS[i].pl || 0), dayNo = i => DAYS.slice(0, i + 1).filter((d, j) => inPl(j) === inPl(i)).length;
let HOME = [], day = 0;
const TUNE = ['shop', 'super', 'office', 'ryokan', 'airport', 'space'], LASTP = PLACE.length - 1, yuOn = () => D0().mode === 'yu', // 旅館だけ、湯かさの決まりが加わる
  kuOn = () => D0().mode === 'ku', // 空港だけ、棚と床が動く
  ucOn = () => D0().mode === 'uc', // 宇宙だけ、重力が切れて、壁に穴があく
  LV = () => D0().mode && !yuOn() && !kuOn() && !ucOn() ? [20, 45, 80] : [15, 30, 50]; // 給料の倍率が上がる「ひどさ」
const shuf = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
function layout() { // 品物の並びを決める
  const D = D0(), L = D.rand ? { low: ['microwave', ...shuf(['oden', 'coffee', 'steam', 'fry', 'soft', 'kuji']).slice(0, 2), 'register'], up: ['bento', ...shuf(['bana', 'kara', 'ener', 'mag', 'cola']).slice(0, 3), 'hanabi'], fl: [...shuf(['copier', 'freezer', 'fan', 'gacha', 'atm']).slice(0, 2), pick(['ext', 'heli'])] } : D;
  const row = (ks, a, b, y) => { const w = ks.map(k => DEF[k].w || DEF[k].r * 2), gap = (b - a - w.reduce((p, q) => p + q, 0)) / (ks.length - 1); let x = a; return ks.map((k, i) => { const h = [k, x + w[i] / 2, y]; x += w[i] + gap; return h; }); };
  HOME = [...row(L.low, 36, 636, SHELF1), ...row(L.up, 122, 552, SHELF2), ...row(L.fl, 208, D.mode === 'crowd' ? 520 : 642, FLOOR)];
}
let eng, objs, parts, pops, rockets, waves, timers, me, cust, run = false, over = false, t = 0, clock, pay, hid, seen, log, custN, queue, verb = 'hit', shake = 0, freeze = 0, flash = 0, tut = 0, settle = 0, stats, best = [], ring, ringT, lastRestock, cam, cut, mgr, adoor, tdoor, slow = 0, ev, evs = [], beams = [], found = [], ufo, line = [], wave = null, fin = null, hist = [], idleT = 0, histT = 0, lastDone = -9, omen = [], omenN = 0, knT = [], slick = [], shelves = [], sprT = 0, bolts = [], storm = null, wild = 0, amb;
// 行列では「いま処理している客」を cust に入れて、1人用の処理をそのまま使う
const on = (c, f) => { const s = cust; cust = c; try { f(); } finally { cust = line.includes(s) ? s : line[0] || null; } };
const goal = (id, msg) => { for (const c of [...line]) if (c.id === id && !c.won && !['enter', 'leave'].includes(c.st)) on(c, () => done(msg)); };
const later = (s, f) => timers.push([t + s, f]);

function spawn(kind, x, y, v) { // y は底辺
  const d = DEF[kind], opt = { friction: .6, frictionAir: .006, restitution: d.bit ? .35 : .12, density: d.bit ? .0006 : d.m ? .002 : .001, collisionFilter: { category: d.bit ? 8 : 2, mask: d.bit ? 1 | 2 | 4 | 16 | 32 : 1 | 2 | 4 | 8 | 16 | 32 } };
  if (kind === 'paper' || kind === 'rec' || kind === 'bill' || kind === 'ken') { opt.frictionAir = .035; opt.collisionFilter.mask = 1 | 4 | 32; }
  if (kind === 'coin' || kind === 'key') opt.collisionFilter.mask = 1 | 4 | 32; if (kind === 'mail') opt.frictionAir = .03; if (kind === 'tama2') { opt.restitution = .92; opt.density = .0003; opt.friction = .05; opt.frictionAir = .002; } if (d.slide) { opt.friction = .015; opt.frictionStatic = 0; opt.density = kind === 'tuna' ? .0032 : .0016; } if (kind === 'fish') opt.restitution = .5; if (got('yuka')) opt.restitution = d.bit ? .8 : .66;
  const b = d.r ? Bodies.circle(x, y - d.r, d.r, opt) : Bodies.rectangle(x, y - d.h / 2, d.w, d.h, { ...opt, chamfer: { radius: Math.min(8, d.w / 4) } });
  const o = { kind, d, b, temp: 20, dmg: 0, burn: 0, runaway: 0, bites: 0, born: t, cool: t + .4, fuse: 0, age: 0 };
  b.o = o; if (v) { Body.setVelocity(b, v); Body.setAngularVelocity(b, rnd(-.2, .2)); }
  objs.push(o); Composite.add(eng.world, b);
  if (d.bit) { const bits = objs.filter(q => q.d && q.d.bit && q !== me.hold); if (bits.length > 42) kill(bits[0]); }
  return o;
}
function kill(o) { o.dead = 1; const i = objs.indexOf(o); if (i >= 0) objs.splice(i, 1); Composite.remove(eng.world, o.b); if (me.hold === o) me.hold = null; if (me.hat === o) me.hat = null; }
function fillQueue() { // 品ぞろえに合う注文を並べる
  const has = k => HOME.some(h => h[0] === k), can = id => { const o = ORDER[id]; return o.need.every(has) && (!o.any || o.any.some(has)); };
  const D = D0(), feat = shuf((D.feat || []).filter(can)), rest = D.mode === 'uc' ? shuf(['u_fuwa', 'u_ochi', 'u_soto', 'u_ana', 'u_sanso', 'u_shoku', 'u_helm', 'u_ishi', 'u_ueki', 'u_tsushin', 'u_arm', 'u_toi', 'u_ijo', 'u_kaeru', 'u_jikken', 'u_ali', 'toilet', 'coffee', 'fire', 'bana', 'kara', 'cola'].filter(q => can(q) && !D.feat.includes(q))) : D.mode === 'ku' ? shuf(['k_ni', 'k_kin', 'k_hone', 'k_gyaku', 'k_omo', 'k_meshi', 'k_mokei', 'k_stamp', 'k_mai', 'k_tobu', 'k_hoan', 'k_pan', 'toilet', 'coffee', 'fire', 'bana', 'kara', 'cola'].filter(q => can(q) && !D.feat.includes(q))) : D.mode === 'yu' ? shuf(['y_furo', 'y_egg', 'y_milk', 'y_makura', 'y_manju', 'y_zen', 'y_senaka', 'y_pin', 'y_kara', 'y_oke', 'y_omo', 'y_saru', 'toilet', 'cold', 'o_kata', 'o_tea', 'high', 'kara', 'fire'].filter(q => can(q) && !D.feat.includes(q))) : D.mode === 'kabu' ? shuf(['copy', 'coffee', 'toilet', 'o_kata', 'o_tel', 'o_pc', 'o_nemui', 'o_tea', 'o_mail', 'o_meet', 'o_shred', 'o_hanko', 'fire', 'o_nomi', 'o_yosan'].filter(q => can(q) && !D.feat.includes(q))) : shuf(['bento', 'coffee', 'copy', 'ice', 'daikon', 'toilet', 'cold', 'hot', 'fire', 'cola', 'niku', 'age', 'bana', 'kara', 'gacha', 'atm', 'wind', 'high', 'soft', 'kuji'].filter(q => can(q) && !feat.includes(q) && (day || !['high'].includes(q))));
  queue = []; for (let i = 0; i < 12; i++) { if (i === 5 && !D.mode) queue.push('rob'); const s = i % 2 && rest.length || !feat.length ? rest : feat; if (s.length) queue.push(s.shift()); }
}
function reset() {
  eng = Engine.create(); eng.gravity.y = twist() === 1 ? .5 : 1.35; objs = []; parts = []; pops = []; rockets = []; waves = []; timers = []; t = 0; fxs = []; ban = null;
  const st = (x, y, w, h, o = {}) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .8, collisionFilter: { category: 1 }, ...o });
  shelves = [st(345, SHELF1 + 8, 630, 16, { collisionFilter: { category: 32 } }), st(340, SHELF2 + 7, 470, 14, { collisionFilter: { category: 32 } })]; line = []; wave = null; fin = null; omen = []; omenN = 0; document.body.classList.remove('camp'); hist = []; idleT = 0; lastDone = -9; knT = []; slick = []; seen = {}; log = []; sprT = 0; bolts = []; storm = null; wild = 0; setWild(0);
  Composite.add(eng.world, [floorB = st(470, FLOOR + 100, 3000, 200), ...shelves, st(-60, 300, 120, 2600), st(470, -420, 2000, 100),
    st(1000, 300, 120, 2600, { collisionFilter: { category: 16, mask: 2 | 8 } })]);
  yu = newYu(); kb = newKb(); zg = newZg(); me = { x: 180, y: FLOOR, vx: 0, vy: 0, dir: 1, st: 'idle', t: 0, rot: 0, hold: null, cmd: null, soot: 0, idle: 0, ph: 0, sq: 0, sv: 0, ox: 0, afro: 0, chew: 0, hot: 0, emo: null, fireT: 0, giant: 0, helium: 0, magT: 0, seedT: 0, stamp: 0, cartO: null, hat: null, hatT: 0, hatN: 0, roarN: 0, gs: 1, view: 'side', arm: 0, armF: 0, head: 0, tn: 0, sn: 0, tf: 0, sf: 0, tilt: 0, el: 0, elF: 0, dw: 1, fc: '' };
  cam = { z: 1, x: 470, y: 600, t: 0, tz: 1 }; cut = null; mgr = null; adoor = tdoor = 0; slow = 0; amb = newAmb(); mark = aim = null;
  layout(); HOME.forEach(h => spawn(...h)); petsIn(); if (D0().robo) spawn('robo', 420, FLOOR); ev = null; evs = shuf(D0().ev).slice(0, 3).map((k, i) => [rnd(125, 150) - i * 55, k]); beams = []; found = []; ufo = null;
  Events.on(eng, 'collisionStart', e => e.pairs.forEach(collide));
  cust = null; clock = got('toke') ? 195 : 180; pay = 0; hid = D0().mode === 'kabu' ? 5 : 0; $('unit').textContent = PL().unit; $('hic').src = `img/i_${D0().mode === 'kabu' ? 'office' : 'boom'}.webp`; $('tlab').textContent = '閉店まで'; custN = 0; settle = 0; lastRestock = 0; stats = { n: 0, ok: 0, combo: 0 }; chN = 0; chT = 0; odRun = 0; odT = .4; specT = 4; $('chain').className = ''; best = []; ring = []; ringT = 0; raw = null; rawL = [];
  fillQueue();
  news = null; newsN = 0; kusuT = 0; les = null; lesFin = 0; coach(''); if (!day && !learned()) { les = { n: 0, t: 0, idle: 0, left: 120, used: [], bad: 0, tg: null }; queue = queue.filter(q => !LES.some(l => l[0] === q)); }
  $('pay').textContent = yen(0); setHid();
}

/* ---------- 注文 ---------- */
const ORDER = {
  pay: { s: 'お会計\nお願いします', ok: 'お釣りは来た', need: ['register'], tip: 'レジを叩いてみよう' },
  bento: { s: 'お弁当\n温めてください', ok: '確かに温かい', need: ['bento'] },
  coffee: { s: 'ホットコーヒー\nください', ok: 'コーヒーは浴びた', need: ['coffee'] },
  copy: { s: 'コピー1枚\nお願いします', ok: '紙は来た', need: ['copier'] },
  ice: { s: 'アイス\nひとつください', ok: 'アイスは届いた', need: ['freezer'] },
  daikon: { s: 'おでんの大根\nください', ok: '大根は来た', need: ['oden'] },
  toilet: { s: 'トイレ\n借りていいですか', ok: 'トイレには着いた', need: [] },
  cold: { s: '寒いなあ…\n暖房ないの？', ok: '体は温まった', need: [], temp: -5 },
  hot: { s: '暑い…\n涼しくして', ok: 'すっかり涼しい', need: [], any: ['ext', 'freezer'], temp: 45 },
  fire: { s: '花火\nありますか', ok: '花火は見られた', need: ['hanabi'] },
  cola: { s: 'コーラ\nください', ok: 'コーラは来た', need: ['cola'] },
  bana: { s: 'バナナ\nください', ok: 'バナナは来た', need: ['bana'] },
  kara: { s: '目が覚めるもの\nください', ok: '目は覚めた', need: [], any: ['kara', 'ener'], tip: '激辛か、原始ドリンクをぶつけよう' },
  niku: { s: '肉まん\nください', ok: '肉まんは来た', need: ['steam'] },
  age: { s: 'からあげ\nください', ok: 'からあげは来た', need: ['fry'] },
  gacha: { s: 'ガチャを\n1回お願い', ok: 'カプセルは出た', need: ['gacha'] },
  atm: { s: 'お金を\nおろしたい', ok: 'お金は降ってきた', need: ['atm'] },
  wind: { s: '髪を\n乾かしたい', ok: '髪は乾いた', need: ['fan'], tip: '扇風機を叩くと、向こう側へ暴風が吹く' },
  high: { s: '高い所の景色が\n見たい', ok: '景色は見えた', need: [], tip: '客を上へ飛ばせばいい' },
  keiko: { s: '稽古を\nつけてほしい', ok: 'いい稽古だった', need: [], who: 'riki', tip: '力士は重い。何度もぶつかろう' },
  niku3: { s: '肉まん3個\nごっつぁんです', ok: '3個ごっつぁん', need: ['steam'], who: 'riki' },
  suiton: { s: '水遁の術を\n見せてくれ', ok: 'すごい水の術だった', need: [], any: ['coffee', 'cola', 'ext'], who: 'nin', tip: '忍者は物をよける。液体や泡なら当たる' },
  banaA: { s: 'チキュウ ノ\nクダモノ クレ', ok: '地球の果物を知った', need: ['bana'], who: 'ali', tip: '宇宙人はバナナが気になるらしい' },
  boomA: { s: 'チキュウ ノ\nチカラ ヲ ミセロ', ok: '地球の力を理解した', need: [], who: 'ali', tip: '機械を3回叩けば爆発する' },
  jobutsu: { s: '成仏\nしたいのですが', ok: '無事に成仏した', need: [], who: 'gho', temp: 5, tip: '幽霊には物も手も当たらない。熱か花火なら…' },
  charge: { s: 'ジュウデン\nサセテ クダサイ', ok: '充電は終わった', need: [], who: 'rob', tip: '近くで感電するか、レンジを叩こう' },
  rich: { s: 'この店で一番\nすごい物を', ok: 'すごい物は見た', need: [], who: 'ric', pay: 3, tip: 'ひどさ×20で満足。給料は3倍' },
  soft: { s: 'ソフトクリーム\nください', ok: 'ソフトは角になった', need: ['soft'], get: ['softc'] },
  kuji: { s: 'くじを\n1回お願い', ok: 'くじは引けた。束で', need: ['kuji'], get: ['ken'] },
  neko: { s: 'ここに猫が\nいると聞いて', ok: '猫は来た。顔に', need: [], get: ['neko'], tip: '猫をつかんで、客へ投げよう' },
  s_fish: { s: '生きのいい魚\nください', ok: '生きはよかった', need: ['sakana'], ic: 'fish', get: ['fish'] },
  s_wien: { s: 'ウインナー\n試食したい', ok: '試食はできた', need: ['shoku'], ic: 'wien', get: ['wien'] },
  s_egg: { s: 'たまご\nください', ok: 'たまごは割れて届いた', need: ['tama'], ic: 'egg2', get: ['egg2'] },
  s_suika: { s: 'スイカ\nください', ok: 'スイカは届いた', need: ['suika'], ic: 'suika', get: ['suika', 'suik2'] },
  s_tuna: { s: 'マグロを\n1本', ok: 'マグロは直送された', need: ['tuna'], ic: 'tuna', get: ['tuna'], pay: 2 },
  s_kome: { s: 'お米\nください', ok: 'お米は降ってきた', need: ['kome'], ic: 'kome', get: ['kome'] },
  s_pay: { s: 'お会計\nお願いします', ok: 'お釣りは飛んできた', need: ['register'], ic: 'coin', get: ['coin', 'rec'] },
  s_cola: { s: 'コーラ\nください', ok: 'コーラは開いていた', need: ['cola'], ic: 'cola', get: ['cola'] },
  s_ice: { s: 'アイス\nください', ok: 'アイスは刺さった', need: ['freezer'], ic: 'ice', get: ['ice'] },
  s_cart: { s: 'カートは\nどこですか', ok: 'カートは突っこんできた', need: ['cart'], ic: 'cart', get: ['cart'] },
  s_yasai: { s: 'ネギ\nください', ok: 'ネギは刺さった', need: ['yasai'], ic: 'negi', get: ['negi'] },
  s_kyabe: { s: 'キャベツ\nください', ok: 'キャベツは頭に届いた', need: ['yasai'], ic: 'kyabe', get: ['kyabe'] },
  o_nomi: { s: '何か飲み物\nください', ok: '飲み物は命中した', need: ['jihan'], get: ['cola'] },
  o_yosan: { s: '予算を\n出してくれ', ok: '予算は飛んできた', need: ['kinko'], get: ['kin', 'bill'] },
  o_hanko: { s: 'ここにハンコ\nください', ok: '承認された。顔が', need: ['hanko'], tip: 'ハンコを投げれば、何でも承認できる' },
  o_tel: { s: '電話に\n出てくれ', ok: '電話で大型契約が取れた', need: ['tel'], tip: '電話も叩けば何とかなる' },
  o_shred: { s: 'この書類を\n処分して', ok: '書類は消えた', need: [], any: ['shred', 'shorui'] },
  o_pc: { s: 'パソコンが\n重いんだけど', ok: '確かに軽くなった', need: ['pc'], tip: '爆発させるか、投げてみよう' },
  o_mail: { s: 'メールを\n送って', ok: 'メールは届いた。物理で', need: ['pc'], get: ['mail'], tip: 'パソコンを噛むと、メールがあふれる' },
  o_kata: { s: '肩が\nこったなあ', ok: '肩はほぐれた', need: [], tip: 'こするか、叩くか' },
  o_nemui: { s: 'ねむい…\n起こして…', ok: '完全に目が覚めた', need: [], who: 'tetsu' },
  o_meet: { s: '会議を\n盛り上げて', ok: '会議は盛り上がった', need: [], tip: '違うやらかしを4種類見せよう' },
  o_tea: { s: 'お茶\nください', ok: 'お茶は浴びた', need: [], any: ['water', 'coffee'] },
  o_cool: { s: 'クールビズで\nたのむ', ok: 'とても涼しい', need: ['water'], temp: 45 },
  o_spy: { s: '（コソコソ…）\nただの社員です', ok: '産業スパイを撃退した', need: [], any: ['water', 'coffee'], who: 'nin', tip: '物はよけられる。水なら当たる' },
  o_ai: { s: 'アナタ ノ シゴト\nウバイ マス', ok: 'AIも仕事をあきらめた', need: [], who: 'rob', tip: '水でショートさせるか、叩いて止めよう' },
  o_deal: { s: '御社の強みを\n見せてください', ok: '契約は成立した', need: [], who: 'sha', pay: 3, tip: '株価を30まで上げれば契約成立。給料3倍' },
  y_furo: { s: 'ひとっ風呂\n浴びたい', ok: 'いい湯だった。服のまま', need: ['yubune'], tip: '湯をためて、客をつからせよう' },
  y_egg: { s: '温泉たまご\nください', ok: '温泉たまごは飛んできた', need: ['onta'], get: ['egg'] },
  y_milk: { s: '湯上がりに\n牛乳を', ok: '牛乳は浴びた。腰に手を当てて', need: ['gyunyu'], get: ['gyunyu'], tip: '牛乳を投げるか、こすって噴き出させよう' },
  y_makura: { s: '枕が\n合わなくて', ok: '枕は顔に合った', need: ['makura'], get: ['makura'], tip: '枕を投げよう。人ちがいは投げ返される' },
  y_shizu: { s: 'お客様\nお静かに', ok: 'カコーンで静まった', need: ['shishi'], who: 'okami', tip: 'ししおどしを叩けば、しんとする' },
  y_pin: { s: '卓球の\n相手をして', ok: '球を6つ、体で受けた', need: ['takkyu'], tip: '卓球台を叩いて、球を6つ当てよう' },
  y_kara: { s: '一曲\n歌いたい', ok: '機械のほうが歌った', need: ['karaoke'] },
  y_saru: { s: 'ウキッ\n（甘い物）', ok: 'サルは満足した', need: [], any: ['bana', 'steam'], get: ['bana', 'manju', 'peel'], who: 'saru', ic: 'bana', tip: 'バナナか、まんじゅうを投げよう' },
  y_zen: { s: '夕食は\nまだですか', ok: '夕食は空から来た', need: ['zen'], get: ['zen', 'manju', 'fish'], tip: 'お膳を投げるか、叩いてひっくり返そう' },
  y_nagare: { s: '流れるプールは\nありますか', ok: '流れた。客が', need: ['yubune'], pay: 2, tip: '檜風呂を叩き、湯を満タンに。給料2倍' },
  y_manju: { s: 'おまんじゅう\nください', ok: 'まんじゅうは顔に届いた', need: ['steam'], get: ['manju'] },
  y_senaka: { s: '背中を\n流してほしい', ok: '背中は流れた。全身も', need: ['yubune'], tip: '客をこするか、檜風呂を叩こう' },
  y_oke: { s: '湯おけは\nどこですか', ok: '湯おけは頭にある', need: ['oke'], get: ['oke'], tip: '湯おけを投げよう' },
  y_omo: { s: 'お客様が\n退屈そうで…', ok: 'おもてなしは伝わった', need: [], who: 'okami', tip: '違うやらかしを4種類見せよう' },
  k_ni: { s: '荷物が\n出てこない', ok: '荷物は届いた。正面から', need: ['suit'], get: ['suit', 'suity'], tip: 'スーツケースを投げよう' },
  k_kin: { s: '金属は\n持ってません', ok: '全員鳴った', need: ['kanchi'], tip: '金属探知機を叩いてみよう' },
  k_hone: { s: '体の中が\n心配で', ok: '骨まで健康だった', need: ['xray'], tip: '手荷物検査機を叩けば、骨まで見える' },
  k_gyaku: { s: '逆です！\nそっちじゃない', ok: '向きは直った。速さは別', need: ['panel'], tip: '操作盤を叩けば、逆に回る' },
  k_omo: { s: '荷物が\n重すぎて…', ok: '軽くなった。本人が', need: ['hakari'], tip: '重量計を叩いて、客を飛ばそう' },
  k_meshi: { s: '機内食は\nまだですか', ok: '機内食は飛んできた', need: ['kinai'], get: ['kinai', 'wien', 'egg'], tip: '機内食を投げるか、叩いて離陸させよう' },
  k_mokei: { s: 'お土産の\n飛行機を', ok: '着陸した。顔に', need: ['mokei'], get: ['mokei'], tip: '模型を投げるか、叩いて飛ばそう' },
  k_stamp: { s: '入国の\nスタンプを', ok: '入国できた。顔パスで', need: ['hanko'], get: ['hanko'], tip: 'ハンコを投げよう' },
  k_mai: { s: 'ここは\nどこですか', ok: 'どこかへは着いた', need: [], who: 'kanko', ic: 'f_kanko', tip: 'どこでもいい。飛ばしてあげよう' },
  k_isogu: { s: '乗り遅れる！\n急いで！', ok: '荷物として間に合った', need: [], pay: 2, tip: 'ベルトを速くして客を流そう。給料2倍' },
  k_tobu: { s: 'そろそろ\n離陸したい', ok: '離陸した。体だけ', need: [], who: 'kicho', ic: 'mokei', tip: '客をつかんで、高く投げよう' },
  k_hoan: { s: '怪しい物は\nありませんか', ok: '全部怪しかった', need: [], who: 'hoan', ic: 'f_hoan', tip: '違うやらかしを4種類見せよう' },
  k_pan: { s: '替えの\nパンツを…', ok: 'パンツは届いた。顔に', need: ['suit'], get: ['pants'], tip: 'スーツケースを叩けば、出てくる' },
  k_kaze: { s: '風を\n感じたい', ok: '風になった', need: ['engine'], tip: 'エンジンを叩けば、風が吹く' },
  u_fuwa: { s: '体を軽く\nしたいのよ', ok: '重さはゼロ。悩みはそのまま', need: ['sosa'], tip: '重力装置を叩けば、浮く' },
  u_ochi: { s: '地に足を\nつけたい', ok: '足は着いた。顔も', need: ['sosa'], ic: 'sosa', tip: '浮かせてから、もう一度叩こう' },
  u_soto: { s: '外の空気が\n吸いたい', ok: '外に空気は無かった', need: [], ic: 'ana', tip: '機械を3回叩いて、壁に穴をあけよう' },
  u_ana: { s: '壁に穴が\nあいてます！', ok: '穴はふさがった。材料は聞かないで', need: [], pay: 2, ic: 'tape', tip: '大きい物か客を、穴に投げて詰めよう' },
  u_sanso: { s: '息が\n苦しい', ok: '酸素は届いた。ボンベごと', need: ['sanso'], get: ['sanso'], tip: '酸素ボンベを投げよう' },
  u_shoku: { s: '宇宙食を\nください', ok: '宇宙食は飛んできた', need: ['pouch'], get: ['pouch', 'wien', 'egg'], tip: '宇宙食を投げるか、叩いて散らそう' },
  u_helm: { s: 'ヘルメットを\n忘れました', ok: '頭は守られた。頭で', need: ['helm'], get: ['helm'], tip: 'ヘルメットを投げよう' },
  u_ishi: { s: '月の石を\n見たい', ok: '月は見えた。星も見えた', need: ['tsuki'], get: ['tsuki'], tip: '月の石を投げよう' },
  u_ueki: { s: '植物は\n育ちましたか', ok: '育った。育ちすぎた', need: ['ueki'], tip: '実験の植物を叩いてみよう' },
  u_tsushin: { s: '地球と\n話したい', ok: 'つながった。地球ではない所に', need: ['antena'], tip: '通信機を叩けば、どこかにつながる' },
  u_arm: { s: '船外作業を\nお願いします', ok: '作業は済んだ。客が動いた', need: ['robarm'], tip: 'ロボットアームを叩いてみよう' },
  u_toi: { s: 'シャワーは\nどこですか', ok: '水は浴びた。出どころは聞かないで', need: ['utoi'], tip: '宇宙トイレを叩けば、水が出る' },
  u_ijo: { s: '異常は\nないな？', ok: '異常しか無かった', need: [], who: 'sencho', ic: 'f_sencho', tip: '違うやらかしを4種類見せよう' },
  u_kaeru: { s: '早く地球に\n帰りたい', ok: '出発はした', need: [], who: 'uchu', ic: 'f_uchu', tip: '客をつかんで、高く投げよう' },
  u_jikken: { s: '重力の実験を\n3回ほど', ok: 'りんごより客が落ちた', need: ['sosa'], who: 'hakase', ic: 'f_hakase', tip: '重力を3回切りかえよう' },
  u_ali: { s: 'イエ ニ\nデンワ シタイ', ok: '家は、すぐ上にいた', need: ['antena'], who: 'ali', tip: '通信機を叩こう' },
  rob: { s: '動くな！\n金を出せ！', ok: 'お金は出した', need: ['register'], rob: 1 }
};
// しばらく手が止まった時だけ出す助言。ここにない注文は tip か「〇〇を叩こう」で済ませる
const AID = { k_kin: '金属探知機を叩こう', y_egg: '温泉たまごを叩こう', y_makura: '枕を投げよう', y_kara: 'カラオケを叩こう', y_manju: '蒸し器を叩こう', y_saru: 'バナナか、まんじゅうを当てよう', bento: '弁当をこすって温めてから、投げよう', coffee: 'コーヒーマシンを2、3回叩こう', toilet: '客をつかんで、左のトイレへ投げよう', cold: '客をこするか、火の近くへ', hot: '消火器か冷凍庫を叩いて冷やそう', fire: '花火をこすろう。投げてもいい', cola: 'コーラを投げよう', bana: 'バナナを投げよう', rich: '何でもいい。ひどさを20にしよう', niku3: '蒸し器を何度も叩こう', s_suika: 'スイカを投げよう', s_tuna: 'マグロを叩けば、床をすべっていく', s_kome: '米袋を叩こう', s_cola: 'コーラを投げよう', s_cart: 'カートを叩こう', o_shred: 'シュレッダーを叩くか、書類を噛もう', o_nemui: '叩くか、大声で吠えよう', o_tea: '水かコーヒーのマシンを叩こう', o_cool: 'ウォーターサーバーを何度か叩こう', rob: 'レジを叩いて金を渡すか、4回叩いて倒そう' };
const aidOf = od => AID[od.id] || od.tip || (od.need[0] && `${DEF[od.need[0]].n}を叩こう`) || ''; for (const k in ORDER) ORDER[k].id = k;
const CNAME = { sencho: '前の船長', uchu: '宇宙飛行士', hakase: '博士', kicho: '機長', hoan: '保安検査員', kanko: '観光客', okami: '女将', saru: 'サル', yukata: '浴衣の客', goto: '強盗', riki: '力士', nin: '忍者', ali: '宇宙人', gho: '幽霊', rob: 'ロボット', ric: '大富豪', bucho: '部長', sha: '社長', tetsu: '徹夜の社員', ol: '社員', perm: 'お客さん' };
function makeCust(id, who, hx, x0) {
  const od = ORDER[id], gho = who === 'gho';
  const b = Bodies.rectangle(x0, FLOOR - 140, 84, 280, { friction: .5, frictionAir: .008, restitution: .25, density: who === 'riki' ? .0034 : .0011, chamfer: { radius: 34 }, collisionFilter: { category: 4, mask: gho ? 1 : 1 | 2 | 8 } });
  const pt = spec === ENDLESS ? Math.max(2.5, 36 * .96 ** stats.n) : D0().mode === 'crowd' ? 48 + Math.max(0, wave.n - 3) * 8 : D0().mode ? 34 : [40, 37, 35, 34, 33, 32, 31][day] || 34, c0 = got('ame') ? 6 : 0, c = { cust: 1, d: { n: CNAME[who] || '客', w: 84, h: 280 }, b, I: b.inertia, who, id, od, hx, st: 'enter', temp: od.temp ?? 20, pat: pt + c0, max: pt + c0, coffee: 0, colaN: 0, mizuN: 0, coins: 0, ko: 0, shock: 0, soot: 0, cool: 0, burn: 0, bob: rnd(3), foamN: 0, soupN: 0, wind: 0, gas: 0, dodge: 0, got: 0, gs: 1, gsT: 1, fireT: 0, settle: 0, zura: who === 'bucho' };
  b.o = c; (stats.who ||= new Set()).add(who); Body.setInertia(b, Infinity); Composite.add(eng.world, b); objs.push(c); line.push(c); cust = cust && line.includes(cust) ? cust : c; stats.n++; refill(od); return c;
}
function arrive() { spec === DAILY ? seeded(today.no * 97 + custN + 1, arriveIn) : arriveIn(); }
function arriveIn() {
  const M = D0().mode; if (line.length || fin || clock <= 0) return; if (spec === ENDLESS && enShift()) return; if (M !== 'kabu') hid = 0; seen = {}; log = []; setHid(); later(0, () => sfx.door()); mgr = null; lastDone = -9;
  if (M === 'crowd') { // 行列
    const k = D0().waves[custN++ % D0().waves.length], sale = k === 'sale', n = sale ? 5 : k, has = q => HOME.some(h => h[0] === q), can = shuf(Object.keys(ORDER).filter(q => q.startsWith('s_') && ORDER[q].need.every(has))), step = n > 4 ? 72 : n > 3 ? 84 : 104, x1 = 838 - step * (n - 1), ppl = shuf(PL().who);
    wave = { n, ok: 0, gain: 0, sale };
    for (let i = 0; i < n; i++) { const id = sale ? 's_egg' : can[i % can.length]; const who = sale ? (i % 2 ? 'baba' : 'perm') : id === 's_tuna' ? 'ric' : id === 's_kome' && rnd() < .5 ? 'riki' : id === 's_fish' && rnd() < .3 ? 'nin' : ppl[i % ppl.length]; const c = makeCust(id, who, x1 + i * step, 1010 + i * 100); if (who === 'perm' && !sale && rnd() < .5) later(2 + i * .3, () => { if (line.includes(c) && !c.won) pop('その服どこの？', c.b.position.x, c.b.position.y - 200, '#ffe0f4', 38); }); }
    if (sale) { sfx.bell(); hint('特売だ！ 全員たまご狙い'); pop('特売！', 560, 330, '#ffcf33', 74); later(1.2, () => crime('sale', 560, 420)); } else hint(custN === 1 ? '行列だ！ 後の客ほど高く売れる' : `${n}人の行列`); later(3.5, () => { if (custN === 1 && dayNo(day) === 1) { const s = '売り場を叩けば、中身が客へ飛んでいく'; hint(s); later(4, () => { if ($('hint').textContent === s) hint(''); }); } else hint(''); }); return;
  }
  const id = les ? LES[les.n][0] : queue[custN++ % queue.length], od = ORDER[id], who = od.who || (od.rob ? 'goto' : PL().who[(les ? les.n : custN - 1) % PL().who.length]); { const c = makeCust(id, who, 750, 1010); if (!les && !D0().mode && stats.met && stats.met.includes(who) && rnd() < .5) later(1.7, () => { if (line.includes(c) && !c.won) pop(pick(['また来ました', '今日は何が飛ぶの？', '前回は燃えました', '傘、返しに来ました']), clamp(c.b.position.x, 240, 700), c.b.position.y - 330, '#ffe0f4', 36); }); (stats.met ||= []).push(who); }
  if (les) { les.t = les.idle = 0; les.used = []; les.bad = 0; tut = 1; hint(''); return; }
  const brief = (s, n) => { hint(s); later(n, () => { if ($('hint').textContent === s) hint(!cust || cust.won || !cust.od.tip ? '' : cust.od.tip); }); };
  if (custN === 1 && !day) tut = 1; if (lesFin) { lesFin = 0; brief('練習おわり。ここから本番', 3); } else if (custN === 1 && D0().mode === 'kabu' && dayNo(day) === 1) brief('やらかすと株価が上がる。高いうちに、かなえよう', 4.5); else if (custN === 1 && ucOn() && dayNo(day) === 1) brief('長く浮かせるほど高給料。叩けば落ちる', 5); else if (custN === 1 && kuOn() && dayNo(day) === 1) brief('叩くほどベルトが速い。速いほど高給料', 5); else if (custN === 1 && yuOn() && dayNo(day) === 1) brief('叩くほど湯がたまる。深いほど高給料', 5); else if (od.tip && who !== 'goto') hint(od.tip); else if (od.rob) hint('強盗だ！ 金を渡すか、倒すか'); else if (custN === 2) brief('注文がかなう前に、いろいろやらかすと高給料', 5); else if (custN === 3 && (!D0().mode || yuOn() || kuOn() || ucOn())) brief('ひどさ×15、×30、×50で給料アップ', 5); else hint('');
}
/* ---------- 練習（初日の最初の3人） ---------- */
const LES = [['pay', 'お釣りは飛ぶもの。合格'], ['cola', '投げれば届く。合格'], ['bento', 'ひどいほど高給料。合格']];
let les = null, lesFin = 0; const NEED = 8, learned = () => { try { return localStorage.getItem('genshi-tut') === '1'; } catch { return false; } };
const lesHold = () => !!les && les.left > 0 && hid < 30; // 練習中は時計と客の我慢を止める（稼ぎすぎと放置の分は進める）
function coach(s, tg, praise) { // 案内の文と、指し示す相手 { v: 技 } { o: 物 } { h: ひどさ }
  const v = tg && tg.v; for (const q in VERB) $('v-' + q).classList.toggle('tip', q === v); $('hbox').classList.toggle('tip', !!(tg && tg.h)); if (les) les.tg = tg || null;
  const c = $('coach'); c.classList.toggle('on', !!s); if (!s) return; s = s.replace(/\|/g, '\u200b'); if ($('ctext').textContent !== s) { $('ctext').textContent = s; c.classList.remove('new'); void c.offsetWidth; c.classList.add('new'); }
  c.classList.toggle('good', !!praise); $('cnum').textContent = `練習 ${les.n + 1}/${LES.length}`;
}
function lesEnd(skip) { // 終わったら次からは出さない
  coach(''); les = null; $('tlab').textContent = '閉店まで'; try { localStorage.setItem('genshi-tut', '1'); } catch { } if (skip) { if (cust && !cust.won) hint(aidOf(cust.od)); } else lesFin = 1; odShow(); odCard(5);
}
const nearest = (k, f) => objs.filter(o => o.kind === k && !o.dead && (!f || f(o))).sort((a, b) => Math.abs(a.b.position.x - me.x) - Math.abs(b.b.position.x - me.x))[0];
function lesStep(dt) {
  if (!les) return; if (!run || fin) { coach(''); return; } if (lesHold()) les.left -= dt; $('tlab').textContent = lesHold() ? '練習中' : clock > 0 ? '閉店まで' : '残業中';
  const c = line.find(q => q.id === LES[les.n][0]); if (!c) { coach(''); return; }
  if (c.won) { coach(c.st === 'leave' || $('rcpt').classList.contains('on') ? '' : LES[les.n][1], null, 1); return; }
  if (c.st === 'enter' || c.st === 'leave' || $('rcpt').classList.contains('on') || t < (les.fly || 0)) { coach(''); return; } les.t += dt;
  const use = (v, o, a, b) => verb !== v ? coach(a, { v }) : coach(b, { o });
  if (les.n === 0) return use('hit', nearest('register'), '下から|「叩く」を選ぼう', 'レジを叩いてみよう');
  if (les.n === 2 && hid >= NEED) les.bad = 1;
  if (les.n === 2 && !les.bad) { const w = ['bite', 'hit', 'roar'].find(v => !les.used.includes(v)) || 'hit'; return coach(`弁当は後まわし。|噛む、叩く、吠える。|先に「ひどさ」を${NEED}へ`, les.t > 7 && les.idle > 5 ? verb !== w ? { v: w } : { o: nearest(w === 'bite' ? 'microwave' : 'freezer') } : { h: 1 }); }
  const o = me.hold, warm = q => q.temp > 52 && !q.char;
  if (o) { if (o === c) coach('客は投げても帰らない。|好きな所へどうぞ'); else if (les.n === 2 && !(o.kind === 'bento' && warm(o))) coach(o.kind === 'bento' ? 'まだ冷たい。|いったん投げて、|こすろう' : 'それじゃない。|いったん投げよう', { o: c }); else coach('客を押して投げよう。|押したまま動かすと|狙える', { o: c }); return; }
  if (les.n === 1) return use('toss', nearest('cola'), '「投げる」に|切りかえよう', 'コーラを押して、つかもう');
  const hot = nearest('bento', warm); if (hot) return use('toss', hot, '温まった。|「投げる」に|切りかえよう', '温かい弁当を押して、|つかもう');
  use('rub', nearest('bento', q => !q.char && !(q.burn > 0)), 'では弁当を。|「こする」を選ぼう', '弁当を1回こすって、|温めよう');
}
function aidStep(dt) { // 手が止まっている時だけ助言する。一度かなえた注文は長めに待つ
  if (!run || les || fin) return; const c = line.find(q => !q.won && q.st !== 'leave' && q.st !== 'enter'); if (!c || $('hint').style.opacity === '1' || me.hold) { if (c) c.aidT = 0; return; }
  if ((c.aidT = (c.aidT || 0) + dt) > (ZU.has('o:' + c.id) ? 15 : 8)) { c.aidT = 0; const s = aidOf(c.od); if (s) { hint(s); later(6, () => { if ($('hint').textContent === s) hint(''); }); } }
}
function refill(od) { if (od.id === 'neko' && !objs.some(o => o.kind === 'neko')) { spawn('neko', rnd(200, 480), -60); sfx.nya(); } const no = k => !objs.some(o => o.kind === k && !o.char && o.b.position.x > 0 && o.b.position.x < 930); od.need.forEach(k => { if (no(k)) restock(k); }); if (od.any) { const c = od.any.filter(k => HOME.some(h => h[0] === k)); if (c.length && c.every(no)) restock(c[0]); } }
function restock(k) { const h = HOME.find(q => q[0] === k) || [k, 340]; const o = spawn(k, h[1] + rnd(-15, 15), -60); pop('店長が補充', h[1], 140, '#fff', 34); return o; }
function done(msg) {
  if (!cust || cust.won || cust.settle > 0) return; cust.won = msg || cust.od.ok; cust.settle = D0().mode === 'crowd' ? 1.1 : 1.5; if (D0().mode === 'crowd') { if (t - lastDone < 1.8) { const x = cust.b.position.x, y = cust.b.position.y - 260; later(.05, () => crime('matome', x, y)); } lastDone = t; } sfx.ok(); stopFor(.09); buzz([18, 40, 30]); cust.shock = Math.max(cust.shock, .8); cust.burst = 0; me.wantDance = 1; punch(cust.b.position.x, cust.b.position.y, 1.15, .7); praise(cust);
  for (let i = 0; i < 26; i++) P(cust.b.position.x, cust.b.position.y - 120, rnd(-11, 11), rnd(-16, -4), 'conf:' + pick(['#ffcf33', '#e5484d', '#3aa76a', '#3e9ee5', '#ff8ad1']), 1.7, rnd(7, 12));
  if (cust.inToilet) { cust.suck = 0; later(.5, () => { sfx.hit(); shake = 9; }); later(.7, () => sfx.flush()); }
  pop('注文達成！', clamp(cust.b.position.x, 200, 740), clamp(cust.b.position.y - 200, 200, 700), '#ffcf33', D0().mode === 'crowd' ? 44 : 62);
  $('hint').style.opacity = 0; tut = 0; if (les && cust.id === LES[les.n][0]) cust.les = 1;
}
function receipt(title, rows, n, gain, tip) {
  const r = $('rcpt'); r.textContent = ''; const add = (tag, a, b, cl) => { const e = document.createElement(tag); if (cl) e.className = cl; const z = tag === 'p' && !cl && Object.keys(CRIME).find(q => CRIME[q][0] === a); if (z) e.append(zImg('c:' + z)); e.append(a); if (b) { const s = document.createElement('span'); s.textContent = b; e.append(s); } r.append(e); };
  add('h2', title); (rows.length ? rows : [['普通の接客', 0]]).sort((a, b) => b[1] - a[1]).slice(0, tip && tip.length > 1 ? 5 : 6).forEach(([k, v]) => add('p', k, '+' + v)); for (const q of tip || []) add('p', q[0], q[1], 'x'); add('p', '×' + n, yen(gain), 't');
  r.classList.add('on'); later(3, () => r.classList.remove('on')); sfx.pay();
}
// 給料のしくみ: ひどさが大きいほど倍率が上がり、客を怒らせずに続けるほど上乗せが増える
const TIER = [1, 1.2, 1.5, 2], tierOf = n => LV().filter(q => n >= q).length;
const KEEP = .6; // オフィス: 契約のたびに株価は少し落ち着く
function finish() { // 余罪まで数えてから精算
  const c = cust, M = D0().mode, n = Math.max(1, hid), mul = c.od.pay || 1, tier = M === 'kabu' ? 1 : TIER[tierOf(n)], deep = yuOn() ? yuMul() : kuOn() ? kuMul() : ucOn() ? ucMul() : 1, combo = M === 'crowd' ? 0 : Math.min(10, stats.combo++), gain = Math.round((M === 'kabu' ? 200 : 150) * n * mul * tier * deep * (1 + combo * .05) / 10) * 10; zukan('o:' + c.id); zCount('o:' + c.id); pay += gain; stats.ok++; $('pay').textContent = yen(pay); c.face = 'daze'; later(.6, () => leave(c)); coinsUp(c.b.position.x, c.b.position.y - 60, Math.min(16, 5 + (n >> 1)));
  if (M === 'crowd') { wave.ok++; wave.gain += gain; pop(yen(gain), c.b.position.x, c.b.position.y - 190, '#8dffb0', 46); sfx.pay(); if (wave.ok === 1 || hid > wave.top) wave.top = hid; if (!line.some(q => q !== c && !q.won && q.st !== 'leave')) saveClip(n, `${wave.n}人の行列をさばいた`); return; }
  receipt(c.won, log, n, gain, [mul > 1 && [c.who === 'sha' ? '大口契約' : c.id === 'y_nagare' ? 'プール代' : c.id === 'k_isogu' ? '特急料金' : c.id === 'u_ana' ? '修理代' : '大富豪のチップ', `${mul}倍`], deep > 1 && [ucOn() ? '浮遊ボーナス' : kuOn() ? 'ベルトボーナス' : '湯かさボーナス', `${deep}倍`], tier > 1 && ['大惨事ボーナス', `${tier}倍`], combo && [`${combo + 1}人連続で達成`, `+${combo * 5}%`]].filter(Boolean));
  if (M === 'kabu') later(.7, () => { hid = Math.max(5, Math.round(hid * KEEP)); setHid(); }); saveClip(n, c.won);
}
function leave(c) { // 帰り方いろいろ
  if (c.st === 'leave') return; c.b.collisionFilter.mask = 1; if (me.hold === c) dropHold(); if (me.hat === c) offHat(); c.st = 'leave'; c.lt = 0; if (c.inToilet) { gone(c); return; }
  c.how = c.lost ? 'stomp' : hid >= 18 ? 'fly' : hid >= 9 ? 'dizzy' : pick(['skip', 'wave']); if (!c.lost && c.who === 'ali') { c.how = 'ufo'; ufo = { x: 1100, y: -300, t: 0 }; sfx.ufo(); c.loot = objs.filter(o => o.d.m && !o.dead && o !== me.hold).sort(() => rnd() - .5)[0]; }
  if (!c.lost && c.who === 'gho') { c.how = 'ascend'; sfx.bless(); }
  if (c.how === 'fly') sfx.whiz(); if (['fly', 'ufo', 'ascend'].includes(c.how)) Body.setStatic(c.b, true);
}
function gone(c) { if (me.hold === c) me.hold = null; if (me.hat === c) me.hat = null; Composite.remove(eng.world, c.b); const i = objs.indexOf(c); if (i >= 0) objs.splice(i, 1); const j = line.indexOf(c); if (j >= 0) line.splice(j, 1); if (cust === c) cust = line[0] || null; if (les && c.les) { if (++les.n >= LES.length) lesEnd(); } if (!line.length) { if (wave && wave.ok) { const all = wave.ok === wave.n, b = all ? Math.round(wave.gain * .02) * 10 : 0; if (b) { pay += b; $('pay').textContent = yen(pay); } if (all) { kusuT = t + 4.6; sfx.twinkle(); for (let i = 0; i < 46; i++) P(620, 215, rnd(-9, 9), rnd(-7, 3), 'conf:' + pick(['#ffcf33', '#e5484d', '#3aa76a', '#3e9ee5', '#ff8ad1']), 2.4, rnd(7, 12)); } receipt(`${wave.ok}人をさばいた`, log, Math.max(1, wave.top), wave.gain + b, b ? [['全員達成ボーナス', '+20%']] : []); } wave = null; if (run && !fin) later(.7, () => { if (run && !line.length && !fin) arrive(); }); } }

// [名前, ひどさ, 図鑑のヒント]
const CRIME = {
  smash: ['器物破損', 1, '機械を叩くと…'], wild: ['機械が暴走', 2, '機械を噛むと…'], boom: ['店内で爆発', 4, '機械を叩きすぎると…'], fire: ['商品が炎上', 3, '弁当を2回こする'], hitc: ['客に命中', 2, '何かを客へ投げる'], tossc: ['客を投げた', 4, '客も投げられる'], bitec: ['客をかじった', 4, '客を噛む'], rubc: ['客をこすった', 2, '客をこする'], punch: ['客を叩いた', 3, '客を叩く'], eat: ['つまみ食い', 2, '食べ物を噛む'],
  foam: ['消火器を噴射', 2, '消火器を叩く'], hana: ['店内で花火', 4, '花火をこする'], money: ['お金をまいた', 1, 'レジを叩く'], paper: ['用紙をまいた', 1, 'コピー機を叩く'], cola: ['コーラ噴射', 2, 'コーラをこする'], self: ['自分も吹っ飛ぶ', 3, '爆発のそばにいる'], chain: ['連鎖事故', 3, '機械に何かをぶつける'], tossm: ['機械を投げた', 2, '機械も投げられる'], wet: ['客がずぶぬれ', 1, '客にコーヒー'], zap: ['感電', 2, '機械を噛むと自分が…'], hot: ['手に火がつく', 2, '火おこしのしすぎ'],
  gbreath: ['火を吹いた', 4, '激辛カップ麺を噛む'], cbreath: ['客が火を吹いた', 5, '激辛カップ麺を客へ'], slipc: ['客がすべった', 3, 'バナナの皮を客の足元へ'], slipm: ['自分がすべった', 2, 'バナナの皮をふむ'], bounce: ['力士にはじかれた', 2, '力士を叩く'], quake: ['店がゆれた', 2, '力士を投げる'], gust: ['店内で暴風', 2, '扇風機を叩く'], firewind: ['火災旋風', 6, '火事と扇風機を同時に'], kawa: ['変わり身をされた', 2, '忍者に物を投げる'], mam: ['マンモス乱入', 5, '3日目に何かが来る'], ride: ['マンモスに乗った', 6, 'マンモスが来たら、手ぶらで待つ'],
  floatc: ['客が浮いた', 4, '客のそばで浮くガスを出す'], popc: ['客がしぼんで飛んだ', 5, '浮いている客を噛む'], voice: ['声が高くなった', 2, '浮くガスを噛む'], giant: ['巨大化', 3, '原始ドリンクを噛む'], genki: ['客が元気になりすぎた', 3, '原始ドリンクを客へ'], chick: ['ひよこ誕生', 2, 'カプセルを開ける'], love: ['ひよこになつかれた', 1, 'ひよこをこする'], peck: ['ひよこにつつかれた', 2, 'ひよこを噛む'], dark: ['停電中の犯行', 3, '暗いうちにやらかす'], ufo: ['機械を持ち去られた', 0, '宇宙人を満足させる'],
  hat: ['店長の誤発注', 4, '何かが大量に届く…'], neko: ['猫が入店', 2, 'ある日、猫が来る'], nekop: ['猫が商品を落とした', 2, '棚の上の猫を放っておく'], nekof: ['猫が顔に乗った', 5, '猫を客へ投げる'], nekol: ['猫になつかれた', 2, '猫をこする'], hika: ['猫に引っかかれた', 2, '猫を叩く'],
  soft: ['ソフトが飛んだ', 2, 'ソフトクリーム機を叩く'], kuji: ['くじをばらまいた', 2, 'くじ引きを叩く'], atari: ['特賞が出た', 5, 'くじ引きを叩き続ける'],
  fish: ['生魚が逃げた', 2, 'スーパーの鮮魚を叩く'], splat: ['生たまご直撃', 2, 'たまごを客へ'], suika: ['スイカ割り', 3, 'スイカを叩く'], seed: ['種マシンガン', 4, 'スイカを噛む'], curl: ['マグロでカーリング', 4, '冷凍マグロを叩く'], lick: ['舌がくっついた', 3, '冷凍マグロを噛む'], rice: ['米をぶちまけた', 2, '米袋を叩く'], pon: ['ポン菓子', 4, '米袋を2回こする'],
  cart: ['カート暴走', 2, 'カートを叩く'], crid: ['カートで突撃', 5, 'カートをこする'], robo: ['掃除ロボが激怒', 3, '掃除ロボを叩く'], matome: ['まとめて会計', 4, '続けて2人かなえる'], bowl: ['行列ボウリング', 6, '3人まとめて倒す'], sale: ['特売パニック', 2, '特売の日に働く'], yasai: ['野菜が飛んだ', 2, '青果コーナーを叩く'], carts: ['カートの大群', 4, 'スーパーで何かが押し寄せる…'],
  key: ['キーが飛び散った', 2, 'パソコンを叩く'], virus: ['メール大量送信', 3, 'パソコンを噛む'], call: ['勝手に契約', 2, '電話を叩く'], shred: ['紙吹雪', 2, 'シュレッダーを叩く'], suck: ['何でも吸いこむ', 3, 'シュレッダーを噛む'], stamp: ['勝手に承認', 3, 'ハンコをぶつける'], selfok: ['自分を承認', 2, 'ハンコを噛む'], zura: ['カツラが飛んだ', 6, '部長に衝撃を'], docs: ['書類が雪崩', 2, '書類の山を叩く'], eatdoc: ['契約書を食べた', 3, '書類の山を噛む'],
  zou: ['社長像を破壊', 4, '社長の像を叩く'], chair: ['椅子が暴走', 2, '椅子を叩く'], chrid: ['椅子で突撃', 5, '椅子をこする'], water: ['水びたし', 2, 'ウォーターサーバーを叩く'], leaf: ['観葉植物を食べた', 2, '観葉植物を噛む'], spr: ['スプリンクラー作動', 3, 'オフィスで火事'], stop: ['株価ストップ高', 5, '株価を60にする'], wreck: ['店が全壊', 10, '各職場の最終日'], mina: ['客が解体を手伝った', 4, '最終日の全壊タイム'], hiyo: ['ひよこがとどめを刺した', 6, '最終日、時間内に壊しきる'], jihan: ['自販機から噴出', 2, '自販機を叩く'], kinko: ['金庫をこじ開けた', 3, '金庫を叩く'], vrec: ['株価がV字回復', 6, '暴落している間にやらかす'],
  yubune: ['湯をぶちまけた', 2, '檜風呂を叩く'], yukasa: ['床上浸水', 3, '湯を腰までためる'], flood: ['大洪水', 8, '湯を満タンにする'], nagare: ['客が流された', 5, '満タンの時に客がいる'], dive: ['客を湯船へ投げた', 4, '客を檜風呂へ投げる'], shishi: ['カコーン', 1, 'ししおどしを叩く'], onta: ['温泉たまご発射', 2, '温泉たまごを叩く'], takkyu: ['球が止まらない', 2, '卓球台を叩く'], karaoke: ['音痴が響いた', 2, 'カラオケを叩く'], ondo: ['終わらない演歌', 4, 'カラオケを噛む'],
  massage: ['もみ飛ばした', 4, '客のそばでマッサージ椅子を叩く'], milk: ['牛乳噴射', 2, '牛乳をこする'], oke: ['湯おけがはまった', 3, '湯おけを客へ投げる'], makura: ['まくら投げ', 3, '枕を客へ投げる'], makurab: ['枕を投げ返された', 2, '枕を投げたあと、ぼんやりする'], saru: ['サルに投げ返された', 3, 'サルに合わない物を投げる'], zen: ['お膳返し', 3, 'お膳を叩く'], tanuki: ['たぬきが化けた', 2, 'たぬきの置物を叩く'], geyser: ['間欠泉', 4, '旅館の床から何かが…'],
  panel: ['ベルト逆走', 2, 'ベルト操作盤を叩く'], belt: ['ベルト加速', 3, 'ベルトを速くする'], boso: ['ベルト暴走', 8, 'ベルトを限界まで速くする'], loopc: ['客が荷物になった', 5, '客をベルトで一周させる'], loopm: ['機械が手荷物になった', 2, '機械をベルトで一周させる'], meloop: ['自分も手荷物', 4, '速いベルトの上で、ぼんやりする'], suit: ['荷物が全開', 2, 'スーツケースを叩く'], suitc: ['荷物が客に届いた', 3, 'スーツケースを客へ投げる'], kanchi: ['全員鳴った', 2, '金属探知機を叩く'], hone: ['骨まで見えた', 3, '客のそばで手荷物検査機を叩く'],
  hakari: ['重量オーバー', 4, '客のそばで重量計を叩く'], kinai: ['機内食が離陸', 3, '機内食を叩く'], mokei: ['店内で離陸', 3, '飛行機の模型を叩く'], engine: ['ジェット噴射', 4, 'エンジンを叩く'], pants: ['パンツが顔に', 3, '客にパンツを当てる'], pantsb: ['パンツを噛んだ', 2, 'パンツを噛む'], bosshu: ['没収された', 2, '保安検査員に物を投げる'], hiko: ['飛行機が館内を通過', 5, '空港の外から何かが…'],
  muju: ['重力オフ', 2, '機械を叩いて、重力を切る'], dosun: ['全部落ちた', 4, '浮かせた物を、まとめて落とす'], gmax: ['重力の戻りすぎ', 8, '限界まで浮かせておく'], ana: ['壁に穴', 4, '壁に穴をあける'], sui: ['宇宙へ紛失', 2, '物を穴から吸い出させる'], fusagu: ['応急修理', 3, '大きい物で穴をふさぐ'], fusaguc: ['客で応急修理', 6, '客で穴をふさぐ'], ucme: ['命綱なし', 5, '穴のそばで、ぼんやりする'], sanso: ['ボンベ発射', 3, '酸素ボンベを叩く'], pouch: ['宇宙食が散乱', 3, '宇宙食を叩く'], ueki: ['育ちすぎた', 3, '実験の植物を叩く'], uekib: ['植物が客を試食', 4, '育った植物に客を近づける'], antena: ['知らない星に電話', 2, '通信機を叩く'], robarm: ['アームが客を投げた', 4, 'ロボットアームを叩く'], utoi: ['宇宙トイレ逆流', 3, '宇宙トイレを叩く'], helmc: ['頭部を保護', 2, '客にヘルメットをかぶせる'], tsuki: ['月が客に落ちた', 3, '月の石を客に当てる'], tsukib: ['月をかじった', 2, '月の石を噛む'], inseki: ['隕石が入店', 5, '宇宙の外から何かが…'],
  roar: ['店内で絶叫', 2, '吠える'], roarc: ['客が逃げまどう', 3, '客に向かって吠える'], talk: ['マンモスを追い返した', 6, 'マンモスに吠える'], wear: ['商品をかぶった', 2, 'かぶる'], beam: ['目からビーム', 4, 'レンジをかぶる'], copter: ['頭で空を飛んだ', 4, '扇風機をかぶる'], kata: ['客を肩車', 3, '客をかぶる'], hathana: ['頭から花火', 4, '花火をかぶる'],
  storm: ['店内で嵐', 5, '雨乞いをする'], bolt: ['客に落雷', 4, '雨乞い中、客に…'],
  oil: ['油が飛び散った', 2, 'フライヤーを叩く'], magnet: ['全部くっついた', 3, '磁石を叩く'], human: ['人間磁石', 4, '磁石を噛む'], pcust: ['人間花火', 6, '飛んでいる客に花火'], strike: ['客で機械をなぎ倒す', 4, '客を機械へ投げる'], bill: ['お札をまいた', 2, 'ATMを叩く'], alarm: ['警報が鳴った', 3, 'ATMを噛む'], laser: ['ロボがビームを撃った', 5, 'ロボットを充電する'], short: ['水でショート', 3, 'ロボットに液体'], pass: ['幽霊に空振り', 1, '幽霊にさわろうとする']
};
// 図鑑の絵。「主役 右下の印」の順。f_は顔、i_はアイコン、それ以外は品物の絵
const ZPIC = Object.fromEntries(`smash microwave i_hit,wild microwave i_bite,boom i_boom,fire bento i_fire,hitc f_sara egg,tossc f_hai i_toss,bitec f_sara i_bite,rubc f_baba i_rub,punch f_rock i_hit,eat age i_bite,foam ext i_hit,hana hanabi i_rub,money register coin,paper copier i_paper,cola cola i_rub,self f_me i_boom,chain oden i_boom,tossm copier i_toss,wet f_sara i_water,zap f_me i_bolt,hot f_me i_fire
gbreath kara i_fire,cbreath f_hai kara,slipc f_sara peel,slipm f_me peel,bounce f_riki i_hit,quake f_riki i_toss,gust fan i_wind,firewind i_wind i_fire,kawa f_nin log,mam mam0,ride mam0 f_me,floatc f_baba heli,popc f_rock i_wind,voice heli i_bite,giant ener i_bite,genki f_hai ener,chick caps chick,love chick i_rub,peck chick i_bite,dark f_goto i_bolt,ufo ufo
mina f_riki i_ruin,hiyo chick i_ruin,hat dan i_star,neko neko,nekop nekoj cola,nekof f_sara neko,nekol neko i_rub,hika f_me nekoa,soft soft i_hit,kuji kuji i_hit,atari kuji i_star,o:neko neko
fish fish i_hit,splat f_perm egg2,suika suika i_hit,seed suik2 i_bite,curl tuna i_hit,lick tuna i_bite,rice kome i_hit,pon kome i_rub,cart cart i_hit,crid cart f_me,robo robo i_hit,matome register i_star,bowl f_perm i_star,sale i_super i_star,yasai yasai i_hit,carts cart i_star
key pc key,virus pc mail,call tel i_hit,shred shred i_paper,suck shred i_wind,stamp hanko i_toss,selfok f_me hanko,zura f_bucho zura,docs shorui i_hit,eatdoc shorui i_bite,zou zouh i_hit,chair chair i_hit,chrid chair f_me,water water i_hit,leaf plant i_bite,spr i_water i_fire,stop pc i_money,wreck i_ruin,jihan jihan i_hit,kinko kinko i_hit,vrec i_office i_star
yubune yubune i_hit,yukasa yubune i_water,flood sen i_water,nagare f_yukata i_water,dive yubune i_toss,shishi shishi i_hit,onta onta egg,takkyu takkyu tama2,karaoke karaoke i_hit,ondo karaoke i_bite,massage massage i_hit,milk gyunyu i_rub,oke f_yukata oke,makura makura i_toss,makurab f_me makura,saru f_saru i_toss,zen zen i_hit,tanuki tanuki i_hit,geyser geyser i_star
panel panel i_hit,belt panel i_wind,boso panel i_boom,loopc f_sara suit,loopm kanchi suit,meloop f_me suit,suit suito i_hit,suitc suit i_toss,kanchi kanchi i_hit,hone hone xray,hakari hakari i_hit,kinai kinai i_hit,mokei mokei i_hit,engine engine i_wind,pants f_kanko pants,pantsb pants i_bite,bosshu f_hoan i_toss,hiko hiko i_star
muju sosa i_wind,dosun sosa i_boom,gmax sosa i_star,ana ana i_boom,sui ana i_wind,fusagu tape sanso,fusaguc tape f_uchu,ucme f_me ana,sanso sanso i_wind,pouch pouch i_hit,ueki ueki2 i_hit,uekib ueki2 f_hakase,antena antena i_hit,robarm robarm i_toss,utoi utoi i_water,helmc f_uchu helm,tsuki tsuki i_toss,tsukib tsuki i_bite,inseki tsuki i_star
roar i_roar,roarc f_ol i_roar,talk mam0 i_roar,wear i_wear,beam microwave i_wear,copter fan i_wear,kata f_baba i_wear,hathana hanabi i_wear,storm i_rain,bolt f_sara i_bolt
oil fry i_hit,magnet mag i_hit,human mag i_bite,pcust f_rock hanabi,strike f_hai i_boom,bill atm i_money,alarm atm i_bite,laser f_rob i_bolt,short f_rob i_water,pass f_gho i_hit
o:toilet f_ol i_water,o:cold f_sara i_fire,o:hot f_hai i_water,o:wind fan i_wind,o:high f_baba i_wind,o:boomA f_ali i_boom,o:jobutsu f_gho i_fire,o:charge f_rob i_bolt,o:rich f_ric i_star,o:keiko f_riki i_hit,o:o_kata f_sara i_rub,o:o_nemui f_tetsu i_star,o:o_meet f_bucho i_roar,o:o_ai f_rob i_water,o:o_deal f_sha i_money,o:rob f_goto i_money,o:y_nagare sen i_star,o:y_omo f_okami i_star,o:y_senaka f_yukata i_rub,o:k_mai f_kanko i_toss,o:k_tobu f_kicho i_wind,o:k_hoan f_hoan i_star,o:k_isogu f_sara i_clock,o:u_ochi sosa i_boom,o:u_soto ana i_wind,o:u_ana tape i_toss,o:u_ijo f_sencho i_star,o:u_kaeru f_uchu i_toss,o:u_jikken f_hakase i_hit`.split(/[,\n]/).map(s => { const [k, ...v] = s.trim().split(' '); return [k[1] === ':' ? k : 'c:' + k, v]; }));
function zPic(k) { if (ZPIC[k]) return ZPIC[k]; const o = ORDER[k.slice(2)], it = o.ic || o.need[0] || (o.any || [])[0]; return o.who ? ['f_' + o.who, it] : [it]; }
function zImg(k) { const e = document.createElement('div'); e.className = 'pic'; zPic(k).forEach(n => { const i = document.createElement('img'); i.loading = 'lazy'; i.alt = ''; i.src = `img/${n}.webp`; e.append(i); }); return e; }
const zName = k => k[0] === 'c' ? CRIME[k.slice(2)][0] : ORDER[k.slice(2)].ok;
const ZSEC = [['smash', '基本のやらかし', 'i_hit'], ['gbreath', '客と店の珍事件', 'i_star'], ['fish', 'スーパーの事件', 'i_super'], ['key', 'オフィスの事件', 'i_office'], ['yubune', '温泉旅館の事件', 'i_ryokan'], ['panel', '空港の事件', 'i_airport'], ['muju', '宇宙の事件', 'i_space'], ['roar', '吠える・かぶる', 'i_roar'], ['oil', '機械と特別な客', 'i_bolt']];
// 図鑑の「目撃者の声」
const ZVOICE = {
  smash: '店長「叩けば直るのは昭和まで」',
  wild: '店長「噛んで動く機械は置いてない」',
  boom: '近所の人「ああ、今日も営業してるな」',
  fire: '客「あたため、とは言いました」',
  hitc: '客「手渡しという文化があります」',
  tossc: '客「店を出る方法は自分で選びたかった」',
  bitec: '客「味見されました。返品不可だそうです」',
  rubc: '客「温かい接客でした。摩擦で」',
  punch: '客「肩こりが治ったのが悔しい」',
  eat: '店長「棚卸しが合わない理由がわかった」',
  foam: '客「真っ白で、レジの場所がわからない」',
  hana: '近所の子「きれい。店が」',
  money: '店長「お釣りは手で返して」',
  paper: '店員「印刷は成功しています」',
  cola: '客「飲み口はどこですか」',
  self: '原始人「ウホ」（反省はしていない）',
  chain: '保険会社「1件目の途中で2件目が来ました」',
  tossm: '運送業者「うちより速い」',
  wet: '客「外は晴れていました」',
  zap: '原始人「ウホホホホホ」（通電中）',
  hot: '原始人、火の使い方を思い出しすぎる',
  gbreath: '客「辛さは伝わりました。熱でも」',
  cbreath: '客「感想は火で失礼します」',
  slipc: '客「床の印象しかない」',
  slipm: '皮を捨てたのも原始人である',
  bounce: '力士「今のは稽古に入りません」',
  quake: '気象庁「震源はコンビニです」',
  gust: '客「前髪も注文も飛びました」',
  firewind: '消防署「初めて見る書類が必要です」',
  kawa: '忍者「それは丸太でござる」',
  mam: 'マンモス「……」（牛乳を探しに来た）',
  ride: '通行人「免許は要るのかな」',
  floatc: '客「帰りは天井からでいいですか」',
  popc: '客「風船の気持ちがわかった」',
  voice: '原始人「うほ↑」',
  giant: '客「急に距離が近い。大きさで」',
  genki: '客「3日ぶんの元気が今来ました」',
  chick: 'ひよこ「ピヨ」（商品ではない）',
  love: 'ひよこは最初に見た物を親と思う。残念',
  peck: 'ひよこ「ピヨ」（苦情）',
  dark: '店長「停電中のことは見ていない。本当に」',
  ufo: '宇宙人「オミヤゲ」',
  hat: '店長「10個のつもりで100個押した」',
  neko: '猫「ニャ」（客として）',
  nekop: '猫は悪くない。棚が高いのが悪い',
  nekof: '客「前が見えませんが、幸せです」',
  nekol: '猫「……」（撫でさせてやっている）',
  hika: '猫「シャーッ」（正論）',
  soft: '客「コーンより先に顔で受け取った」',
  kuji: '客「1回と言いました」',
  atari: '店長「特賞は入れてないはずなのに」',
  fish: '鮮魚担当「活きがよすぎました」',
  splat: '客「割引より先に卵が来た」',
  suika: '海まで行かずに済む',
  seed: '客「種なしと書いてありました」',
  curl: '解説者「見事なショットです。商品です」',
  lick: '原始人「うほひ」（舌が取れない）',
  rice: '農家「一粒残らず拾ってください」',
  pon: '客「頼んだのは炊く前の米です」',
  cart: '警備員「駐車場より店内が危ない」',
  crid: '警備員「スピード違反です。店内ですが」',
  robo: '掃除ロボ「ヨゴレ ハ オマエ」',
  matome: '客「知らない人と一緒に会計された」',
  bowl: '隣の店「今日もストライクの音がする」',
  sale: 'たまごは10円。医者代は別',
  yasai: '農家「空から出荷した覚えはない」',
  carts: '店長「返却口が逆流した」',
  key: '社員「Enterが給湯室で見つかった」',
  virus: '取引先「全社に『うほ』と届きました」',
  call: '取引先「力強い返事でした。ウホと」',
  shred: '社員「祝うことは何もないのに」',
  suck: '部長「今、何か大事な物が吸われた」',
  stamp: '法務「承認印の下に床があります」',
  selfok: '人事「額に承認と押されると断れない」',
  zura: '部長「風が強いだけだ。室内だが」',
  docs: '総務「発掘調査が必要です」',
  eatdoc: '法務「契約は彼の中にあります」',
  zou: '社長「似ていなかったから構わない」',
  chair: '社員「会議より先に椅子が出て行った」',
  chrid: '社員「廊下を走らないで。座って走るのも」',
  water: '社員「水分補給のしすぎです」',
  leaf: '総務「それは造花です」',
  spr: '部長「ようやく頭を冷やせる」',
  stop: '株主「理由は聞かない。売らない」',
  wreck: '不動産屋「駅近、天井なし」',
  mina: '客「閉店まで手伝うのは初めてです」',
  hiyo: '解体業者「うちはひよこ以下でした」',
  jihan: '社員「1本のつもりで全部出た」',
  kinko: '警備会社「暗証番号とは」',
  vrec: '評論家「すべて予想通りです」（震えながら）',
  yubune: '女将「掛け湯の量ではございません」',
  yukasa: '客「部屋が大浴場でした」',
  flood: '町内放送「旅館から川ができました」',
  nagare: '客「チェックアウトは水路でした」',
  dive: '客「入る前に名乗りたかった」',
  shishi: '庭師「風流は1回でいい」',
  onta: '料理長「半熟のまま宇宙へ行くかと」',
  takkyu: '客「ラリーの相手が全方向にいる」',
  karaoke: '採点機「0点。ただし迫力は満点」',
  ondo: '隣の部屋「3番まで聞きました。7回」',
  massage: '客「こりは取れた。体ごと」',
  milk: '客「一気飲みではなく一気浴び」',
  oke: '客「かぶり湯とはこのことか」',
  makura: '修学旅行生「先生より強い」',
  makurab: '客「枕は一方通行ではない」',
  saru: 'サル「ウキッ」（返品）',
  zen: '仲居「配膳の速さは評価します」',
  tanuki: 'たぬき「……」（本人は認めていない）',
  geyser: '女将「源泉かけ上げでございます」',
  panel: '係員「逆もまた正面です」',
  belt: '放送「お荷物より先にお走りください」',
  boso: 'メーカー「その速さは想定していません」',
  loopc: '客「自分が最初に出てきた」',
  loopm: '検査機「わたしは荷物ではない」',
  meloop: '係員「お客様、荷札がありません」',
  suit: '持ち主「3日かけて詰めたのに」',
  suitc: '客「確かに受け取りました。胸で」',
  kanchi: '警備員「建物ごと鳴っています」',
  hone: '医師「健康診断は以上です」',
  hakari: '客「わたしが超過料金ですか」',
  kinai: '客室乗務員「お飲み物も飛びます」',
  mokei: '管制塔「その高度は許可していません」',
  engine: '整備士「室内用ではありません」',
  pants: '客「前が見えない。柄は見える」',
  pantsb: '持ち主「返さなくていいです」',
  bosshu: '検査員「お預かりします。永久に」',
  hiko: '機長「近道をしました」',
  muju: '客「3キロやせた。いや、全部」',
  dosun: '船内放送「重力が再開しました」',
  gmax: 'メーカー「戻しすぎです」',
  ana: '保険会社「宇宙は対象外です」',
  sui: '管理人「外に出た物は、外の物です」',
  fusagu: '整備士「商品で直さないでください」',
  fusaguc: '客「背中が寒い。宇宙が寒い」',
  ucme: '地上「船長が窓の外にいます」',
  sanso: '整備士「吸う物です。乗る物ではなく」',
  pouch: '栄養士「散らばっても栄養は同じです」',
  ueki: '博士「予定では3年後でした」',
  uekib: '植物「……」',
  antena: '相手「どちらの星ですか」',
  robarm: 'アーム「作業完了」',
  utoi: '説明書「逆流はしません」',
  helmc: '客「安全だ。何も見えないが」',
  tsuki: '天文学者「今夜は近いですね」',
  tsukib: '月「欠けました」',
  inseki: '隕石「営業中ですか」',
  roar: '客「呼び出しベルはあるのに」',
  roarc: '客「セールより速く走った」',
  talk: '原始人とマンモス、1万年ぶりの会話',
  wear: '店長「それは制服じゃない」',
  beam: '店長「レンジの機能にそれは無い」',
  copter: '客「店員が上から来た」',
  kata: '客「棚の上が見えました。ほこりが」',
  hathana: '客「頭のほうが先に光った」',
  storm: '天気予報「店内のみ大荒れ」',
  bolt: '客「傘は売り切れでした」',
  oil: '店長「カラッとしてるのは音だけだ」',
  magnet: '店長「棚卸しは楽になった」',
  human: '客「離れたくても離れられない店員」',
  pcust: '近所の人「今年は人が上がった」',
  strike: '客「割れ物注意と書いてほしかった」',
  bill: '銀行「引き出しすぎです。物理的に」',
  alarm: '警備会社「またお宅ですか」',
  laser: 'ロボ「セッキャク カンリョウ」',
  short: 'ロボ「ミズ ハ キライ」',
  pass: '幽霊「会釈だけで結構です」',
};
let ZC = {}; try { ZC = JSON.parse(localStorage.getItem('genshi-count')) || {}; } catch { } // やらかした回数
const zCount = k => { ZC[k] = (ZC[k] || 0) + 1; }, zSave = () => { try { localStorage.setItem('genshi-count', JSON.stringify(ZC)); } catch { } }; addEventListener('pagehide', zSave);
let ZU = new Set(); try { ZU = new Set(JSON.parse(localStorage.getItem('genshi-zukan') || '[]')); } catch { }
const zOld = [...ZU].filter(k => !(k[0] === 'c' ? CRIME : ORDER)[k.slice(2)]); for (const k of zOld) ZU.delete(k); // 無くなった項目は記録にだけ残し、数えない
function zukan(k) { if (ZU.has(k)) return 0; ZU.add(k); found.push(k); try { localStorage.setItem('genshi-zukan', JSON.stringify([...ZU, ...zOld])); } catch { } return 1; }
// 看板の横の電光掲示板。オフィスは株のニュース、スーパーは行列の進み具合
const NEWS = { 0: ['研修中の店員がいます。離れてください', 'お釣りは拾ってお持ちください'], 1: ['激辛フェア。水は売り切れました', 'ソフトクリーム、投げ売り中。物理で'], 2: ['肉まん始めました。止め方は不明', '床がゆれたらマンモスです'], 3: ['浮いているお客様はお声がけください', '猫は商品ではありません'], 4: ['揚げたてです。店員も', '停電の夜は、幽霊が半額'], 5: ['くじ引き実施中。店長はハズレ', '給料日です。店長以外'], 6: ['本日の営業内容は誰も知りません', '店の耐久性に自信がありません'],
  7: ['本日開店。返品はおことわり', 'お肉を店員に見せないでください'], 8: ['冷凍マグロ入荷。店長も冷凍中', '掃除ロボに話しかけないでください'], 9: ['大感謝祭。何に感謝かは不明', '迷子の店員を預かっています'],
  10: ['原始人を部長に起用。理由は非公表', '名刺、また食べられる', '社内に肉のにおい。総務が調査'], 11: ['残業ゼロ達成。数える人も帰宅', 'シュレッダー、過労を訴える', '自販機、あたりしか出ない'], 12: ['本日決算。数字は誰も読めない', 'AI社員、有給を申請', '本社ビル、傾いているとの声'],
  13: ['番頭に原始人。のれんを噛む', '源泉かけ流し。床にも', '湯かさにご注意ください'], 14: ['卓球大会。球は全部なくしました', 'たぬきの数が合いません', 'サルのお客様にはお返しできません'], 15: ['大宴会場は、まだあります', '湯の栓を触らないでください', '建物に湯疲れが見られます'],
  16: ['空港長に原始人。飛行機は初めて', 'お荷物は、いつか出てきます', 'ベルトに乗らないでください'], 17: ['搭乗口は走って逃げました', '保安検査中。全員怪しい', '迷子のお知らせです。空港長が迷子です'], 18: ['本日は全便欠航。理由は店内', 'エンジンを館内に置かないでください', '滑走路に傾きが見られます'],
  19: ['新船長は原始人。火は禁止です', '重力は順次、復旧します', '落とし物は、浮いています'], 20: ['壁の穴に近づかないでください', '酸素は無料。窓は開きません', '隕石の持ち込みはご遠慮ください'], 21: ['地球への帰還は、全員同時です', '着陸の予定は、落ちてから決めます', '床の向きが変わる場合があります'] };
let news = null, newsN = 0, kusuT = 0; function say(s, big) { if (news && news.hot && !(big && !news.big) && news.x > 300 - news.s.length * 25) return; news = { s, big, hot: 1, x: calm ? 10 : 300 }; }
function crime(k, x, y) {
  if (!run || (D0().mode !== 'kabu' && !fin && !line.some(c => c.st !== 'leave'))) return; idleT = 0; if (les) les.idle = 0; const n = seen[k] = (seen[k] || 0) + 1; if (n > 3) return;
  const [name, base] = CRIME[k], p = (n === 1 ? base : 1) * (ev && ev.k === 'crash' && k !== 'vrec' ? 2 : 1); hid += p; if (D0().mode === 'kabu' && (n === 1 || k === 'stop')) say(k === 'stop' ? '速報　株価がストップ高' : `速報　社員が「${name}」。株価+${p}`, k === 'stop'); const l = log.find(q => q[0] === name); if (l) l[1] += p; else log.push([name, p]); (stats.cr ||= {})[name] = (stats.cr[name] || 0) + p; if (fin && !fin.fall) { fin.hp -= p; pay += p * 100; $('pay').textContent = yen(pay); for (let i = 0; i < p; i++) { crackAt(); } chunks(clamp(x, 80, 860), 20, 3, 6, [FX.conc, FX.conc2]); sfx.crack(); } if (D0().mode === 'kabu' && hid >= 60 && !seen.stop) later(.2, () => crime('stop', 470, 380)); const first = zukan('c:' + k); zCount('c:' + k); if (ev && ev.k === 'dark' && k !== 'dark' && !seen.dark) later(.3, () => crime('dark', 470, 420));
  const h0 = hid - p; for (const q of LV()) if (h0 < q && hid >= q) { cut = { t: 0, s: ['……', '？', 'うほ'][LV().indexOf(q)] }; sfx.dodon(); }
  if (mgr === null && ((k === 'boom' && n === 1) || (n === 1 && base >= 3 && rnd() < .25))) later(.7, () => { if (!mgr && run) { mgr = { t: 0, s: pick(MGR) }; sfx.drop(); } });
  if (n === 1 && base >= 3) punch(x, y + 60, 1.13, .5); if (!storm && !['storm', 'bolt'].includes(k)) setWild(wild + p * (twist() === 3 ? 4 : 1) * (got('taiko') ? 1.5 : 1));
  pop(name, clamp(x, 150, 790), clamp(y, 120, 820), first ? '#8dffb0' : n === 1 ? '#fff' : '#ffe9b0', n === 1 ? 44 : 34, '+' + p + (first ? ' 初' : '')); setHid(1); rawAdd(p, name); sfx.point(x); if (first) later(.12, () => sfx.found()); chainAdd(x, y);
}
const MGR = ['今の音なに？', '保険、入ってたかな', '見なかったことに\nしよう', 'それ新品なのに…', 'うちの店だよね？', '面接したの\n誰だっけ'];
function punch(x, y, z, s) { if (calm) return; cam.x = clamp(x, 150, 790); cam.y = clamp(y, 200, 880); cam.tz = z; cam.t = s; }
function setHid(p) { $('hid').textContent = '×' + hid; const lv = LV().filter(q => hid >= q).length; [1, 2, 3].forEach(i => $('hbox').classList.toggle('l' + i, i === lv)); SND.level(lv); if (p) { const h = $('hbox'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); } }
function pop(s, x, y, c = '#fff', z = 40, sub) {
  for (let k = 0; k < 6; k++) { const q = pops.find(q => q.t < .8 && Math.abs(q.y - q.t * 46 - y) < 40 && Math.abs(q.x - x) < (q.s.length + s.length + 4) * 20); if (!q) break; y = q.y - q.t * 46 - 42; } if (y < 60) y = rnd(60, 160);
  pops.push({ s, x, y, c, z, sub, t: 0 }); if (pops.length > 7) pops.shift(); }
function hint(s) { const h = $('hint'); if (s) h.textContent = s; h.style.opacity = s ? 1 : 0; }

/* ---------- 連鎖: 間を空けずにやらかすと伸びる ---------- */
const chWait = n => Math.max(.75, 2 - n * .06), CHYEN = [45, 85, 105, 95, 95, 95], // 伸びるほど受付時間が短くなる
  CHMSG = { 8: 'いい流れ', 15: '止まらない', 22: '誰か止めて', 30: '災害', 40: '伝説' };
let chN = 0, chT = 0;
function chainAdd(x, y) {
  if (les || !run) return; chN++; chT = chWait(chN); if (chN > (stats.chain || 0)) stats.chain = chN; if (chN < 2) return;
  const e = $('chain'); $('chn').textContent = chN; e.className = 'on' + (chN >= 22 ? ' c3' : chN >= 15 ? ' c2' : chN >= 8 ? ' c1' : ''); if (!calm) { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  if (CHMSG[chN]) { pop(`${chN}連鎖　${CHMSG[chN]}`, 470, 500, '#ffcf33', 58); sfx.bell(); buzz(20); }
}
function chainEnd() { const n = chN; chN = 0; chT = 0; $('chain').className = ''; if (n < 8 || !run) return; const v = Math.round(n * CHYEN[inPl(day)] * Math.min(2, .6 + n / 25) / 10) * 10; pay += v; stats.chPay = (stats.chPay || 0) + v; $('pay').textContent = yen(pay); pop(`${n}連鎖ボーナス`, 300, 760, '#8dffb0', 46, '+' + yen(v)); sfx.coin(); }
function chainStep(dt) { if (chN) { chT -= dt; if (chT <= 0 || (fin && fin.fall)) chainEnd(); else $('chain').style.setProperty('--p', chT / chWait(chN)); } if ((odT -= dt) <= 0) { odT = .4; odCheck(); } }

/* ---------- 今日のお題: 1日3つ。達成すると肉がもらえる ---------- */
const OD = [ // [給料, 連鎖, やらかし, その言い方]
  [40000, 15, 'tossc', '客を投げる'], [50000, 18, 'gbreath', '激辛を噛んで火を吹く'], [60000, 20, 'copter', '扇風機をかぶる'], [60000, 22, 'floatc', '客をガスで浮かせる'], [70000, 24, 'human', '巨大磁石を噛む'], [90000, 26, 'giant', '原始ドリンクを噛む'], [100000, 28, 'storm', '雨乞いをする'],
  [180000, 24, 'crid', 'カートをこすって乗る'], [230000, 28, 'curl', '冷凍マグロを叩く'], [250000, 32, 'seed', 'スイカを噛む'],
  [130000, 25, 'selfok', 'ハンコを噛む'], [180000, 28, 'suck', 'シュレッダーを噛む'], [240000, 32, 'kinko', '金庫を叩いて開ける'],
  [150000, 25, 'oke', '湯おけを客に投げる'], [220000, 28, 'tanuki', 'たぬきの置物を叩く'], [240000, 32, 'flood', '湯をあふれさせる'],
  [150000, 25, 'suitc', 'スーツケースを客に投げる'], [200000, 28, 'mokei', '飛行機の模型を叩く'], [240000, 32, 'boso', 'ベルトを暴走させる'],
  [150000, 25, 'dosun', '浮かせてから全部落とす'], [200000, 28, 'fusagu', '壁の穴を物でふさぐ'], [240000, 32, 'gmax', '限界まで浮かせる']];
let ODG = {}, odT = 0, odRun = 0; try { ODG = JSON.parse(localStorage.getItem('genshi-odai')) || {}; } catch { }
const odHas = (d, i) => (ODG[d] || 0) >> i & 1, odSum = () => OD.reduce((s, _, d) => s + odHas(d, 0) + odHas(d, 1) + odHas(d, 2), 0);
const odText = (d, i) => i === 0 ? `${yen(OD[d][0])}かせぐ` : i === 1 ? `${OD[d][1]}連鎖する` : OD[d][3];
const odOk = i => i === 0 ? pay >= OD[day][0] : i === 1 ? (stats.chain || 0) >= OD[day][1] : !!(stats.cr && stats.cr[CRIME[OD[day][2]][0]]);
const odMeat = on => mkImg('meat', on ? 'mt1' : 'mt0');
function odCheck() { if (!run || les || spec) return; for (let i = 0; i < 3; i++) if (!odHas(day, i) && odOk(i)) { ODG[day] = (ODG[day] || 0) | 1 << i; odRun |= 1 << i; try { localStorage.setItem('genshi-odai', JSON.stringify(ODG)); } catch { } later(.5, () => { pop('お題達成！', 470, 400, '#ffcf33', 74, odText(day, i)); sfx.twinkle(); buzz([20, 50, 20]); odShow(i); }); } }
function odShow(i) { const z = $('odb'); z.textContent = ''; z.hidden = !!(les || spec); for (let j = 0; j < 3; j++) { const m = odMeat(odHas(day, j)); if (j === i && !calm) m.classList.add('get'); z.append(m); } }
function odCard(s) { if (les || spec) return; const z = $('odl'); z.textContent = ''; z.append(mkEl('b', '', '今日のお題')); for (let i = 0; i < 3; i++) { const p = mkEl('p', odHas(day, i) ? 'ok' : ''); p.append(odMeat(odHas(day, i)), mkEl('span', '', odText(day, i))); z.append(p); } z.classList.add('on'); clearTimeout(odCard.t); odCard.t = setTimeout(() => z.classList.remove('on'), s * 1000); }

/* ---------- 特別勤務: 肉が貯まると選べる ---------- */
const SPEC = [[0, 'いつもの勤務', ''], [5, '月面勤務', '物も客もふわふわ飛ぶ'], [12, '巨人勤務', '一日じゅう巨大'], [20, '嵐の勤務', '雨乞いがすぐたまる'], [30, '花火勤務', '花火が降ってくる'], [1e9, '今日の勤務', '全員が同じ品ぞろえ、同じ客'], [1e9, '終わらない勤務', '3回怒らせるとクビ']];
/* ---------- 今日の勤務 ---------- */
// 日付から決まる、1日1回の腕くらべ。同じ日なら、だれが遊んでも品ぞろえ・客・出来事・条件が同じになる
const DAILY = 5, TWIST = [['ふつう', 'いつもどおり。腕だけの勝負'], ['月面', '物も客もふわふわ飛ぶ'], ['巨人', '一日じゅう巨大'], ['嵐', '雨乞いがすぐたまる'], ['花火', '花火が降ってくる']];
let today = null, dayWas = 0, DL = {}; try { DL = JSON.parse(localStorage.getItem('genshi-daily')) || {}; } catch { } // DL: { no:回, pay, streak:連続, best:自己最高 }
const twist = () => spec === DAILY ? today.fx : spec;
const todayNo = () => { const d = new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 26)) / 864e5) + 1); }; // 2026年12月26日が第1回
function seeded(n, f) { // f の間だけ、乱数を n で決まる並びにする
  const old = Math.random; let a = Math.imul(n, 2654435761) | 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = old; }
}
const makeToday = no => seeded(no * 7919, () => {
  const p = (no < 5 ? [0, 1, 0, 2][no % 4] : no < 7 ? [0, 1, 0, 2, 0, 3][no % 6] : no < 9 ? [0, 1, 0, 2, 0, 3, 0, 4][no % 8] : [0, 1, 0, 2, 0, 3, 0, 4, 0, 5][no % 10]), base = pick([[1, 2, 3, 4, 5], [7, 8], [10, 11], [13, 14], [16, 17], [19, 20]][p]), all = k => [...new Set(DAYS.filter((_, i) => inPl(i) === p).flatMap(d => d[k] || []))], any = k => pick(DAYS.filter((d, i) => inPl(i) === p && !d.rand))[k];
  const D = { ...DAYS[base], no, base, n: '今日の勤務', fx: pick([0, 1, 2, 3, 4]), feat: all('feat'), ev: shuf(all('ev')).slice(0, 2 + (rnd() < .5 ? 1 : 0)) };
  if (p === 0) Object.assign(D, { low: ['microwave', ...shuf(['oden', 'coffee', 'steam', 'fry', 'soft', 'kuji']).slice(0, 2), 'register'], up: ['bento', ...shuf(['bana', 'kara', 'ener', 'mag', 'cola']).slice(0, 3), 'hanabi'], fl: [...shuf(['copier', 'freezer', 'fan', 'gacha', 'atm']).slice(0, 2), pick(['ext', 'heli'])] });
  else if (p === 1) Object.assign(D, { low: [...shuf(['sakana', 'yasai', 'shoku']).slice(0, 2), 'tama', 'register'], up: any('up'), fl: any('fl'), robo: rnd() < .5 ? 1 : 0, waves: any('waves') });
  else Object.assign(D, { low: any('low'), up: any('up'), fl: any('fl') });
  return D;
});
const dailyTag = () => `${PLACE[inPl(today.base)].n}・${TWIST[today.fx][0]}`;
function dailyBtn() { // タイトルのボタン。遊び終えた日は記録を出す
  today = makeToday(todayNo()); const b = $('daily'), p = inPl(today.base), done = DL.no === today.no; b.hidden = !learned(); b.disabled = !(sets[0] && sets[0].ok && sets[p] && sets[p].ok); b.textContent = ''; b.append(mkEl('span', '', '今日の勤務'), mkEl('small', '', done ? `済 ${yen(DL.pay)}` : dailyTag())); b.classList.toggle('done', done);
}
function dailyGo() { if (!today || today.no !== todayNo()) dailyBtn(); if ($('daily').disabled) return; dayWas = day; spec = 0; setDay(today.base); spec = DAILY; begin(); }
function dailyCard() { const z = $('odl'); z.textContent = ''; z.append(mkEl('b', '', `今日の勤務 第${today.no}回`)); const a = mkEl('p'), c = mkEl('p'); a.append(mkEl('span', '', dailyTag())); c.append(mkEl('span', '', TWIST[today.fx][1])); z.append(a, c); if (DL.no === today.no) { const q = mkEl('p'); q.append(mkEl('span', '', `練習。きょうの記録は${yen(DL.pay)}`)); z.append(q); } z.classList.add('on'); clearTimeout(odCard.t); odCard.t = setTimeout(() => z.classList.remove('on'), 4500); }
function dailyEnd(lv, top) { // 1回目だけを記録し、見せる用の文を作る
  const first = DL.no !== today.no, p = Math.round(pay); if (first) { DL = { no: today.no, pay: p, streak: DL.no === today.no - 1 ? (DL.streak || 0) + 1 : 1, best: Math.max(DL.best || 0, p) }; DL.text = `原始人、採用。今日の勤務 第${today.no}回\n${dailyTag()}\n${'🍖'.repeat(lv + 1)}${'⬜'.repeat(4 - lv)} ${yen(p)}\n注文 ${stats.ok}/${stats.n}人　最大${stats.chain || 0}連鎖${top ? `\n一番のやらかし「${top}」` : ''}\n#原始人採用`; try { localStorage.setItem('genshi-daily', JSON.stringify(DL)); } catch { } }
  $('ebest').textContent = first ? `今日の記録に残った。${DL.streak > 1 ? `連続${DL.streak}日目` : '明日は別の勤務'}` : `練習。今日の記録は${yen(DL.pay)}`; $('next').textContent = '今日の結果を見せる';
}
async function shareText(text, id) { // スマホは共有、それ以外は文をコピー
  const s = `${text}\nhttps://${SITE}/`, was = id === 'next' ? '今日の結果を見せる' : '結果を見せる', mode = spec, say = m => { $(id).textContent = m; setTimeout(() => { if (spec === mode && over) $(id).textContent = was; }, 2600); };
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: s }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(s); say(id === 'next' ? 'コピーした。貼って見せよう' : 'コピーした'); } catch { const a = mkEl('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } a.remove(); say(ok ? id === 'next' ? 'コピーした。貼って見せよう' : 'コピーした' : 'コピーできなかった'); }
}
let spec = 0; // 記録とお題には残らない、お楽しみの勤務
function specStep(dt) { if (!spec || !run || les) return; if (spec === ENDLESS) enStep(dt); if (twist() === 2) me.giant = Math.max(me.giant, .5); if (twist() === 4 && !fin && (specT -= dt) <= 0) { specT = 7; if (objs.filter(o => o.kind === 'hanabi').length < 5) spawn('hanabi', rnd(180, 700), -60, { x: rnd(-2, 2), y: 2 }); } }
let specT = 4;

/* ---------- 見た目だけの演出（遊びの判定には関わらない） ---------- */
const FX = { fire: 0, fire2: 1, ball: 2, lick: 3, flash: 4, boom: 5, burnt: 6, hit: 7, elec: 8, glint: 9, star: 10, ring: 11, puff: 12, puff2: 13, smoke: 14, smoke2: 15, dust: 16, foam: 17, crown: 18, snow: 19, conc: 20, wood: 21, metal: 22, shard: 23, dirt: 24, bubble: 25, conc2: 26, wood2: 27 };
let fxs = [], ban = null, FS = 1, fxs2 = null;
const X = (k, x, y, life, o) => { if (fxs.length < 90) fxs.push({ k, x, y, life, t: 0, s: 100, r: rnd(6.28), ...o }); };
const buzz = p => { if (!calm && navigator.vibrate) try { navigator.vibrate(p); } catch { } }; // スマホを軽く震わせる
const stopFor = s => { freeze = Math.max(freeze, s); }, lit = o => { o.lit = t + .07; }; // 当たりの止めと、白く光る印
const hitFx = (x, y, s) => { X('hit', x, y, .26, { s }); };
const chunks = (x, y, n, sp, ks) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rnd(-1.3, 1.3), s = sp * rnd(.5, 1); X('chunk', x, y, rnd(.9, 1.6), { c: pick(ks), vx: Math.cos(a) * s, vy: Math.sin(a) * s, w: rnd(-.3, .3), s: rnd(22, 50) }); } };
const coinsUp = (x, y, n) => { if (calm) return; for (let i = 0; i < n; i++) X('coin', x + rnd(-30, 30), y + rnd(-30, 30), .75 + i * .05, { d: i * .05, bx: rnd(-150, 150), by: -rnd(20, 150), s: rnd(34, 46) }); };
const praise = c => { const { x, y } = c.b.position; X('rays', x, y - 30, 1.3, { s: 420 }); for (let i = 0; i < 7; i++) X('glint', x + rnd(-150, 150), y + rnd(-210, 90), rnd(.6, 1.1), { d: rnd(.35), s: rnd(50, 110), r: 0 }); };
function fxStep(dt) {
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t >= f.life) { fxs.splice(i, 1); continue; } if (f.k === 'chunk') { f.vy += .55; f.x += f.vx; f.y += f.vy; f.r += f.w; if (f.y > FLOOR - f.s * .3 && f.vy > 0 && !(fin && fin.tiles)) { f.y = FLOOR - f.s * .3; f.vy *= -.38; f.vx *= .6; f.w *= .5; if (f.vy > -1) f.vy = f.w = 0; } } }
}
function cell(g, n, x, y, s, r = 0, sx = 1) { // 素材の1マスを中心に置く。小さく描く時は縮小版を使う
  const im = IMG.fx; if (!im || !im.width || s <= 0) return; if (!fxs2) { fxs2 = document.createElement('canvas'); fxs2.width = 256; fxs2.height = 448; const q = fxs2.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, 256, 448); }
  const m = s * FS < 90, S = m ? 64 : 256, cx0 = n % 4 * S, cy0 = (n >> 2) * S; if (!r && sx === 1) { g.drawImage(m ? fxs2 : im, cx0, cy0, S, S, x - s / 2, y - s / 2, s, s); return; }
  g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, 1); g.drawImage(m ? fxs2 : im, cx0, cy0, S, S, -s / 2, -s / 2, s, s); g.restore();
}
const tints = {};
function tint(n, c) { // 液体の色に染めたしぶき・色つきの煙
  const key = n + c; if (tints[key]) return tints[key]; const e = document.createElement('canvas'); e.width = e.height = 128; const q = e.getContext('2d'); if (!IMG.fx || !IMG.fx.width) return e; const d = () => q.drawImage(IMG.fx, n % 4 * 256, (n >> 2) * 256, 256, 256, 0, 0, 128, 128);
  d(); q.globalCompositeOperation = 'saturation'; q.fillStyle = '#888'; q.fillRect(0, 0, 128, 128); q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${c})`; q.fillRect(0, 0, 128, 128); q.globalCompositeOperation = 'screen'; q.fillStyle = `rgba(${c},.45)`; q.fillRect(0, 0, 128, 128); q.globalCompositeOperation = 'destination-in'; d(); return tints[key] = e;
}
const drops = {};
function drop(c) { // つやのある液体の粒
  if (drops[c]) return drops[c]; const e = document.createElement('canvas'); e.width = e.height = 48; const q = e.getContext('2d'), [r, a, b] = c.split(',').map(Number), sh = (k, w = 0) => `rgb(${[r, a, b].map(v => Math.round(v * k + w)).join()})`, l = q.createRadialGradient(18, 16, 2, 24, 24, 23); l.addColorStop(0, sh(.75, 64)); l.addColorStop(.5, sh(1)); l.addColorStop(1, sh(.58)); q.fillStyle = l; q.beginPath(); q.arc(24, 24, 22, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.ellipse(16, 14, 6, 4, -.7, 0, 7); q.fill(); return drops[c] = e;
}
function wedges(g, n, r0, r1, w) { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.moveTo(Math.cos(a - w) * r1, Math.sin(a - w) * r1); g.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a + w) * r1, Math.sin(a + w) * r1); } g.fill(); }
const soft = {}; // 光の筋と焦げ跡は、ふちをぼかした絵を一度だけ作って使い回す
function softImg(k) {
  if (soft[k]) return soft[k]; const e = document.createElement('canvas'); e.width = e.height = 256; const q = e.getContext('2d'); q.translate(128, 128); q.fillStyle = '#fff';
  if (k === 'rays') wedges(q, 14, 0, 128, .1); else { const n = 34; q.filter = 'blur(5px)'; q.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = i % 2 ? 60 + i * 37 % 20 : 84 + i * 53 % 34; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.fill(); q.filter = 'none'; }
  const l = q.createRadialGradient(0, 0, 0, 0, 0, 128); if (k === 'rays') { l.addColorStop(0, 'rgba(255,244,190,.95)'); l.addColorStop(.45, 'rgba(255,226,120,.6)'); l.addColorStop(1, 'rgba(255,214,90,0)'); } else { l.addColorStop(0, 'rgba(24,15,11,.85)'); l.addColorStop(.5, 'rgba(34,21,14,.5)'); l.addColorStop(1, 'rgba(50,32,20,0)'); } q.globalCompositeOperation = 'source-in'; q.fillStyle = l; q.fillRect(-128, -128, 256, 256); return soft[k] = e;
}
function fxBack(g) { // 人や物より奥
  for (const f of fxs) { const u = f.t / f.life;
    if (f.k === 'scorch' && !(fin && fin.tiles)) { g.globalAlpha = .8 * Math.min(1, (1 - u) * 3, f.t * 6); g.save(); g.translate(f.x, f.y); g.rotate(f.r); g.drawImage(softImg('scorch'), -f.s / 2, -f.s / 2, f.s, f.s); g.restore(); }
    if (f.k === 'rays') { const s = f.s * Math.min(1, f.t / .18); g.save(); g.translate(f.x, f.y); g.globalAlpha = Math.min(1, (1 - u) * 2.4); g.rotate(calm ? 0 : f.t * .7); g.drawImage(softImg('rays'), -s, -s, s * 2, s * 2); g.restore(); }
  } g.globalAlpha = 1;
}
function fxFront(g) { // 手前
  for (const f of fxs) { const u = f.t / f.life;
    if (f.k === 'hit') { const s = f.s * (calm ? 1 : .55 + Math.min(1, u * 3) * .6); g.globalAlpha = Math.min(1, (1 - u) * 2.2); cell(g, FX.hit, f.x, f.y, s, f.r); if (!calm) { g.save(); g.translate(f.x, f.y); g.rotate(f.r); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.rotate(.9); g.beginPath(); g.moveTo(s * (.45 + u * .3), -s * .022 * (1 - u)); g.lineTo(s * (.72 + u * .5), 0); g.lineTo(s * (.45 + u * .3), s * .022 * (1 - u)); g.fill(); } g.restore(); } }
    if (f.k === 'boom') { const q = 1 - (1 - u) ** 3, s = f.s * (.45 + q * .75), a = u < .32 ? 1 : 0; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * .55; g.drawImage(blob('255,150,50'), f.x - s, f.y - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; if (u > .22) { g.globalAlpha = clamp((u - .22) * 5, 0, 1) * clamp((1 - u) * 2, 0, 1); cell(g, FX.burnt, f.x, f.y - q * 46, s, f.r * .1 + u * .3); } g.globalAlpha = clamp((.62 - u) * 3.4, 0, 1); cell(g, FX.boom, f.x, f.y - q * 24, s, f.r * .1); if (u < .13 && !calm) { g.globalAlpha = 1 - u / .13 * .6; cell(g, FX.flash, f.x, f.y, s * 1.15, f.r); } }
    if (f.k === 'pow') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * .8; const s = f.s * (.5 + u); g.drawImage(blob(f.c), f.x - s, f.y - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; }
    if (f.k === 'chunk') { g.globalAlpha = Math.min(1, (1 - u) * 4); cell(g, f.c, f.x, f.y, f.s, f.r); }
    if (f.k === 'elec') { g.globalAlpha = Math.min(1, (1 - u) * 2); cell(g, FX.elec, f.x, f.y, f.s * (.7 + u * .5), calm ? 0 : f.r + (f.t * 18 | 0) * 1.7); }
    if (f.k === 'crown') { const q = Math.sin(Math.min(1, u * 1.15) * Math.PI); g.globalAlpha = Math.min(1, (1 - u) * 2.5) * .92; const s = f.s; g.drawImage(tint(FX.crown, f.c), f.x - s / 2, f.y - s * q * .95, s, s * q); }
    if (f.k === 'glint' && f.t > (f.d || 0)) { const v = (f.t - (f.d || 0)) / (f.life - (f.d || 0)), q = Math.sin(v * Math.PI); g.globalAlpha = q; cell(g, FX.glint, f.x, f.y, f.s * (.4 + q * .6), calm ? 0 : v * .7); }
    if (f.k === 'coin' && f.t > f.d) { const v = (f.t - f.d) / (f.life - f.d), e = v * v * (3 - 2 * v), q = Math.sin(v * Math.PI), tx = 470, ty = -OY / SC + 6, x = f.x + (tx - f.x) * e + f.bx * q, y = f.y + (ty - f.y) * e + f.by * q * .5; g.globalAlpha = Math.min(1, (1 - v) * 6); g.save(); g.translate(x, y); g.scale(Math.cos(f.t * 15 + f.r), 1); if (IMG.coin) g.drawImage(IMG.coin, -f.s / 2, -f.s / 2, f.s, f.s); g.restore(); if (v > .85) cell(g, FX.glint, tx, ty + 14, 80 * (1 - v) * 6); }
  } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function drawPart(g, q) {
  const f = q.life / q.max, a = clamp(f * 1.6, 0, 1), k = q.k, sp = Math.hypot(q.vx, q.vy); g.globalAlpha = a;
  if (k.endsWith('P')) { const c = COL[k.slice(0, -1)]; g.globalAlpha = a * .6; g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(q.x, FLOOR + 4, q.r * 2.2, q.r * .55, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(q.x - q.r * .7, FLOOR + 3 - q.r * .15, q.r * .7, q.r * .12, 0, 0, 7); g.fill(); return; }
  if (k === 'crumb') { cell(g, FX.dirt, q.x, q.y, q.r * 3.2, q.a + q.life * 7); return; }
  if (['coffee', 'soup', 'cola', 'oil', 'mizu', 'juice', 'milk', 'kimi', 'rice', 'pon', 'seed'].includes(k)) { const st = Math.min(1, sp * .05), r = q.r * 1.1; g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(q.vy, q.vx)); g.scale(1 + st * .9, 1 - st * .3); g.drawImage(drop(COL[k]), -r, -r, r * 2, r * 2); g.restore(); return; }
  if (k === 'zzz') { g.font = `400 ${q.r + (1 - a) * 18}px ${FT}`; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#2b1a10'; g.strokeText('Z', q.x, q.y); g.fillStyle = '#fff'; g.fillText('Z', q.x, q.y); return; }
  if (k.startsWith('conf:')) { const c = Math.cos(q.life * 11 + q.r); g.save(); g.translate(q.x, q.y); g.rotate(q.life * 6 + q.r); g.scale(1, c); g.fillStyle = k.slice(5); if (q.n) { g.fillRect(-q.r * 1.1, -q.r * .65, q.r * 2.2, q.r * 1.3); } else { g.beginPath(); g.arc(0, 0, q.r * .85, 0, 7); g.fill(); } g.fillStyle = c > 0 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.18)'; g.fillRect(-q.r * .8, -q.r * .5, q.r * 1.6, q.r * .45); g.restore(); return; }
  if (k === 'spark' || k.startsWith('star:')) { const c = k === 'spark' ? COL.spark : k.slice(5), l = Math.min(4, 14 / (sp + .1) + 1.4), x2 = q.x - q.vx * l, y2 = q.y - q.vy * l; if (parts.length < 150 || q.n) { const s = q.r * 2.4; g.globalAlpha = a * .5; g.drawImage(blob(c), q.x - s, q.y - s, s * 2, s * 2); } g.globalAlpha = a; g.lineCap = 'round'; g.strokeStyle = `rgb(${c})`; g.lineWidth = q.r * .95 * (.4 + f * .6); g.beginPath(); g.moveTo(x2, y2); g.lineTo(q.x, q.y); g.stroke(); g.strokeStyle = '#fffbe6'; g.lineWidth *= .45; g.beginPath(); g.moveTo((x2 + q.x) / 2, (y2 + q.y) / 2); g.lineTo(q.x, q.y); g.stroke(); return; }
  if (k === 'fire') { if (q.n && parts.length > 160) return; const e = 1 - f, s = q.r * (3.4 + e * 1.4) * Math.min(1, .55 + e * 4), up = sp > 3 ? Math.atan2(q.vy, q.vx) + Math.PI / 2 : Math.sin(t * 9 + q.a) * .22; if (parts.length < 110) { g.globalAlpha = a * .25; g.drawImage(blob('255,150,50'), q.x - s * .8, q.y - s * .8, s * 1.6, s * 1.6); } g.globalAlpha = a; cell(g, q.a < 2.6 ? FX.fire : q.a < 4.4 ? FX.ball : FX.fire2, q.x, q.y, s, up, q.n ? 1 : -1); return; }
  const s = q.r * 2 * (3 - f * 1.2), r = q.a + (1 - f) * (q.n ? 1 : -1);
  if (k === 'smoke') { g.globalAlpha = a * .62; cell(g, q.n ? FX.smoke : FX.smoke2, q.x, q.y, s * .85, r); }
  else if (k === 'steam') { g.globalAlpha = a * (q.d ? .8 : .6); cell(g, q.d ? FX.dust : q.n ? FX.puff : FX.puff2, q.x, q.y - (q.d ? s * .2 : 0), s * .8, q.d ? 0 : r); }
  else if (k === 'gas') { g.globalAlpha = a * .6; g.save(); g.translate(q.x, q.y); g.rotate(r); g.drawImage(tint(FX.puff, COL.gas), -s * .42, -s * .42, s * .84, s * .84); g.restore(); }
  else if (k === 'foam') { g.globalAlpha = a * .95; cell(g, q.n ? FX.foam : FX.bubble, q.x, q.y, s * (q.n ? .72 : .4), q.n ? 0 : q.a * .1); }
  else if (k === 'snow') cell(g, FX.snow, q.x, q.y, q.r * 3.3, r * 2);
  else { const z = q.r * 1.6; g.drawImage(blob(COL[k] || '255,255,255'), q.x - z, q.y - z, z * 2, z * 2); }
}
function popImg(p) { // 大きい擬音は白縁つき、点数は別の色。文字の描画は重いので絵にして使い回す
  const big = p.z >= 50, sub = p.sub ? ' ' + p.sub : '', all = p.s + sub, e = document.createElement('canvas'), q = e.getContext('2d'), font = `400 ${p.z}px ${FT}`; q.font = font; const w1 = q.measureText(p.s).width, tw = w1 + (sub ? q.measureText(sub).width : 0), w = tw + p.z * .6, h = p.z * 1.7, R = Math.min(3, SC * dpr * 1.15); e.width = Math.ceil(w * R); e.height = Math.ceil(h * R); q.scale(R, R); q.translate(p.z * .3, h * .68); q.font = font; q.lineJoin = 'round';
  q.strokeStyle = '#2b1a10'; q.lineWidth = p.z * (big ? .4 : .3); q.strokeText(all, 0, big ? 4 : 2); if (big) { q.strokeStyle = '#fff'; q.lineWidth = p.z * .17; q.strokeText(p.s, 0, 0); }
  const l = q.createLinearGradient(0, -p.z * .85, 0, p.z * .15), wm = big && ['#fff', '#ffcf33'].includes(p.c); l.addColorStop(.1, wm ? '#ffc21a' : '#fffdf0'); l.addColorStop(wm ? .85 : .6, wm ? '#f0521a' : p.c); q.fillStyle = l; q.fillText(p.s, 0, 0); if (sub) { q.fillStyle = '#ffcf33'; q.fillText(sub, w1, 0); } return { e, w, h, hw: tw / 2 };
}
let vig; const edge = (g, w, h, c, a) => { // 画面のふちを染める
  if (a <= 0) return; vig = vig || {}; let e = vig[c]; if (!e) { e = vig[c] = document.createElement('canvas'); e.width = e.height = 128; const q = e.getContext('2d'), l = q.createRadialGradient(64, 64, 40, 64, 64, 90); l.addColorStop(0, `rgba(${c},0)`); l.addColorStop(1, `rgba(${c},1)`); q.fillStyle = l; q.fillRect(0, 0, 128, 128); } g.globalAlpha = a; g.drawImage(e, 0, 0, w, h); g.globalAlpha = 1; };
function banner(g, w, h, sc) { // 開店・閉店のシャッター
  if (!ban) return; const e = ban.t, c = ban.c; let p = c ? Math.min(1, e / .3) ** 2 : 1 - clamp((e - .55) / .38, 0, 1) ** 2; if (c && e > .3 && e < .42) p = 1 - Math.sin((e - .3) / .12 * Math.PI) * .025; if (calm) { p = 1; g.globalAlpha = c ? Math.min(1, e / .3) : clamp((.93 - e) / .3, 0, 1); }
  g.save(); g.translate(0, -h * (1 - p) - (p <= 0 ? 60 : 0)); const st = Math.max(18, 40 * sc), l = g.createLinearGradient(0, 0, 0, st); l.addColorStop(0, '#f4f7f6'); l.addColorStop(.55, '#c5d0d1'); l.addColorStop(.86, '#93a3a6'); l.addColorStop(1, '#6b7b80');
  g.fillStyle = l; for (let y = 0; y < h; y += st) { g.save(); g.translate(0, y); g.fillRect(0, 0, w, st + .5); g.restore(); } g.fillStyle = 'rgba(20,40,45,.14)'; g.fillRect(0, 0, w * .04, h); g.fillRect(w * .96, 0, w * .04, h); g.fillStyle = '#ffcf33'; g.fillRect(0, h - st * .8, w, st * .8); g.fillStyle = '#2b1a10'; for (let x = -st; x < w; x += st * 1.6) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + st * .8, h - st * .8); g.lineTo(x + st * 1.6, h - st * .8); g.lineTo(x + st * .8, h); g.fill(); }
  const z = Math.min(w * .19, h * .2), y = h * .5, by = z * 1.02; g.fillStyle = '#c4351d'; g.fillRect(0, y - by, w, by * 1.62); g.fillStyle = '#ffcf33'; g.fillRect(0, y - by - z * .07, w, z * .07); g.fillRect(0, y + by * .62, w, z * .07);
  g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `400 ${z}px ${FT}`; g.lineWidth = z * .18; g.strokeStyle = '#2b1a10'; g.strokeText(ban.s, w / 2, y + z * .42); g.fillStyle = '#fff'; g.fillText(ban.s, w / 2, y + z * .42); g.font = `400 ${z * .27}px ${FT}`; g.fillStyle = '#ffe9b0'; g.fillText(ban.sub, w / 2, y - z * .58, w * .94); g.restore(); g.globalAlpha = 1;
}

/* ---------- 反応 ---------- */
const P = (x, y, vx, vy, k, life, r) => { if (parts.length < 420) parts.push({ x, y, vx, vy, k, life, max: life, r, a: rnd(6.28), n: rnd() < .5, d: k === 'steam' && y > FLOOR - 20 }); };
const fan = (x, y, n, sp, k, life, r, a = -Math.PI / 2, w = Math.PI) => { for (let i = 0; i < n; i++) { const q = a + rnd(-w, w), s = sp * rnd(.35, 1); P(x, y, Math.cos(q) * s, Math.sin(q) * s, k, life * rnd(.6, 1.2), r * rnd(.6, 1.2)); } };
function lob(b, x, y, N) { // N歩後に (x,y) へ届く初速
  const p = b.position, G = eng.gravity.y * eng.gravity.scale * (1000 / 60) ** 2, dr = 1 + b.frictionAir * N * .5;
  return { x: (x - p.x) / N * dr, y: ((y - p.y) / N - G * N / 2) * dr };
}
function emit(o, p, dir) { if (fin && fin.fall) return;
  o.sv = -.13;
  const { x, y } = o.b.position, top = y - (o.d.h || 40) / 2, v = (sx, sy) => ({ x: dir * rnd(sx * .3, sx), y: -rnd(sy * .5, sy) });
  const GIVE = { steam: yuOn() ? 'manju' : 0, onta: 'egg', takkyu: 'tama2', sakana: 'fish', shoku: 'wien', tama: 'egg2', register: 'coin', freezer: 'ice', pc: 'mail', soft: 'softc', kuji: 'ken', jihan: 'cola', kinko: 'kin', yasai: line.some(c => c.id === 's_kyabe' && !c.won) && (rnd() < .5 || !line.some(c => c.id === 's_yasai' && !c.won)) ? 'kyabe' : 'negi' }[o.kind], ws = line.filter(c => c.st === 'wait' && !c.won), tg = ws.find(c => c.od.get && c.od.get.includes(GIVE)) || pick(ws) || cust;
  let aim = tg && (tg.id === 'niku3' || tg.id === 'y_pin') && dir > 0 && tg.st === 'wait' ? 3 : tg && wave && wave.sale ? 3 : tg && dir > 0 && tg.st === 'wait' && (tut || (o.kind === 'yasai' && tg.od.get && tg.od.get.includes(GIVE)) || rnd() < 1.05 - .6 * tg.pat / tg.max); // ときどき1個は客に届く
  const go = (b, sx, sy) => { if (aim) { aim--; const q = (wave && wave.sale ? pick(ws) || tg : tg).b.position; b.b.collisionFilter.mask = 1 | 4 | 16; Body.setVelocity(b.b, lob(b.b, q.x, q.y - 60, clamp(Math.abs(q.x - x) / 11, 30, 58))); } else Body.setVelocity(b.b, v(sx, sy)); return b; };
  if (o.kind === 'microwave') { waves.push({ x, y, r: 30, max: 170 + 60 * p, c: '255,150,40' }); heatAt(x, y, 170 + 60 * p, 55 * p, o); fan(x, y, 14, 7, 'spark', .5, 5); sfx.zap(); for (const c of [...line]) if (c.who === 'rob' && Math.hypot(c.b.position.x - x, c.b.position.y - y) < 330 + 60 * p) on(c, () => charge()); }
  if (o.kind === 'coffee') { for (let i = 0; i < 20 * p; i++) P(x + dir * 40, y - 20, dir * rnd(5, 17), -rnd(3, 13), 'coffee', 1.6, rnd(7, 12)); sfx.splash(); }
  if (o.kind === 'oden') { for (let i = 0; i < 1 + p; i++) { go(spawn(i % 3 === 2 ? 'egg' : 'daikon', x + rnd(-40, 40), top - 6), 17, 13).temp = 85; } for (let i = 0; i < 12; i++) P(x, top, dir * rnd(-3, 12), -rnd(4, 12), 'soup', 1.2, rnd(6, 10)); sfx.splash(); }
  if (o.kind === 'register') { for (let i = 0; i < 4 + 3 * p; i++) go(spawn('coin', x + rnd(-30, 30), top - 4), 13, 12); go(spawn('rec', x, top), 15, 12); sfx.coin(); crime('money', x, top - 60); }
  if (o.kind === 'copier') { for (let i = 0; i < 2 + 2 * p; i++) go(spawn('paper', x + dir * 60, y - 10 - i * 8), 30, 14); sfx.paper(x); crime('paper', x, top - 60); }
  if (o.kind === 'freezer') { for (let i = 0; i < 1 + p; i++) go(spawn('ice', x + rnd(-40, 40), top - 6), 15, 15).temp = -10; for (let i = 0; i < 18; i++) P(x + rnd(-60, 60), top, dir * rnd(-2, 13), -rnd(2, 9), 'snow', 1.6, rnd(5, 9)); sfx.ice(x); }
  if (o.kind === 'steam') { for (let i = 0; i < 1 + p; i++) go(spawn(yuOn() ? 'manju' : 'niku', x + rnd(-30, 30), top - 6), 16, 14).temp = 82; for (let i = 0; i < 14; i++) P(x + rnd(-50, 50), top, dir * rnd(0, 6), -rnd(1, 6), 'steam', 1.3, rnd(14, 26)); heatAt(x + dir * 60, y, 170, 14, o); sfx.steam(x); }
  if (o.kind === 'yubune') { yuAdd(24 + 9 * p); for (let i = 0; i < 18 + 6 * p; i++) P(x + rnd(-70, 70), top, dir * rnd(1, 16), -rnd(5, 15), 'mizu', 1.7, rnd(7, 13)); for (let i = 0; i < 8; i++) P(x + rnd(-70, 70), top, rnd(-1, 1), -rnd(1, 4), 'steam', 1.4, rnd(16, 28)); crime('yubune', x, top - 40); sfx.splash(); }
  if (o.kind === 'shishi') { yuAdd(10); for (let i = 0; i < 14; i++) P(x + dir * 30, top, dir * rnd(2, 13), -rnd(3, 10), 'mizu', 1.5, rnd(6, 10)); sfx.kakon(x); crime('shishi', x, top - 50); if (t > (o.kaT || 0)) { o.kaT = t + 6; stopFor(.32); later(.02, () => pop('……', 470, 330, '#fff', 60)); } goal('y_shizu'); }
  if (o.kind === 'onta') { for (let i = 0; i < 2 + p; i++) go(spawn('egg', x + rnd(-40, 40), top - 6), 16, 14).temp = 70; for (let i = 0; i < 8; i++) P(x + rnd(-40, 40), top, rnd(-1, 1), -rnd(1, 5), 'steam', 1.2, rnd(14, 24)); crime('onta', x, top - 50); sfx.pon(); }
  if (o.kind === 'takkyu') { for (let i = 0; i < 4 + 2 * p; i++) go(spawn('tama2', x + rnd(-80, 80), top - 4), 20, 15); crime('takkyu', x, top - 50); for (let i = 0; i < 4; i++) later(i * .07, () => sfx.ping(x)); }
  if (o.kind === 'karaoke') { for (let i = 0; i < 3; i++) later(i * .13, () => waves.push({ x, y: y - 20, r: 30, max: 230 + 40 * p, c: ['255,120,190', '255,220,90', '130,210,255'][i] })); sfx.uta(x); pop(pick(['ウホホ〜♪', 'ウ〜ホ〜♪', 'ホゲ〜♪']), x, top - 90, '#ffd0ea', 46); crime('karaoke', x, top - 40); scare(x, y, 700); for (const q of objs) if (q !== o && q !== me.hold && q.d.bit) Body.setVelocity(q.b, { x: q.b.velocity.x + rnd(-3, 3), y: -rnd(4, 10) }); { const c = line.find(c => c.id === 'y_kara' && c.st !== 'enter' && !c.won); if (c && !(c.kk = (c.kk || 0) + 1, c.kk > 1)) { c.nag = t + 1.4; c.nagS = '二番もお願い'; } else goal('y_kara'); } }
  if (o.kind === 'massage') { quake(2 + p); sfx.wind(x); const c = line.filter(c => c.who !== 'gho' && !['leave', 'held', 'enter'].includes(c.st) && Math.abs(c.b.position.x - x) < 380).sort((a, b) => Math.abs(a.b.position.x - x) - Math.abs(b.b.position.x - x))[0]; if (c) { const q = c.b.position; c.rubbed = 1; pop('ブルブルブル', q.x, q.y - 60, '#fff3b0', 48); knock(c, (Math.sign(q.x - x) || 1) * 5, -15); crime('massage', q.x, q.y - 190); } }
  if (o.kind === 'sosa') { ucToggle(); for (let i = 0; i < 12; i++) P(x + rnd(-40, 40), top + 30, rnd(-5, 5), -rnd(2, 8), 'spark', .6, 5); }
  if (o.kind === 'antena') { sfx.tushin(x); for (let i = 0; i < 3; i++) later(i * .16, () => waves.push({ x, y: top + 20, r: 20, max: 200 + 60 * p, c: '150,255,200' })); crime('antena', x, top - 40); pop(pick(['モシモシ', 'ウホ？', 'ピポパ']), x, top - 80, '#b8ffd8', 46); goal('u_tsushin'); goal('u_ali'); if (t > (o.giT || 0)) { o.giT = t + 6; later(1, () => { if (!run || (fin && fin.fall)) return; const k = pick(['bana', 'tsuki', 'cola', 'ener']), X0 = rnd(250, 600); if (objs.filter(q => q.kind === k).length < 3) { pop('差し入れ', X0, 230, '#b8ffd8', 42); spawn(k, X0, 200, { x: rnd(-2, 2), y: 5 }).cool = t + .5; } }); } }
  if (o.kind === 'robarm') { sfx.clang(x); sfx.boing(x); const c = line.filter(c => c.who !== 'gho' && !['leave', 'held', 'enter'].includes(c.st)).sort((a, b) => Math.abs(a.b.position.x - x) - Math.abs(b.b.position.x - x))[0]; if (c) { const q = c.b.position, k = Math.sign(q.x - x) || 1; o.reach = t + .5; o.rx = q.x; o.ry = q.y; pop('ガシッ', q.x, q.y - 60, '#ffb46a', 54); knock(c, -k * rnd(5, 11), -rnd(14, 19)); c.ko++; crime('robarm', q.x, q.y - 190); if (c.id === 'u_arm' && !c.won) on(c, () => done()); } }
  if (o.kind === 'utoi') { for (let i = 0; i < 24 * p; i++) P(x, top + 30, dir * rnd(1, 17), -rnd(3, 14), 'mizu', 1.8, rnd(7, 13)); crime('utoi', x, top - 40); sfx.flush(); sfx.splash(); slick.push({ x: x + dir * 170, w: 120, t: 9, c: '120,200,245' }); }
  if (o.kind === 'panel') { kb.dir *= -1; kuAdd(10); sfx.belt(x); pop('逆回転', x, top - 40, '#ffe66b', 48); crime('panel', x, top - 60); goal('k_gyaku'); for (let i = 0; i < 10; i++) P(x + rnd(-40, 40), top, rnd(-5, 5), -rnd(3, 9), 'spark', .5, 5); }
  if (o.kind === 'xray') { sfx.magnet(); waves.push({ x, y, r: 30, max: 420, c: '110,230,255' }); flash = Math.max(flash, .2); for (const c of [...line]) if (!['leave', 'enter'].includes(c.st) && c.who !== 'gho' && Math.abs(c.b.position.x - x) < 640) { c.hone = t + 1.6; c.shock = Math.max(c.shock, 1.6); crime('hone', c.b.position.x, c.b.position.y - 190); if (c.id === 'k_hone' && !c.won) later(.35, () => on(c, () => done())); } }
  if (o.kind === 'kanchi') { sfx.pinpon(x); pop('ピンポーン', x, top - 40, '#ff8a7a', 54); crime('kanchi', x, top - 60); waves.push({ x, y: top, r: 20, max: 300, c: '255,90,80' }); scare(x, y, 700); for (let i = 0; i < 3 + p; i++) go(spawn(i % 3 ? 'coin' : 'key', x + rnd(-50, 50), top + 40), 14, 14); goal('k_kin'); }
  if (o.kind === 'hakari') { sfx.boing(x); const c = line.filter(c => c.who !== 'gho' && !['leave', 'held', 'enter'].includes(c.st) && Math.abs(c.b.position.x - x) < 420).sort((a, b) => Math.abs(a.b.position.x - x) - Math.abs(b.b.position.x - x))[0]; for (const q of objs) if (!q.cust && q !== o && q !== me.hold && Math.abs(q.b.position.x - x) < 130 && q.b.position.y < y && q.b.position.y > y - 260) Body.setVelocity(q.b, { x: q.b.velocity.x + rnd(-3, 3), y: -rnd(10, 16) }); if (c) { const q = c.b.position; pop(`${pick([82, 140, 365, 999])}kg`, q.x, q.y - 60, '#ffe66b', 54); knock(c, (Math.sign(q.x - x) || 1) * 3, -20); crime('hakari', q.x, q.y - 190); if (c.id === 'k_omo' && !c.won) on(c, () => done()); } }
  if (o.kind === 'engine') { o.windT = Math.max(o.windT || 0, 1.8 + p * .4); o.wd = 1; sfx.jet(x); shake = Math.max(shake, 12); crime('engine', x, top - 40); for (let i = 0; i < 16; i++) P(x + 90, y + rnd(-30, 30), rnd(10, 26), rnd(-3, 3), i % 3 ? 'fire' : 'smoke', .6, rnd(16, 30)); for (const c of line) if (!['leave', 'enter', 'held'].includes(c.st) && c.b.position.x > x) { c.wind += .5; knock(c, 11, -9); } goal('k_kaze'); }
  if (o.kind === 'fry') { for (let i = 0; i < 1 + p; i++) go(spawn('age', x + rnd(-40, 40), top - 6), 17, 14).temp = 88; for (let i = 0; i < 16; i++) P(x, top + 20, dir * rnd(-2, 13), -rnd(4, 13), 'oil', 1.4, rnd(6, 10)); crime('oil', x, top - 60); sfx.oil(x); if (objs.some(q => q !== o && q.burn > 0 && Math.hypot(q.b.position.x - x, q.b.position.y - y) < 200)) ignite(o); }
  if (o.kind === 'fan') { o.windT = Math.max(o.windT || 0, 1.6 + p * .5); o.wd = dir; crime('gust', x, top - 40); sfx.whoosh(); }
  if (o.kind === 'gacha') { for (let i = 0; i < 1 + p; i++) go(spawn('caps', x + dir * 40, y + 10 - i * 14), 14, 13); sfx.coin(); }
  if (o.kind === 'atm') { for (let i = 0; i < 4 + 3 * p; i++) go(spawn('bill', x + rnd(-40, 40), y - 10 - i * 5), 30, 15); sfx.paper(x); crime('bill', x, top - 50); }
  if (o.kind === 'sakana') { for (let i = 0; i < 1 + p; i++) go(spawn('fish', x + rnd(-40, 40), top - 6), 15, 15); for (let i = 0; i < 14; i++) P(x + rnd(-60, 60), top, dir * rnd(-2, 10), -rnd(3, 10), 'snow', 1.3, rnd(5, 9)); crime('fish', x, top - 60); sfx.splash(); }
  if (o.kind === 'shoku') { for (let i = 0; i < 1 + p; i++) go(spawn('wien', x + rnd(-40, 40), top - 6), 16, 14).temp = 80; for (let i = 0; i < 10; i++) P(x, top, dir * rnd(-2, 12), -rnd(4, 12), 'oil', 1.3, rnd(5, 9)); sfx.oil(x); }
  if (o.kind === 'tama') for (let i = 0; i < 2 + 2 * p; i++) go(spawn('egg2', x + rnd(-50, 50), top - 6), 16, 14);
  if (o.kind === 'soft') { for (let i = 0; i < 1 + p; i++) go(spawn('softc', x + rnd(-30, 30), top - 6), 15, 15).temp = -10; for (let i = 0; i < 16; i++) P(x + rnd(-30, 30), y, dir * rnd(-2, 12), -rnd(3, 11), 'snow', 1.3, rnd(6, 11)); crime('soft', x, top - 50); sfx.splat(); }
  if (o.kind === 'kuji') { for (let i = 0; i < 3 + 3 * p; i++) go(spawn('ken', x + rnd(-30, 30), y - 10 - i * 5), 27, 15); crime('kuji', x, top - 50); sfx.paper(x); const q = rnd(); if (q < .16 && !(o.wonT > t)) { o.wonT = t + 20; sfx.bell(); pop('特賞！', x, top - 120, '#ffcf33', 76); later(.2, () => crime('atari', x, top - 170)); for (let i = 0; i < 9; i++) later(i * .06, () => spawn('bill', x + rnd(-40, 40), top - 10, v(26, 17))); for (let i = 0; i < 3; i++) later(.2 + i * .25, () => rocket({ b: { position: { x, y } } })); } else pop(q < .6 ? 'ハズレ' : 'またハズレ', x, top - 100, '#ffb9a8', 40); }
  if (o.kind === 'yasai') { for (let i = 0; i < 2 + p; i++) go(spawn(i % 2 ? GIVE === 'negi' ? 'kyabe' : 'negi' : GIVE, x + rnd(-45, 45), top - 6), 17, 15); fan(x, top, 12, 9, 'conf:#5fae4a', 1.1, 8); crime('yasai', x, top - 60); sfx.paper(x); }
  if (o.kind === 'jihan') { const old = objs.filter(q => q.can && q !== me.hold && q !== me.hat); while (old.length > 3) kill(old.shift()); for (let i = 0; i < Math.min(3, 1 + p); i++) go(spawn('cola', x + dir * 70, y + 50 - i * 30), 15, 13).can = 1; crime('jihan', x, top + 20); sfx.coin(); }
  if (o.kind === 'kinko') { for (let i = 0; i < 1 + p; i++) go(spawn('kin', x + rnd(-30, 30), top - 6), 14, 14); for (let i = 0; i < 2 + 2 * p; i++) spawn('bill', x + rnd(-40, 40), top - 6, v(24, 14)); fan(x, top, 12, 9, 'spark', .7, 6); crime('kinko', x, top - 60); sfx.coin(); }
  if (o.kind === 'pc') { for (let i = 0; i < 4 + 3 * p; i++) spawn('key', x + rnd(-40, 40), y + 40, v(15, 14)); if (p <= .7) for (let i = 0; i < 2; i++) go(spawn('mail', x, y - 10), 22, 14); crime('key', x, top - 50); sfx.pc(); }
  if (o.kind === 'tel') { sfx.ring(); for (let i = 0; i < 3; i++) later(i * .12, () => waves.push({ x, y, r: 20, max: 150 + 40 * p, c: '255,220,90' })); pop('契約します！', x, top - 80, '#fff3b0', 40); crime('call', x, top - 40); goal('o_tel'); }
  if (o.kind === 'shred') { for (let i = 0; i < 26; i++) P(x + rnd(-30, 30), top, dir * rnd(-4, 11), -rnd(4, 14), 'conf:' + pick(['#fff', '#f4e9c8', '#ffd0d0', '#d8ecff']), 2, rnd(6, 11)); crime('shred', x, top - 50); sfx.shredr(x); goal('o_shred'); }
  if (o.kind === 'water') { for (let i = 0; i < 24 * p; i++) P(x + dir * 30, y - 40, dir * rnd(3, 17), -rnd(2, 12), 'mizu', 1.7, rnd(7, 13)); crime('water', x, top - 40); sfx.splash(); slick.push({ x: x + dir * 170, w: 120, t: 9, c: '120,200,245' }); }
}
function crackAt(L = fin.crk) { let x = rnd(60, 880), y = rnd(60, 800), a = rnd(6.28); const p = [[x, y]]; for (let i = 0; i < 6; i++) { a += rnd(-.9, .9); x += Math.cos(a) * rnd(20, 48); y += Math.sin(a) * rnd(20, 48); p.push([x, y]); } L.push(p); if (rnd() < .4) fan(p[0][0], p[0][1], 3, 3, 'smoke', 1, 16); }
function splat(o, c) { // 生たまご
  if (o.dead || o.used) return; o.used = 1; const { x, y } = o.b.position; sfx.splat(); fan(x, y, 7, 6, 'kimi', .8, 8); fan(x, y, 7, 6, 'snow', .7, 8); later(0, () => kill(o)); if (c) { c.egg = Math.min(3, (c.egg || 0) + 1); c.shock = .7; crime('splat', x, y - 60); }
}
function burstSuika(o) { if (o.dead) return; const { x, y } = o.b.position, v = o.b.velocity; kill(o); sfx.splat(); sfx.hit(); for (let i = 0; i < 3; i++) spawn('suik2', x + rnd(-20, 20), y, { x: v.x * .5 + rnd(-6, 6), y: -rnd(5, 12) }); fan(x, y, 22, 12, 'juice', 1.1, 10); crime('suika', x, y - 70); }
function popZura(c) { if (!c.zura) return; c.zura = 0; const p = c.b.position; later(0, () => { const z = spawn('zura', p.x, p.y - 150, { x: rnd(-7, 3), y: -15 }); z.cool = t + 1; }); crime('zura', p.x, p.y - 220); c.nag = t + 2; c.nagS = '…見たな？'; sfx.whiz(); }
function spit(m) { // スイカの種
  const x = m.x + m.dir * 62 * m.gs, y = m.y - 255 * m.gs; P(x, y, m.dir * rnd(19, 25), rnd(-1.6, 1.6), 'seed', .8, 6); if (rnd() < .5) sfx.seedp(x);
  for (const o of [...objs]) { const p = o.b.position, dx = (p.x - x) * m.dir; if (o === m.hold || dx < 0 || dx > 620 || Math.abs(p.y - y) > (o.d.h || 40) / 2 + 26) continue; if (o.cust) { o.shock = .3; o.sh2 = (o.sh2 || 0) + 1; if (o.sh2 > 26) { o.sh2 = 0; o.ko++; knock(o, m.dir * 10, -8); } } else { Body.setVelocity(o.b, { x: o.b.velocity.x + m.dir * (o.d.m ? .25 : .9), y: o.b.velocity.y - .3 }); if (o.d.m && rnd() < .035) damage(o, 1, m.dir, 'chain'); } break; }
}
function rideOn(o) { me.st = 'cart'; me.cartO = o; me.ct = 0; me.cd = o.b.position.x < 560 ? 1 : -1; me.cmd = null; me.emo = null; me.view = 'side'; me.t = 0; crime(o.kind === 'chair' ? 'chrid' : 'crid', me.x, me.y - 330); sfx.power(); }
function rideStep(m, dt) {
  const o = m.cartO; if (!o || o.dead) { m.st = 'idle'; return; } m.ct += dt; Body.setVelocity(o.b, { x: m.cd * Math.min(17, 3 + m.ct * 16), y: Math.max(0, o.b.velocity.y) }); Body.setAngle(o.b, 0); o.cool = t + .3; m.x = o.b.position.x; m.y = o.b.position.y + (o.d.h / 2) - (o.kind === 'chair' ? 66 : 48); m.dir = m.cd; if (rnd() < .6) P(m.x - m.cd * 60, FLOOR - 6, -m.cd * rnd(1, 4), -1, 'steam', .5, 14); if (rnd() < .25) sfx.roll();
  for (const c of [...line]) if (c.who !== 'gho' && !['tumble', 'leave', 'held', 'enter'].includes(c.st) && Math.abs(c.b.position.x - m.x) < 86) { sfx.hit(); crime('hitc', c.b.position.x, c.b.position.y - 190); c.ko += 2; knock(c, m.cd * 15, -13); on(c, () => touch(c, o, 6)); }
  if ((m.cd > 0 && m.x > 850) || (m.cd < 0 && m.x < 95) || m.ct > 2.6) { sfx.hit(); m.cartO = null; m.st = 'idle'; meBlown(-m.cd * 8, -14); Body.setVelocity(o.b, { x: -m.cd * 7, y: -9 }); quake(4); }
}
function roboStep(o, dt) { // いつも働く掃除ロボ
  const b = o.b, p = b.position; if (me.hold === o || p.y < FLOOR - 60) return; o.dir = o.dir || 1; const mad = o.mad > 0; if (mad) { o.mad -= dt; if (rnd() < .2) P(p.x, p.y - 15, 0, -2, 'spark', .4, 5); } Body.setAngle(b, b.angle * .7); const [a, z] = mad ? [90, 880] : [120, 560]; if (p.x < a) o.dir = 1; if (p.x > z) o.dir = -1; Body.setVelocity(b, { x: o.dir * (mad ? 11 : 1.7), y: b.velocity.y });
  for (const q of [...objs]) if (q.d.bit && q !== me.hold && q.b.position.y > FLOOR - 50 && Math.abs(q.b.position.x - p.x) < 60 && t > q.born + 2.5) { o.got = (o.got || 0) + 1; o.sv = .08; kill(q); sfx.suckp(p.x); }
  if (mad) for (const c of [...line]) if (c.st === 'wait' && c.who !== 'gho' && Math.abs(c.b.position.x - p.x) < 60) { crime('hitc', c.b.position.x, c.b.position.y - 190); c.ko++; knock(c, o.dir * 8, -12); sfx.hit(); }
}
function suck(o) { // シュレッダーの吸いこみ
  const { x, y } = o.b.position; if (rnd() < .5) waves.push({ x, y: y - 60, r: 190, max: 24, c: '230,235,255' });
  for (const q of [...objs]) { if (q === o || q === me.hold) continue; const p = q.b.position, dx = x - p.x, dy = y - 60 - p.y, d = Math.hypot(dx, dy) || 1; if (q.cust) { if (d < 640) popZura(q); continue; } if (!['paper', 'mail', 'bill', 'rec', 'shorui', 'zura', 'key'].includes(q.kind) || d > 700) continue; q.b.collisionFilter.mask = 1; Body.setVelocity(q.b, { x: q.b.velocity.x * .86 + dx / d * 2.6, y: q.b.velocity.y * .86 + dy / d * 2.6 - .3 }); if (d < 70) { fan(x, y - 60, 5, 7, 'conf:#fff', 1, 7); kill(q); } }
}
const OMEN = [[135, '今のは\n建物の寝言', '店内放送　ひび割れは模様です'], [90, '柱？\n飾りだよ', '店内放送　柱には寄りかからないでください'], [50, '保険の紙\nどこだっけ', '店内放送　天井が少し低くなりました'], [22, '私は先に\n帰るね', '店内放送　出口は、もうすぐ全部です']];
function omenStep() { // 最終日。営業中から少しずつひびが入る（見た目だけ）
  const o = OMEN[omenN]; if (!D0().last || fin || !run || !o || clock > o[0] || ev || mgr) return; omenN++; for (let i = 0; i < 2 + omenN; i++) crackAt(omen); shake = Math.max(shake, calm ? 0 : 7); sfx.crack(); chunks(rnd(150, 800), -20, 4, 5, [FX.conc, FX.conc2]); pop(['ピシッ', 'メリッ', 'ミシミシ', 'グラッ'][omenN - 1], rnd(260, 680), 300, '#fff', 54); say(o[2], 1); later(.9, () => { if (run && !fin && !mgr) mgr = { t: 0, s: o[1] }; });
}
function hush() { // 全部止まる。火も暴走も消え、散らばった小物だけが残る
  SND.tune(null); ev = null; storm = null; cut = null; rockets = []; beams = []; bolts = []; hint(''); if (me.hold) dropHold(); me.cmd = me.next = null; if (['walk', 'act', 'rain'].includes(me.st)) me.st = 'idle'; timers = timers.filter(q => q[0] > t + 1e6);
  for (const o of [...objs]) { if (o.cust) continue; if (['chick', 'neko', 'caps', 'ken'].includes(o.kind)) { kill(o); continue; } o.burn = 0; o.fuse = 0; o.runaway = 0; o.windT = 0; o.lit = 0; o.temp = 20; Body.setVelocity(o.b, { x: o.b.velocity.x * .2, y: Math.max(0, o.b.velocity.y * .2) }); } parts = parts.filter(p => p.k === 'smoke' || p.k === 'steam'); for (const p of parts) p.life = Math.min(p.life, .7); fxs = fxs.filter(f => f.k !== 'boom' && f.k !== 'pow'); pops = []; flash = 0; freeze = slow = 0;
}
const FINSAY = { sara: 'お手伝いします', baba: '昔は大工でね', hai: '解体、配達です', rock: 'アンコール！', goto: '金庫はどこだ', riki: 'ドスコイ！', nin: '忍法、解体', ali: 'コレガ ブンカ', gho: 'うらめしい壁', rob: 'カイタイ モード', ric: '建物ごと買うわ', perm: '特売の恨み！', bucho: '経費で落とせ', sha: '私の会社だぞ', tetsu: 'やっと眠れる', ol: '有給の恨み', okami: '畳から参ります', saru: 'ウキッ！', yukata: '湯冷めする前に', kicho: '当機は離陸します', hoan: '通ってよし', kanko: 'まだ迷ってます', sencho: '船と運命を共にせん', uchu: '訓練どおりです', hakase: 'これも実験だ' };
const GAPS = [[[855, 255, 78], [300, 730, 76], [40, 255, 74], [-300, 330, 120], [1240, 300, 120]], [[560, 740, 82], [432, 232, 62], [215, 455, 62], [-60, 640, 100], [1130, 620, 110]]];
function gapAt(i) { // 壁が抜けて夜空が見える
  fin.stage = i + 1; shake = calm ? 0 : 22; flash = Math.max(flash, .25); sfx.slam(); sfx.fall3(); pop(i ? '天井も抜けた' : '壁が抜けた', 470, 330, '#ffe27a', 78); say(i ? '店内放送　本日より露天営業です' : '店内放送　換気がよくなりました', 1);
  GAPS[i].forEach(([x, y, r], j) => later(j * .12, () => { if (fin.tiles) return; const p = []; for (let k = 0; k < 13; k++) { const a = k / 13 * Math.PI * 2, q = r * rnd(.72, 1.16); p.push([x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q]); } fin.gaps.push(p); chunks(x, y, 6, 9, [FX.conc, FX.conc2]); fan(x, y, 8, 6, 'smoke', 1.2, 26); sfx.crack(); }));
}
const mkHelp = who => ({ cust: 1, d: { n: CNAME[who] || '客', w: 84, h: 280 }, b: { position: { x: 1020, y: FLOOR - 140 }, velocity: { x: 0, y: 0 }, angle: 0 }, who, id: 'help', od: {}, hx: 0, st: 'enter', temp: 20, pat: 30, max: 30, ko: 0, shock: 0, soot: 0, burn: 0, bob: rnd(3), gs: 1, gsT: 1, fireT: 0, settle: 0, zura: who === 'bucho', face: 'mad', ht: 0 });
function helpStep(dt) { // その日の客が解体を手伝う
  const H = fin.help; if (!fin.fall && H.length < 4 && fin.t > 2.4 + H.length * 2.3 && fin.pool.length) { const c = mkHelp(fin.pool.shift()); c.hx = [700, 210, 820, 90][H.length]; H.push(c); sfx.door(); }
  for (const c of H) { const p = c.b.position, d = c.hx - p.x; c.bob += dt; lively(c, dt); if (c.st === 'enter') { p.x += Math.sign(d) * Math.min(Math.abs(d), 420 * dt); if (Math.abs(d) < 3) { c.st = 'wait'; c.ht = .3; pop(FINSAY[c.who] || 'お手伝いします', clamp(p.x, 190, 750), p.y - 210, '#ffe0f4', 38); } continue; }
    if (fin.fall) { p.y += (FLOOR - 140 - p.y) * .2; c.b.angle *= .8; continue; } c.ht -= dt; const u = c.ht < 0 ? -c.ht / .5 : 0; if (u >= 1) c.ht = rnd(1.3, 2.1), c.hit = 0; p.y = FLOOR - 140 - Math.sin(Math.min(1, u) * Math.PI) * 210; c.b.angle = Math.sin(Math.min(1, u) * Math.PI) * .22 * (c.hx > 470 ? 1 : -1);
    if (u > .45 && u < 1 && !c.hit) { c.hit = 1; const x = p.x + (c.hx > 470 ? 40 : -40), y = p.y - 130; X('pow', x, y, .3, { s: 130, c: '255,230,150' }); chunks(x, y, 3, 7, [FX.conc, FX.conc2]); sfx.bonk(x); crime('mina', x, y - 50); }
  }
}
function startFin() { // 最終日。建物を壊しきる
  SND.tune('fin'); fin = { t: 0, hp: 76, max: 76, crk: omen, fall: 0, seen: 0, stage: 0, gaps: [], help: [], tilt: 0, pool: shuf([...(stats.who || [])]) }; for (const c of [...line]) { c.lost = 1; leave(c); } $('tlab').textContent = '全壊まで'; hint(ucOn() ? '地球へ落ちている！ 壊して軽くしろ！' : '建物が限界だ！ 壊しきれ！'); pop('ミシッ…', 470, 380, '#fff', 80); sfx.rumble(); seen = {}; log = []; if (D0().mode !== 'kabu') hid = 0; later(3, () => hint('今日の客も手伝いに来る')); later(6, () => hint(''));
}
function finStep(dt) {
  if (!fin.fall) fin.t += dt; helpStep(dt); fin.tilt += (([0, .009, .02][fin.stage] || 0) - fin.tilt) * .06;
  if (!fin.fall) { fin.seen += dt; if (fin.seen > 2.5) { fin.seen = 0; seen = {}; } if ((fin.t / 4 | 0) !== ((fin.t - dt) / 4 | 0)) { quake(5); crackAt(); chunks(rnd(100, 840), -40, 5, 6, [FX.conc, FX.conc2]); }
    for (const [i, q] of [[0, .7], [1, .38]]) if (fin.stage === i && fin.hp <= fin.max * q) gapAt(i);
    if (fin.hp <= 0) { fin.fall = .001; fin.hush = 0; hush(); later(.35, () => pop('……立ってる', 470, 400, '#fff', 60)); return; } // 静まり返って、ひよこ1羽でとどめ
    if (fin.t > 24) { fin.hp = 0; fin.fall = .001; pop('ハックション！', me.x, me.y - 380, '#fff', 70); sfx.sneeze(); later(.6, collapse); } return; }
  if (fin.hush >= 0 && !fin.tiles) { const u = fin.hush += dt, y = SHELF2 - 4; if (u > 1.3 && !fin.chk) { fin.chk = { y: -330, v: 3 }; sfx.piyo(); } const c = fin.chk; if (c && !c.on) { c.v = Math.min(7, c.v + .12); c.y += c.v; if (c.y >= y) { c.y = y; c.on = u; sfx.piyo(); pop('ピヨ', 590, y - 60, '#fff', 60); crime('hiyo', 470, y - 150); cut = null; later(.75, collapse); } } }
  if (fin.tiles && !fin.camp) { fin.fall += dt; for (const q of fin.tiles) if (fin.fall > q.d) { q.vy += .55; q.y += q.vy; q.x += q.vx; q.a += q.w; } if (fin.fall > 3.7 && !fin.saved) { fin.saved = 1; fin.pic = ring[Math.max(0, ring.length - 21)]; best.unshift({ n: hid, name: '建物が全壊した', f: ring }); ring = []; best.length = Math.min(best.length, 2); } if (fin.fall > 4.1) startCamp(); }
  if (fin.camp) campStep(dt);
}
function collapse() {
  if (!fin || fin.tiles) return; fin.tiles = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 10; i++) if (j < 6) fin.tiles.push({ sx: i * 200, sy: j * 200, x: -550 + i * 200 + 100, y: -353 + j * 200 + 100, vx: rnd(-1.5, 1.5), vy: 0, a: 0, w: rnd(-.03, .03), d: .1 + j * .13 + rnd(.5) });
  SND.tune(null); sfx.fall3(); shake = 34; flash = .5; slow = .5; fin.stage = 0; for (const s of shelves) Composite.remove(eng.world, s); for (const o of objs) if (!o.cust && o !== me.hold) Body.setVelocity(o.b, { x: rnd(-5, 5), y: -rnd(2, 10) }); for (let i = 0; i < 60; i++) P(rnd(0, 940), rnd(300, 940), rnd(-4, 4), rnd(-5, 1), i % 2 ? 'steam' : 'smoke', rnd(1.5, 3), rnd(30, 60)); for (let i = 0; i < 6; i++) later(i * .22, () => chunks(rnd(0, 940), rnd(-100, 300), 6, 10, [FX.conc, FX.conc2, FX.wood, FX.wood2])); crime('wreck', 470, 420); later(2.2, () => { cut = { t: 0, s: '……' }; }); me.wantDance = 0;
}
// 全壊のあと。がれきの真ん中で、みんなで焚き火
const CAMP = [['修理代は\n給料から', '店は無くなった。肉は焼けた。'], ['クビに\nする店が\nもう無い', '売り場は空になった。空も見えるようになった。'], ['明日も\n9時から\nここで', '本社は無くなった。今日は全員、定時で帰れる。'], ['全室\n露天風呂に\nなったね', '旅館は無くなった。湯だけは、まだ温かい。'], ['全便\n欠航に\nなったね', '空港は無くなった。空は、まだある。'], ['おかえり\nここ、最初の\n店の跡地', '宇宙から帰ってきた。出勤場所は、ここだった。']];
function startCamp() {
  if (me.hold) dropHold(); if (me.hat) offHat(); me.hold = me.hat = null; for (const o of [...objs]) if (!o.cust) kill(o); parts = parts.filter(p => p.k !== 'fire'); fxs = []; slick = []; bolts = []; storm = null; ev = null; beams = []; rockets = [];
  fin.camp = .001; fin.dawn = 0; if (ucOn()) { sfx.boom(); sfx.dosun(); shake = calm ? 0 : 34; flash = .9; pop('ドスーーン', 470, 420, '#fff', 100); } for (let i = 0; i < 46; i++) P(rnd(-60, 1000), rnd(560, 940), rnd(-3, 3), rnd(-3, 0), i % 2 ? 'steam' : 'smoke', rnd(1, 2), rnd(40, 70)); SND.tune('ending'); SND.bed('fireL', true); setWild(0);
  const L = fin.help; for (const w of [...fin.pool, 'sara', 'baba', 'hai', 'rock', 'riki', 'goto']) if (L.length < 5 && !L.some(c => c.who === w)) L.push(mkHelp(w)); L.length = Math.min(L.length, 5); [115, 225, 725, 820, 905].forEach((x, i) => { const c = L[i]; if (!c) return; c.hx = c.b.position.x = x; c.b.position.y = FLOOR - 140; c.b.angle = 0; c.st = 'wait'; c.wt = 9; c.face = 0; c.pat = 30; c.look = [540, 800, t + 99]; });
  $('tlab').textContent = '全壊'; document.body.classList.add('camp'); later(1.3, () => { mgr = { t: 0, s: CAMP[inPl(day)][0] }; }); later(4.3, () => { if (run) hint(CAMP[inPl(day)][1]); }); later(6, () => { if (run) say2(); });
}
const say2 = () => { const c = fin.help[(rnd() * fin.help.length) | 0]; pop(pick(['肉、いい匂い', '明日も来ます', 'レシートください', '星がきれい']), clamp(c.b.position.x, 200, 740), c.b.position.y - 215, '#ffe0f4', 36); };
function campStep(dt) {
  fin.camp += dt; fin.dawn = clamp((fin.camp - 4.2) / 4.2, 0, 1); for (const c of fin.help) { c.bob += dt; c.look[2] = t + 9; lively(c, dt); } if ((fin.ft = (fin.ft || 0) - dt) <= 0) { fin.ft = calm ? .12 : .045; P(548 + rnd(-22, 22), FLOOR - 40, rnd(-.5, .5), -rnd(1.5, 3.6), 'fire', .6, rnd(13, 24)); if (rnd() < .2) P(548, FLOOR - 90, rnd(-1, 1), -rnd(2, 5), 'spark', 1, 4); }
  if (fin.camp > 9.6 && run) campEnd();
}
const campEnd = () => { SND.bed('fireL', false); hint(''); end(); };
function sky(g, d) { // 夜空。d が1に近づくと夜明け
  if (ucOn() && fin && !fin.camp) { ucSky(g); return; }
  const mix = (a, b) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * d)).join() + ')', q = g.createLinearGradient(0, -400, 0, 940); q.addColorStop(0, mix([11, 18, 56], [92, 150, 214])); q.addColorStop(.7, mix([74, 74, 134], [255, 196, 140])); q.addColorStop(1, mix([201, 113, 138], [255, 232, 160])); g.fillStyle = q; g.fillRect(-2600, -900, 6200, 2100);
  g.globalAlpha = 1 - d; g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const r = calm ? 4 : 3 + Math.sin(t * 2 + i * 1.9) * 1.6; g.fillRect(-1500 + i * 397 % 4000, -500 + i * 211 % 1000, r, r); } if (!calm && fin.camp > 1.2 && fin.camp < 2) { const u = (fin.camp - 1.2) / .8; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = Math.sin(u * Math.PI); g.beginPath(); g.moveTo(180 + u * 420, 60 + u * 150); g.lineTo(90 + u * 420, 28 + u * 150); g.stroke(); }
  g.globalAlpha = 1 - d; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(760, 120 + d * 160, 66, 0, 7); g.fill(); g.globalAlpha = 1; if (d > 0) { const y = 960 - d * 270; g.globalAlpha = d; g.drawImage(blob('255,236,170'), 470 - 520, y - 520, 1040, 1040); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(470, y, 105, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.fillStyle = mix([32, 38, 76], [176, 128, 118]); for (let i = 0; i < 34; i++) { const h1 = 90 + i * 83 % 210; g.fillRect(-1600 + i * 130, 900 - h1, 112, h1); } g.fillStyle = d > .5 ? '#ffffff50' : '#ffe08a'; for (let i = 0; i < 68; i++) if (i * 7 % 5 < 2) g.fillRect(-1580 + i * 65, 830 + i * 37 % 50, 12, 16);
}
function gaps(g) { // 抜けた壁
  for (const p of fin.gaps) { const path = () => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); }; g.lineJoin = 'round'; path(); g.strokeStyle = '#4a4038'; g.lineWidth = 24; g.stroke(); g.strokeStyle = '#b9ad9a'; g.lineWidth = 15; g.stroke(); g.save(); path(); g.clip(); sky(g, 0); g.strokeStyle = 'rgba(10,10,30,.55)'; g.lineWidth = 12; path(); g.stroke(); g.restore(); }
}
function drawCrk(g) { const L = fin ? fin.crk : omen; if (!L.length) return; g.lineJoin = 'round'; for (const [c, w, d] of [['rgba(255,255,255,.4)', 3, 2.5], ['rgba(25,18,20,.82)', 4.5, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const p of L) p.forEach((q, i) => i ? g.lineTo(q[0] + d, q[1] + d) : g.moveTo(q[0] + d, q[1] + d)); g.stroke(); } }
function campDraw(g, wide) { // 焚き火の場面。がれき、客、火、原始人
  const im = (n, x, y, w, f) => { const I = IMG[n]; if (!I || !I.width) return; const h1 = w * I.height / I.width; g.save(); g.translate(x, y); if (f) g.scale(-1, 1); g.drawImage(I, -w / 2, -h1, w, h1); g.restore(); };
  if (wide) for (const x of [-420, 1360]) { im('rub_a', x, FLOOR - 6, 620, x < 0); im('rub_b', x * 1.02 + (x < 0 ? -420 : 420), FLOOR, 520, x > 0); } im('rub_b', 60, FLOOR - 18, 430); if (ucOn()) im('capsule', 800, FLOOR - 26, 560, 1); else im('rub_a', 850, FLOOR - 20, 520, 1); im('rub_a', 430, FLOOR - 34, 380);
  for (const c of fin.help) drawCust(g, c); const f = calm ? 1 : 1 + Math.sin(t * 11) * .05 + Math.sin(t * 17) * .04; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * (1 - fin.dawn * .5); g.drawImage(blob('255,140,50'), 548 - 330 * f, FLOOR - 80 - 330 * f, 660 * f, 660 * f); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  shadow(g, 350, 120); im('me_sit', 432, FLOOR + 14, 330); im('campf', 548, FLOOR + 20, 150); const c0 = IMG.chick; if (c0 && c0.width) { const b = calm ? 0 : Math.abs(Math.sin(t * 3)) * 7; g.drawImage(c0, 634, FLOOR - 66 - b, 65, 80); }
}
/* ---------- 追加の仕掛け ---------- */
function meBlown(vx, vy) { if (me.st === 'ride' || me.st === 'cart') return; if (me.hat) offHat(1); me.st = 'blown'; me.vx = vx; me.vy = vy; me.t = 0; me.cmd = null; me.emo = null; me.view = 'side'; dropHold(); }
function quake(p, who) { // 店がゆれて全部はねる
  shake = Math.max(shake, 9 + p * 2); sfx.rumble(); if (who) crime('quake', 470, 620);
  for (const o of objs) if (!o.cust && o !== me.hold && Math.abs(o.b.velocity.y) < 2) { Body.setVelocity(o.b, { x: o.b.velocity.x + rnd(-1, 1) * p * .35, y: -rnd(.5, 1) * p }); o.sv = .1; }
}
function floatUp(c) { if (['held', 'leave', 'float', 'defl'].includes(c.st) || c.who === 'gho') return; c.st = 'float'; c.ft = 5.5; c.shock = 6; c.gsT = c.who === 'riki' ? 1.35 : 1.22; Body.setInertia(c.b, c.I); Body.setAngularVelocity(c.b, .02); sfx.pon(); crime('floatc', c.b.position.x, c.b.position.y - 170); }
function breathe(x, y, dir, src) { // 口から火
  for (let i = 0; i < 3; i++) P(x, y, dir * rnd(9, 17), rnd(-2.4, 1.6), 'fire', .5, rnd(16, 30)); if (rnd() < .2) sfx.flame(x);
  for (const o of [...objs]) { if (o === src || o === me.hold) continue; const p = o.b.position, dx = (p.x - x) * dir; if (dx > 0 && dx < 330 && Math.abs(p.y - y) < 60 + dx * .45) { o.temp += o.cust ? 1.6 : 3.2; if (o.cust) { o.soot = Math.min(1, o.soot + .03); o.shock = .4; } } }
}
function openCaps(o) { // 何が出るかな
  if (o.dead || o.opened) return; o.opened = 1; const { x, y } = o.b.position; later(0, () => {
    if (o.dead) return; kill(o); sfx.pon(); fan(x, y, 12, 8, 'spark', .5, 6); const q = rnd();
    if (q < .4) { const c = spawn('chick', x, y, { x: rnd(-4, 4), y: -9 }); c.cool = t + 1; sfx.piyo(); crime('chick', x, y - 60); } else if (q < .62) { pop('ハズレ', x, y - 40, '#ff8a70', 48); later(.35, () => boom(x, y, 190, null)); } else if (q < .82) { pop('小銭', x, y - 40, '#ffe27a', 44); for (let i = 0; i < 6; i++) spawn('coin', x, y, { x: rnd(-7, 7), y: -rnd(5, 13) }); } else { pop('アタリ', x, y - 40, '#ffcf33', 52); for (let i = 0; i < 3; i++) later(i * .2, () => rocket({ b: { position: { x, y } } })); crime('hana', x, y - 90); }
  });
}
function lasers(c) { // 充電しすぎたロボット
  crime('laser', c.b.position.x, c.b.position.y - 200); for (let i = 0; i < 4; i++) later(.15 + i * .28, () => { const a = objs.filter(o => o.d.m && o !== me.hold); if (!a.length || !cust) return; const o = pick(a), p = o.b.position; beams.push({ x: c.b.position.x, y: c.b.position.y - 95, x2: p.x, y2: p.y, t: 0 }); sfx.laser(); o.cool = 0; damage(o, 1, Math.sign(p.x - c.b.position.x) || -1, 'chain'); o.temp += 40; fan(p.x, p.y, 12, 9, 'spark', .5, 6); });
}
function charge(msg) { const c = cust; if (c && c.id === 'o_ai' && msg) { done(); return; } if (!c || c.id !== 'charge' || c.won || c.st === 'enter') return; done(msg); lasers(c); }
function dodge(c) { // 変わり身の術
  c.dodge++; const p = c.b.position, x0 = p.x, y0 = p.y; pop('ドロン', x0, y0 - 150, '#e8dcff', 52); fan(x0, y0, 16, 7, 'steam', 1, 34); sfx.pon(); crime('kawa', x0, y0 - 190);
  later(0, () => { if (c.st === 'leave' || c.st === 'held') return; const nx = x0 > 700 ? rnd(560, 650) : rnd(760, 850); Body.setPosition(c.b, { x: nx, y: FLOOR - 141 }); Body.setVelocity(c.b, { x: 0, y: 0 }); fan(nx, FLOOR - 140, 10, 6, 'steam', .8, 28); const l = spawn('log', x0, y0 + 60, { x: rnd(-3, 3), y: -5 }); l.cool = t + 1; later(9, () => { if (!l.dead && me.hold !== l) { const q = l.b.position; fan(q.x, q.y, 8, 5, 'steam', .8, 24); kill(l); } }); });
}
const METAL = o => o.d.m || o.d.metal || ['coin', 'ext', 'heli'].includes(o.kind) || (o.cust && o.who === 'rob' && o.st !== 'held' && o.st !== 'leave');
function pull(x, y, src) { for (const o of objs) { if (o === src || o === me.hold || !METAL(o)) continue; const p = o.b.position, dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1; if (d > 620) continue; if (o.cust && o.st === 'wait') knock(o, 0, -2); const v = o.b.velocity, k = d < 90 ? .4 : 1.5; Body.setVelocity(o.b, { x: v.x * .9 + dx / d * k, y: v.y * .9 + dy / d * k - .3 }); o.cool = Math.max(o.cool || 0, t + .1); } if (rnd() < .4) waves.push({ x, y, r: 200, max: 30, c: '255,120,110' }); }
function wind(o, dt) { // 扇風機の風
  const { x, y } = o.b.position, dir = o.wd, burning = objs.filter(q => q.burn > 0); if (burning.length && !seen.firewind) { crime('firewind', x + dir * 120, y - 160); }
  for (let i = 0; i < 2; i++) P(x + dir * 60, y - 40 + rnd(-80, 60), dir * rnd(16, 26), rnd(-1, 1), 'steam', .7, rnd(8, 18)); if (rnd() < .15) sfx.wind();
  for (const q of objs) { if (q === o || q === me.hold) continue; const p = q.b.position; if ((p.x - x) * dir < 0 || Math.abs(p.y - y) > 330) continue; const v = q.b.velocity; if (q.cust) { q.wind += dt; q.shock = Math.max(q.shock, .1); if (q.st !== 'wait' && q.st !== 'enter' && q.st !== 'leave') Body.setVelocity(q.b, { x: v.x + dir * .3, y: v.y }); } else { const k = q.d.bit ? 1.1 : q.d.m ? .06 : .42; Body.setVelocity(q.b, { x: clamp(v.x + dir * k, -22, 22), y: v.y - (q.d.bit ? .3 : .12) }); } if (q.burn > 0) { q.burn = Math.max(q.burn, .5); for (let i = 0; i < 2; i++) P(p.x, p.y, dir * rnd(8, 18), rnd(-5, 1), 'fire', .6, rnd(16, 30)); heatAt(p.x + dir * 160, p.y, 220, 70 * dt, q); } }
  for (const q of parts) if ((q.x - x) * dir > 0 && Math.abs(q.y - y) < 330 && q.k !== 'steam') q.vx += dir * .5;
}
function slip(o) { // バナナの皮
  const p = o.b.position; if (p.y < FLOOR - 60 || t < o.cool) return; const c = line.find(q => q.who !== 'gho' && ['enter', 'wait', 'panic'].includes(q.st) && Math.abs(q.b.velocity.x) > 1 && Math.abs(q.b.position.x - p.x) < 34);
  if (c && c.who !== 'gho' && ['enter', 'wait', 'panic'].includes(c.st) && Math.abs(c.b.velocity.x) > 1 && Math.abs(c.b.position.x - p.x) < 34) { const d = Math.sign(c.b.velocity.x); o.cool = t + 1; crime('slipc', c.b.position.x, c.b.position.y - 170); pop('ツルッ', p.x, p.y - 90, '#ffe66b', 56); sfx.slip(p.x); knock(c, d * 9, -13); Body.setAngularVelocity(c.b, -d * .2); Body.setVelocity(o.b, { x: -d * 9, y: -7 }); if (++o.dmg > 3) kill(o); }
  else if ((me.st === 'walk' || me.hot > 0) && me.y > FLOOR - 8 && !(me.helium > 0) && Math.abs(me.x - p.x) < 24 && (!me.cmd || me.cmd.o !== o)) { o.cool = t + 1; pop('ツルッ', p.x, p.y - 90, '#ffe66b', 56); sfx.slip(p.x); const d = me.dir; crime('slipm', me.x, me.y - 330); meBlown(d * 8, -13); me.rot = -d * .4; Body.setVelocity(o.b, { x: -d * 8, y: -6 }); if (++o.dmg > 3) kill(o); }
}
const BOXED = [['egg'], ['bana'], ['niku'], ['caps'], ['age'], ['coin'], ['niku', 'age', 'egg', 'ice', 'daikon']]; // 段ボールの中身
function unbox(o) { if (o.dead) return; const { x, y } = o.b.position, v = o.b.velocity; kill(o); sfx.slam(); fan(x, y, 9, 7, 'crumb', .8, 10); chunks(x, y, 3, 8, [FX.wood]); const L = BOXED[day] || BOXED[6]; for (let i = 0; i < 3; i++) { const q = spawn(pick(L), x + rnd(-24, 24), y - 10, { x: v.x * .4 + rnd(-8, 8), y: -rnd(7, 14) }); q.temp = q.kind === 'ice' ? -10 : 70; } }
function nekoStep(o, dt) { // 野良猫。歩く、棚へ跳ぶ、商品を落とす。気がすむと帰る
  const b = o.b, p = b.position; if (me.hold === o || me.hat === o) { o.life = Math.max(o.life || 0, 6); return; } o.temp = 20; o.burn = 0; o.life = (o.life ?? 20) - dt; o.mad = Math.max(0, (o.mad || 0) - dt); o.dir = o.dir || -1; Body.setAngle(b, b.angle * .75); const still = Math.abs(b.velocity.y) < 1;
  if (o.upT > 0 && ((o.upT -= dt) <= 0 || (b.velocity.y > 0 && p.y < o.upY + 6))) { o.upT = 0; b.collisionFilter.mask = 1 | 2 | 4 | 8 | 16 | 32; }
  if (!still) { o.gt = 0; return; } o.gt = (o.gt || 0) + dt; if (o.gt > .3) o.wasThrown = 0; if (o.walk > 0) { o.walk -= dt; Body.setVelocity(b, { x: o.dir * (o.love ? 3.4 : 2.3), y: b.velocity.y }); }
  if (o.life <= 0 && !line.some(c => c.id === 'neko' && !c.won)) { fan(p.x, p.y, 9, 5, 'steam', .8, 26); sfx.nya(); pop('ニャ', p.x, p.y - 50, '#fff3d0', 40); kill(o); return; }
  if ((o.actT = (o.actT ?? .8) - dt) > 0) return; o.actT = rnd(.9, 1.7); const low = p.y > FLOOR - 90;
  if (!low) { const q = objs.filter(q => q !== o && !q.d.m && !q.d.bit && !q.cust && q !== me.hold && q !== me.hat && Math.abs(q.b.position.y - p.y) < 90 && Math.abs(q.b.position.x - p.x) < 170).sort((a, c) => Math.abs(a.b.position.x - p.x) - Math.abs(c.b.position.x - p.x))[0]; if (q) { const d = Math.sign(q.b.position.x - p.x) || 1; o.dir = d; q.wasThrown = 1; q.cool = 0; Body.setVelocity(q.b, { x: d * rnd(9, 13), y: -rnd(4, 7) }); Body.setAngularVelocity(q.b, d * .1); sfx.bonk(p.x); pop('ちょい', p.x, p.y - 56, '#fff3d0', 36); crime('nekop', p.x, p.y - 100); return; } }
  if (o.love) { o.dir = Math.sign(me.x - p.x) || 1; if (Math.abs(me.x - p.x) > 90) o.walk = 1; } else if (low && rnd() < .7) { const up = rnd() < .6 && objs.some(q => !q.d.bit && !q.cust && Math.abs(q.b.position.y - SHELF2) < 110), Y = (up ? SHELF2 : SHELF1 - 130) - 34, X = up ? rnd(170, 500) : rnd(80, 560); o.dir = Math.sign(X - p.x) || 1; o.upT = 1.3; o.upY = Y; b.collisionFilter.mask = 1 | 16; Body.setVelocity(b, lob(b, X, Y, up ? 46 : 38)); sfx.toss(); }
  else { o.dir = p.x < 160 ? 1 : p.x > 640 ? -1 : rnd() < .5 ? -1 : 1; o.walk = rnd(.6, 1.3); } if (rnd() < .3) { sfx.nya(); pop('ニャー', p.x, p.y - 50, '#fff3d0', 32); }
}
function chickStep(o, dt) { // ひよこは気ままに歩く
  const b = o.b, p = b.position; Body.setAngle(b, b.angle * .8); o.hopT = (o.hopT || rnd(.3, 1.2)) - dt; if (o.hopT <= 0 && Math.abs(b.velocity.y) < 1) { const tx = o.love ? me.x : p.x + rnd(-200, 200); o.dir = Math.sign(tx - p.x) || 1; Body.setVelocity(b, { x: o.dir * rnd(1.5, 3.4), y: -rnd(3, 5) }); o.hopT = rnd(.35, .9); if (rnd() < .25) { sfx.piyo(); pop(o.love ? 'ピヨ♪' : 'ピヨ', p.x, p.y - 40, '#fff3a0', 28); } }
  if (b.velocity.y > 3) Body.setVelocity(b, { x: b.velocity.x, y: 3 }); o.temp = 20; o.burn = 0;
}
let booted = 0;
const EVN = { inseki: 'ゴゴゴゴ', hiko: 'キーーーン', geyser: 'ゴゴゴゴ…', hat: 'ドサドサドサ…', neko: 'ニャー', carts: 'ガラガラガラ…', crash: '大暴落', mam: 'ドドドドド…', dark: 'ブツンッ', quake: 'グラグラ…' };
function startEv(k) {
  ev = { k, t: 0 }; hint({ inseki: '隕石が来る！ 壁から離れろ', hiko: '飛行機が近い。近すぎる！', geyser: '床の下で何かがわいている！', hat: '店長が発注を間違えた！', neko: '野良猫が入ってきた', carts: 'カートの大群だ！', crash: '株価が大暴落！ 今のやらかしは2倍', mam: '何か大きいのが来る！', dark: '停電だ！ 火をつければ明るい', quake: '地震だ！' }[k]); later(2.6, () => hint('')); pop(EVN[k], 560, 300, '#fff', 64);
  if (k === 'geyser') { ev.x = pick([300, 440, 580]); sfx.rumble(); say('館内放送　床から湯が出ます。仕様です', 1); } if (k === 'inseki') { sfx.rumble(); sfx.alarm(); say('船内放送　隕石が当たります。いま', 1); } if (k === 'hiko') { ev.x = 1950; sfx.jet(); say('館内放送　飛行機が館内を通ります', 1); } if (k === 'mam') { ev.x = 1650; ev.wait = 1.2; sfx.rumble(); } if (k === 'dark') sfx.off(); if (k === 'hat') { ev.n = 0; sfx.roll(); say('店内放送　発注の0が1つ多かったです', 1); later(1.6, () => { if (run) { mgr = { t: 0, s: '0を1つ\n多く押した' }; sfx.drop(); } }); } if (k === 'neko') { for (const q of objs.filter(q => q.kind === 'neko' && q !== me.hold && q !== me.hat)) kill(q); const o = spawn('neko', 870, FLOOR - 4, { x: -6, y: -7 }); o.dir = -1; o.walk = 1.6; o.actT = 1.8; o.life = 19; sfx.door(); sfx.nya(); crime('neko', 780, 640); say('店内放送　猫が店内にいます。触ると損です', 1); } if (k === 'crash') { ev.lo = ev.h0 = hid; sfx.alarm(); say('速報　株価が大暴落', 1); } if (k === 'carts') { ev.n = 0; sfx.roll(); } if (k === 'quake') sfx.rumble();
}
function evStep(dt) {
  if (ev && ev.k === 'spr') { ev.t += dt; for (let i = 0; i < 4; i++) P(rnd(0, 940), 190, rnd(-1, 1), rnd(4, 9), 'mizu', 1.9, rnd(6, 10));  if (ev.t > 4) ev = null; return; }
  if (evs.length && !les && clock < evs[0][0] && !ev && cust && !cust.won && cust.st === 'wait') startEv(evs.shift()[1]); if (!ev) return; ev.t += dt;
  if (ev.k === 'dark' && ev.t > 11) { ev = null; sfx.ding(); }
  else if (ev.k === 'crash') { if ((ev.t * 2 | 0) !== ((ev.t - dt) * 2 | 0) && hid > 1) { hid--; setHid(); } ev.lo = Math.min(ev.lo, hid); if (hid >= ev.lo + 12 && !ev.up) { ev.up = 1; later(.3, () => crime('vrec', 700, 380)); say('速報　株価がV字回復。理由は不明', 1); } if (ev.t > 11) ev = null; }
  else if (ev.k === 'geyser') geyserStep(dt); else if (ev.k === 'hiko') hikoStep(dt); else if (ev.k === 'inseki') insekiStep();
  else if (ev.k === 'neko') { if (ev.t > 3) ev = null; }
  else if (ev.k === 'hat') { if (ev.n < 9 && ev.t > .8 + ev.n * .33) { spawn('dan', rnd(90, 800), -90, { x: rnd(-2, 2), y: 4 }).cool = t + .3; if (!ev.n++) crime('hat', 470, 300); } if (ev.t > 6) { for (const o of objs.filter(o => o.kind === 'dan' && o !== me.hold && o !== me.hat)) unbox(o); ev = null; } }
  else if (ev.k === 'carts') { // 棚や床の品には引っかからず、客だけをはねる
    if (ev.n < 5 && ev.t > .7 + ev.n * .55) { const o = spawn('cart', 74, FLOOR - 4, { x: rnd(21, 25), y: -1 }); o.b.collisionFilter.mask = 1 | 4 | 16; o.mob = 1; o.cool = t + 9; if (!ev.n++) crime('carts', 330, 640); sfx.roll(); sfx.whoosh(); }
    for (const o of objs) if (o.mob && o.b.position.x < 760) { Body.setVelocity(o.b, { x: Math.max(o.b.velocity.x, 17), y: o.b.velocity.y }); if (rnd() < .3) P(o.b.position.x - 50, FLOOR - 6, -2, -1, 'steam', .5, 13); }
    if (ev.t > 6) { for (const o of objs.filter(o => o.mob && o !== me.hold && o !== me.cartO && o !== me.hat)) { fan(o.b.position.x, o.b.position.y, 8, 5, 'steam', .8, 26); kill(o); } ev = null; } }
  else if (ev.k === 'quake') { if ((ev.t * 3 | 0) !== ((ev.t - dt) * 3 | 0)) quake(7, 1); if (ev.t > 2.4) ev = null; }
  else if (ev.k === 'mam') {
    if (ev.wait > 0) { ev.wait -= dt; shake = Math.max(shake, 5); if ((ev.t * 4 | 0) !== ((ev.t - dt) * 4 | 0)) quake(2.5); if (ev.wait <= 0) { sfx.mam(); crime('mam', 640, 420); } return; }
    if (ev.back) { ev.x += 13; shake = Math.max(shake, 7); if ((ev.t * 5 | 0) !== ((ev.t - dt) * 5 | 0)) sfx.rumble(); if (ev.x > 1750) ev = null; return; }
    ev.x -= 10.5; shake = Math.max(shake, 7); if ((ev.t * 5 | 0) !== ((ev.t - dt) * 5 | 0)) { sfx.rumble(); quake(3); } if (rnd() < .4) P(ev.x + rnd(-150, 200), FLOOR - 5, rnd(0, 5), -rnd(1, 3), 'steam', .8, 26);
    for (const o of [...objs]) { const p = o.b.position; if (o === me.hold || p.y < 520 || t < (o.mamT || 0) || Math.abs(p.x - (ev.x - 190)) > 90) continue; o.mamT = t + 1.5; sfx.hit(); const vx = -rnd(9, 17), vy = -rnd(12, 20); if (o.cust) { knock(o, vx, vy); o.ko += 2; } else { Body.setVelocity(o.b, { x: vx, y: vy }); Body.setAngularVelocity(o.b, rnd(-.2, .2)); if (!o.d.bit) { o.cool = 0; damage(o, 1, -1, 'chain'); } } }
    if (me.st !== 'ride' && !ev.rode && Math.abs(me.x - (ev.x - 170)) < 90) { ev.rode = 1; if (me.hold || me.st === 'act' || me.st === 'blown') { meBlown(-14, -17); crime('self', me.x, me.y - 330); } else { me.st = 'ride'; me.cmd = null; me.emo = null; me.view = 'side'; me.dir = -1; me.t = 0; crime('ride', me.x, 360); sfx.power(); } }
    if (me.st === 'ride') { me.x = ev.x + 20; me.y += (FLOOR - 385 + Math.sin(t * 16) * 14 - me.y) * .3; if (me.x < 230) { me.st = 'idle'; meBlown(9, -15); } }
    if (ev && ev.x < -500) ev = null;
  }
}
/* ---------- 温泉旅館: 湯かさ ---------- */
// 叩くほど湯がたまる。物は浮き、深いほど給料が上がる。満タンで栓が抜け、全部流れて空になる
const YUMAX = 360, YB = { yubune: 2, takkyu: 1.7, zen: 1.5, oke: 2.4, makura: 1.8, tama2: 3.2, egg: 1.15, manju: 1.25, gyunyu: 1.3, tanuki: 1.12, shishi: 1.35, massage: 1.08, karaoke: 1.08 }; // 浮きやすさ
const newYu = () => ({ h: 0, d: 0, out: 0, hip: 0, c: new Float32Array(48), v: new Float32Array(48), plug: null }); // h:湯かさ d:見た目の湯かさ c,v:水面の高さと速さ
let yu = newYu();
const yuMul = () => 1 + Math.round(clamp(yu.d / YUMAX, 0, 1) * 10) / 10, yuAdd = n => { if (yuOn() && !(yu.out > 0) && !(fin && fin.fall)) yu.h = Math.min(YUMAX, yu.h + n); };
const yuY = x => { const d = yu.d, i = (x + 60) / 1060 * 47, a = i | 0, w = i > 0 && i < 47 ? yu.c[a] + (yu.c[Math.min(47, a + 1)] - yu.c[a]) * (i - a) : 0; return FLOOR - d - w * Math.min(1, d / 60) - (calm ? 0 : (Math.sin(x * .013 + t * 1.7) + Math.sin(x * .021 - t * 1.2)) * Math.min(5, d * .06)); };
function yuHit(x, v) { const i = Math.round((x + 60) / 1060 * 47); for (let j = -2; j < 3; j++) if (i + j >= 0 && i + j < 48) yu.v[i + j] -= v * .5 * (1 - Math.abs(j) / 3); const n = Math.min(9, Math.abs(v) * .7); for (let k = 0; k < n; k++) P(x + rnd(-26, 26), FLOOR - yu.d, rnd(-5, 5), -rnd(2, 5 + Math.abs(v) * .4), 'mizu', .9, rnd(4, 9)); if (Math.abs(v) > 7) sfx.splash(x); }
function yuFlood() { // 栓が抜ける
  yu.out = 3.4; yu.plug = { x: 320, y: FLOOR - 60, vx: 6, vy: -25, a: 0 }; crime('flood', 470, 470); pop('スポンッ', 320, 800, '#fff', 76); say('館内放送　湯の栓が抜けました。流れてください', 1); sfx.pon(); sfx.flush(); sfx.splash(); shake = Math.max(shake, 16); later(.1, () => goal('y_nagare'));
  for (const c of [...line]) if (!['leave', 'enter', 'held'].includes(c.st) && c.who !== 'gho') { crime('nagare', c.b.position.x, c.b.position.y - 190); knock(c, -13, -8); }
}
function yuStep(dt) {
  if (!yuOn()) return; const y = yu; if (y.plug) { const q = y.plug; q.vy += .75; q.x += q.vx; q.y += q.vy; q.a += .2; if (q.y > 1200) y.plug = null; } if (fin && fin.fall) { y.h = 0; y.out = 0; }
  if (y.out > 0) { y.out -= dt; y.h = Math.max(0, y.h - YUMAX / 2.7 * dt); if (rnd() < .5) P(320 + rnd(-60, 60), yuY(320), rnd(-2, 2), -rnd(1, 4), 'mizu', .6, 8); } else { if (y.h >= YUMAX && line.some(c => !['leave', 'enter'].includes(c.st))) yuFlood(); else y.h = Math.max(0, y.h - 2.2 * dt * (y.h < YUMAX)); }
  y.d += (y.h - y.d) * .07; if (y.d < .5 && !y.h) y.d = 0; if (y.d > 150 && !y.hip) { y.hip = 1; crime('yukasa', 470, 560); } else if (y.d < 90) y.hip = 0;
  for (let i = 0; i < 48; i++) { const L = y.c[Math.max(0, i - 1)], r = y.c[Math.min(47, i + 1)]; y.v[i] += (L + r - 2 * y.c[i]) * .16 - y.c[i] * .02; y.v[i] *= .965; } for (let i = 0; i < 48; i++) y.c[i] = clamp(y.c[i] + y.v[i], -70, 70);
  if (!y.d) { for (const o of objs) o.wet = 0; return; } const G = eng.gravity.y * eng.gravity.scale, flow = y.out > 0 ? y.out > 1.7 ? -1 : .75 : 0;
  for (const o of objs) { // 浮く力と、湯の重さ
    const b = o.b; if (b.isStatic || o.dead || o === me.hold || o === me.hat || o.who === 'gho' || (o.cust && (o.inToilet || ['float', 'defl'].includes(o.st) || (o.st === 'leave' && ['fly', 'ufo', 'ascend'].includes(o.how))))) { o.wet = 0; continue; }
    const p = b.position, v = b.velocity, hh = (o.d.h || o.d.r * 2) / 2, s = clamp((p.y + hh - (FLOOR - y.d)) / (2 * hh), 0, 1), on = s > .1; if (on !== !!o.inW) { o.inW = on; if (Math.abs(v.y) > 3.5) yuHit(p.x, v.y); } o.wet = s; if (!s) continue;
    Body.applyForce(b, p, { x: flow * b.mass * .0016 * s, y: -b.mass * G * s * (o.cust ? 1.1 : YB[o.kind] || (o.d.m ? 1.08 : 1.35)) }); Body.setVelocity(b, { x: v.x * (1 - .03 * s), y: v.y * (1 - .08 * s) }); if (!o.cust) Body.setAngularVelocity(b, b.angularVelocity * .95 - Math.sin(b.angle) * .004 * s);
    if (o.burn > 0 && s > .4) { o.burn = 0; o.temp = 20; for (let i = 0; i < 8; i++) P(p.x + rnd(-40, 40), p.y, rnd(-1, 1), -3, 'steam', 1.2, 24); } if (o.cust) o.temp += (48 - o.temp) * 3 * s * dt;
  }
  if (me.st === 'walk' && me.y > FLOOR - 20 && y.d > 20) { yuHit(me.x + me.dir * 40, 1.2); if (rnd() < .3) P(me.x + me.dir * 50, FLOOR - y.d, me.dir * rnd(1, 6), -rnd(2, 7), 'mizu', .7, rnd(4, 9)); } if (!calm && rnd() < .12 + y.d / 1400) P(rnd(0, 940), FLOOR - y.d - 8, rnd(-.4, .4), -rnd(.5, 1.6), 'steam', 1.9, rnd(18, 34));
}
function yuDraw(g, x0, x1) { // 物の手前に、すける湯を重ねる
  const y = yu, d = y.d; if (!yuOn() || d < 2 || (fin && fin.tiles)) return; const S = (x1 - x0) > 1500 ? 40 : 22, line0 = () => { for (let x = x0; x <= x1 + S; x += S) g.lineTo(x, yuY(x)); };
  g.save(); g.beginPath(); g.moveTo(x0, 1100); line0(); g.lineTo(x1 + S, 1100); g.closePath(); const q = g.createLinearGradient(0, FLOOR - d, 0, FLOOR + 60); q.addColorStop(0, 'rgba(126,226,222,.40)'); q.addColorStop(1, 'rgba(36,138,168,.62)'); g.fillStyle = q; g.fill(); g.clip();
  g.fillStyle = 'rgba(235,255,250,.14)'; for (let i = 0; i < 9; i++) { const u = calm ? 0 : t * (12 + i % 3 * 8), x = x0 + ((i * 263 + u) % (x1 - x0 + 300)) - 150, yy = FLOOR - d + 24 + i * 47 % Math.max(30, d); g.beginPath(); g.ellipse(x, yy, 70 + i % 4 * 26, 4 + i % 3 * 2, 0, 0, 7); g.fill(); } g.restore();
  g.lineJoin = g.lineCap = 'round'; for (const [w, c, o] of [[12, 'rgba(190,250,244,.35)', 7], [4.5, 'rgba(255,255,255,.85)', 0]]) { g.strokeStyle = c; g.lineWidth = w; g.save(); g.translate(0, o); g.beginPath(); line0(); g.stroke(); g.restore(); }
  if (y.out > 0) { const k = Math.min(1, y.out, d / 60), yy = yuY(320); g.strokeStyle = `rgba(255,255,255,${.7 * k})`; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(320, yy + 12 + i * 9, 110 - i * 24, 17 - i * 3.4, 0, t * 9 + i, t * 9 + i + 4.4); g.stroke(); } }
}
function yuGauge(g) { // 壁の湯かさ計
  const x = 676, w = 42, y0 = FLOOR - YUMAX - 24, y1 = 918, hot = yu.d > YUMAX * .8 && (calm || t % .4 < .2); g.fillStyle = 'rgba(40,20,8,.28)'; g.beginPath(); g.roundRect(x + 5, y0 + 6, w, y1 - y0, 8); g.fill(); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#e2b878'); q.addColorStop(1, '#b9854a'); g.fillStyle = q; g.beginPath(); g.roundRect(x, y0, w, y1 - y0, 8); g.fill(); g.strokeStyle = '#6b4322'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#4a2c1a'; for (let h = 30; h < YUMAX; h += 30) g.fillRect(x + 3, FLOOR - h - 1.5, h % 60 ? 8 : 14, 3); g.font = `400 21px ${FT}`; g.textAlign = 'center'; for (const [h, s] of [[70, '足'], [150, '腰'], [250, '肩'], [YUMAX - 4, '満']]) { g.fillStyle = s === '満' ? hot ? '#fff' : '#c4351d' : '#4a2c1a'; if (s === '満' && hot) { g.save(); g.fillStyle = '#d6202a'; g.beginPath(); g.arc(x + 26, FLOOR - h - 1, 15, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff'; } g.fillText(s, x + 26, FLOOR - h + 7); }
}
function yuNiwa(g) { // 窓の外の雪と湯けむり
  g.save(); g.beginPath(); g.rect(-543, 298, 484, 540); g.rect(1052, 298, 390, 540); g.clip(); for (let i = 0; i < 7; i++) { const u = (t * .06 + i / 7) % 1, x = (i % 2 ? -480 + i * 60 : 1080 + i * 50) + Math.sin(t * .5 + i) * 26; g.globalAlpha = .26 * Math.sin(u * Math.PI); cell(g, i % 2 ? FX.puff : FX.puff2, x, 790 - u * 260, 190 + u * 90, i + t * .1); }
  g.globalAlpha = .85; g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const u = (t * (.06 + i % 5 * .012) + i * .137) % 1, x = (i % 2 ? -550 + i * 97 % 500 : 1050 + i * 71 % 400) + Math.sin(t * .8 + i) * 20; g.beginPath(); g.arc(x, 290 + u * 560, 1.6 + i % 3, 0, 7); g.fill(); } g.restore(); g.globalAlpha = 1;
}
function geyserStep(dt) { // 間欠泉。床から噴き出し、湯も増える
  const e = ev; if (e.t < 1.2) { shake = Math.max(shake, 5); if (rnd() < .6) P(e.x + rnd(-60, 60), FLOOR - 4, rnd(-2, 2), -rnd(2, 6), rnd() < .5 ? 'steam' : 'mizu', .8, rnd(8, 20)); return; }
  if (!e.on) { e.on = 1; crime('geyser', e.x, 420); sfx.splash(e.x); sfx.power(); shake = Math.max(shake, 15); } if (e.t > 4.4) { ev = null; return; } yuAdd(24 * dt); if ((e.t * 3 | 0) !== ((e.t - dt) * 3 | 0)) sfx.splash(e.x);
  for (let i = 0; i < 3; i++) P(e.x + rnd(-40, 40), FLOOR - rnd(120, 330), rnd(-7, 7), -rnd(4, 14), 'mizu', 1.2, rnd(6, 12)); for (const o of objs) { const p = o.b.position; if (o === me.hold || o === me.hat || o.b.isStatic || Math.abs(p.x - e.x) > 105 || p.y < 300) continue; if (o.cust) { if (!['leave', 'enter'].includes(o.st) && !(t < (o.gyT || 0))) { o.gyT = t + 1.5; o.mizuN += 3; o.temp += 12; knock(o, rnd(-6, 6), -21); } } else Body.setVelocity(o.b, { x: o.b.velocity.x + rnd(-.8, .8), y: Math.max(-16, o.b.velocity.y - 2.2) }); }
  if (Math.abs(me.x - e.x) < 80 && ['idle', 'walk'].includes(me.st) && !(t < (e.meT || 0))) { e.meT = t + 2; crime('self', me.x, me.y - 330); meBlown(me.x < e.x ? -7 : 7, -20); }
}
function geyserDraw(g) { const e = ev, I = IMG.geyser; if (!e || e.k !== 'geyser' || !I || !I.width || e.t < 1.1) return; const k = Math.min(1, (e.t - 1.1) * 6) * Math.min(1, Math.max(0, (4.5 - e.t) * 4)), h = 430 * k * (calm ? 1 : 1 + Math.sin(t * 31) * .05); if (h > 5) g.drawImage(I, e.x - 135 + (calm ? 0 : Math.sin(t * 43) * 3), FLOOR + 12 - h, 270, h); }
function throwBack(o, c, k) { // 客が投げ返してくる
  c.nag = t + 1.2; c.nagS = k === 'saru' ? 'ウキーッ！' : 'やったな？'; later(.5, () => {
    if (o.dead || o === me.hold || o === me.hat || ['leave', 'held'].includes(c.st)) return; const p = c.b.position, f = o.b.collisionFilter; Body.setPosition(o.b, { x: clamp(p.x - 60, 60, 880), y: Math.max(120, p.y - 150) }); f.mask = 1 | 16; Body.setVelocity(o.b, lob(o.b, me.x, me.y - 190, 26)); Body.setAngularVelocity(o.b, -.2); o.wasThrown = o.thrown = 0; o.cool = t + .7; o.back = t + 1; o.bk = k; c.sv = -.12; sfx.toss(); pop('お返しします', clamp(p.x, 200, 740), p.y - 210, '#ffe0f4', 38); later(1, () => { f.mask = 1 | 2 | 4 | 8 | 16 | 32; });
  });
}
function backHit(o) { const p = o.b.position; if (Math.abs(p.x - me.x) > 80 || Math.abs(p.y - me.y + 180) > 160 || ['blown', 'down', 'ride', 'cart'].includes(me.st)) return; o.back = 0; crime(o.bk, me.x, me.y - 330); sfx.hit(); hitFx(p.x, p.y, 210); meBlown(Math.sign(me.x - p.x) * 7 || -7, -10); }
function bakeru(o, dir) { // たぬきの置物は、叩くと別の物に化ける
  if (o.dead) return; const { x, y } = o.b.position, k = pick(['oke', 'makura', 'gyunyu', 'bana', 'cola', 'yubune']); kill(o); sfx.pon(); fan(x, y, 18, 7, 'steam', 1, 34); pop('ドロン', x, y - 80, '#e8dcff', 52); crime('tanuki', x, y - 130); const q = spawn(k, x, y + 40, { x: dir * rnd(5, 10), y: -9 }); q.cool = t + .6;
  const back = () => { if (!run || (fin && fin.fall)) return; if (!q.dead && (q === me.hold || q === me.hat)) { later(2, back); return; } let a = x, b = -60; if (!q.dead) { a = clamp(q.b.position.x, 60, 880); b = q.b.position.y; fan(a, b, 14, 6, 'steam', .9, 30); kill(q); } if (!objs.some(o => o.kind === 'tanuki')) spawn('tanuki', a, b).cool = t + .5; }; later(7, back);
}
/* ---------- 空港: ベルトコンベア ---------- */
// 上の棚 → 下の棚 → 床 → ゲート → 天井の投入口、と物が一周する。叩くほど速く、速いほど給料が上がる。限界を超えると暴走して止まる
const KUX = 345, newKb = () => ({ h: 0, dir: 1, v: 0, pos: 0, out: 0, half: 0, gl: 0, gr: 0, ch: 0, cool: 0, sn: 0 }); // h:熱さ0〜100 v:棚の速さ(床は逆向き) gl,gr,ch:ゲートと投入口のゆれ
let kb = newKb(), floorB; const SUIT = o => o.kind === 'suit' || o.kind === 'suity';
const kuMul = () => kb.out > 0 ? 2 : 1 + Math.round(clamp(kb.h / 100, 0, 1) * 10) / 10, kuAdd = n => { if (kuOn() && !(kb.out > 0) && !(fin && fin.fall)) kb.h = Math.min(100, kb.h + n); };
const kuSoft = o => { if (!kuOn() || Math.abs(kb.v) < .3) return 0; if (o.kuT > t) return 1; o.kuT = t + 7; return 0; }; // 流れて落ちるたびには壊れない
function kuBoso() { // 限界を超えた
  const d = kb.dir; kb.out = 3.2; crime('boso', 470, 470); pop('ガガガガガ', 470, 640, '#fff', 76); say('館内放送　ベルトが限界です。つかまってください', 1); sfx.alarm(); sfx.jet(); shake = Math.max(shake, 16);
  for (const c of [...line]) if (!['leave', 'enter', 'held'].includes(c.st) && c.who !== 'gho') knock(c, -d * 12, -7);
  for (const o of objs) if (!o.cust && o !== me.hold && o !== me.hat) Body.setVelocity(o.b, { x: o.b.velocity.x + (o.b.position.y > 700 ? -d : d) * 9, y: o.b.velocity.y - 3 });
}
function kuStep(dt) {
  if (!kuOn()) return; const q = kb; if (fin && fin.fall) q.h = q.out = 0;
  if (q.out > 0) { shake = Math.max(shake, 4); if ((q.out -= dt) <= 0) { q.out = q.h = 0; sfx.off(); pop('プシュー', 470, 640, '#dff6ff', 60); say('館内放送　安全装置が働きました。いま', 1); } }
  else if (q.h >= 100 && line.some(c => !['leave', 'enter'].includes(c.st))) kuBoso(); else q.h = Math.max(0, q.h - 2.5 * dt * (q.h < 100));
  const tv = q.dir * (q.out > 0 ? 15 : (q.h / 100) ** 1.15 * 8.5); q.v += (tv - q.v) * .06; if (Math.abs(q.v) < .04) q.v = 0; const v = q.v; q.pos += v; if (q.h > 55 && !q.half) { q.half = 1; crime('belt', 470, 520); } else if (q.h < 30) q.half = 0;
  for (const s of shelves) s.positionPrev.x = s.position.x - v; floorB.positionPrev.x = floorB.position.x + v; // 動く床。乗った物は、まさつで運ばれる
  for (const k of ['gl', 'gr', 'ch', 'cool']) q[k] = Math.max(0, q[k] - dt); if (!v) return; if ((q.sn -= dt) <= 0) { q.sn = clamp(1.6 / Math.abs(v), .16, 1.2); sfx.belt(470); }
  const L = v > 0, hot = Math.abs(v) > .35;
  for (const o of [...objs]) {
    const b = o.b, p = b.position; if (o.dead || b.isStatic || o === me.hold || o === me.hat || o === me.cartO || o.who === 'gho' || o.fly > 0) continue; const low = p.y > 700;
    if (o.cust) { if (o.inToilet || ['leave', 'enter', 'held', 'float', 'defl'].includes(o.st) || !low) continue; if (['wait', 'panic'].includes(o.st)) Body.setPosition(b, { x: p.x - v * (o.who === 'riki' ? .45 : 1), y: p.y }); if (o.id === 'toilet' && !o.won) continue; if (hot && !o.won && !q.cool && (L ? p.x < 74 : p.x > 884)) kuLoop(o, L); continue; }
    if (!hot || q.cool || (o.d.bit && o.age < .6)) continue;
    if (!L && !low && p.y > SHELF2 && b.bounds.min.x < 16) { const hh = (o.d.h || o.d.r * 2) / 2; q.gl = .4; q.cool = .15; Body.setAngle(b, 0); Body.setPosition(b, { x: (o.d.w || o.d.r * 2) / 2 + 24, y: FLOOR - hh - 3 }); Body.setVelocity(b, { x: -v, y: 0 }); o.cool = t + .4; sfx.belt(40); continue; } // 下の棚の左端は、壁の中を通って床へ出る
    if (low && (L ? b.bounds.min.x < 16 : b.bounds.max.x > 924)) { const w = (o.d.w || o.d.r * 2) / 2; if (o.d.bit || !objs.some(k => k !== o && !k.cust && !k.d.bit && k !== me.hold && k.b.position.y < SHELF2 && Math.abs(k.b.position.x - KUX) < w + (k.d.w || 40) / 2)) kuLoop(o, L); }
  }
  if (['idle', 'down'].includes(me.st) && me.y > FLOOR - 2) { me.x = clamp(me.x - v * (me.st === 'down' ? .7 : .35), 46, 894); if (Math.abs(v) > 5.5 && !(t < (me.kuT || 0)) && (L ? me.x < 48 : me.x > 892)) { me.kuT = t + 10; q[L ? 'gl' : 'gr'] = q.ch = .4; me.x = KUX; me.y = 250; meBlown(v * .6, 1); crime('meloop', KUX, 330); sfx.pon(); } }
}
function kuLoop(o, L) { // ゲートに入り、天井の投入口から出てくる
  const b = o.b, p = b.position, hh = o.cust ? 140 : (o.d.h || o.d.r * 2) / 2; kb[L ? 'gl' : 'gr'] = kb.ch = .4; kb.cool = kb.out > 0 ? .12 : o.d.bit ? .1 : .32; fan(L ? 50 : 890, p.y, 5, 5, 'steam', .5, 20); sfx.belt(p.x); o.cool = t + .5; o.kuT = Math.max(o.kuT || 0, t + 1.5);
  Body.setAngle(b, 0); Body.setAngularVelocity(b, 0); Body.setPosition(b, { x: KUX + (o.d.bit ? rnd(-30, 30) : 0), y: o.cust ? 250 : SHELF2 - hh - 46 }); Body.setVelocity(b, { x: kb.v * .5, y: 2 }); fan(KUX, 236, 5, 5, 'steam', .5, 18);
  if (o.cust) { o.ko++; sfx.pon(); knock(o, kb.v * .7, 2); crime('loopc', KUX, 330); if (o.id === 'k_isogu') on(o, () => done()); } else if (o.d.m) crime('loopm', KUX, 330);
}
function suitOpen(o, dir) { // スーツケースの中身が全部出る
  if (o.dead) return; const { x, y } = o.b.position, v = o.b.velocity; kill(o); crime('suit', x, y - 90); sfx.pins(x); fan(x, y, 12, 8, 'conf:#fff', .9, 8); { const e = spawn('suito', x, y + 40, { x: v.x * .3, y: -4 }); e.cool = t + .5; e.age = 5; } const c = line.find(c => c.id === 'k_pan' && !c.won && c.st === 'wait');
  ['pants', 'pants', ...shuf(['key', 'bana', 'rec', 'coin', 'softc']).slice(0, 2)].forEach((k, i) => { const q = spawn(k, x + rnd(-24, 24), y - 20, { x: dir * rnd(2, 15), y: -rnd(8, 16) }); q.cool = t + .3; if (!i && c && rnd() < .7) { q.b.collisionFilter.mask = 1 | 4 | 16; Body.setVelocity(q.b, lob(q.b, c.b.position.x, c.b.position.y - 70, 34)); } });
  if (!objs.some(SUIT)) later(6, () => { if (run && !(fin && fin.fall) && !objs.some(SUIT)) spawn('suit', KUX, 180).cool = t + .5; });
}
function flyStep(o, dt) { // 模型が自分で飛び回る
  const b = o.b; if (o === me.hold || o === me.hat) { o.fly = 0; return; } o.fly -= dt; o.fa += o.fs * dt * 2.7; const vx = Math.cos(o.fa) * 16, vy = Math.sin(o.fa) * 10; Body.setVelocity(b, { x: vx, y: vy }); Body.setAngle(b, Math.atan2(vy, vx)); Body.setAngularVelocity(b, 0); P(b.position.x - vx * 3, b.position.y - vy * 3, 0, 0, 'steam', .8, 14); if (b.position.y < 190) Body.setPosition(b, { x: b.position.x, y: 190 });
}
function hikoStep(dt) { // 飛行機が館内を通りぬける
  const e = ev; if (e.t < 1.3) { shake = Math.max(shake, 4); return; } if (!e.on) { e.on = 1; crime('hiko', 640, 330); sfx.jet(); kuAdd(25); } e.x -= 17; shake = Math.max(shake, 10); const n = e.x - 330; if ((e.t * 5 | 0) !== ((e.t - dt) * 5 | 0)) sfx.rumble(); if (rnd() < .7) P(e.x + rnd(-200, 300), FLOOR - 5, rnd(0, 6), -rnd(1, 3), 'steam', .8, 26);
  for (const o of [...objs]) { const p = o.b.position; if (o === me.hold || o === me.hat || t < (o.mamT || 0) || Math.abs(p.x - n) > 100 || p.y < 430) continue; o.mamT = t + 2; if (o.cust) { if (['leave', 'enter'].includes(o.st)) continue; sfx.hit(); knock(o, -rnd(9, 15), -rnd(13, 20)); o.ko += 2; } else { Body.setVelocity(o.b, { x: -rnd(8, 16), y: -rnd(8, 17) }); if (!o.d.bit) { o.cool = 0; damage(o, 1, -1, 'chain'); } } }
  if (!e.me && Math.abs(me.x - n) < 90) { e.me = 1; crime('self', me.x, me.y - 330); meBlown(-13, -18); } if (e.x < -900) ev = null;
}
const hikoDraw = g => { const I = IMG.hiko; if (!ev || ev.k !== 'hiko' || ev.t < 1.3 || !I || !I.width) return; shadow(g, ev.x, 420, FLOOR, .35); g.drawImage(I, ev.x - 450, FLOOR - 612 + (calm ? 0 : Math.sin(t * 40) * 4), 900, 620); };
function kuBack(g) { // 動く床と棚
  if (!kuOn() || (fin && fin.tiles)) return; const s0 = kb.pos, on = Math.abs(kb.v) > .05, hot = kb.out > 0 || kb.h > 80, md = (a, b) => ((a % b) + b) % b;
  let d = g.createLinearGradient(0, 914, 0, 972); d.addColorStop(0, '#2f343d'); d.addColorStop(.5, '#22262d'); d.addColorStop(1, '#171a1f'); g.fillStyle = 'rgba(10,20,40,.25)'; g.fillRect(0, 976, 940, 12); g.fillStyle = d; g.fillRect(0, 914, 940, 60); g.save(); g.beginPath(); g.rect(0, 914, 940, 60); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 3; g.beginPath(); for (let x = md(-s0, 34) - 40; x < 980; x += 34) { g.moveTo(x + 7, 914); g.lineTo(x - 7, 974); } g.stroke(); // 床は棚と逆に流れる
  const fd = -kb.dir; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = hot ? '#ff6a4a' : on ? '#ffcf33' : 'rgba(255,207,51,.35)'; g.beginPath(); for (let x = md(-s0, 204) - 210; x < 1100; x += 204) for (const k of [0, 18]) { g.moveTo(x + k - 7 * fd, 932); g.lineTo(x + k + 7 * fd, 944); g.lineTo(x + k - 7 * fd, 956); } g.stroke(); g.restore();
  for (const [y, h] of [[910, 6], [972, 7]]) { d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, '#f4f7fa'); d.addColorStop(1, '#8e98a4'); g.fillStyle = d; g.fillRect(0, y, 940, h); }
  for (const [a, b, y, h] of [[30, 660, SHELF1, 17], [105, 575, SHELF2, 16]]) { g.fillStyle = '#1d2026'; g.beginPath(); g.roundRect(a, y - 1, b - a, h, 8); g.fill(); g.save(); g.beginPath(); g.roundRect(a, y - 1, b - a, h, 8); g.clip(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; g.beginPath(); for (let x = a + md(s0, 26) - 26; x < b + 26; x += 26) { g.moveTo(x, y - 1); g.lineTo(x, y + h); } g.stroke(); g.strokeStyle = hot ? '#ff6a4a' : on ? '#ffcf33' : 'rgba(255,207,51,.4)'; g.lineWidth = 3.5; g.beginPath(); for (let x = a + md(s0, 130) - 130; x < b + 30; x += 130) { g.moveTo(x - 5 * kb.dir, y + 2); g.lineTo(x + 5 * kb.dir, y + 7.5); g.lineTo(x - 5 * kb.dir, y + 13); } g.stroke(); g.restore(); }
  const I = IMG.toin; if (I && I.width) { const q = calm ? 0 : Math.sin(t * 45) * kb.ch * 8; g.drawImage(I, KUX - 80 + q, 104, 160, 150); }
}
function kuFront(g) { // 床の両端のゲート。物より手前に描いて、出入りを隠す
  if (!kuOn() || (fin && fin.tiles)) return; const I = IMG.flap; if (I && I.width) for (const [x, k] of [[0, kb.gl], [940, kb.gr]]) { g.save(); g.translate(x, 980); if (!calm && k > 0) g.transform(1, 0, Math.sin(t * 40) * k * .12, 1, 0, 0); g.drawImage(I, -68, -230, 136, 222); g.restore(); }
}
function kuSora(g) { // 窓の外を飛行機が横切る
  const I = IMG.hiko; if (!I || !I.width) return; g.save(); g.beginPath(); g.rect(-550, 303, 490, 400); g.rect(1052, 303, 398, 400); g.clip(); for (let i = 0; i < 2; i++) { const u = (t * (.03 + i * .017) + i * .43) % 1, x = 1650 - u * 2450, y = 430 + i * 130 - u * 120; g.globalAlpha = .95; g.drawImage(I, x, y, 116 - i * 34, 80 - i * 23); g.globalAlpha = .5; g.fillStyle = '#fff'; g.fillRect(x + 118 - i * 34, y + 40 - i * 12, 130, 3); } g.restore(); g.globalAlpha = 1;
}
/* ---------- 宇宙ステーション: 重力と、壁の穴 ---------- */
// 機械を叩くたびに重力が切れたり戻ったりする。長く浮かせるほど給料が上がり、限界まで浮かせると重力が戻りすぎる
// 爆発や隕石で壁に穴があくと、何でも吸い出される。大きい物か客が詰まると止まり、しばらくするとテープでふさがる
const newZg = () => ({ on: 0, h: 0, heavy: 0, cool: 0, n: 0, land: 0, dropT: -9, hole: null, hcd: 0, tape: [], out: [], look: 0 });
let zg = newZg(); const HOLES = [[712, 435], [615, 205], [470, 735], [240, 455]], gBase = () => twist() === 1 ? .5 : 1.35;
const ucMul = () => zg.heavy > 0 ? 2 : 1 + Math.round(clamp(zg.h / 100, 0, 1) * 10) / 10;
const ucSoft = o => { if (!ucOn() || t > zg.dropT + 1.6) return 0; if (o.ucT > t) return 1; o.ucT = t + 3; return o.d.m && rnd() < .5 ? 1 : 0; }; // まとめて落ちた時は、1つにつき1回だけ痛む
const ucFree = c => !['leave', 'enter', 'held', 'plug', 'defl'].includes(c.st) && !c.inToilet && c.who !== 'gho';
function ucToggle() { if (!ucOn() || t < zg.cool || zg.heavy > 0 || (fin && fin.fall)) return; zg.cool = t + .5; zg.n++; if (zg.on) ucDown(); else ucUp(); }
function ucUp() { // 重力が切れる
  zg.on = 1; eng.gravity.y = 0; sfx.fuwa(); pop('フワッ', 470, 420, '#d9c8ff', 84); crime('muju', 470, 330); waves.push({ x: 470, y: 640, r: 40, max: 620, c: '190,160,255' });
  for (const o of objs) { if (o.cust || o === me.hold || o === me.hat || o.b.isStatic) continue; const v = o.b.velocity; Body.setVelocity(o.b, { x: v.x * .5 + rnd(-1.6, 1.6), y: Math.min(v.y, 0) * .5 - rnd(1.6, 4.4) }); Body.setAngularVelocity(o.b, rnd(-.035, .035)); }
  for (const c of [...line]) if (ucFree(c)) ucLift(c); goal('u_fuwa');
}
function ucLift(c) { if (c.st !== 'tumble') { Body.setInertia(c.b, c.I); Body.setVelocity(c.b, { x: rnd(-1, .6), y: -rnd(2, 3.6) }); Body.setAngularVelocity(c.b, rnd(-.02, .02)); } c.st = 'tumble'; c.still = 0; c.shock = Math.max(c.shock, .7); }
function ucDown(max) { // 重力が戻って、全部落ちる
  zg.on = 0; zg.dropT = t; zg.land = .34; eng.gravity.y = gBase() * (max ? 2.4 : 1); sfx.whiz(); if (max) { zg.heavy = 2.2; crime('gmax', 470, 330); pop('ズシーーン', 470, 420, '#ff9a7a', 92); say('船内放送　重力を戻しすぎました', 1); }
  for (const o of objs) { if (o === me.hold || o === me.hat || o.b.isStatic || (o.cust && !ucFree(o))) continue; Body.setVelocity(o.b, { x: o.b.velocity.x * .5, y: max ? 20 : 11 }); }
}
function ucHole(x, y, big) { // 壁に穴があく
  if (!ucOn() || zg.hole || (t < zg.hcd && !big) || fin) return; const [hx, hy] = HOLES.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; zg.tape = zg.tape.filter(q => q[0] !== hx || q[1] !== hy);
  zg.hole = { x: hx, y: hy, r: 0, t: 0, open: 0, plug: null, pt: 0 }; sfx.slam(); sfx.suu(hx); shake = Math.max(shake, 16); pop('ベリッ', hx - 60, hy - 90, '#fff', 66); crime('ana', clamp(hx, 200, 700), hy - 120); chunks(hx, hy, 8, 12, [FX.metal, FX.shard]); say('船内放送　窓が1つ増えました', 1); goal('u_soto');
}
function ucSeal() { const q = zg.hole; if (!q) return; zg.hole = null; zg.hcd = t + 9; zg.tape.push([q.x, q.y, rnd(-.4, .4)]); sfx.paper(q.x); sfx.pon(); pop('ペタッ', q.x, q.y - 40, '#dff6ff', 54); fan(q.x, q.y, 8, 5, 'steam', .6, 20); }
function holeStep(dt) {
  const q = zg.hole; if (!q) return; q.t += dt; q.r += (76 - q.r) * .2; const stay = line.some(c => c.id === 'u_ana' && !c.won && c.st !== 'leave');
  if (q.plug) { // 詰まっている間は、吸い出しが止まる
    const o = q.plug, b = o.b; if (o.dead || me.hold === o || me.hat === o || (o.cust && o.st !== 'plug')) { q.plug = null; q.skip = o; q.skT = t + 1.5; if (o.cust && o.won) ucSeal(); return; }
    q.pt += dt; const w = Math.sin(t * 17) * (o.cust ? .1 : .035); Body.setPosition(b, { x: q.x, y: q.y + (o.cust ? 34 : 0) }); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0); Body.setAngle(b, (o.cust ? 0 : q.pa) + w); if (o.cust) o.shock = Math.max(o.shock, .3); else o.cool = t + .1;
    if (q.pt > (o.cust ? 3.2 : 4.5)) { q.plug = null; if (o.cust) { o.st = 'tumble'; o.still = 0; Body.setInertia(b, o.I); } Body.setVelocity(b, { x: q.x > 470 ? -5 : 5, y: -3 }); sfx.pon(); ucSeal(); } return;
  }
  q.open += dt; if (rnd() < .5) { const a = rnd(6.28), r = rnd(180, 460); P(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, -Math.cos(a) * r / 20, -Math.sin(a) * r / 20, 'steam', .32, rnd(8, 16)); } if ((q.open * 1.6 | 0) !== ((q.open - dt) * 1.6 | 0)) sfx.suu(q.x);
  for (const o of [...objs]) {
    if (o === me.hold || o === me.hat || o === me.cartO || o.b.isStatic || (q.skip === o && t < q.skT) || (o.cust && !ucFree(o))) continue; const b = o.b, p = b.position, dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, near = clamp(1 - d / 820, 0, 1); if (!near) continue;
    if (d < (o.d.bit ? 60 : 74) && q.r > 60) { ucCatch(q, o); if (q.plug) return; continue; }
    const k = (o.cust ? .95 : o.d.bit ? 1.1 : o.d.m ? .34 : .8) * near * (zg.on ? .6 : 1), v = b.velocity; if (o.cust) { if (d > 520 && !zg.on) continue; if (o.st !== 'tumble') ucLift(o); o.still = 0; } if (d < 300) b.collisionFilter.mask &= ~32; else if (o.ucM) { b.collisionFilter.mask = o.ucM; o.ucM = 0; }
    Body.setVelocity(b, { x: clamp(v.x * .97 + dx / d * k, -17, 17), y: clamp(v.y * .97 + dy / d * k, -17, 17) });
  }
  if (q.open > 3.2 && !q.me && ['idle', 'down'].includes(me.st) && !me.hold && !stay) { q.me = 1; const n = 24; meBlown((q.x - me.x) / n, (q.y + 170 - me.y) / n - .75 * n / 2); pop('アッ', me.x, me.y - 380, '#fff', 64); later(n / 60, () => { if (me.st !== 'blown' || !zg.hole) return; sfx.pon(); sfx.suu(q.x); crime('ucme', q.x, q.y - 120); fan(q.x, q.y, 10, 6, 'steam', .6, 24); me.x = 200; me.y = -900; me.vx = 2; me.vy = 4; later(.9, () => pop('ただいま', 300, 330, '#ffe27a', 50)); }); }
  if (q.open > (stay ? 99 : 8)) { say('船内放送　穴はテープで直しました', 1); ucSeal(); }
}
function ucCatch(q, o) { // 穴に着いた。小さい物は外へ、大きい物と客は詰まる
  const b = o.b, big = o.cust || Math.max(o.d.w || 0, o.d.h || 0, (o.d.r || 0) * 2) >= 88; b.collisionFilter.mask |= 32;
  if (!big) { zg.out.push({ k: o.kind, x: rnd(-540, 1440), y: rnd(380, 720), a: rnd(6), v: rnd(6, 16) }); if (zg.out.length > 8) zg.out.shift(); if (!o.d.bit) { pop('スポッ', q.x, q.y - 60, '#dff6ff', 50); sfx.pon(); } crime('sui', q.x, q.y - 110); kill(o); return; }
  q.plug = o; q.pt = 0; q.pa = Math.round(b.angle / (Math.PI / 2)) * Math.PI / 2 + .12; sfx.bonk(q.x); shake = Math.max(shake, 9); pop('ギュムッ', q.x, q.y - 80, '#ffe27a', 64); if (o.cust) { o.st = 'plug'; o.ko += 2; o.shock = 1.4; crime('fusaguc', clamp(q.x, 200, 700), q.y - 130); } else crime('fusagu', clamp(q.x, 200, 700), q.y - 130);
  for (const c of [...line]) if (c.id === 'u_ana' && !c.won && c.st !== 'enter') on(c, () => done(o === c ? '穴はふさがった。本人で' : 0));
}
function ucStep(dt) {
  if (!ucOn()) return; const q = zg; if (fin && fin.fall) { if (q.on || q.heavy) { q.on = q.heavy = 0; eng.gravity.y = gBase(); } if (q.hole) { const o = q.hole.plug; if (o && o.cust && o.st === 'plug') o.st = 'tumble'; q.hole = null; } return; }
  q.look += (q.on - q.look) * .08; const busy = line.some(c => !['leave', 'enter'].includes(c.st));
  if (q.land > 0 && (q.land -= dt) <= 0) { const n = objs.filter(o => !o.d.bit).length; sfx.dosun(); shake = Math.max(shake, q.heavy > 0 ? 24 : 14); pop('ドスン', 470, 780, '#ffe27a', 82); if (n > 3) crime('dosun', 470, 640); goal('u_ochi'); for (const x of [120, 330, 540, 740]) fan(x, FLOOR - 6, 4, 6, 'steam', .6, 24); if (q.heavy <= 0) q.h *= .55; }
  if (q.heavy > 0) { shake = Math.max(shake, 3); if ((q.heavy -= dt) <= 0) { q.heavy = q.h = 0; eng.gravity.y = gBase(); q.cool = t + .3; } } else if (q.on) { q.h = Math.min(100, q.h + 8 * dt); if (q.h >= 100 && busy) { q.n++; ucDown(1); } } else q.h = Math.max(0, q.h - 3.5 * dt);
  if (q.on) for (const o of objs) { // 浮いている間は、ゆっくりただよう
    const b = o.b, p = b.position, v = b.velocity; if (o === me.hold || o === me.hat || b.isStatic) continue; if (o.cust) { if (o.st === 'leave' || o.st === 'enter') { if (!['fly', 'ufo', 'ascend'].includes(o.how)) Body.setVelocity(b, { x: v.x, y: clamp((FLOOR - 140 - p.y) * .08, -6, 6) }); continue; } if (!ucFree(o)) continue; ucLift(o); }
    let { x, y } = v; const s = Math.hypot(x, y); if (s > 2.4 && !(o.runaway > 0) && !(o.thrown && s > 7)) { x *= .985; y *= .985; } else if (s < .5) { x += rnd(-.12, .12); y += rnd(-.12, .12); } if (p.y < (o.cust ? 330 : 230)) y += .3; if (p.y > FLOOR - 60 && !o.d.bit) y -= .06; if (p.x > 880) x -= .15; if (p.x < 60) x += .15; Body.setVelocity(b, { x, y });
  }
  for (const c of line) if (c.id === 'u_ana' && !c.won && c.st === 'wait' && !q.hole && !(c.anT > t)) { c.anT = t + 6; ucHole(712, 435, 1); } holeStep(dt);
}
function uekiGrow(o) { // 実験の植物は、叩くと育ちすぎる
  if (o.dead) return; const { x, y } = o.b.position; kill(o); sfx.power(); sfx.pon(); fan(x, y, 14, 7, 'conf:#a56be0', 1.1, 9); pop('ニョキッ', x, y - 100, '#d9a8ff', 62); crime('ueki', x, y - 150); const q = spawn('ueki2', clamp(x, 80, 860), y + 50, { x: 0, y: -5 }); q.cool = t + .6; q.gt = t; q.bt = t + 1.2; q.end = t + 13;
}
function uekiStep(o, dt) { // 近くの客をかじる。しばらくすると、しおれて元に戻る
  if (t > o.end && o !== me.hold && o !== me.hat) { const { x, y } = o.b.position; fan(x, y, 12, 5, 'steam', .8, 26); kill(o); if (!objs.some(q => q.kind === 'ueki')) spawn('ueki', x, y).cool = t + .5; return; } if (t > o.bt) { o.bt = t + 2.6; uekiBite(o); }
}
function uekiBite(o, hard) { const p = o.b.position, c = line.filter(c => ucFree(c) && Math.hypot(c.b.position.x - p.x, c.b.position.y - p.y) < 290)[0]; if (hard) { sfx.bite(); pop('ガブッ', me.x, me.y - 330, '#d9a8ff', 58); o.sv = .2; crime('uekib', p.x, p.y - 150); meBlown(-(Math.sign(p.x - me.x) || 1) * 7, -10); return; } if (!c) return; const q = c.b.position; sfx.bite(); o.sv = .2; pop('ガブッ', q.x, q.y - 60, '#d9a8ff', 58); c.ko++; crime('uekib', q.x, q.y - 190); knock(c, (Math.sign(q.x - p.x) || 1) * 8, -10); }
function insekiStep() { const e = ev; shake = Math.max(shake, 5); if (e.t > 1.3 && !e.on) { e.on = 1; if (zg.hole) ucSeal(); ucHole(rnd() < .6 ? 712 : 615, 330, 1); const h1 = zg.hole; flash = Math.max(flash, .5); sfx.boom(); shake = 26; crime('inseki', 520, 330); if (h1 && objs.filter(o => o.kind === 'tsuki').length < 3) { const o = spawn('tsuki', h1.x - 40, h1.y + 40, { x: -13, y: 3 }); h1.skip = o; h1.skT = t + 2.5; o.temp = 90; o.wasThrown = 1; for (let i = 0; i < 14; i++) P(h1.x, h1.y, -rnd(3, 14), rnd(-5, 5), 'fire', .6, rnd(12, 24)); } } if (e.t > 2.4) ev = null; }
const STARS = Array.from({ length: 90 }, (_, i) => [i * 397 % 4000 - 1500, i * 211 % 1300 - 400, 2 + i % 3, i * 1.9]);
function stars(g, dx = 0) { g.fillStyle = '#fff'; for (const [x, y, r, a] of STARS) { g.globalAlpha = calm ? .8 : .55 + .45 * Math.sin(t * 1.8 + a); g.fillRect(((x + dx + 1500) % 4000 + 4000) % 4000 - 1500, y, r + 1, r + 1); } g.globalAlpha = 1; }
function ucSky(g) { // 最終日の空。宇宙から、地球へ落ちていく
  const u = fin.tiles ? clamp(fin.fall / 3.9, 0, 1) : 0, I = IMG.chikyu; g.fillStyle = '#080c22'; g.fillRect(-2600, -900, 6200, 2100); stars(g); const r = 330 + fin.t * 7 + u * u * 2600, y = 560 + r * .55 + u * 260; if (I && I.width) g.drawImage(I, 470 - r, y - r, r * 2, r * 2);
  if (u > .25) { const k = (u - .25) / .75; let d = g.createLinearGradient(0, 1000, 0, -300); d.addColorStop(0, `rgba(255,120,40,${.85 * k})`); d.addColorStop(.6, `rgba(255,190,90,${.55 * k})`); d.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = d; g.fillRect(-2600, -900, 6200, 2100); g.strokeStyle = '#fff3c8'; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = .7 * k; g.beginPath(); for (let i = 0; i < 40; i++) { const x = -900 + i * 173 % 2800, y1 = 1000 - ((t * (calm ? .4 : 1.7) + i * .37) % 1) * 1500; g.moveTo(x, y1); g.lineTo(x, y1 + 120 + i % 4 * 50); } g.stroke(); g.globalAlpha = 1; }
  if (u > .93) { g.fillStyle = `rgba(255,255,255,${(u - .93) / .07})`; g.fillRect(-2600, -900, 6200, 2100); }
}
function ucBack(g) { // 壁の穴と、直した跡
  if (!ucOn() || (fin && fin.tiles)) return; const T = IMG.tape, A = IMG.ana; if (T && T.width) for (const [x, y, a] of zg.tape) { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(T, -100, -100, 200, 200); g.restore(); }
  if (zg.look > .02) { g.fillStyle = `rgba(120,80,230,${.13 * zg.look})`; g.fillRect(-2600, -900, 6200, 2100); }
  for (const o of objs) if (o.reach > t) { const k = Math.sin((o.reach - t) / .5 * Math.PI), a = o.b.position, x = a.x + (o.rx - a.x) * k, y = a.y - 60 + (o.ry - a.y + 60) * k; g.lineCap = 'round'; for (const [w, c] of [[24, '#4a4f5c'], [16, '#ff9a3c'], [5, '#ffd9a8']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(a.x, a.y - 60); g.lineTo(x, y); g.stroke(); } } // のびるロボットアーム
  const q = zg.hole; if (!q) return; const r = q.r; g.save(); g.beginPath(); g.arc(q.x, q.y, r * 1.06, 0, 7); g.clip(); g.fillStyle = '#070a1c'; g.fillRect(q.x - r * 1.2, q.y - r * 1.2, r * 2.4, r * 2.4); g.save(); g.translate(q.x - 470, q.y - 300); stars(g, t * 14); g.restore(); const E = IMG.chikyu; if (E && E.width) g.drawImage(E, q.x - 20, q.y + 10, 130, 130); g.restore(); if (A && A.width) { const w = r * 3.4; g.drawImage(A, q.x - w / 2, q.y - w / 2, w, w); }
}
const PANES = [[-550, 294, 149, 141], [-550, 446, 150, 157], [-550, 614, 150, 140], [-550, 765, 151, 128], [-388, 294, 160, 141], [-387, 446, 160, 157], [-387, 614, 160, 139], [-387, 765, 161, 128], [-215, 294, 151, 140], [-215, 446, 151, 157], [-214, 614, 151, 139], [-214, 764, 151, 129], [1051, 294, 145, 141], [1051, 446, 146, 157], [1052, 614, 146, 138], [1053, 764, 145, 129], [1208, 294, 141, 141], [1209, 446, 141, 157], [1210, 614, 141, 139], [1211, 764, 141, 129], [1362, 289, 88, 146], [1362, 446, 88, 157], [1363, 614, 87, 139], [1364, 764, 86, 129]]; // 窓ガラスの位置
function ucSora(g, d0) { // 左右の窓の外。地球と人工衛星、吸い出された物
  g.save(); g.beginPath(); for (const q of PANES) g.rect(...q); g.clip(); const E = IMG.chikyu, S = IMG.eisei; if (E && E.width && !d0) { g.save(); g.translate(-330, 800); g.rotate(t * .012); g.drawImage(E, -210, -210, 420, 420); g.restore(); } if (S && S.width) { const x = 1650 - (t * 26) % 2500; g.save(); g.translate(x, 430 + Math.sin(t * .4) * 26); g.rotate(-.2); g.drawImage(S, -80, -43, 160, 87); g.restore(); }
  for (const o of zg.out) { const I = IMG[o.k], z = SIZE[o.k]; if (!I || !I.width || !z) continue; const x = ((o.x + t * o.v + 700) % 2300 + 2300) % 2300 - 700; g.save(); g.translate(x, o.y); g.rotate(o.a + t * .5); g.drawImage(I, -z[0] * .35, -z[1] * .35, z[0] * .7, z[1] * .7); g.restore(); } g.restore();
}
function ucAirlock(g) { let d = g.createLinearGradient(779, 0, 941, 0); d.addColorStop(0, '#6c7288'); d.addColorStop(.5, '#e4e7f0'); d.addColorStop(1, '#6c7288'); g.fillStyle = d; g.fillRect(779, 541, 162, 369); g.save(); g.beginPath(); g.roundRect(800, 575, 120, 270, 56); g.clip(); g.fillStyle = '#080c22'; g.fillRect(779, 541, 162, 369); g.save(); g.translate(700, 480); stars(g); g.restore(); g.restore(); g.strokeStyle = '#ff9a3c'; g.lineWidth = 8; g.beginPath(); g.roundRect(800, 575, 120, 270, 56); g.stroke(); }
/* ---------- 新しい技 ---------- */
const BUSY = ['blown', 'down', 'zap', 'wind', 'ride', 'cart', 'lick', 'roar', 'rain'];
function setWild(v) { wild = clamp(v, 0, 60); const w = $('wild'); w.style.setProperty('--p', wild / 60); const on = wild >= 60; if (on && !w.classList.contains('on')) { w.classList.add('on'); if (run) { sfx.magic(); pop('野生解放', 700, 300, '#ffcf33', 60); } } else if (!on) w.classList.remove('on'); w.disabled = !on; }
function prep() { me.emo = null; me.view = 'side'; me.wantDance = 0; me.cmd = null; me.idle = 0; me.t = 0; me.did = 0; }
function special(x, y, o) { // 相手まで歩かない技
  if (engaged()) { reserve(() => special(x, y, o), o); return; } prep(); me.next = null;
  if (verb === 'roar') { me.dir = x < me.x ? -1 : 1; me.st = 'roar'; me.sv = .1; }
}
function roarHit() {
  if (les) les.used.push('roar');
  const d = me.dir, x = me.x + d * 50, y = me.y - 250; crime('roar', me.x, me.y - 380); scare(me.x, me.y - 250, 1200); shake = 18; punch(me.x + d * 200, y, 1.1, .5); let sc = 0;
  for (const o of [...objs]) { if (o === me.hold || o === me.hat) continue; const p = o.b.position, dx = (p.x - x) * d; if (dx < -30 || Math.abs(p.y - y) > 130 + dx * .8) continue; const k = clamp(1 - dx / 900, .15, 1);
    if (o.cust) { o.shock = 1.4; if (o.who === 'gho') { pop('ヒィッ', p.x, p.y - 200, '#d9ecff', 44); continue; } popZura(o); sc++; o.ko += 1; o.woke = 1; if (['wait', 'up'].includes(o.st)) { o.st = 'panic'; o.pt = 0; Body.setInertia(o.b, Infinity); if (dx < 190) knock(o, d * 15 * k, -9); } }
    else { Body.setVelocity(o.b, { x: o.b.velocity.x + d * (o.d.bit ? 24 : o.d.m ? 3.5 : 15) * k, y: o.b.velocity.y - (o.d.bit ? 7 : 4) * k }); if (o.kind === 'chick') { o.love = 1; sfx.piyo(); } if (!o.d.bit && dx < 430) { o.wasThrown = 1; if (o.d.m || o.kind === 'suika') later(dx / 1800, () => damage(o, 1, d, 'chain')); } if (o.burn > 0) { o.burn = 0; o.temp = 20; } } }
  if (sc) crime('roarc', x + d * 220, y - 90);
  if (ev && ev.k === 'mam' && !(ev.wait > 0) && !ev.back && (ev.x - me.x) * d > 0) { ev.back = 1; pop('！？', ev.x - 150, 420, '#fff', 90); sfx.mam(); crime('talk', ev.x - 150, 480); }
}
function putOn(o) { // 頭にかぶる
  if (me.hat) offHat(); me.hat = o; me.hatT = 9; me.hatN = .5; Body.setStatic(o.b, true); o.b.isSensor = true; sfx.pon(); me.sv = .14; pop('スポッ', me.x, me.y - 380, '#ffcf33', 54);
  if (o.cust) { o.st = 'held'; o.shock = .6; me.hatT = 6; crime('kata', me.x, me.y - 460); if (o.id === 'high') on(o, () => done('肩車で景色は見えた')); return; }
  crime('wear', me.x, me.y - 430); if (o.kind === 'fan') crime('copter', me.x, me.y - 470); if (o.kind === 'mag') me.magT = 7;
}
function offHat(fly) { const o = me.hat; if (!o) return; me.hat = null; if (o.kind === 'fan') me.helium = 0; Body.setStatic(o.b, false); o.b.isSensor = false; if (o.cust) { Body.setInertia(o.b, o.I); o.st = 'tumble'; o.still = 0; } o.wasThrown = 1; o.cool = t + .3; Body.setVelocity(o.b, { x: (fly ? rnd(-8, 8) : me.dir * 7), y: -9 }); }
function hatStep(m, dt) { // かぶった物の力
  const o = m.hat; if (!o) return; m.hatT -= dt; if (m.hatT <= 0) { offHat(); return; } const hh = o.d.h || o.d.r * 2, k = o.kind;
  Body.setPosition(o.b, { x: m.x + m.dir * 8 * m.gs + m.ox, y: m.y - (o.cust ? 440 : 306) * m.gs - (m.hop || 0) - (o.cust ? 0 : hh / 2) + (m.st === 'walk' ? Math.sin(m.ph * 2) * 5 : 0) }); Body.setAngle(o.b, o.cust ? Math.sin(t * 7) * .08 : m.rot + Math.sin(t * 5) * .04);
  if (k === 'fan') { m.helium = Math.max(m.helium, .4); o.spin = 26; if (rnd() < .5) P(m.x + rnd(-60, 60), m.y - 330, rnd(-3, 3), 7, 'steam', .5, 16); }
  if (k === 'freezer' || k === 'sakana') P(m.x + rnd(-60, 60), m.y - 300, rnd(-2, 2), 2, 'snow', .8, 6);
  if ((m.hatN -= dt) > 0) return; const d = m.dir; m.hatN = 1.3; m.sv = .06;
  if (k === 'microwave') { m.hatN = 1; const a = objs.filter(q => q !== o && !q.d.bit && (q.b.position.x - m.x) * d > 40 && q.who !== 'gho').sort((p, q) => (q.cust ? 1 : 0) - (p.cust ? 1 : 0) || rnd() - .5)[0], p = a ? a.b.position : { x: m.x + d * 600, y: m.y - 200 }; beams.push({ x: m.x + d * 40, y: m.y - 285, x2: p.x, y2: p.y - (a && a.cust ? 60 : 0), t: 0 }); sfx.laser(); crime('beam', m.x, m.y - 470); if (a) { a.temp += 45; if (a.cust) { a.shock = .8; a.soot = Math.min(1, a.soot + .4); if (a.who === 'rob') on(a, () => charge()); } else if (a.d.m) { a.cool = 0; damage(a, 1, d, 'chain'); } fan(p.x, p.y, 10, 8, 'spark', .5, 6); } }
  else if (k === 'hanabi') { m.hatN = .7; rocket(o); crime('hathana', m.x, m.y - 470); }
  else if (o.d.m && k !== 'fan') { o.sv = .1; emit(o, .5, d); }
  else if (k === 'ext') { for (let i = 0; i < 16; i++) P(m.x, m.y - 330, d * rnd(3, 12), rnd(-5, 3), 'foam', 1.5, rnd(12, 22)); crime('foam', m.x, m.y - 460); }
  else if (k === 'cola') { for (let i = 0; i < 16; i++) P(m.x, m.y - 380, d * rnd(-3, 11), -rnd(4, 13), 'cola', 1.3, 8); crime('cola', m.x, m.y - 460); }
  else if (k === 'gyunyu') { for (let i = 0; i < 16; i++) P(m.x, m.y - 390, d * rnd(-3, 11), -rnd(4, 13), 'milk', 1.3, 8); crime('milk', m.x, m.y - 460); }
  else if (k === 'shorui') { for (let i = 0; i < 3; i++) spawn('paper', m.x, m.y - 380 - i * 8, { x: d * rnd(2, 14), y: -6 }); crime('docs', m.x, m.y - 460); }
  else if (k === 'zura' || k === 'zou' || k === 'zouh') { m.hatN = 3; pop(k === 'zura' ? '部長（自称）' : '社長（自称）', m.x, m.y - 420, '#ffe27a', 40); for (const c of line) if (c.st === 'wait') { c.nag = t + 1.4; c.nagS = 'お、おはよう\nございます！'; c.pat = Math.min(c.max, c.pat + 6); } }
  else if (k === 'plant' || k === 'log') { m.hatN = 3; pop('…（草）', m.x, m.y - 440, '#c9f0b8', 36); }
}
function rainDance() { if (wild < 60 || !run || (fin && fin.fall) || me.hold) return; if (engaged()) { reserve(rainDance); return; } prep(); me.st = 'rain'; sfx.chant(); hint('雨乞い！'); }
function stormStep(dt) {
  for (const b of bolts) b.t += dt; bolts = bolts.filter(b => b.t < .3); if (!storm) return; storm.t -= dt; for (let i = 0; i < 4; i++) P(rnd(0, 940), 40, rnd(-2, 0), rnd(8, 14), 'mizu', 1.4, rnd(5, 9)); 
  if ((storm.n -= dt) <= 0) { storm.n = .75; const cs = line.filter(c => !['leave', 'enter'].includes(c.st)), a = [...objs.filter(o => o.d.m && o !== me.hold), ...cs, ...cs], o = pick(a); if (o) { const p = o.b.position; strike(p.x, p.y - (o.d.h || 60) / 2); if (o.cust) { o.zapT = .7; o.soot = 1; o.temp += 30; crime('bolt', p.x, p.y - 190); if (o.who === 'gho') on(o, () => done()); else { if (o.who === 'rob') on(o, () => charge()); knock(o, rnd(-9, 9), -13); } } else { o.cool = 0; damage(o, 2, pick([-1, 1]), 'chain'); if (o.d.burn) o.temp += 80; } } }
  if (storm.t <= 0) storm = null;
}
function strike(x, y) { const p = [[x + rnd(-90, 90), -340]]; for (let i = 1; i < 9; i++) p.push([p[0][0] + (x - p[0][0]) * i / 9 + rnd(-42, 42), -340 + (y + 340) * i / 9]); p.push([x, y]); const br = []; for (let i = 0; i < 3; i++) { let [bx, by] = p[2 + i * 2]; const d = pick([-1, 1]), q = [[bx, by]]; for (let j = 0; j < 3; j++) q.push([bx += d * rnd(20, 60), by += rnd(20, 60)]); br.push(q); } bolts.push({ p, br, t: 0 }); X('elec', x, y, .45, { s: 230 }); X('scorch', x, Math.min(y + 30, FLOOR - 30), 6, { s: 150 }); sfx.thunder(x); scare(x, y, 900); shake = Math.max(shake, 15); flash = Math.max(flash, .3); fan(x, y, 16, 12, 'spark', .6, 6); }
function moveSp(m, dt, T) { // 新しい技のからだの動き
  if (m.st === 'roar') { if (m.t < .3) { T.head = -.35; T.arm = -.4; T.armF = -.4; T.el = T.elF = 1.7; m.rot = -m.dir * .18; m.sq = -.06 * m.t / .3; } else { const q = Math.sin(t * 70); T.head = .28 + q * .05; T.arm = -.95 + q * .05; T.armF = -1.05; T.el = 1.5; T.elF = 1.4; T.tf = -.5; T.tn = .35; m.rot = m.dir * (.2 + q * .015); if ((m.roarN -= dt) <= 0) { m.roarN = .1; waves.push({ x: m.x + m.dir * 80 * m.gs, y: m.y - 255 * m.gs, r: 12, max: 330, c: '255,245,220', d: m.dir }); } if (!m.did) { m.did = 1; sfx.roar(); pop('ウホオオオッ！', clamp(m.x + m.dir * 210, 230, 720), m.y - 330, '#ffcf33', 66); roarHit(); } if (m.t > 1.05) m.st = 'idle'; } return .6; }
  if (m.st === 'rain') { const b = m.t * 4.2, i = b | 0; m.view = ['front', 'side', 'back', 'side'][i % 4]; m.dir = i % 4 === 1 ? 1 : -1; m.hop = Math.abs(Math.sin(b * Math.PI)) * 44; m.rot = i % 2 ? .14 : -.14; T.arm = 2.9; T.armF = 2.6; if ((b | 0) !== ((b - dt * 4.2) | 0)) { m.sv = .09; sfx.step(); if (i === 4) sfx.chant(); waves.push({ x: m.x, y: m.y - 180, r: 30, max: 260, c: '150,210,255' }); } if (m.t > 1.75) { m.st = 'idle'; m.view = 'side'; storm = { t: 6.2, n: .5 }; setWild(0); crime('storm', 470, 330); sfx.thunder(); later(1, () => hint('')); } return .6; }
  return 0;
}
function extras(dt) { // 毎コマの追加処理
  yuStep(dt); kuStep(dt); ucStep(dt); gearStep(dt); stormStep(dt); hatStep(me, dt); chainStep(dt); specStep(dt); for (const c of line) if (c.zapT > 0) c.zapT -= dt;
  evStep(dt); const m = me; for (const k of ['fireT', 'giant', 'helium', 'magT']) m[k] = Math.max(0, m[k] - dt); m.gs += ((m.giant > 0 ? 1.42 : 1) - m.gs) * .12;
  if (m.fireT > 0 && m.st !== 'blown') breathe(m.x + m.dir * 62 * m.gs, m.y - 255 * m.gs, m.dir, null); if (m.magT > 0) pull(m.x, m.y - 190, null);
  for (const b of beams) b.t += dt; beams = beams.filter(b => b.t < .28);
  if (m.seedT > 0) { m.seedT -= dt; spit(m); } if (m.stamp > 0) m.stamp -= dt; if (m.st === 'cart') rideStep(m, dt); if (m.st === 'lick') { m.lt += dt; m.rot = Math.sin(t * 9) * .22; if (m.lt > 2.1) { const o = m.hold, d = m.dir; m.st = 'idle'; if (o) { dropHold(); Body.setVelocity(o.b, { x: d * 21, y: -5 }); o.wasThrown = 1; o.thrown = 1; } pop('スポンッ', m.x, m.y - 360, '#ffd0ea', 54); sfx.pon(); meBlown(-d * 7, -10); } }
  for (const s of slick) { s.t -= dt; for (const c of line) if (['enter', 'wait', 'panic'].includes(c.st) && c.who !== 'gho' && Math.abs(c.b.velocity.x) > 1.6 && Math.abs(c.b.position.x - s.x) < s.w / 2 && t > (c.slT || 0)) { c.slT = t + 3; const d = Math.sign(c.b.velocity.x); crime('slipc', c.b.position.x, c.b.position.y - 170); pop('ツルッ', c.b.position.x, FLOOR - 90, '#ffe66b', 52); sfx.whiz(); knock(c, d * 8, -12); } } slick = slick.filter(s => s.t > 0);
  if (ufo) { ufo.t += dt; const c = line.find(q => q.how === 'ufo'), tx = c && c.how === 'ufo' ? c.b.position.x : 1300, ty = c && c.how === 'ufo' ? 190 : -500; ufo.x += (tx - ufo.x) * .09; ufo.y += (ty - ufo.y) * .09; if (ufo.t > 6) ufo = null; }
  for (const c of [...line]) on(c, () => custMore(c, m, dt));
}
function custMore(c, m, dt) {
  c.gs += (c.gsT - c.gs) * .15; if (c.fireT > 0) { c.fireT -= dt; c.shock = .2; breathe(c.b.position.x - 20, c.b.position.y - 70, -1, c); }
  if (m.st === 'zap' && Math.hypot(c.b.position.x - m.x, c.b.position.y - m.y + 170) < 420) charge(); if (c.zura && (c.wind > .3 || c.st === 'float' || c.st === 'held' || c.soot > .4)) popZura(c);
}
function heatAt(x, y, R, q, me0) { for (const o of [...objs]) { if (o === me0) continue; const p = o.b.position, d = Math.hypot(p.x - x, p.y - y); if (d < R) o.temp += q * (1 - d / R * .6); } }
function damage(o, p, dir, who) { if (fin && fin.fall) return; // 機械・商品が衝撃を受けた
  if (o.dead || t < o.cool) return; o.sv = .16; lit(o); o.cool = t + .35; const { x, y } = o.b.position;
  if (o.d.m) { o.dmg++; if (yuOn()) yuAdd(8); sfx.clang(x); emit(o, Math.min(3, p + o.dmg * .35), dir); fan(x, y, 8, 8, 'spark', .4, 4); chunks(x, y - 20, 2 + Math.min(3, o.dmg), 13, [FX.metal, FX.shard]); crime(who === 'chain' ? 'chain' : 'smash', x, y - 90); if (o.dmg >= (got('old') ? 2 : 3) && !(o.rest > t)) { o.fuse = o.fuse || .7; } }
  else if (o.kind === 'ext') { if (o.runaway <= 0) crime('foam', x, y - 60); o.runaway = 2.2; }
  else if (o.kind === 'gyunyu') { if (o.runaway <= 0) crime('milk', x, y - 60); o.runaway = 1.3; sfx.fizz(x); }
  else if (o.kind === 'zen') { crime('zen', x, y - 80); sfx.pins(x); fan(x, y, 10, 8, 'soup', .9, 8); for (let i = 0; i < 4; i++) { const q = spawn(['fish', 'manju', 'egg', 'manju'][i], x + rnd(-40, 40), y - 40, { x: dir * rnd(3, 15), y: -rnd(8, 15) }); q.cool = t + .2; q.temp = 50; } const c = line.find(c => c.id === 'y_zen' && c.st === 'wait' && !c.won); if (c && who !== 'chain') { const q = spawn('manju', x, y - 50); q.b.collisionFilter.mask = 1 | 4 | 16; Body.setVelocity(q.b, lob(q.b, c.b.position.x, c.b.position.y - 60, 34)); } if (++o.dmg >= 2) later(0, () => kill(o)); }
  else if (o.kind === 'tanuki') later(0, () => bakeru(o, dir));
  else if (SUIT(o)) later(0, () => suitOpen(o, dir));
  else if (o.kind === 'mokei') { if (!(o.fly > 0)) { o.fly = 3.6; o.fa = dir > 0 ? -.6 : Math.PI + .6; o.fs = dir; o.wasThrown = 1; crime('mokei', x, y - 90); sfx.jet(x); } }
  else if (o.kind === 'sanso') { if (o.runaway <= 0) crime('sanso', x, y - 60); o.runaway = 2; sfx.gas(); }
  else if (o.kind === 'ueki') { goal('u_ueki'); later(0, () => uekiGrow(o)); }
  else if (o.kind === 'ueki2') uekiBite(o);
  else if (o.kind === 'tsuki') { if (who !== 'chain') chunks(x, y, 4, 8, [FX.conc, FX.conc2]); sfx.bonk(x); }
  else if (o.kind === 'kinai' || o.kind === 'pouch') { crime(o.kind, x, y - 80); sfx.pins(x); fan(x, y, 10, 8, 'juice', .9, 7); for (let i = 0; i < 3; i++) { const q = spawn(['wien', 'egg', 'softc'][i], x + rnd(-40, 40), y - 40, { x: dir * rnd(3, 15), y: -rnd(9, 16) }); q.cool = t + .2; if (i < 2) q.temp = 50; } const c = line.find(c => (c.id === 'k_meshi' || c.id === 'u_shoku') && !['enter', 'leave', 'held'].includes(c.st) && !c.won); if (c && who !== 'chain') { const q = spawn('wien', x, y - 50); q.b.collisionFilter.mask = 1 | 4 | 16; Body.setVelocity(q.b, lob(q.b, c.b.position.x, c.b.position.y - 60, 34)); } if (++o.dmg >= 2) later(0, () => kill(o)); }
  else if (o.kind === 'cola') { if (o.runaway <= 0) crime('cola', x, y - 60); o.runaway = 1.3; sfx.fizz(o.b.position.x); }
  else if (o.kind === 'heli') { o.runaway = 2.6; o.gd = dir; sfx.gas(); }
  else if (o.kind === 'mag') { if (!(o.magT > 0)) crime('magnet', x, y - 80); o.magT = 3.6; sfx.magnet(); }
  else if (o.kind === 'caps') openCaps(o);
  else if (o.kind === 'suika') later(0, () => burstSuika(o));
  else if (o.kind === 'kome') { for (let i = 0; i < 40; i++) P(x, y, dir * rnd(-4, 13), -rnd(2, 13), 'rice', 1.8, rnd(3, 5)); sfx.paper(x); crime('rice', x, y - 70); slick.push({ x: clamp(x + dir * 120, 60, 880), w: 150, t: 12, c: '250,246,230' }); goal('s_kome'); if (++o.dmg >= 2) later(0, () => kill(o)); }
  else if (o.kind === 'tuna' && who === 'act') { Body.setVelocity(o.b, { x: dir * 26, y: -1 }); crime('curl', x, y - 70); sfx.whoosh(); }
  else if ((o.kind === 'cart' || o.kind === 'chair') && who === 'act') { if (Math.abs(Math.sin(o.b.angle)) > .3 || Math.cos(o.b.angle) < 0) { Body.setAngle(o.b, 0); Body.setAngularVelocity(o.b, 0); Body.setPosition(o.b, { x, y: Math.min(y, FLOOR - o.d.h / 2 - 2) }); } if (o.kind === 'cart' && line.some(c => c.id === 's_cart' && !c.won)) { const f = o.b.collisionFilter; f.mask = 1 | 4 | 16; const n = o.passN = (o.passN || 0) + 1; later(.9, () => { if (o.passN === n) f.mask = 1 | 2 | 4 | 8 | 16 | 32; }); } Body.setVelocity(o.b, { x: dir * 22, y: -1 }); crime(o.kind, x, y - 80); sfx.roll(); }
  else if (o.kind === 'robo') { o.mad = 6; crime('robo', x, y - 60); sfx.alarm(); const n = Math.min(12, o.got || 0); o.got = 0; for (let i = 0; i < n; i++) spawn(pick(['coin', 'egg2', 'wien']), x, y - 14, { x: rnd(-8, 8), y: -rnd(6, 14) }); }
  else if (o.kind === 'shorui') { for (let i = 0; i < 8; i++) spawn('paper', x + rnd(-20, 20), y - 10 - i * 6, { x: dir * rnd(2, 20), y: -rnd(3, 13) }); crime('docs', x, y - 70); sfx.paper(x); if (++o.dmg >= 3) later(0, () => kill(o)); }
  else if (o.kind === 'zou' && !o.headless) { o.headless = 1; const h = spawn('zouh', x, y - 40, { x: dir * rnd(6, 12), y: -14 }); h.cool = t + .8; crime('zou', x, y - 80); sfx.ding(); }
  else if (o.kind === 'plant') fan(x, y + 20, 12, 7, 'crumb', .7, 6);
  else if (o.kind === 'bana' && p >= 1 && who !== 'self') { later(0, () => { if (o.dead) return; kill(o); const q = spawn('peel', x, y + 20, { x: dir * 3, y: -4 }); q.cool = t + .5; fan(x, y, 8, 6, 'crumb', .5, 6); }); }
  else if (o.kind === 'dan') later(0, () => unbox(o));
  else if (o.kind === 'kara') { for (let i = 0; i < 12; i++) P(x, y, dir * rnd(-2, 10), -rnd(3, 11), 'soup', 1.2, rnd(6, 10)); sfx.splash(); }
}
function boom(x, y, R, src) { if (fin && fin.fall) return; kuAdd(10);
  for (const c of line) { if ((c.id === 'boomA' || c.id === 'o_nemui') && c.st !== 'enter') later(.1, () => on(c, () => done())); if (c.id === 'jobutsu' && Math.hypot(c.b.position.x - x, c.b.position.y - y) < R + 80) later(.1, () => on(c, () => done())); } if (src && src.kind === 'pc') later(.2, () => goal('o_pc'));
  sfx.boom(x); scare(x, y, 900); shake = 26; flash = .55; buzz(40); if (slowCd <= 0) { freeze = .07; slow = .45; slowCd = 1.8; } punch(x, y, 1.18, .7); crime('boom', x, y - 80); waves.push({ x, y, r: 40, max: R * 1.15, c: '255,240,190' });
  { const old = fxs.filter(f => f.k === 'scorch'); if (old.length > 3) old[0].life = Math.min(old[0].life, old[0].t + .6); } X('scorch', x, Math.min(y, FLOOR - 40), 8, { s: R * 1.15 }); X('boom', x, y, .85, { s: R * 1.75 }); chunks(x, y, 9, 23, [FX.metal, FX.shard, FX.conc, FX.conc2, FX.wood]);
  { const many = parts.length > 130; later(.12, () => ucHole(x, y)); fan(x, y, 26, 17, 'fire', .8, 26); fan(x, y, many ? 6 : 14, 8, 'smoke', 1.8, 34); } fan(x, y, 24, 22, 'spark', .7, 5);
  for (const o of [...objs]) {
    if (o === src || o === me.hold) continue; const p = o.b.position, dx = p.x - x, dy = p.y - y - 30, d = Math.hypot(dx, dy) || 1; if (d > R) continue; const k = 1 - d / R;
    if (o.cust) knock(o, dx / d * 20 * k, -9 - 9 * k); else Body.setVelocity(o.b, { x: dx / d * 26 * k, y: Math.min(dy / d * 20 * k, 0) - 9 * k }), Body.setAngularVelocity(o.b, rnd(-.25, .25) * k);
    o.temp += 90 * k; if (o.cust) o.soot = 1; if (!o.cust && k > .3 && (o.d.m || !o.d.bit)) later(rnd(.12, .4), () => damage(o, 1, Math.sign(dx) || 1, 'chain'));
  }
  const dx = me.x - x, dy = me.y - 170 - y; if (Math.hypot(dx, dy) < R) { me.st = 'blown'; me.vx = (Math.sign(dx) || 1) * rnd(7, 13); me.vy = -rnd(13, 19); me.soot = 1; me.afro = 7; me.t = 0; me.cmd = null; me.emo = null; me.view = 'side'; dropHold(); if (me.hat) offHat(1); crime('self', me.x, me.y - 330); }
}
function knock(c, vx, vy) { if (c.st === 'leave' || c.st === 'held' || c.who === 'gho') return; popZura(c); knT = knT.filter(q => q[0] > t - 1.3 && q[1] !== c); knT.push([t, c]); if (knT.length >= 3 && !(t < (knT.cd || 0))) { const x = c.b.position.x; knT = []; knT.cd = t + 3; later(.05, () => { crime('bowl', x, 420); sfx.pins(x); }); } if (c.st === 'float') { vx *= .6; } if (c.who === 'riki') { vx *= .5; vy *= .7; } if (c.who === 'ric' && Math.hypot(vx, vy) > 9) for (let i = 0; i < 4; i++) { const p = c.b.position; const q = spawn('coin', p.x + rnd(-30, 30), p.y - 60, { x: rnd(-8, 8), y: -rnd(6, 13) }); q.b.collisionFilter.mask = 1; } c.gsT = 1; c.st = 'tumble'; c.still = 0; c.shock = 1.2; Body.setInertia(c.b, c.I); Body.setVelocity(c.b, { x: vx, y: vy }); Body.setAngularVelocity(c.b, clamp(vx * .012, -.2, .2)); }
function ignite(o) { if (o.burn > 0 || o.dead || o.char) return; if (o.kind === 'hanabi') { if (!o.lit) { o.lit = 5; o.next = .3; crime('hana', o.b.position.x, o.b.position.y - 80); } return; } o.burn = o.d.bit ? 2.2 : 6; sfx.flame(o.b.position.x); if (!o.d.bit) crime('fire', o.b.position.x, o.b.position.y - 80); if (['paper', 'shorui', 'mail'].includes(o.kind)) goal('o_shred', '書類は燃えた'); }

function collide({ bodyA: A, bodyB: B }) {
  const a = A.o, b = B.o, va = A.isStatic ? { x: 0, y: 0 } : A.velocity, vb = B.isStatic ? { x: 0, y: 0 } : B.velocity, sp = Math.hypot(va.x - vb.x, va.y - vb.y);
  for (const [o, q] of [[a, b], [b, a]]) {
    if (!o) continue;
    if (o.cust && q) { on(o, () => touch(o, q, sp)); continue; }
    if (o.cust) { if (o.st === 'tumble' && sp > 6) { o.sv = clamp(sp * .009, 0, .18); if (sp > 8) { sfx.hit(); if (t > (o.hfT || 0)) { o.hfT = t + .22; hitFx(o.b.position.x, o.b.position.y, Math.min(230, sp * 12)); } } if (o.who === 'riki' && sp > 9 && t > (o.qT || 0)) { o.qT = t + .6; later(0, () => quake(8, 1)); } } continue; }
    if (o.thrown && sp > 6) { o.thrown = 0; sfx.hit(); hitFx(o.b.position.x, o.b.position.y, Math.min(250, 90 + sp * 9)); }
    if (o.kind === 'egg2' && sp > 6 && t > o.born + .12 && !(q && q.kind === 'egg2')) splat(o, q && q.cust && q.who !== 'gho' ? q : null);
    if (o.kind === 'hanko' && q && sp > 4 && o.wasThrown && !q.stamp) { q.stamp = 1; const p = q.b.position; sfx.hit(); pop('承認', p.x, p.y - (q.cust ? 120 : 30), '#ff6a5a', 56); crime('stamp', p.x, p.y - (q.cust ? 190 : 80)); }
    if (o.kind === 'caps' && sp > 6.5 && t > o.born + .25) openCaps(o);
    if (!o.d.bit && sp > (o.kind === 'suika' ? 8 : 9.5) && t > 1 && !(o.kind === 'bana' && q) && o.kind !== 'robo' && !kuSoft(o) && !ucSoft(o)) damage(o, 1, Math.sign(o.b.velocity.x) || 1, q && !q.d.bit ? 'chain' : '');
    if (o.kind === 'bento' && q && q.kind === 'microwave' && !q.food && !o.char && o.wasThrown) { // まさかの正しい使い方
      q.food = { bites: o.bites }; later(0, () => kill(o)); pop('チーン待ち', q.b.position.x, q.b.position.y - 90, '#fff', 34);
      later(1.7, () => { q.food = 0; if (q.dead) return; const n = spawn('bento', q.b.position.x, q.b.position.y - 56, { x: 9, y: -12 }); n.temp = 72; n.cool = t + 1; sfx.ding(); });
    }
  }
}
function touch(c, o, sp) {
  if (c.st === 'leave' || c.st === 'held' || !cust) return; if (c.zura && sp > 5) popZura(c);
  if (c.who === 'nin' && !o.d.bit && sp > 5 && c.dodge < 2 && !c.won) { if (!(t < (c.dT || 0))) { c.dT = t + .5; dodge(c); } return; }
  if (c.who === 'saru' && !o.d.bit && o.wasThrown && sp > 5 && c.dodge < 3 && !c.won && !(c.od.get || []).includes(o.kind)) { if (!(t < (c.dT || 0))) { c.dT = t + 1; c.dodge++; throwBack(o, c, 'saru'); } return; }
  if (c.who === 'hoan' && !o.d.bit && !o.d.m && o.wasThrown && sp > 5 && c.dodge < 2 && !c.won && !(c.od.get || []).includes(o.kind)) { if (!(t < (c.dT || 0))) { c.dT = t + .8; c.dodge++; c.nag = t + 1.4; c.nagS = 'お預かりします'; c.sv = -.1; pop('没収', o.b.position.x, o.b.position.y - 50, '#ff8a7a', 54); crime('bosshu', c.b.position.x, c.b.position.y - 190); sfx.stamp(); later(0, () => kill(o)); } return; }
  if (o.kind === 'helm' && o.wasThrown && sp > 3 && !c.stuck && c.who !== 'gho' && c.st !== 'enter') { c.stuck = 'helm'; c.stuckChar = 0; later(0, () => kill(o)); c.shock = .5; sfx.bonk(c.b.position.x); crime('helmc', c.b.position.x, c.b.position.y - 190); if (!objs.some(q => q !== o && q.kind === 'helm')) later(7, () => { if (run && !(fin && fin.fall) && !objs.some(q => q.kind === 'helm')) spawn('helm', 340, 180).cool = t + .5; }); }
  if (o.kind === 'tsuki' && sp > 5 && c.who !== 'gho') crime('tsuki', c.b.position.x, c.b.position.y - 190);
  if (SUIT(o) && sp > 5 && c.who !== 'gho') crime('suitc', c.b.position.x, c.b.position.y - 190);
  if (o.kind === 'pants' && sp > 2 && !c.stuck && c.who !== 'gho' && c.st !== 'enter') { c.stuck = 'pants'; c.stuckChar = 0; later(0, () => kill(o)); c.shock = .6; crime('pants', c.b.position.x, c.b.position.y - 190); } // パンツが顔にはりつく
  if (o.kind === 'yubune' && ['tumble', 'float'].includes(c.st) && c.thrown && sp > 4) { crime('dive', c.b.position.x, c.b.position.y - 170); sfx.splash(); yuAdd(12); fan(o.b.position.x, o.b.position.y - 70, 26, 14, 'mizu', 1.4, 10); if (c.id === 'y_furo') done('湯船に頭から入った'); }
  if (o.kind === 'makura' && sp > 5 && o.wasThrown && c.who !== 'gho' && c.id !== 'y_makura') { crime('makura', c.b.position.x, c.b.position.y - 190); fan(o.b.position.x, o.b.position.y, 14, 7, 'snow', 1.4, 7); if (!c.won && !(t < (c.dT || 0))) { c.dT = t + 2; throwBack(o, c, 'makurab'); } }
  if (c.st === 'tumble' && c.thrown && o.d.m && sp > 6) { c.thrown = 0; crime('strike', o.b.position.x, o.b.position.y - 100); o.cool = 0; damage(o, 1, Math.sign(c.b.velocity.x) || -1, 'chain'); }
  if (sp > 5) c.shock = Math.max(c.shock, .5);
  const id = c.id;
  if (o.kind === 'kara' && sp > 4 && !(c.fireT > 0) && !o.used) { o.used = 1; c.fireT = 2.4; crime('cbreath', c.b.position.x, c.b.position.y - 190); later(0, () => kill(o)); if (id === 'kara') done(); }
  if (o.kind === 'ener' && sp > 4 && !o.used) { o.used = 1; c.gsT = 1.3; c.st = 'panic'; c.pt = -1.2; c.pan = 1; Body.setInertia(c.b, Infinity); sfx.power(); crime('genki', c.b.position.x, c.b.position.y - 190); later(0, () => kill(o)); later(5, () => { c.gsT = 1; }); if (id === 'kara') done('目は覚めた。覚めすぎた'); }
  if (!o.d.bit && sp > 7) { crime('hitc', c.b.position.x, c.b.position.y - 190); sfx.hit(); if (o.wasThrown) { stopFor(.06); shake = Math.max(shake, 9); buzz(16); hitFx(o.b.position.x, o.b.position.y, 220); } c.ko += o.d.m ? 3 : 1; const v = o.b.velocity; knock(c, clamp(v.x * .9, -14, 14), -7); }
  if (o.kind === 'hanko' && sp > 3 && id === 'o_hanko') { c.stamp = 1; done(); }
  const stick = () => { if (c.won && !c.stuck) { c.stuck = o.kind; c.stuckChar = o.char || o.burn > 0; later(0, () => kill(o)); } }; // 顔にくっつく
  if (id === 'bento' && o.kind === 'bento') o.char || o.temp < 48 ? (c.nag = t + 1.4, c.nagS = o.char ? '炭じゃないか' : 'まだ冷たい！') : (done(o.burn > 0 ? '温かい。燃えてるけど' : '確かに温かい'), stick());
  if (c.od.get && c.od.get.includes(o.kind) && c.st !== 'enter' && !c.won) { done(); if (o.kind === 'suika') later(0, () => burstSuika(o)); if (!['sanso', 'helm', 'tsuki', 'hanko', 'pants', 'gyunyu', 'coin', 'rec', 'egg2', 'cart', 'tuna', 'kome', 'suika', 'mail', 'cola', 'bill', 'ken', 'neko'].includes(o.kind)) stick(); }
  if (id === 'ice' && o.kind === 'ice') { done(); stick(); }
  if (id === 'daikon' && o.kind === 'daikon') { done(); stick(); }
  if (id === 'copy' && o.kind === 'paper') { done(o.burn > 0 ? '紙は来た。燃えてるけど' : 0); stick(); }
  if (id === 'pay' && (o.kind === 'coin' || o.kind === 'rec')) done();
  if (id === 'cola' && o.kind === 'cola') done();
  if ((id === 'bana' || id === 'banaA') && o.kind === 'bana') { done(); stick(); } if (id === 'banaA' && o.kind === 'peel') { done('地球の皮を知った'); stick(); }
  if (id === 'niku' && o.kind === 'niku') { done(); stick(); } if (id === 'age' && o.kind === 'age') { done(); stick(); }
  if (id === 'niku3' && o.kind === 'niku' && !o.used && c.st !== 'enter') { o.used = 1; c.got++; sfx.pon(); c.sv = .1; later(0, () => kill(o)); if (c.got >= 3) done(); else pop(`${c.got}個`, c.b.position.x, c.b.position.y - 190, '#fff', 46); }
  if (id === 'y_pin' && o.kind === 'tama2' && !o.used && c.st !== 'enter' && !c.won) { o.used = 1; c.got++; sfx.ping(c.b.position.x); c.sv = .08; if (c.got >= 6) done(); else pop(`${c.got}球`, c.b.position.x, c.b.position.y - 190, '#fff', 46); }
  if (o.kind === 'oke' && o.wasThrown && sp > 4 && c.who !== 'gho' && (!c.stuck || c.stuck === 'oke')) { c.stuck = 'oke'; c.stuckChar = 0; later(0, () => kill(o)); sfx.bonk(c.b.position.x); crime('oke', c.b.position.x, c.b.position.y - 190); } // 湯おけが頭にはまる
  if (id === 'gacha' && o.kind === 'caps') { done(); openCaps(o); } if (id === 'atm' && o.kind === 'bill') done(); if (id === 'rob' && o.kind === 'bill') done('お札を出した');
  if (id === 'fire' && o.kind === 'hanabi') done('花火は届いた');
  if (o.kind === 'coin') { c.coins++; if (id === 'rob' && c.coins >= 3) done(); if (id === 'rob' && !c.hurt) c.hurt = 1; }
  if (o.kind === 'neko' && o.wasThrown && c.stuck !== 'nekos') { c.stuck = 'nekos'; c.stuckChar = 0; later(0, () => kill(o)); sfx.nya(); c.shock = .8; crime('nekof', c.b.position.x, c.b.position.y - 190); } // 猫が顔にしがみつく
  if (o.burn > 0 || o.temp > 90) c.temp += 25; if (o.kind === 'ice' || o.kind === 'softc') c.temp -= 25;
}

/* ---------- 原始人 ---------- */
const VERB = { hit: '叩く', bite: '噛む', toss: '投げる', rub: 'こする', roar: '吠える', wear: 'かぶる' };
// 動作中のタップは1つだけ覚えておき、手が空いたら実行する（連打で自分の攻撃が消えないように）
const engaged = () => BUSY.includes(me.st) || (me.st === 'act' && !me.did);
function reserve(f, o) { me.next = { f, o, v: verb, t }; }
function runNext() {
  const n = me.next; if (!n) return; if (t - n.t > 4 || (n.o && (n.o.dead || n.o.st === 'leave' || n.o === me.hat))) { me.next = null; return; }
  if (engaged() || me.hold) return; me.next = null; const v = verb; verb = n.v; try { n.f(); } finally { verb = v; }
}
function order(o, wx) {
  if (engaged()) { const dx = wx - o.b.position.x; reserve(() => order(o, o.b.position.x + dx), o); return; } me.next = null;
  if (verb === 'roar') { special(wx, o.b.position.y, o); return; }
  if (me.st === 'walk' && me.cmd && me.cmd.o === o && me.cmd.v === verb) return; // 向かっている途中の連打は数えない
  me.emo = null; me.view = 'side'; me.wantDance = 0; const p = o.b.position, half = (o.d.w || o.d.r * 2) / 2; let side = o.d.bit ? (me.x < p.x ? -1 : 1) : wx < p.x ? -1 : 1;
  if (!o.cust && !o.d.bit) { const c = line.find(q => !q.won && q.st !== 'leave'), d = c && c.b.position.x < p.x - 60 ? -1 : 1; side = (wx - p.x) * d > half * .6 ? d : -d; }
 
  const sx = p.x + side * (half + 62); if (sx < -60) side = 1; if (sx > 905) side = -1; // 左端の機械も、左から叩いて客のほうへ飛ばせる
  me.cmd = { o, side, v: verb, how: verb === 'hit' ? pick(p.y > 690 ? ['smash', 'kick', 'hip', 'head'] : ['smash', 'smash', 'kick', 'head']) : '' }; me.st = 'walk'; me.sv = -.07; me.idle = 0; me.t = 0; if (!o.cust) o.sv = (o.sv || 0) - .06; sfx.click();
  pop(`${o.d.n}を${VERB[verb]}`, clamp(p.x, 170, 770), p.y - (o.d.h || 40) / 2 - 24, '#ffcf33', 36);
}
function dropHold() { const o = me.hold; if (!o) return; me.hold = null; Body.setStatic(o.b, false); o.b.isSensor = false; if (o.cust) { Body.setInertia(o.b, o.I); o.st = 'tumble'; o.still = 0; if (o.who === 'nin') o.dodge = 9; } }
function grab(o) { me.hold = o; me.next = null; Body.setStatic(o.b, true); o.b.isSensor = true; if (o.cust) { o.st = 'held'; o.shock = 9; } const q = me.preTo; me.preTo = null; if (q && q.o === o && t - q.t < 2.5) later(.06, () => { if (me.hold === o) throwAt(q.x, q.y); }); else if (!les) hint('投げる先を押そう'); }
function throwAt(x, y) { // 客の近くを狙ったら、体のまん中へ寄せる
  if (!me.hold || me.st === 'wind' || me.st === 'lick') return; if (!me.hold.cust) { const c = nearCust(x, y); if (c) { x = c.b.position.x; y = c.b.position.y - 30; } }
  me.st = 'wind'; me.t = 0; me.to = { x, y }; me.big = me.hold.cust || me.hold.d.m || me.hold.d.slide;
}
const nearCust = (x, y) => line.filter(c => !['leave', 'enter'].includes(c.st) && c !== me.hold && Math.abs(x - c.b.position.x) < 95 && Math.abs(y - c.b.position.y) < 200).sort((a, b) => Math.abs(x - a.b.position.x) - Math.abs(x - b.b.position.x))[0];
function toss(wx, wy) {
  const o = me.hold; if (!o) return; me.dir = wx < me.x ? -1 : 1; dropHold(); hint('');
  const p = o.b.position; Body.setVelocity(o.b, lob(o.b, wx, wy, clamp(Math.hypot(wx - p.x, wy - p.y) / 17, 20, 40))); Body.setAngularVelocity(o.b, me.dir * rnd(.04, .14));
  { const f = o.b.collisionFilter, k = f.mask; f.mask = 1 | 16 | (o.cust ? 0 : 4); const at = cust && !o.cust && !o.d.m && Math.abs(wx - cust.b.position.x) < 110; later(.32, () => { f.mask = at ? 1 | 4 | 16 : k & ~32; }); // 客を狙った小物は途中で引っかからない
    later(.95, () => { f.mask = k; }); } // 投げた直後は棚に引っかからない
  if (les) les.fly = t + 1.1; o.thrown = 1; o.wasThrown = 1; o.cool = 0; me.st = 'swing'; me.t = 0; me.swung = 1; sfx.toss();
  if (o.kind === 'pc') later(.5, () => goal('o_pc', '確かに軽くなった。投げたから'));
  if (o.cust) { o.shock = 2; crime('tossc', p.x, p.y - 60); } else if (o.d.m) crime('tossm', p.x, p.y - 60);
}
function act(c) { // 動作が当たった瞬間
  if (les) les.used.push(c.v);
  const o = c.o, dir = -c.side, { x, y } = o.b.position; if (o.dead || (o.cust && o.st === 'leave')) return;
  if (o.kind === 'neko' && ['hit', 'bite', 'rub'].includes(c.v)) { if (c.v === 'rub') { o.love = 1; o.mad = 0; sfx.nya(); pop('ゴロゴロ', x, y - 60, '#ffd9a0', 44); crime('nekol', x, y - 120); } else { o.mad = 1.6; o.love = 0; o.dir = -dir; sfx.hiss(); pop('フシャーッ', x, y - 60, '#ffe27a', 56); crime('hika', me.x, me.y - 330); fan(me.x, me.y - 250, 8, 7, 'spark', .4, 5); meBlown(-dir * 6, -9); } return; }
  if (o.cust && o.who === 'gho') { pop('スカッ', x, y - 60, '#d9ecff', 60); sfx.toss(); crime('pass', x, y - 190); o.sv = .08; me.vx = 0; if (c.v !== 'rub') meBlown(dir * 7, -7); return; }
  if (o.cust && o.who === 'nin' && o.dodge < 2 && c.v !== 'rub' && !o.won) { dodge(o); return; }
  if (o.cust && o.st === 'float' && c.v !== 'toss') { sfx.bite(); pop('プシューッ', x, y - 40, '#ffd0ea', 60); crime('popc', x, y - 150); o.st = 'defl'; o.ft = 1.7; o.gsT = .9; return; }
  if (c.v === 'hit') {
    sfx.hit(x); shake = Math.max(shake, 9); lit(o); stopFor(o.d.m && o.dmg >= 2 ? .1 : o.cust ? .075 : .055); buzz(o.d.m && o.dmg >= 2 ? 28 : 14); hitFx(x - dir * 24, y - 10, o.d.m || o.cust ? 270 : 210); pop({ smash: 'ドガッ', kick: 'ゲシッ', hip: 'ドスンッ', head: 'ゴンッ' }[c.how] || 'ドガッ', x, y - 20, '#ffcf33', 58);
    if (o.cust) { sfx.slap(x); o.ko += 2; crime('punch', x, y - 190); knock(o, dir * 13 * me.gs, -11 * me.gs); if (o.who === 'riki' && me.giant <= 0) { pop('ボヨンッ', x, y - 90, '#ffd9b8', 56); later(.05, () => { crime('bounce', me.x, me.y - 330); meBlown(-dir * 10, -11); }); } }
    else { kuAdd(o.d.m ? 8 : 4); if (ucOn()) { const q = zg.hole; if (q && q.plug === o) { q.plug = null; q.skip = o; q.skT = t + 1.2; } if (o.d.m) later(.05, () => ucToggle()); } o.cool = 0; if (o.d.m || o.kind === 'heli' || o.kind === 'mag') Body.setVelocity(o.b, { x: dir * 1.6, y: -3.5 }); else Body.setVelocity(o.b, { x: dir * rnd(12, 17), y: -rnd(8, 13) }); o.wasThrown = 1; if (o.d.slide || o.kind === 'robo') Body.setVelocity(o.b, { x: dir * 3, y: -2 }); damage(o, 1, dir, o.kind === 'bana' ? 'self' : o.d.slide ? 'act' : ''); if (me.giant > 0) { quake(5, 1); o.dmg += 1; } }
  }
  if (c.v === 'bite') {
    sfx.bite(); lit(o); stopFor(.05); buzz(12); hitFx(x, y, 170); pop('ガブッ', x, y - 20, '#ffcf33', 58);
    if (o.cust) { o.ko++; o.shock = 1.4; crime('bitec', x, y - 190); knock(o, dir * 5, -13); }
    else if (o.kind === 'cola' || o.kind === 'gyunyu' || SUIT(o) || o.kind === 'sanso' || o.kind === 'ueki') { o.cool = 0; damage(o, 1, dir); }
    else if (o.kind === 'tsuki') { crime('tsukib', x, y - 70); me.chew = 1.4; pop('チーズではない', x, y - 70, '#fff', 44); sfx.bonk(x); }
    else if (o.kind === 'ueki2') uekiBite(o, 1);
    else if (o.kind === 'pants') { crime('pantsb', x, y - 60); me.chew = 1.6; pop('モゴモゴ', x, y - 70, '#fff', 44); }
    else if (o.kind === 'chick') { sfx.piyo(); pop('ピヨッ！', x, y - 50, '#fff3a0', 44); crime('peck', me.x, me.y - 330); meBlown(-dir * 6, -9); }
    else if (o.kind === 'suika') { crime('seed', x, y - 80); me.seedT = 2.2; later(0, () => { const p = o.b.position; kill(o); spawn('suik2', p.x, p.y + 20, { x: 0, y: -4 }); }); fan(x, y, 10, 7, 'juice', .8, 8); }
    else if (o.kind === 'tuna') { crime('lick', x, y - 80); grab(o); hint(''); me.st = 'lick'; me.lt = 0; me.cmd = null; pop('ヒヤッ', x, y - 60, '#cfefff', 54); }
    else if (o.kind === 'hanko') { crime('selfok', x, y - 80); me.stamp = 12; pop('承認', me.x, me.y - 200, '#ff6a5a', 60); }
    else if (o.kind === 'shorui') { crime('eatdoc', x, y - 80); me.chew = 2; goal('o_shred', '書類は食べられた'); fan(x, y, 10, 6, 'conf:#fff', .9, 7); if (++o.dmg >= 3) kill(o); }
    else if (o.kind === 'plant') { o.bites++; crime('leaf', x, y - 80); me.chew = 1.7; fan(x, y - 30, 10, 6, 'conf:#4fae5a', .9, 8); if (o.bites >= 3) kill(o); }
    else if (o.kind === 'robo') { o.cool = 0; damage(o, 1, dir); me.st = 'zap'; me.t = 0; me.cmd = null; }
    else if (['cart', 'chair', 'zou', 'zouh', 'kome', 'zura', 'tanuki', 'oke', 'makura', 'mokei', 'suito', 'helm'].includes(o.kind)) { pop(o.kind === 'zura' ? 'モサモサする' : o.kind === 'makura' ? 'ふかふか' : 'かたい', x, y - 70, '#fff', 44); sfx.bonk(x); if (o.kind === 'kome') { o.cool = 0; damage(o, 1, dir); } }
    else if (o.kind === 'kara') { crime('gbreath', x, y - 80); me.fireT = 2.6; sfx.power(); kill(o); }
    else if (o.kind === 'ener') { crime('giant', x, y - 80); me.giant = 9; me.sv = -.25; sfx.power(); punch(me.x, me.y - 200, 1.12, .6); kill(o); }
    else if (o.kind === 'heli') { crime('voice', x, y - 80); me.helium = 6; pop('ウホ♪', me.x, me.y - 370, '#ffd0ea', 40); sfx.helium(); }
    else if (o.kind === 'mag') { crime('human', x, y - 80); me.magT = 4.5; sfx.magnet(); kill(o); later(5, () => refill({ need: ['mag'] })); }
    else if (o.kind === 'caps') openCaps(o);
    else if (o.kind === 'bana') { crime('eat', x, y - 60); me.chew = 1.4; kill(o); spawn('peel', x, y + 20, { x: dir * 4, y: -6 }).cool = t + .5; }
    else if (o.d.food) { o.bites++; crime('eat', x, y - 60); fan(x, y, 8, 6, 'crumb', .6, 5); me.chew = 1.7; later(1.8, () => { if (rnd() < .5) { sfx.burp(); pop('ゲフッ', me.x, me.y - 360, '#dff0c0', 38); } }); if (o.bites >= 3 || o.d.bit) kill(o); }
    else if (o.d.m) { o.runaway = 4; o.rt = .25; o.rdir = dir; sfx.zap(); fan(x, y, 16, 9, 'spark', .5, 5); crime('wild', x, y - 90); if (o.kind === 'atm') { sfx.alarm(); crime('alarm', x, y - 130); } if (o.kind === 'karaoke') { crime('ondo', x, y - 130); o.runaway = 6; } if (o.kind === 'pc') { crime('virus', x, y - 130); o.runaway = 5; } if (o.kind === 'shred') { crime('suck', x, y - 130); o.runaway = 5; o.suck = 1; } me.st = 'zap'; me.t = 0; me.cmd = null; }
    else if (o.kind === 'ext') { o.cool = 0; damage(o, 1, dir); o.runaway = 3.4; }
    else if (o.kind === 'hanabi') { rocket(o); crime('hana', x, y - 80); }
    else { fan(x, y, 6, 5, 'crumb', .5, 4); kill(o); }
  }
  if (c.v === 'toss') { if (!o.dead) grab(o); }
  if (c.v === 'wear') { if (!o.dead) putOn(o); }
  if (c.v === 'rub') {
    if (o.cust) { o.temp += 45; crime('rubc', x, y - 190); o.shock = .6; o.rubbed = 1; }
    else if (o.kind === 'cart' || o.kind === 'chair') { rideOn(o); return; }
    else if (o.kind === 'robo') { o.cool = 0; damage(o, 1, dir); }
    else if (o.kind === 'zou' || o.kind === 'tanuki') { pop('ピカピカ', x, y - 70, '#ffe27a', 46); fan(x, y, 12, 6, 'spark', .7, 6); }
    else if (o.kind === 'kome') { o.temp += 62; if (o.temp > 120) { crime('pon', x, y - 90); pop('ポンッ！', x, y - 40, '#fff', 74); sfx.boom(); shake = 16; quake(6); for (let i = 0; i < 60; i++) P(x, y, rnd(-15, 15), -rnd(3, 18), 'pon', 2, rnd(7, 11)); goal('s_kome', 'お米はポン菓子になった'); kill(o); } else pop('あったかい米', x, y - 70, '#ffd9a0', 38); }
    else if (o.kind === 'cola' || o.kind === 'gyunyu') { o.cool = 0; damage(o, 1, dir); }
    else if (o.kind === 'freezer') { o.temp += 40; emit(o, 1.5, dir); pop('溶けてきた', x, y - 90, '#dff6ff', 36); }
    else if (o.d.m) { o.temp += 50; o.runaway = 1.2; o.rt = .1; o.rdir = dir; crime('wild', x, y - 90); if (o.temp > 110) { o.d.burn ? ignite(o) : o.rest > t || (o.fuse = o.fuse || .6); } }
    else if (o.kind === 'ext' || o.kind === 'heli' || o.kind === 'mag' || o.kind === 'caps') { o.cool = 0; damage(o, 1, dir); }
    else if (o.kind === 'chick') { o.love = 1; sfx.piyo(); crime('love', x, y - 60); }
    else if (o.kind === 'ener') { o.runaway = 1.3; sfx.fizz(o.b.position.x); }
    else { o.temp += 62; if (o.kind === 'bento' && o.temp < 120) pop('ほかほか', x, y - 60, '#ffd9a0', 38); if (o.d.burn && (o.kind !== 'bento' || o.temp > 120)) { ignite(o); if (!o.d.bit && rnd() < .6) { me.hot = 1.7; later(.1, () => crime('hot', me.x, me.y - 330)); } } }
    fan(x, y, 8, 4, 'smoke', .9, 14);
  }
}
const EMO = [['drum', 1.7], ['stretch', 2], ['grin', 2.2], ['stare', 2.6], ['tilt', 2], ['belly', 1.8], ['scratch', 1.7], ['butt', 1.9], ['look', 2.2], ['sniff', 1.9], ['stare', 2]];
const LIMB = ['arm', 'armF', 'head', 'tn', 'sn', 'tf', 'sf', 'tilt', 'el', 'elF'];
function land(v) { me.sv = clamp(v * .012, .04, .2); for (let i = 0; i < 6; i++) P(me.x + rnd(-40, 40), FLOOR - 6, rnd(-4, 4), -rnd(.5, 2), 'steam', .5, 13); sfx.land(me.x); }
function stepMe(dt) {
  runNext(); const m = me; m.t += dt; m.hop = 0; m.soot = Math.max(0, m.soot - dt / 9); for (const k of ['afro', 'chew', 'hot']) m[k] = Math.max(0, m[k] - dt);
  m.sv += -m.sq * .3 - m.sv * .2; m.sq = clamp(m.sq + m.sv, -.3, .3); m.ox = 0; let rate = .3;
  const T = { arm: 0, armF: 0, head: 0, tn: 0, sn: 0, tf: 0, sf: 0, tilt: 0, el: .16, elF: .2 }; // 目標の関節角度。el はひじの曲げ
  if (m.hold) { T.arm = m.hold.cust ? 1.35 : 2.75; T.armF = m.hold.cust ? 1.2 : 2.6; T.el = T.elF = 0; }
  if (m.chew > 0) { T.head = Math.sin(t * 26) * .09; if (!m.hold) { T.arm = .75; T.el = 2.15 + Math.sin(t * 13) * .1; } if (rnd() < .12) P(m.x + m.dir * 50, m.y - 250, m.dir * rnd(1, 3), -1, 'crumb', .5, 4); }
  const c = m.cmd;
  if (m.st === 'cart') { T.arm = 2.8 + Math.sin(t * 16) * .2; T.armF = 2.6; T.tn = 1.35; T.sn = -1.5; T.tf = 1.2; T.sf = -1.5; m.rot = m.dir * -.12; m.t = 0; }
  else if (m.st === 'lick') { T.arm = 1.6; T.armF = 1.5; T.tn = .3; T.tf = -.4; T.head = .15; if (m.y < FLOOR) m.y = Math.min(FLOOR, m.y + 9); }
  else if (m.st === 'ride') { T.arm = 2.7 + Math.sin(t * 14) * .3; T.armF = 2.4; T.tn = 1.25; T.sn = -1.3; T.tf = 1.1; T.sf = -1.3; m.rot = Math.sin(t * 16) * .07; }
  else if (m.st === 'blown') {
    const f = Math.sin(t * 34); T.arm = 2.5 + f * .7; T.armF = 2.3 - f * .7; T.el = .5 + f * .6; T.elF = .5 - f * .6; T.tn = f * .9; T.tf = -f * .9; T.sn = -.6; T.sf = -.6; rate = .6;
    m.vy += .75; m.x += m.vx; m.y += m.vy; m.rot += m.vx * .03; if (m.x < 110 || m.x > 830) { m.vx *= -.6; m.x = clamp(m.x, 110, 830); }
    if (m.y > FLOOR) { m.y = FLOOR; land(m.vy); if (m.vy > 9) { m.vy *= -.4; m.vx *= .6; sfx.hit(); } else { m.st = 'down'; m.t = 0; } }
  } else if (m.st === 'down') {
    if (m.t < (m.next ? .25 : .5)) { T.tn = .9 + (m.t > .3 ? Math.sin(t * 30) * .3 : 0); T.arm = 2.9; T.armF = 2.6; }
    else { const a = Math.round(m.rot / (2 * Math.PI)) * 2 * Math.PI; m.rot += (a - m.rot) * .25; if (Math.abs(a - m.rot) < .03) { m.rot = 0; m.st = 'idle'; m.idle = 0; m.sv = -.12; } }
  } else if (m.st === 'zap') { // 噛んで感電
    m.rot = Math.sin(t * 90) * .06; T.arm = 2.2 + Math.sin(t * 80) * .3; T.armF = 2; T.tn = .5 * Math.sin(t * 70); T.tf = -T.tn; rate = .8; if (rnd() < .5) P(m.x + rnd(-70, 70), m.y - rnd(40, 330), rnd(-6, 6), rnd(-6, 3), 'spark', .3, 5);
    if (m.y < FLOOR) m.y = Math.min(FLOOR, m.y + 3); if ((m.t * 9 | 0) !== ((m.t - dt) * 9 | 0)) sfx.zap();
    if (m.t > .75) { m.st = 'idle'; m.idle = 0; m.afro = 8; m.soot = 1; m.rot = 0; m.sv = -.16; crime('zap', m.x, m.y - 350); fan(m.x, m.y - 300, 10, 5, 'smoke', 1.3, 26); for (let i = 0; i < 4; i++) later(.4 + i * .35, () => P(m.x + m.dir * 45, m.y - 265, m.dir * 2, -1, 'smoke', 1, 15)); }
  } else {
    m.rot *= .8; if (m.st !== 'walk') m.wv = 0;
    if (c && c.o.dead) { m.cmd = null; m.st = 'idle'; }
    const sp0 = moveSp(m, dt, T); if (sp0) rate = sp0;
    else if (m.st === 'walk' && m.cmd) {
      const p = c.o.b.position, half = (c.o.d.w || c.o.d.r * 2) / 2, tx = clamp(p.x + c.side * (half + 58), 30, 910), dx = tx - m.x, py = m.y; m.dir = Math.sign(dx) || m.dir;
      const ty = p.y > 690 ? FLOOR : p.y + 175; // 高い物へは跳ぶ
      m.wv = Math.min(21, Math.max(m.wv || 0, 9) + 2.6); const mv = clamp(dx, -m.wv, m.wv); m.x += mv; if (Math.abs(dx) < 170) m.y += (ty - m.y) * .3; else m.y += (FLOOR - m.y) * .2; if (m.y > FLOOR - 1) m.y = FLOOR; if (py > FLOOR - 4 && m.y < FLOOR - 4) land(8);
      if (m.y < FLOOR - 14) { T.tn = .9; T.sn = -1.3; T.tf = -.3; T.sf = -.9; T.arm = 2.3; T.armF = 1.9; }
      else { const q = m.ph; m.ph += Math.abs(mv) * .029; T.tn = Math.sin(m.ph) * .75; T.sn = -.1 - Math.max(0, Math.cos(m.ph)) * 1.15; T.tf = -Math.sin(m.ph) * .75; T.sf = -.1 - Math.max(0, -Math.cos(m.ph)) * 1.15; T.arm = -Math.sin(m.ph) * .8; T.armF = Math.sin(m.ph) * .8; T.el = .55 + Math.max(0, T.arm) * .7; T.elF = .55 + Math.max(0, T.armF) * .7; T.head = Math.sin(m.ph * 2) * .06 - .04; m.hop += Math.abs(Math.sin(m.ph)) * 9; rate = .6; if ((q / Math.PI | 0) !== (m.ph / Math.PI | 0)) { sfx.step(); if (m.giant > 0) shake = Math.max(shake, 7); } m.rot = m.dir * (.09 + Math.sin(m.ph * 2) * .025); }
      if (Math.abs(dx) < 8 && Math.abs(m.y - ty) < 14) { m.dir = -c.side; m.st = 'act'; m.t = 0; m.did = 0; }
      if (m.t > 3) { m.cmd = null; m.st = 'idle'; }
    } else if (m.st === 'act' && m.cmd) {
      const p = c.o.b.position, pre = m.t < .1, k = clamp((m.t - .1) / .04, 0, 1), back = clamp((m.t - .2) / .14, 0, 1), fwd = k * (1 - back), air = m.y < FLOOR - 20; rate = .65;
      if (c.v === 'hit') {
        if (c.how === 'smash') { T.arm = pre ? 3.1 : 1; T.armF = pre ? 2.9 : .9; T.head = pre ? -.25 : .25; T.el = pre ? 1.25 : 0; T.elF = pre ? 1.1 : 0; m.rot = m.dir * (pre ? -.2 : .26 * fwd); T.tn = .25; T.tf = -.35; if (m.t < .02) m.sv = -.08; }
        if (c.how === 'kick') { T.tn = pre ? -.7 : 1.55; T.sn = pre ? -1.3 : 0; T.tf = air ? 1.35 : -.12; T.arm = pre ? .8 : -.9; T.armF = pre ? -.8 : 1.2; T.el = 1; T.elF = 1.1; m.rot = m.dir * (pre ? .12 : -.3 * fwd - (air ? .5 * fwd : 0)); m.ox = m.dir * 26 * fwd; }
        if (c.how === 'hip') { m.dir = pre || m.t < .4 ? c.side : -c.side; m.rot = m.dir * (pre ? .1 : .42 * fwd); m.ox = -m.dir * (pre ? -26 * m.t / .1 : 48 * fwd); T.tn = .5; T.tf = .1; T.sn = -.5; T.arm = -.7; T.armF = -.7; T.el = T.elF = 1.1; T.head = pre ? 0 : -.35; }
        if (c.how === 'head') { m.rot = m.dir * (pre ? -.3 : .5 * fwd); T.head = pre ? -.4 : .35; m.ox = m.dir * (pre ? -20 : 36 * fwd); T.arm = -.8; T.armF = -.8; T.el = T.elF = .8; T.tf = -.4; }
        if (m.t > .12 && !m.did) { m.did = 1; act(c); } if (m.t > .36) m.st = 'idle';
      }
      if (c.v === 'bite') { // がぶっ、ガジガジ
        const gn = m.t > .14 && m.t < .5; T.head = pre ? -.35 : gn ? .3 + Math.sin(t * 60) * .28 : .2; T.arm = 1.5; T.armF = 1.4; m.rot = m.dir * (pre ? -.14 : gn ? .26 + Math.sin(t * 60) * .05 : .1); m.ox = m.dir * (pre ? -16 : 34 * (1 - clamp((m.t - .48) / .1, 0, 1))); T.tf = -.4; T.tn = .2;
        if (gn && rnd() < .3) P(p.x, p.y, rnd(-5, 5), rnd(-6, 0), c.o.d.m ? 'spark' : 'crumb', .4, 4); if (m.t > .12 && !m.did) { m.did = 1; act(c); } if (m.st === 'act' && m.t > .56) m.st = 'idle';
      }
      if (c.v === 'toss' || c.v === 'wear') { T.arm = 1.5; T.armF = 1.4; m.rot = m.dir * .2; T.tn = .5; T.sn = -.7; T.tf = .3; T.sf = -.7; if (m.t > .1 && !m.did) { m.did = 1; act(c); m.sv = .1; } if (m.t > .17) m.st = 'idle'; }
      if (c.v === 'rub') { const s = Math.sin(m.t * 52); T.arm = 1.15 + s * .3; T.armF = 1.15 - s * .3; T.el = .5 - s * .35; T.elF = .5 + s * .35; m.rot = m.dir * (.14 + s * .03); m.sq += s * .012; T.head = .15; T.tf = -.35; rate = .8; if ((m.t * 12 | 0) !== ((m.t - dt) * 12 | 0)) { sfx.rub(); fan(p.x, p.y, 2, 5, 'spark', .3, 3); if (m.t > .25) P(p.x + rnd(-15, 15), p.y - 20, 0, -2, 'smoke', .7, 10); } if (m.t > .52 && !m.did) { m.did = 1; act(c); } if (m.t > .6) m.st = 'idle'; }
      if (m.st === 'idle') { m.cmd = null; m.dir = -c.side; }
    } else if (m.st === 'wind' && m.hold) { // 投げる前のためとハンマー投げ
      if (m.big) { m.dir = Math.cos(m.t * 24) >= 0 ? 1 : -1; T.arm = 1.5; T.armF = 1.5; m.ph += .4; T.tn = Math.sin(m.ph) * .6; T.tf = -T.tn; m.rot = -m.dir * .16; if ((m.t * 8 | 0) !== ((m.t - dt) * 8 | 0)) sfx.toss(); } else { m.dir = m.to.x < m.x ? -1 : 1; T.arm = 3.3; T.el = .5; T.tn = 1.2; T.sn = -1; m.rot = -m.dir * .3; }
      rate = .6; if (m.t > (m.big ? .5 : .13)) toss(m.to.x, m.to.y);
    } else if (m.st === 'swing') { T.arm = .5; T.armF = -.5; T.el = 0; T.elF = .8; T.tn = -.2; T.tf = -.6; m.rot = m.dir * .35 * (1 - clamp(m.t / .35, 0, 1)); rate = .7; if (m.t > .24) m.st = 'idle'; }
    if (m.st === 'idle' || m.st === 'swing' || (m.st === 'wind' && !m.hold)) {
      if (m.st === 'wind') m.st = 'idle'; m.idle += dt;
      if (m.y < FLOOR) { m.vy += .9; m.y = Math.min(FLOOR, m.y + m.vy); T.tn = .5; T.tf = -.3; T.arm = Math.max(T.arm, 1.6); if (m.y >= FLOOR) { land(m.vy); m.vy = 0; } } else m.vy = 0;
      if (!m.hold && m.st === 'idle' && m.y >= FLOOR) rate = emote(m, dt, T) || rate;
    } else m.vy = 0;
  }
  if (m.helium > 0 && !['blown', 'ride'].includes(m.st)) { m.hop += Math.min(1, m.helium) * (70 + Math.sin(t * 3) * 16); T.tn = Math.sin(t * 4) * .3; T.tf = -T.tn; if (rnd() < .01) { sfx.helium(); pop('ウホ♪', m.x, m.y - 420, '#ffd0ea', 34); } }
  if (m.hold || m.st !== 'idle') m.view = 'side';
  for (const k of LIMB) m[k] += (T[k] - m[k]) * rate; m.dw += (m.dir - m.dw) * (m.big && m.st === 'wind' ? 1 : .34); m.fc = myFace(m);
  if (m.hold) {
    m.idle = 0; const o = m.hold, hh = o.d.h || o.d.r * 2, sp = m.st === 'wind' && m.big, q = Math.cos(m.t * 24);
    Body.setPosition(o.b, m.st === 'lick' ? { x: m.x + m.dir * 175, y: m.y - 236 + Math.sin(t * 9) * 14 } : sp ? { x: m.x + q * 150, y: m.y - 215 * m.gs - m.hop + Math.sin(m.t * 24) * 12 } : o.cust ? { x: m.x + m.dir * 70 * m.gs, y: m.y - 222 * m.gs - m.hop } : { x: m.x + m.dir * 10, y: m.y - 372 * m.gs - m.hop - hh / 2 });
    Body.setAngle(o.b, sp ? q * 1.5 : o.cust ? Math.PI / 2 * m.dir + Math.sin(t * 22) * .12 : Math.sin(t * 9) * .06);
  }
}
function myFace(m) { // 横顔の表情。基本は真顔で、力む・叫ぶ・驚く時だけ崩れる
  const e = m.emo && m.st === 'idle' ? m.emo : null, v = m.cmd && m.cmd.v;
  if (m.fireT > 0 || (m.st === 'roar' && m.t > .28) || m.st === 'rain') return 'roar'; if (m.seedT > 0) return 'shock';
  if (m.st === 'act') return v === 'bite' ? (m.t < .2 || Math.sin(m.t * 60) > 0 ? 'bite' : 'grit') : v === 'hit' && m.t > .15 && m.t < .34 ? 'roar' : 'grit';
  if (m.st === 'blown') return 'shock'; if (m.st === 'down') return m.t < .7 ? 'grit' : ''; if (m.st === 'ride' || m.st === 'cart') return 'happy'; if (m.st === 'lick') return 'bliss';
  if (m.hot > 0) return Math.sin(t * 9) > 0 ? 'roar' : 'shock'; if (m.st === 'wind' || (m.st === 'roar') || m.st === 'swing' && m.t < .12) return 'grit'; if (m.st === 'swing') return 'happy'; if (m.hold) return m.hold.cust || m.hold.d.m ? 'grit' : '';
  if (m.chew > 0) return Math.sin(t * 13) > 0 ? 'bliss' : ''; if (m.helium > 0) return Math.sin(t * 1.7) > .2 ? 'happy' : 'shock'; if (m.giant > 7.6) return 'roar';
  if (e) return { dance: 'happy', sleep: 'bliss', belly: 'bliss', drum: 'roar', stretch: e.t < e.d * .75 ? 'roar' : 'bliss' }[e.k] || ''; return '';
}
function emote(m, dt, T) { // ひまなときの仕草
  if (m.hot > 0) { m.view = 'side'; const q = Math.sin(t * 9); m.dir = Math.cos(t * 9) > 0 ? 1 : -1; m.x = clamp(m.x + m.dir * 9, 60, 880); m.ph += .42; T.tn = Math.sin(m.ph) * .9; T.tf = -T.tn; T.sn = T.sf = -.6; T.arm = 1.9 + Math.sin(t * 60) * .5; T.armF = -.6; P(m.x + m.dir * 85, m.y - 235, 0, -2, rnd() < .6 ? 'fire' : 'smoke', .4, 13); m.idle = .3; return .7; }
  if (m.wantDance && m.idle > .25) { m.wantDance = 0; m.emo = { k: 'dance', t: 0, d: 2.4 }; }
  if (!m.emo) { if (m.idle < 1) { m.view = 'side'; return; } const [k, d] = m.idle > 11 ? ['sleep', 30] : pick(EMO); m.emo = { k, t: 0, d }; m.sv = -.05; if (!['stare', 'tilt', 'grin'].includes(k)) m.dir = m.x > 470 ? -1 : 1; }
  const e = m.emo; e.t += dt; if (e.t > e.d) { m.emo = null; m.sv = -.04; if (m.idle < 1) m.idle = 1; return; }
  m.view = { stare: 'front', tilt: 'front', grin: 'front', butt: 'back' }[e.k] || 'side'; const s = Math.sin(e.t * 16);
  if (e.k === 'grin') { T.tilt = e.t > .8 ? .07 : 0; if (e.t > .8 && e.t - dt <= .8) { m.sv = -.05; X('glint', m.x + 14, m.y - 262, .5, { s: 90, r: 0 }); sfx.found(); } }
  if (e.k === 'tilt') T.tilt = Math.sin(e.t * 1.5) > .2 ? .13 : -.02;
  if (e.k === 'belly') { T.arm = -.12; T.el = 1.15 + s * .2; T.head = .1; m.sq += Math.abs(s) * .004; }
  if (e.k === 'scratch') { T.arm = 2.35 + s * .06; T.el = .95 + s * .22; T.head = .12 + s * .03; if (rnd() < .06) P(m.x, m.y - 330, rnd(-2, 2), -2, 'crumb', .5, 3); }
  if (e.k === 'butt') { m.ox = s * 4; m.rot = Math.sin(e.t * 8) * .035; }
  if (e.k === 'look') { m.dir = Math.sin(e.t * 2.9) > 0 ? 1 : -1; T.head = -.1; T.arm = 1.9; T.el = 1.3; }
  if (e.k === 'sniff') { m.rot = m.dir * .2; T.head = .2 + Math.sin(e.t * 22) * .06; T.arm = -.4; T.armF = -.4; T.el = T.elF = .9; T.tf = -.25; }
  if (e.k === 'sleep') { T.head = .34 + Math.sin(e.t * 2) * .05; T.arm = .1; m.rot = m.dir * (.08 + Math.sin(e.t * 2) * .03); if ((e.t * 1.3 | 0) !== ((e.t - dt) * 1.3 | 0)) P(m.x + m.dir * 40, m.y - 320, m.dir * .8, -1.4, 'zzz', 1.5, 30); }
  if (e.k === 'drum') { const q = Math.sin(e.t * 20); T.arm = -.28 + q * .3; T.armF = -.28 - q * .3; T.el = 2.05 - q * .25; T.elF = 2.05 + q * .25; T.head = -.16; m.rot = -m.dir * .06; if ((e.t * 6.4 | 0) !== ((e.t - dt) * 6.4 | 0)) { m.sv = .025; sfx.land(m.x); } }
  if (e.k === 'stretch') { const q = Math.sin(clamp(e.t / e.d, 0, 1) * Math.PI); T.arm = 3 * q; T.armF = 2.8 * q; T.el = .3; T.head = -.22 * q; m.rot = -m.dir * .08 * q; m.sq = Math.min(m.sq, 0) * .6 - .05 * q; }
  if (e.k === 'dance') { const b = e.t * 5, i = b | 0; m.view = ['front', 'side', 'back', 'side'][i % 4]; m.dir = i % 4 === 1 ? 1 : -1; m.hop = Math.abs(Math.sin(b * Math.PI)) * 34; m.rot = (i % 2 ? .12 : -.12); T.arm = i % 2 ? 2.9 : 2.2; T.armF = i % 2 ? 2 : 2.9; T.el = i % 2 ? .2 : 1; T.elF = i % 2 ? 1 : .2; T.tn = i % 2 ? 1 : 0; T.sn = -1; if ((b | 0) !== ((b - dt * 5) | 0)) { m.sv = .07; sfx.step(); } return .5; }
}

/* ---------- 客 ---------- */
function stepCust(c, dt) {
  const b = c.b; c.shock = Math.max(0, c.shock - dt); c.bob += dt; lively(c, dt); { const up = c.shock > 0 || ['tumble', 'held', 'float', 'defl'].includes(c.st), n = custPose(c, up); if (n !== c.pn) { if (c.pn !== undefined && c.st === 'wait') c.sv = (c.sv || 0) + .035; c.pn = n; } } c.sv = (c.sv || 0) - (c.sq || 0) * .3 - (c.sv || 0) * .2; c.sq = clamp((c.sq || 0) + c.sv, -.3, .3);
  if (c.inToilet) { if (c.suck === 0) Body.setStatic(b, true); c.suck += dt; if (c.st !== 'leave') return; } c.temp += ((c.od.temp ?? 20) - c.temp) * dt * .08;
  if (c.st === 'float') { // ふわふわ
    c.ft -= dt; c.shock = 1; const g0 = eng.gravity.y * eng.gravity.scale; Body.applyForce(b, b.position, { x: Math.sin(t * 1.7) * b.mass * .00012, y: -b.mass * g0 * (b.position.y > 230 ? 1.22 : .9) }); Body.setVelocity(b, { x: b.velocity.x * .98, y: b.velocity.y * .96 }); if (c.ft <= 0) { c.st = 'tumble'; c.still = 0; c.gsT = 1; }
  } else if (c.st === 'defl') { // しぼんで飛び回る
    c.ft -= dt; c.shock = 1; c.da = (c.da || 0) + rnd(-.5, .5); const a = c.ft * 7 + c.da; Body.setVelocity(b, { x: Math.cos(a) * 17, y: Math.sin(a) * 15 - 1 }); Body.setAngle(b, a + Math.PI / 2); P(b.position.x, b.position.y, -Math.cos(a) * 6, -Math.sin(a) * 6, 'steam', .5, 15); if (rnd() < .3) sfx.gas(); if (c.ft <= 0) { c.st = 'tumble'; c.still = 0; c.gsT = 1; }
  } else if (c.st === 'enter') { Body.setVelocity(b, { x: got('pass') ? -9 : -5, y: b.velocity.y }); if ((c.et = (c.et || 0) + dt) > 2.5) b.collisionFilter.mask = 1; if (b.position.x < c.hx + 2) { b.collisionFilter.mask = c.who === 'gho' ? 1 : 1 | 2 | 8; c.st = 'wait'; Body.setVelocity(b, { x: 0, y: 0 }); } }
  else if (c.st === 'wait') { Body.setAngle(b, b.angle * .8); const dx = c.hx - b.position.x; Body.setVelocity(b, { x: Math.abs(dx) > 14 ? clamp(dx * .08, -4.5, 4.5) : b.velocity.x * .7, y: b.velocity.y }); }
  else if (c.st === 'tumble') { if (Math.hypot(b.velocity.x + (b.position.y > 700 ? kb.v : 0), b.velocity.y) < 1.2) c.still += dt; else c.still = 0; if (c.still > .6) { c.st = 'up'; Body.setInertia(b, Infinity); Body.setAngularVelocity(b, 0); } if (b.position.x > 930) Body.setPosition(b, { x: 928, y: b.position.y }); }
  else if (c.st === 'up') { const a = Math.round(b.angle / (2 * Math.PI)) * 2 * Math.PI; Body.setAngle(b, b.angle + (a - b.angle) * .16); if (b.position.y > FLOOR - 141) Body.setPosition(b, { x: b.position.x, y: FLOOR - 141 }); if (Math.abs(a - b.angle) < .04) { Body.setAngle(b, 0); c.sv = -.1; if (c.soot > .6 && !c.pan) { c.pan = 1; c.st = 'panic'; c.pt = 0; } else c.st = 'wait'; } }
  else if (c.st === 'panic') { c.pt += dt; c.shock = .1; Body.setAngle(b, 0); Body.setVelocity(b, { x: clamp((c.hx - 10 + Math.sin(c.pt * 8) * 130 - b.position.x) * .2, -11, 11), y: b.velocity.y }); if (rnd() < .5 && c.soot > .4) P(b.position.x, b.position.y - 130, 0, -2, rnd() < .5 ? 'fire' : 'smoke', .5, 15); else if (rnd() < .2) P(b.position.x + rnd(-40, 40), b.position.y - 120, rnd(-3, 3), -5, 'mizu', .6, 5); if (c.pt > 1.8) c.st = 'wait'; }
  else if (c.st === 'leave') {
    c.lt += dt; const w = c.lt;
    if (c.how === 'ufo') { // 宇宙船のお迎え
      if (w > .9) { const k = (w - .9) / 1.3; Body.setPosition(b, { x: b.position.x + (ufo.x - b.position.x) * .1, y: b.position.y - 6 - k * 5 }); Body.setAngle(b, b.angle + .05); c.gsT = Math.max(.25, 1 - k * .8); const l = c.loot; if (l && !l.dead) { if (!l.up) { l.up = 1; Body.setStatic(l.b, true); l.b.isSensor = true; pop('え、それも？', l.b.position.x, l.b.position.y - 80, '#b8ffd8', 44); zukan('c:ufo'); } const q = l.b.position; Body.setPosition(l.b, { x: q.x + (ufo.x - q.x) * .07, y: q.y + (ufo.y - q.y) * .06 }); Body.setAngle(l.b, l.b.angle + .06); if (q.y < 290 && Math.abs(q.x - ufo.x) < 60) kill(l); } }
      if (w > 2.5 || b.position.y < 230) { if (c.loot && !c.loot.dead && c.loot.up) kill(c.loot); sfx.twinkle(); ufo.t = 4.5; gone(c); } return;
    }
    if (c.how === 'ascend') { Body.setAngle(b, 0); Body.setPosition(b, { x: b.position.x + Math.sin(w * 3) * .8, y: b.position.y - 2 - w * 2.6 }); if (rnd() < .5) P(b.position.x + rnd(-60, 60), b.position.y + rnd(-100, 120), 0, -1, 'spark', .9, 6); if (b.position.y < -420) gone(c); return; }
    if (c.how === 'fly') { // ロケットのように飛んで帰る
      const y = b.position.y, k = Math.max(0, w - .35); Body.setPosition(b, { x: b.position.x + (w < .35 ? Math.sin(t * 90) * 3 : 0), y: y - k * k * 60 }); Body.setAngle(b, w < .35 ? 0 : b.angle + .02); if (w < .35) c.sq = -.0; fan(b.position.x, b.position.y + 130, 3, 5, 'fire', .5, 24, Math.PI / 2, .5); fan(b.position.x, b.position.y + 140, 1, 3, 'smoke', 1.1, 26, Math.PI / 2, .8);
      if (y < -500) { const x = clamp(b.position.x, 200, 740); sfx.twinkle(); waves.push({ x, y: 60, r: 5, max: 90, c: '255,250,200' }); fan(x, 60, 10, 7, 'spark', .8, 8); pop('キラーン', x, 130, '#fff6b0', 46); gone(c); } return;
    }
    Body.setInertia(b, Infinity); Body.setAngle(b, (b.angle % (2 * Math.PI)) * .85); const sp = { stomp: 5.5, skip: 7, wave: 5, dizzy: 5 + Math.sin(w * 6) * 6 }[c.how] || 7; Body.setVelocity(b, { x: sp, y: b.velocity.y }); if (b.position.x > 1040) gone(c); return;
  }
  if (c.won) return;
  if (c.id === 'toilet' && c.st !== 'held' && c.st !== 'enter' && b.position.x < 190 && b.position.y > 640) { c.inToilet = 1; done(); }
  if (c.id === 'high' && b.position.y < 400) done(c.st === 'held' ? '抱えられて、景色は見えた' : 0);
  if (c.id === 'wind' && (c.wind > .7 || c.temp > 48)) done(c.wind > .7 ? 0 : '髪は乾いた。焦げたけど');
  if (c.id === 'kara' && (c.fireT > 0 || c.woke)) done(c.fireT > 0 ? 0 : '目は覚めた。大声で'); if (c.id === 'keiko' && c.ko >= 6) done();
  if (c.id === 'jobutsu' && c.temp > 40) done(); if (c.id === 'rich' && hid >= 20 && c.st !== 'enter') done();
  if ((c.id === 'suiton' || c.id === 'o_spy') && c.coffee + c.colaN + c.foamN + c.soupN + c.mizuN >= 8) done();
  if (c.id === 'o_kata' && (c.ko >= 4 || c.rubbed)) done(c.rubbed ? '肩はほぐれた。摩擦で' : 0); if (c.id === 'o_nemui' && (c.ko >= 2 || c.woke || c.zapT > 0 || c.fireT > 0 || c.coffee >= 5 || c.mizuN >= 6 || c.gsT > 1.1)) done(); if (c.id === 'o_tea' && c.coffee + c.mizuN >= 6) done(); if (c.id === 'o_cool' && c.temp < 14) done(); if (c.id === 'o_ai' && c.ko >= 5) done('AIは再起動しなかった');
  if (c.id === 'u_kaeru' && b.position.y < 420 && !(zg.on && !c.thrown) && c.st !== 'enter') done(c.st === 'held' ? '持ち上げられて、少し近づいた' : 0); if (c.id === 'u_toi' && c.mizuN >= 6) done(); if (c.id === 'u_ijo' && log.length >= 4 && c.st !== 'enter') done(); if (c.id === 'u_jikken' && c.st !== 'enter') { c.n0 ??= zg.n; if (zg.n - c.n0 >= 3) done(); else if (zg.n > c.n0 + (c.nn || 0)) { c.nn = zg.n - c.n0; pop(`${c.nn}回目`, b.position.x, b.position.y - 190, '#fff', 46); } }
  if (c.id === 'k_mai' && c.ko >= 2) done(); if (c.id === 'k_tobu' && b.position.y < 420) done(c.st === 'held' ? '離陸した。片手で' : 0); if (c.id === 'k_hoan' && log.length >= 4 && c.st !== 'enter') done(); if (c.id === 'k_hone' && c.zapT > 0) done('骨は見えた。感電で');
  if (c.id === 'y_milk' && (c.milkN || 0) >= 5) done(); if (c.id === 'y_senaka' && (c.rubbed || c.mizuN >= 6)) done(c.rubbed ? '背中は流れた。摩擦で' : 0); if (c.id === 'y_omo' && log.length >= 4 && c.st !== 'enter') done();
  if (c.id === 'y_furo' && c.st !== 'enter' && c.st !== 'held' && (c.wet || 0) > .36 && (c.soak = (c.soak || 0) + dt) > 1.6) done();
  if (c.id === 'o_deal' && hid >= 30 && c.st !== 'enter') done(); if (c.id === 'o_meet' && log.length >= 4 && c.st !== 'enter') done();
  if (c.who === 'rob' && !c.sh && c.coffee + c.colaN + c.soupN + c.foamN + c.mizuN >= 6) { c.sh = 1; crime('short', b.position.x, b.position.y - 190); fan(b.position.x, b.position.y - 60, 20, 10, 'spark', .7, 6); sfx.zap(); charge('充電された。ショートで'); }
  if (c.who === 'riki' && c.st === 'wait' && (c.bob / 5 | 0) !== ((c.bob - dt) / 5 | 0)) { pop('ドスコイ', b.position.x, b.position.y - 200, '#ffd9b8', 40); quake(3.5); c.sv = .14; }
  if (c.id === 'cold' && c.temp > 38) done(c.soot ? '体は温まった。焦げたけど' : 0);
  if (c.id === 'hot' && c.temp < 14) done();
  if (c.id === 'coffee' && c.coffee >= 6) done();
  if (c.id === 'cola' && c.colaN >= 5) done('コーラは浴びた');
  if (c.id === 'rob' && c.ko >= 4) done('防犯に成功した');
  if (c.st !== 'enter' && c.st !== 'held' && !lesHold()) { c.pat -= dt * (1 - .45 * (c.wet || 0)); if (c.pat < 9 && c.st === 'wait' && (c.bob * 3 | 0) !== ((c.bob - dt) * 3 | 0)) { sfx.step(); c.sv = .05; } }
  if (c.pat <= 0 && got('chaga') && !stats.cha) { stats.cha = 1; c.pat = 14; c.max = Math.max(c.max, 14); c.nag = t + 1.8; c.nagS = 'お茶だけなら'; sfx.pon(); pop('まあまあ、お茶でも', clamp(b.position.x, 220, 700), b.position.y - 330, '#ffe27a', 44); fan(b.position.x, b.position.y - 120, 8, 4, 'steam', 1, 18); }
  if (c.pat <= 0) { c.lost = 1; if (spec === ENDLESS) enMiss(c); stats.combo = 0; c.face = 'mad'; sfx.ng(); hint(''); if (c.id === 'rob') { const l = Math.round(pay * .2 / 100) * 100; pay -= l; $('pay').textContent = yen(pay); pop('売上を持っていかれた', 560, 420, '#ff8a70', 48); } else pop('もういいです', clamp(b.position.x, 200, 700), 420, '#ff8a70', 52); leave(c); }
}

/* ---------- 更新 ---------- */
function rocket(o) { const p = o.b.position; rockets.push({ x: p.x, y: p.y - 40, a: rnd(-2.7, -.45), s: 10, t: 0, w: rnd(-.05, .05), life: rnd(.55, 1), c: pick(['255,90,90', '255,220,80', '90,230,205', '255,140,210', '140,180,255']) }); sfx.rocket(p.x); }
function burst(r) {
  goal('fire'); goal('jobutsu');
  sfx.burst(r.x); X('pow', r.x, r.y, .3, { s: 190, c: r.c }); shake = Math.max(shake, 6); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; P(r.x, r.y, Math.cos(a) * 9 * rnd(.8, 1.1), Math.sin(a) * 9 * rnd(.8, 1.1), 'star:' + r.c, .9, 8); }
  waves.push({ x: r.x, y: r.y, r: 20, max: 150, c: r.c });
  for (const o of [...objs]) { const p = o.b.position, d = Math.hypot(p.x - r.x, p.y - r.y); if (d < 190 && o !== me.hold) { o.temp += 45 * (1 - d / 190); if (o.cust) { o.shock = 1; o.soot = Math.max(o.soot, .5); if (['float', 'tumble', 'defl', 'held'].includes(o.st) && p.y < 620) crime('pcust', p.x, p.y - 150); } else { Body.setVelocity(o.b, { x: o.b.velocity.x + (p.x - r.x) / d * 6, y: o.b.velocity.y - 5 }); if (d < 100 && o.d.burn && o.kind !== 'hanabi' && rnd() < .6) ignite(o); if (d < 80 && o.d.m) damage(o, 1, Math.sign(p.x - r.x) || 1, 'chain'); } } }
}
function step(dt) {
  t += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i][0] <= t) { const f = timers.splice(i, 1)[0][1]; f(); }
  cust = line.find(c => !c.won && c.st !== 'leave') || line[0] || null; stepMe(dt); for (const c of [...line]) on(c, () => stepCust(c, dt)); extras(dt); if (fin) finStep(dt);
  omenStep(); if (D0().mode === 'kabu' && run && !fin) { idleT += dt; if (idleT > 2.4 && hid > 1) { idleT -= .4; hid--; setHid(); } if ((histT -= dt) <= 0) { histT = .3; hist.push(hid); if (hist.length > 60) hist.shift(); } const f = objs.some(o => o.burn > 0 && !o.d.bit); sprT = f ? sprT + dt : Math.max(-30, sprT > 0 ? 0 : sprT + dt * 0); if (f && sprT > 1.6 && !ev) { sprT = -25; ev = { k: 'spr', t: 0 }; crime('spr', 470, 300); sfx.alarm(); } }
  if (!fin && line.length && t > lastRestock + 2.5) { lastRestock = t; for (const c of line) if (!c.won && c.st !== 'leave') refill(c.od); }
  for (const c of [...line]) if (c.settle > 0 && (c.settle -= dt) <= 0) { c.settle = 0; on(c, () => finish()); }
  for (const o of [...objs]) {
    if (o.cust || o.dead) continue; const b = o.b, p = b.position, held = me.hold === o; o.sv = (o.sv || 0) - (o.sq || 0) * .32 - (o.sv || 0) * .16; o.sq = clamp((o.sq || 0) + o.sv, -.35, .35);
    if ((o.kind === 'oden' || o.kind === 'coffee') && rnd() < .05 && Math.abs(b.angle) < .5) P(p.x + rnd(-40, 40), p.y - o.d.h / 2, rnd(-.3, .3), -1.6, 'steam', 1.2, 13); if (o.kind === 'freezer' && rnd() < .05) P(p.x + rnd(-70, 70), p.y - 45, rnd(-.5, .5), .6, 'steam', 1.1, 12);
    if (p.y > 1300 || p.x < -200 || p.x > 1200) { kill(o); continue; }
    if (o.d.bit) { o.age += dt; if (o.age > 14 && !held) { kill(o); continue; } if (o.kind === 'ice' && o.temp > 45) { fan(p.x, p.y, 8, 4, 'snow', .7, 6); kill(o); continue; } }
    if (o.windT > 0) { o.windT -= dt; o.spin = 26; wind(o, dt); } if (o.kind === 'fan') { o.spin = Math.max(1.5, (o.spin || 1.5) * .985); o.ba = (o.ba || 0) + o.spin * dt; }
    if (o.magT > 0) { o.magT -= dt; pull(p.x, p.y, o); } if (o.kind === 'ueki2') uekiStep(o, dt); if (o.fly > 0) flyStep(o, dt); if (o.back > t) backHit(o); if (o.kind === 'peel') slip(o); if (o.kind === 'chick') chickStep(o, dt); if (o.kind === 'neko') nekoStep(o, dt); if (o.kind === 'robo') roboStep(o, dt); if (o.kind === 'shred') { if (o.runaway > 0 && o.suck) suck(o); else o.suck = 0; } if (o.dead) continue;
    if (o.kind === 'fish' && !held && (o.flT = (o.flT ?? rnd(.4, 1)) - dt) <= 0 && Math.abs(b.velocity.y) < 1.5) { o.flT = rnd(.35, .9); Body.setVelocity(b, { x: rnd(-6, 6), y: -rnd(6, 11) }); Body.setAngularVelocity(b, rnd(-.25, .25)); if (rnd() < .4) { P(p.x, p.y, rnd(-3, 3), -4, 'mizu', .5, 5); sfx.flap(p.x); } }
    if (o.kind === 'heli' && o.runaway > 0) { // ガスを浴びると浮く
      o.runaway -= dt; for (let i = 0; i < 3; i++) P(p.x + rnd(-10, 10), p.y - 60, o.gd * rnd(3, 11), rnd(-4, 1), 'gas', 1.2, rnd(14, 28)); if (rnd() < .3) sfx.gas(); if (!held) Body.applyForce(b, p, { x: 0, y: -b.mass * .0008 });
      for (const q of objs) { if (q === o || q === me.hold) continue; const d = Math.hypot(q.b.position.x - p.x - o.gd * 60, q.b.position.y - p.y); if (q.cust) { if (d < 260) { q.gas += dt; if (q.gas > .35) { q.gas = 0; floatUp(q); } } } else if (d < 230) Body.applyForce(q.b, q.b.position, { x: 0, y: -q.b.mass * .0017 }); } continue;
    }
    if (o.runaway > 0) {
      o.runaway -= dt;
      if (o.d.m) { b.position.y > 0 && !held && Body.setAngularVelocity(b, Math.sin(t * 60) * .012); if ((o.rt -= dt) <= 0) { o.rt = o.kind === 'copier' || o.kind === 'coffee' ? .4 : .85; if (!held && Math.abs(b.velocity.y) < 1) Body.setVelocity(b, { x: b.velocity.x + rnd(-1, 1), y: -4 }); emit(o, .6, rnd() < .75 ? o.rdir : -o.rdir); } if (o.runaway <= 0 && ++o.dmg >= (got('old') ? 2 : 3) && !(o.rest > t)) o.fuse = .5; }
      else { const a = b.angle - Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a), foam = o.kind === 'ext'; o.sp = (o.sp || rnd(-1, 1)); if (!held) { Body.applyForce(b, p, { x: ux * b.mass * (foam ? .0032 : .005) + rnd(-.0008, .0008) * b.mass, y: uy * b.mass * (foam ? .0032 : .005) }); Body.setAngularVelocity(b, clamp(b.angularVelocity + o.sp * .006, -.16, .16)); }
        const n = foam ? 4 : 2, L = (o.d.h || 80) / 2, s = foam ? -1 : -1; for (let i = 0; i < n; i++) P(p.x + ux * L * s, p.y + uy * L * s, -ux * rnd(6, 12) + rnd(-3, 3), -uy * rnd(6, 12) + rnd(-3, 3), foam ? 'foam' : o.kind === 'gyunyu' ? 'milk' : o.kind === 'sanso' ? 'steam' : 'cola', foam ? 1.7 : 1.1, foam ? rnd(12, 24) : rnd(6, 10)); if (rnd() < .3) sfx.foam(p.x); }
    }
    if (o.fuse > 0 && (o.fuse -= dt) <= 0) { o.dmg = 0; o.wreck = 1; o.fuse = 0; o.rest = got('old') ? 0 : t + 40; // 少し休むと、また爆発できる。中古の機械は休まない
      const d = Math.sign(750 - p.x) || 1; emit(o, 2.4, d); if (!held) Body.setVelocity(b, { x: rnd(-6, 6), y: -13 }); boom(p.x, p.y, 300, o); }
    if (o.fuse > 0 && rnd() < .5) P(p.x + rnd(-50, 50), p.y - 40, rnd(-1, 1), -4, 'smoke', .8, 16);
    if (o.lit > 0 && (o.next -= dt) <= 0) { rocket(o); o.next = .32; if (!held) Body.setVelocity(b, { x: b.velocity.x + rnd(-3, 3), y: -4 }); if (--o.lit <= 0) { fan(p.x, p.y, 10, 5, 'smoke', 1.2, 22); kill(o); continue; } }
    if (o.burn > 0) { o.burn -= dt; const w = (o.d.w || 30) / 2; if (rnd() < .75) P(p.x + rnd(-w, w), p.y - rnd(20), rnd(-.8, .8), -rnd(2, 5), 'fire', .55, rnd(10, 22)); if (rnd() < .2) P(p.x, p.y - 40, rnd(-1, 1), -3, 'smoke', 1.4, 20); heatAt(p.x, p.y, 130, 38 * dt, o); if (o.burn <= 0) { if (o.d.bit) { kill(o); continue; } if (o.kind === 'bento') o.char = 1; o.wreck = 1; o.temp = 60; } }
    else if (o.d.burn && o.temp > 135 && !o.char) ignite(o);
    if (o.temp > 20) o.temp -= dt * (o.kind === 'bento' ? 1.5 : 5);
  }
  for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.t += dt; r.s += .35; r.a += r.w; r.x += Math.cos(r.a) * r.s; r.y += Math.sin(r.a) * r.s; P(r.x, r.y, rnd(-1, 1), 1, 'spark', .4, 5); if (r.t > r.life || r.x < 20 || r.x > 920 || r.y < 60 || r.y > FLOOR) { rockets.splice(i, 1); burst(r); } }
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } const k = q.k, liq = k === 'coffee' || k === 'soup' || k === 'cola' || k === 'oil' || k === 'mizu' || k === 'juice' || k === 'milk';
    q.x += q.vx; q.y += q.vy; if (k === 'fire' || k === 'smoke' || k === 'steam' || k === 'gas' || k === 'zzz') { q.vx *= .93; q.vy = q.vy * .93 - .12; } else if (k[0] === 'c' && k[2] === 'n') { q.vx *= .95; q.vy = q.vy * .95 + .2; } else if (k === 'snow' || k === 'foam') { q.vx *= .95; q.vy = q.vy * .95 + .12; } else if (k[0] === 's' && k[1] === 't') { q.vx *= .95; q.vy = q.vy * .95 + .08; } else if (zg.on) { q.vx *= .985; q.vy = q.vy * .985 + rnd(-.05, .05); } else q.vy += .42;
    if (q.y > FLOOR - 2) { q.y = FLOOR - 2; q.vy = 0; q.vx *= .5; if (liq) { q.k = k + 'P', q.life = q.max = 3; if (q.r > 7 && rnd() < .3) X('crown', q.x, FLOOR + 6, .34, { s: q.r * rnd(4, 7), c: COL[k] }); } }
    if (!q.done) for (const cust of line) { if (cust.st === 'leave' || q.done) continue; const cb = cust.b.bounds; if (q.x > cb.min.x - 8 && q.x < cb.max.x + 8 && q.y > cb.min.y && q.y < cb.max.y) {
      q.done = 1; if (k === 'coffee') { cust.coffee++; cust.temp += 3.2; if (cust.coffee === 5) crime('wet', q.x, q.y - 160); cust.shock = Math.max(cust.shock, .4); q.life = 0; } if (k === 'milk') { cust.milkN = (cust.milkN || 0) + 1; q.life = 0; } if (k === 'cola') { cust.colaN++; cust.temp -= .5; q.life = 0; } if (k === 'soup') { cust.temp += 3; cust.soupN++; q.life = 0; } if (k === 'oil') { cust.temp += 4; cust.soupN++; q.life = 0; } if (k === 'snow') cust.temp -= 2.4; if (k === 'foam') { cust.temp -= 1.1; cust.foamN += .34; cust.white = Math.min(1, (cust.white || 0) + .03); } if (k === 'fire') { cust.temp += 1.5; cust.soot = Math.min(1, cust.soot + .02); } if (k === 'mizu') { cust.mizuN++; cust.temp -= 2.4; q.life = 0; if (cust.mizuN === 6) crime('wet', q.x, q.y - 160); }
    } }
    if ((k === 'foam' || k === 'mizu') && i % 3 === 0) for (const o of objs) if (o.burn > 0 && Math.hypot(o.b.position.x - q.x, o.b.position.y - q.y) < 90) { o.burn -= .25; o.temp -= 5; if (o.burn <= 0) { o.burn = 0; o.temp = 20; } }
  }
  for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.r += (w.max - w.r) * .16; if (w.max - w.r < 6) waves.splice(i, 1); }
  for (let i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > 1.15) pops.splice(i, 1);
  fxStep(dt); Engine.update(eng, 1000 / 60);
  cam.t -= dt; const z1 = cam.t > 0 ? cam.tz : 1; cam.z += (z1 - cam.z) * (cam.t > 0 ? .3 : .1); if (cut && (cut.t += dt) > 1) cut = null; if (mgr && (mgr.t += dt) > 2.7) mgr = 0;
  const near = line.some(c => { const x = c.b.position.x; return x > 760 && x < 1060 && (c.st === 'enter' || c.st === 'leave' || x > 870); }); adoor += ((near ? 1 : 0) - adoor) * .16; const tn = line.some(c => (c.inToilet && c.suck < .42) || (c.id === 'toilet' && !c.won && c.b.position.x < 330)); tdoor += ((tn ? 1 : 0) - tdoor) * (tn ? .25 : .5);
  ambStep(dt);
  if (run) {
    if (!fin && !lesHold() && spec !== ENDLESS) clock -= dt; lesStep(dt); if (les) les.idle += dt; aidStep(dt); const s = Math.max(0, Math.ceil(fin ? 24 - fin.t : clock)); if (spec === ENDLESS) enHud(); else { const v = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; if ($('time').textContent !== v) { $('time').textContent = v; $('tbar').style.setProperty('--p', Math.min(1, s / (fin ? 24 : 180))); $('tbox').classList.toggle('low', !!fin || s <= 30); } }
    if (clock <= 0 && !fin && !line.some(c => c.settle > 0)) { if (D0().last) startFin(); else if (clock > -12 && line.some(c => !c.won && !['leave', 'enter'].includes(c.st))) { if ($('tlab').textContent !== '残業中') { $('tlab').textContent = '残業中'; hint('閉店！ でも、いる客だけは相手をする'); later(2.5, () => hint('')); } } else end(); }
  }
}

/* ---------- 描画 ---------- */
let W, H, SC, OX, OY, dpr;
function size() { dpr = Math.min(devicePixelRatio || 1, 2.5); const r = $('stage').getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; SC = Math.min(W / VW, H / 1010); OX = (W - VW * SC) / 2; OY = H - 1010 * SC; if (OY > 0) OY = Math.max(H - 1044 * SC, OY * .5); }
const glow = {};
function blob(c) { if (glow[c]) return glow[c]; const g = document.createElement('canvas'); g.width = g.height = 64; const q = g.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.45, `rgba(${c},.65)`); r.addColorStop(1, `rgba(${c},0)`); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return glow[c] = g; }
function shadow(g, x, w, y = FLOOR, a = .28) { g.save(); g.translate(x, y); g.scale(1, .12); g.globalAlpha = a; g.drawImage(blob('40,25,15'), -w, -w, w * 2, w * 2); g.restore(); }
function drawObj(g, o) {
  const b = o.b, p = b.position; g.save(); g.translate(p.x, p.y);
  if (o.fuse > 0) g.translate(rnd(-4, 4), rnd(-4, 4)); if (o.runaway > 0 && o.d.m) g.translate(rnd(-3, 3), rnd(-2, 2)); g.rotate(b.angle);
  { const q = o.sq || 0, hh = (o.d.h || 0) / 2, puff = o.fuse > 0 ? 1 + clamp(.75 - o.fuse, 0, .75) * .55 + Math.sin(t * 40) * .02 : 1; g.translate(0, hh); g.scale((1 + q) * puff, (1 - q) * puff); g.translate(0, -hh); } // のびちぢみ、爆発前のふくらみ
  if (o.d.bit && !o.stuck) { const sp = Math.hypot(b.velocity.x, b.velocity.y); if (o.kind === 'coin' && sp > 1.5) g.scale(Math.cos(t * 18 + o.b.id), 1); if ((o.kind === 'paper' || o.kind === 'rec') && sp > .8) g.scale(1, Math.cos(t * 9 + o.b.id) * .7 + .3); }
  if (o.kind === 'bill') { g.scale(1, Math.hypot(b.velocity.x, b.velocity.y) > .8 ? Math.cos(t * 9 + b.id) * .7 + .3 : 1); g.fillStyle = o.burn > 0 ? '#a87a3a' : '#e9e2c0'; g.fillRect(-29, -14, 58, 28); g.strokeStyle = '#6f8a5c'; g.lineWidth = 3; g.strokeRect(-25, -10, 50, 20); g.fillStyle = '#6f8a5c'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.restore(); return; }
  if (o.kind === 'ken') { g.scale(1, Math.hypot(b.velocity.x, b.velocity.y) > .8 ? Math.cos(t * 9 + b.id) * .7 + .3 : 1); g.fillStyle = o.burn > 0 ? '#a8602a' : '#fff4d8'; g.fillRect(-25, -15, 50, 30); g.fillStyle = '#d8392b'; g.fillRect(-25, -15, 13, 30); g.fillRect(12, -15, 13, 30); g.fillStyle = '#e0a100'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.restore(); return; }
  if (o.kind === 'neko') { const v = b.velocity, air = Math.abs(v.y) > 2.5, n = o.mad > 0 ? 'nekoa' : air || me.hold === o ? 'nekoj' : 'neko', [w, h] = SIZE[n], d = Math.abs(v.x) > 1.5 ? Math.sign(v.x) : o.dir || -1, st = !calm && !air && Math.abs(v.x) > 1 ? Math.abs(Math.sin(t * 13)) * 5 : 0, br = calm ? 0 : Math.sin(t * 2.4) * .015; g.scale(d > 0 ? -1 : 1, 1); if (air && me.hold !== o) g.rotate(clamp(v.y * .03, -.45, .45)); g.translate(o.mad > 0 && !calm ? rnd(-2, 2) : 0, o.d.h / 2 - st); g.scale(1 - br, 1 + br); g.drawImage(vr(n, ''), -w / 2, -(h - 10), w, h); g.restore(); if (o.love) { g.fillStyle = '#ff6f9f'; g.font = '800 26px sans-serif'; g.textAlign = 'center'; g.fillText('♥', p.x + 30, p.y - 56 + Math.sin(t * 5) * 4); } return; }
  if (o.kind === 'paper' || o.kind === 'rec') { const w = o.d.w, h = o.d.h; g.fillStyle = o.burn > 0 ? '#c98a4a' : '#fffdf6'; g.shadowColor = '#0004'; g.shadowBlur = 5; g.fillRect(-w / 2, -h / 2, w, h); g.shadowBlur = 0; g.fillStyle = '#7a8a94'; for (let i = 0; i < 4; i++) g.fillRect(-w / 2 + 5, -h / 2 + 8 + i * 9, (w - 10) * (i % 2 ? .6 : 1), 3); g.restore(); return; }
  const [w, h] = SIZE[o.kind], im = vr(o.kind, o.wreck || o.dmg >= 2 ? 'soot' : ''), by = o.d.cz ? o.d.cz : o.d.h / 2;
  if (o.bites) { g.beginPath(); g.rect(-w, -h, w * 2, h * 2); for (let i = 0; i < o.bites; i++) { const bx = o.d.w / 2 - 6 - i * 26; g.moveTo(bx + 20, -14); g.arc(bx, -14 + i * 14, 20, 0, 7); } g.clip('evenodd'); }
  if (LIVE[o.kind] && !calm && !(o.fuse > 0)) liveObj(g, o, o.wreck || o.dmg >= 2 ? 'soot' : '', w, h, by); else g.drawImage(im, -w / 2, by - (h - 10), w, h); if (o.fuse > 0) { g.globalAlpha = .5 + .5 * Math.sin(t * 34); g.drawImage(vr(o.kind, 'red'), -w / 2, by - (h - 10), w, h); g.globalAlpha = 1; } else if (o.lit > t && !calm) g.drawImage(vr(o.kind, 'lit'), -w / 2, by - (h - 10), w, h);
  if (o.kind === 'fan') { g.save(); g.translate(0, by - 119); g.rotate(o.ba || 0); g.globalAlpha = o.spin > 12 ? .55 : 1; for (let i = 0; i < (o.spin > 12 ? 3 : 1); i++) { g.rotate(.35 * i); g.drawImage(IMG.fanb, -65, -65, 130, 130); } g.restore(); g.strokeStyle = '#2f6fd0'; g.lineWidth = 2.5; for (const q of [24, 48]) { g.beginPath(); g.arc(0, by - 119, q, 0, 7); g.stroke(); } g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(0, by - 119); g.lineTo(Math.cos(a) * 73, by - 119 + Math.sin(a) * 73); } g.stroke(); }
  if (o.kind === 'zou' && !o.headless) g.drawImage(IMG.zouh, -40, by - 158, 80, 80); if (o.kind === 'robo' && o.mad > 0) { g.fillStyle = '#ff3a2a'; for (const s of [-14, 14]) { g.beginPath(); g.arc(s, by - 19, 8, 0, 7); g.fill(); } g.strokeStyle = '#ff3a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-24, by - 34); g.lineTo(-6, by - 27); g.moveTo(24, by - 34); g.lineTo(6, by - 27); g.stroke(); }
  if (o.stamp) stampMark(g, 0, 0, Math.min(26, (o.d.h || 40) * .35)); if (o.kind === 'pc' && o.runaway > 0) { g.fillStyle = '#d6202a'; g.fillRect(-46, by - 98, 92, 52); g.fillStyle = '#fff'; g.font = `400 24px ${FT}`; g.textAlign = 'center'; g.fillText(t % .4 < .2 ? '危険！' : '送信中', 0, by - 63); }
  if (o.kind === 'chick' && o.love) { g.fillStyle = '#ff6f9f'; g.font = '800 22px sans-serif'; g.textAlign = 'center'; g.fillText('♥', 18, -44 + Math.sin(t * 5) * 4); }
  if (o.kind === 'microwave' && (o.runaway > 0 || o.food)) { g.globalAlpha = .5 + .3 * Math.sin(t * 20); g.globalCompositeOperation = 'lighter'; g.drawImage(blob('255,150,40'), -85, -50, 130, 90); }
  g.restore();
  if (o.temp > 48 && !o.d.bit && !(o.burn > 0) && rnd() < .06) P(p.x + rnd(-20, 20), p.y - 25, 0, -1.5, 'smoke', .8, 9);
}
function stampMark(g, x, y, R) { g.save(); g.translate(x, y); g.rotate(-.2); g.globalAlpha = .9; g.strokeStyle = g.fillStyle = '#e0202a'; g.lineWidth = R * .16; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.font = `400 ${R * .82}px ${FT}`; g.textAlign = 'center'; g.fillText('承認', 0, R * .3); g.restore(); }
const HEADY = -140 + 280 - 224; // 体の中心から見た顔の高さ
function custPose(c, up) {
  if (c.st === 'panic') return (c.bob * 9 | 0) % 2 ? 1 : 2; if (up) return 1;
  const wk = r => [2, 0, 3, 0][(c.bob * r * 2 | 0) % 4]; if (c.st === 'leave' && c.how === 'wave') return (c.bob * 5 | 0) % 2 ? 6 : 3; if (c.st === 'enter' || c.st === 'leave') return c.how === 'skip' ? [2, 3][(c.bob * 6 | 0) % 2] : wk(c.how === 'dizzy' ? 4 : 6);
  if (c.fear > .25 && !c.won) return 1; if (c.won) return c.settle > 0 || c.id === 'cold' || c.id === 'hot' ? (c.bob * 4.5 | 0) % 2 ? 6 : 1 : 0; if (c.st === 'wait' && Math.abs(c.b.position.x - c.hx) > 26) return wk(6);
  if (c.pat < 9 || (c.nag > t)) return 5; if (c.id === 'cold') return 4; if (c.id === 'hot') return 9; if (c.id === 'toilet') return 8;
  return c.bob % 4.4 > 2.9 ? (c.who === 'goto' || c.who === 'rock' ? 5 : 7) : 0;
}
const NEGI = { 0: [58, 46, -.25], 1: [78, -118, .5], 2: [42, 8, -.1], 3: [82, 30, .5], 5: [56, 34, .3], 6: [78, -118, .3] };
function drawCust(g, c) {
  const p = c.b.position, up = c.shock > 0 || ['tumble', 'held', 'float', 'defl'].includes(c.st), walk = c.st === 'enter' || c.st === 'leave' || c.st === 'panic', n = `${c.who}_${custPose(c, up)}`; let k = 1;
  g.save();
  if (c.st === 'plug') { g.beginPath(); g.rect(p.x - 500, p.y - 44, 1000, 900); g.clip(); } // 穴から外に出ている分は見えない
  if (c.inToilet) { const s = clamp(c.suck / .42, 0, 1); if (s >= 1) { g.restore(); return; } k = 1 - s * .75; g.translate(p.x + (100 - p.x) * s, p.y + (790 - p.y) * s); g.rotate(c.b.angle + s * 9); g.scale(k, k); }
  else { if (!['fly', 'ufo', 'ascend'].includes(c.how) && c.who !== 'gho') shadow(g, p.x, 90, FLOOR, clamp(.3 - (FLOOR - 140 - p.y) / 1500, .05, .3)); g.translate(p.x, p.y); g.rotate(c.b.angle); }
  if (c.who === 'gho') g.translate(0, Math.sin(c.bob * 2.4) * 12 - 16);
  g.translate(0, 140); g.scale((1 + (c.sq || 0)) * c.gs * (c.st === 'float' ? 1.14 : 1), (1 - (c.sq || 0)) * c.gs);
  if (walk) { const hop = c.how === 'skip' ? 46 : c.how === 'stomp' ? 8 : 12, f = c.how === 'dizzy' ? 4 : 6; g.translate(0, -Math.abs(Math.sin(c.bob * f * Math.PI)) * hop); g.rotate(c.how === 'dizzy' ? Math.sin(c.bob * 5) * .24 : Math.sin(c.bob * f * Math.PI) * .05); }
  else if (!up) { g.scale(1, 1 + Math.sin(c.bob * 3) * .01); if (c.id === 'toilet' && !c.won) g.rotate(Math.sin(c.bob * 9) * .05); if (c.who === 'rock' && c.pat > 9 && !c.won) g.rotate(Math.max(0, Math.sin(c.bob * 8)) * .05); if (c.id === 'rob' && !c.won) g.rotate(Math.sin(c.bob * 5) * .04); }
  if (c.id === 'cold' && !c.won) g.translate(Math.sin(t * 70) * 2.5, 0); g.translate(0, -140);
  if (c.who === 'gho') g.globalAlpha = c.how === 'ascend' ? clamp(1 - c.lt / 3, 0, .85) : .72 + Math.sin(c.bob * 3) * .1;
  if (c.hone > t && IMG.hone && IMG.hone.width && !(t > c.hone - .4 && (t * 14 | 0) % 2)) { g.drawImage(vr(n, 'ink'), -115, -190, 230, 340); g.drawImage(IMG.hone, -133, -170, 266, 312); g.restore(); return; } // 骨だけ映る
  if (c.zapT > 0 && (t * 16 | 0) % 2) { g.drawImage(vr(n, 'ink'), -115, -190, 230, 340); g.strokeStyle = g.fillStyle = '#fffbe0'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, HEADY, 38, 40, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 60); g.moveTo(-20, 62); g.lineTo(-20, 125); g.moveTo(20, 62); g.lineTo(20, 125); for (let i = 0; i < 4; i++) { g.moveTo(-30, -16 + i * 18); g.lineTo(30, -16 + i * 18); } g.stroke(); g.fillStyle = '#141a3c'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 15, HEADY - 2, 10, 13, 0, 0, 7); g.fill(); } g.restore(); return; }
  { const lift = c.hopT && t - c.hopT < .28 ? Math.sin((t - c.hopT) / .28 * Math.PI) * 26 : c.won && c.settle > 0 && c.st === 'wait' && !up ? Math.abs(Math.sin(c.bob * 14)) * 24 : 0; if (lift) g.translate(0, -lift); if (c.st === 'wait' && !c.won) { g.translate(0, 140); g.rotate(Math.sin(c.bob * .9) * .012); g.translate(0, -140); } if (c.md === 'mad' && c.st === 'wait') g.translate(Math.sin(t * 50) * 1.2, 0); }
  const nk = NECK[c.who], hr = nk && ['0', '2', '3', '4', '5', '8'].includes(n.slice(-1)) ? c.hr || 0 : 0, tiltHead = () => { g.translate(0, nk); g.rotate(hr); g.translate(0, -nk); }, skin = im => { if (!hr) { g.drawImage(im, -115, -190, 230, 340); return; } const v = im.height / 340, w0 = im.width, cutY = nk + 190; g.save(); tiltHead(); g.drawImage(im, 0, 0, w0, (cutY + 1) * v, -115, -190, 230, cutY + 1); g.restore(); g.drawImage(im, 0, (cutY - 2) * v, w0, im.height - (cutY - 2) * v, -115, nk - 2, 230, 340 - cutY + 2); };
  skin(IMG[n]); g.globalAlpha = 1; g.save(); if (hr) tiltHead();
  if (c.how === 'ascend') { g.strokeStyle = '#ffe98a'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, -186, 38, 10, 0, 0, 7); g.stroke(); }
  if (c.soot > .1) { g.restore(); g.globalAlpha = c.soot; skin(vr(n, 'soot')); g.globalAlpha = 1; g.save(); if (hr) tiltHead(); }
  if (c.white > .1) { g.globalAlpha = c.white; for (let i = 0; i < 9; i++) g.drawImage(blob('255,255,255'), -60 + (i * 37 % 95), -110 + (i * 53 % 190), 70, 60); g.globalAlpha = 1; }
  face(g, c, up); if (c.who === 'goto') { const [a, b, r] = NEGI[n.slice(-1)] || NEGI[0]; g.save(); g.translate(a, b); g.rotate(r + (up ? Math.sin(t * 30) * .3 : 0)); g.drawImage(IMG.negi, -30, -110, 60, 140); g.restore(); }
  if (c.id === 'hot' && !c.won) for (let i = 0; i < 3; i++) { const q = (c.bob * .8 + i / 3) % 1; g.globalAlpha = 1 - q; g.fillStyle = '#7fd0ff'; g.beginPath(); g.ellipse((i - 1) * 40, -120 + q * 70, 5, 8, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (c.zura) g.drawImage(IMG.zura, -60, -176, 120, 60); if (c.stamp) stampMark(g, 0, HEADY + 4, 34); for (let i = 0; i < (c.egg || 0); i++) { const x = [-14, 20, 2][i], y = HEADY + [-34, -8, 30][i]; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.28, q = j % 2 ? 17 : 24; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.fillStyle = '#ffb820'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
  if (c.stuck) { // 届いた品が顔や頭にくっつく
    g.save(); if (c.stuck === 'paper') { g.translate(4, HEADY + 10); g.rotate(-.12 + Math.sin(t * 7) * .04); g.fillStyle = '#fffdf6'; g.fillRect(-32, -40, 64, 78); g.fillStyle = '#7a8a94'; for (let i = 0; i < 5; i++) g.fillRect(-24, -30 + i * 13, i % 2 ? 30 : 46, 4); }
    else { const [w, h] = SIZE[c.stuck], [x, y, a] = { bento: [0, -168, .16], cola: [6, -182, .2], daikon: [2, HEADY - 26, .1], ice: [16, HEADY + 38, 1.2], fish: [0, -160, .1], wien: [10, HEADY + 26, .2], softc: [2, HEADY - 34, Math.PI], oke: [0, -168, Math.PI], helm: [0, HEADY, 0], pouch: [0, -184, .1], suit: [0, -206, .08], suity: [0, -206, -.08], kinai: [0, -180, 0], mokei: [0, HEADY - 6, -.15], pants: [0, HEADY - 6, Math.PI], zen: [0, -196, 0], manju: [4, HEADY + 26, .1], egg: [4, HEADY + 26, .2], nekos: [0, HEADY + 34, 0] }[c.stuck] || [0, -168, 0]; g.translate(x, y); g.rotate(a + Math.sin(t * 8) * .04); g.drawImage(vr(c.stuck, c.stuckChar ? 'soot' : ''), -w / 2, -h / 2, w, h); } g.restore();
  }
  g.restore(); if ((c.st === 'up' || c.how === 'dizzy') && c.how !== 'fly') for (let i = 0; i < 4; i++) { const a = t * 6 + i * Math.PI / 2; star(g, Math.cos(a) * 62, -178 + Math.sin(a) * 14, 11, Math.sin(a) > 0 ? '#ffcf33' : '#d79a12'); }
  g.restore();
}
function star(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
// 表情は数字の組で持ち、少しずつ近づけて変える。
// [目の開き, 瞳の大きさ, 眉の高さ, 眉の角度(+怒り −困り), 口の幅, 口の開き, 口角, 笑い目, 歯, 赤み, 青み, 頬]
const MOOD = {
  calm: [1, 1, 0, 0, 10, 0, .35, 0, 0, 0, 0, .25], bored: [.62, 1, 1, -.1, 9, 0, -.15, 0, 0, 0, 0, 0], annoy: [.7, .95, 2, .55, 11, 0, -.7, 0, 0, .15, 0, 0], mad: [.85, .75, 4, 1.15, 14, .45, -.6, 0, 1, .75, 0, 0],
  shock: [1.38, .55, -9, -.15, 9, 1, 0, 0, 0, 0, 0, 0], fear: [1.3, .5, -5, -1, 12, .5, -.7, 0, 1, 0, .4, 0], joy: [1, 1, -5, 0, 15, .85, 1, 1, .6, 0, 0, .8], glad: [1.1, 1.15, -4, -.1, 13, .35, 1, 0, .6, 0, 0, .5], daze: [1.15, 1, -3, -.4, 12, .12, -.1, 0, 0, 0, 0, 0],
  cold: [.72, .9, 0, -.8, 12, .3, -.3, 0, 1, 0, .8, 0], hot: [.6, .9, 1, -.5, 11, .6, -.1, 0, 0, .6, 0, 0], strain: [.5, .7, 3, -.7, 12, .3, -.6, 0, 1, .25, .35, 0], sleepy: [.34, 1, -1, -.2, 7, 0, -.1, 0, 0, 0, 0, 0], pain: [1, 1, 3, .7, 13, .5, -.5, 2, 1, .2, 0, 0], talk: [1, 1, -2, 0, 10, .4, .3, 0, .4, 0, 0, .25], sly: [.55, 1, 1, .5, 13, 0, .8, 0, 0, 0, 0, 0]
};
function mood(c) { // いまの気持ち
  if (c.st === 'panic') return 'fear'; if (c.fireT > 0) return 'hot'; if (c.won && !c.lost) { if (c.face === 'daze' && c.how !== 'skip' && c.how !== 'wave') return c.how || ['tumble', 'up'].includes(c.st) ? 'daze' : 'joy'; return c.st === 'tumble' ? 'shock' : 'joy'; }
  if (c.st === 'tumble') return c.still > .05 ? 'pain' : 'shock'; if (c.st === 'up') return 'daze'; if (['held', 'float', 'defl'].includes(c.st)) return 'shock'; if (c.lost || c.face === 'mad') return 'mad'; if (c.shock > 0) return 'shock'; if (c.fear > 0) return 'fear';
  if (c.nag > t) return Math.sin(t * 17) > -.2 ? 'mad' : 'annoy'; const q = c.pat / c.max; if (q < .25) return 'mad'; if (c.id === 'cold') return 'cold'; if (c.id === 'hot') return 'hot'; if (c.id === 'toilet') return 'strain'; if (c.who === 'tetsu') return 'sleepy';
  if (c.wt < 1.5) return Math.sin(c.wt * 22) > -.1 ? 'talk' : 'calm'; if (c.who === 'goto' || c.id === 'rob') return 'annoy'; if (c.id === 'o_spy') return 'sly'; return q < .48 ? 'annoy' : q < .72 ? 'bored' : 'calm';
}
const NECK = { sencho: -35, uchu: -35, hakase: -35, kicho: -35, hoan: -35, kanko: -35, okami: -35, saru: -33, yukata: -34, sara: -38, baba: -35, hai: -37, rock: -37, goto: -37, riki: -45, nin: -11, ali: -35, rob: -35, ric: -48, perm: -36, bucho: -39, sha: -33, tetsu: -36, ol: -33 };
function lively(c, dt) { // 表情と頭のしぐさ
  const k = c.md = mood(c), G = MOOD[k]; if (!c.fp) c.fp = G.slice(); const r = k === 'shock' || k === 'pain' ? .5 : .22; for (let i = 0; i < G.length; i++) c.fp[i] = i === 7 ? G[i] : c.fp[i] + (G[i] - c.fp[i]) * r;
  c.fear = Math.max(0, (c.fear || 0) - dt); c.wt = c.st === 'wait' ? (c.wt || 0) + dt : c.st === 'enter' ? 0 : c.wt ?? 9; const dx = (c.look && c.look[2] > t ? c.look[0] : me.x) - c.b.position.x; let h = clamp(dx / 2600, -.06, .06) + Math.sin(c.bob * 1.3) * .018;
  if (k === 'daze') h = Math.sin(c.bob * 5) * .1; if (k === 'joy') h = Math.sin(c.bob * 11) * .07; if (k === 'mad') h = Math.sin(c.bob * 20) * .035; if (k === 'sleepy') h = .06 + Math.max(0, Math.sin(c.bob * 1.6)) * .07; if (k === 'talk') h += Math.sin(c.wt * 11) * .03; if (k === 'fear') h = Math.sin(c.bob * 34) * .03; if (k === 'bored') h = .055 * Math.sign(Math.sin(c.bob * .8)); c.hr = (c.hr || 0) + (h - (c.hr || 0)) * .2;
  if (k === 'mad' && c.how === 'stomp' && rnd() < .16) P(c.b.position.x + pick([-34, 34]), c.b.position.y - 175, rnd(-2, 2), -2.5, 'steam', .6, 9);
}
function scare(x, y, R) { for (const c of line) if (['wait', 'enter'].includes(c.st) && !c.won && c.who !== 'gho' && Math.hypot(c.b.position.x - x, c.b.position.y - y) < R) { if (!(c.fear > .6)) { c.hopT = t; c.sv = -.09; } c.fear = 1.3; c.look = [x, y, t + 1.4]; } } // 音のした方を見てすくむ（見た目だけ）
let eyeB; function eyeball() { if (eyeB) return eyeB; eyeB = document.createElement('canvas'); eyeB.width = eyeB.height = 80; const q = eyeB.getContext('2d'), l = q.createRadialGradient(34, 30, 4, 40, 40, 38); l.addColorStop(0, '#fff'); l.addColorStop(.7, '#f8f4ef'); l.addColorStop(1, '#bfb0a4'); q.fillStyle = l; q.beginPath(); q.arc(40, 40, 38, 0, 7); q.fill(); return eyeB; }
function mouth(g, y, w, o, k, teeth, tongue) { // 口。o が小さい時は線
  g.lineCap = g.lineJoin = 'round'; const a = -k * 6; if (o < .13) { g.strokeStyle = '#6b2a1c'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-w, y + a * .7); g.quadraticCurveTo(0, y - a * 1.3, w, y + a * .7); g.stroke(); return; }
  const h = 5 + o * 17, path = () => { g.beginPath(); if (o > .55 && Math.abs(k) < .3) { g.ellipse(0, y + h * .42, w * .95, h * .72, 0, 0, 7); return; } g.moveTo(-w, y + a * .7); g.quadraticCurveTo(0, y - a * .5 - (k < 0 ? 5 : 2), w, y + a * .7); g.quadraticCurveTo(w * .95, y + h * (k < 0 ? .8 : 1.15), 0, y + h); g.quadraticCurveTo(-w * .95, y + h * (k < 0 ? .8 : 1.15), -w, y + a * .7); g.closePath(); };
  g.save(); path(); g.fillStyle = '#5a1712'; g.fill(); g.clip(); if (tongue) { g.fillStyle = '#e0675f'; g.beginPath(); g.ellipse(0, y + h + 1, w * .62, h * .45, 0, 0, 7); g.fill(); } if (teeth > .3) { g.fillStyle = '#fffdf6'; if (k < 0) { g.fillRect(-w, y - 9, w * 2, h + 12); g.strokeStyle = '#c9b8a8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-w, y + h * .42); g.lineTo(w, y + h * .42); for (let i = -2; i < 3; i++) { g.moveTo(i * w * .4, y - 8); g.lineTo(i * w * .4, y + h + 2); } g.stroke(); } else g.fillRect(-w, y - 9, w * 2, 9 + h * .3 + a * .3); } g.restore(); path(); g.strokeStyle = '#6b2a1c'; g.lineWidth = 2.6; g.stroke();
}
function face(g, c, up) {
  const k = c.md || 'bored', F = c.fp || MOOD.fear, [op, pu, bh, ba, mw, mo, mk, smile, teeth, red, blue, cheek] = F, eyeY = HEADY - 5;
  if (c.who === 'rob') { // 画面の顔
    const y = eyeY, q = k === 'daze' ? '#ffd23f' : k === 'mad' || k === 'pain' ? '#ff5a4a' : c.won || c.fireT > 0 ? '#ff4ad0' : '#5dffc4', low = c.id === 'charge' && !c.won && c.bob % 1.6 < .5; g.save(); g.fillStyle = g.strokeStyle = q; g.shadowColor = q; g.shadowBlur = 14; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round';
    for (const s of [-1, 1]) { g.beginPath(); if (k === 'joy') { g.moveTo(s * 20 - 9, y + 5); g.lineTo(s * 20, y - 7); g.lineTo(s * 20 + 9, y + 5); g.stroke(); } else if (k === 'daze' || k === 'pain') { g.moveTo(s * 20 - 8, y - 8); g.lineTo(s * 20 + 8, y + 8); g.moveTo(s * 20 + 8, y - 8); g.lineTo(s * 20 - 8, y + 8); g.stroke(); } else if (k === 'mad') { g.moveTo(s * 10, y + 2); g.lineTo(s * 30, y - 10); g.lineTo(s * 28, y + 9); g.lineTo(s * 12, y + 9); g.fill(); } else { const h = low || c.bob % 3.4 < .1 ? 5 : 18 * op; g.roundRect(s * 20 - 9, y - h / 2, 18, h, 5); g.fill(); } }
    g.lineWidth = 4; g.beginPath(); const n = c.wt < 1.5 || k === 'shock' || k === 'fear'; for (let i = 0; i <= 8; i++) { const x = -16 + i * 4; g.lineTo(x, y + 25 + (n ? Math.sin(i * 2.1 + t * 26) * 6 : k === 'joy' ? -(((i - 4) / 4) ** 2) * 7 + 3 : k === 'mad' ? ((i - 4) / 4) ** 2 * 6 - 3 : 0)); } g.stroke(); g.restore(); return;
  }
  const ang = c.b.angle + (c.hr || 0), L0 = c.look && c.look[2] > t ? c.look : [me.x, me.y - 260], away = c.look && c.look[2] > t ? 0 : c.st === 'wait' && c.bob % 7 > 5.7, dx = (away ? 1300 : L0[0]) - c.b.position.x, dy = (away ? 700 : L0[1]) - (c.b.position.y - 90), L = Math.hypot(dx, dy) || 1, lx = (dx * Math.cos(ang) + dy * Math.sin(ang)) / L, ly = (dy * Math.cos(ang) - dx * Math.sin(ang)) / L, b0 = c.bob % 3.3, blink = op < 1.2 && !smile && (b0 < .11 || (b0 > .22 && b0 < .3 && c.bob % 6.6 < 3.3));
  if (c.who === 'ali') { const y = HEADY - 4; for (const s of [-1, 1]) { g.save(); g.translate(s * 24, y); g.rotate(s * (-.35 + Math.max(0, ba) * -.35)); if (smile || blink) { g.strokeStyle = '#10131a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); if (smile === 1) g.arc(0, 7, 13, Math.PI + .3, -.3); else { g.moveTo(-12, 0); g.lineTo(12, 0); } g.stroke(); } else { const ry = 21 * Math.min(1.2, op); g.fillStyle = '#10131a'; g.beginPath(); g.ellipse(0, 0, 14 * Math.min(1.15, .7 + op * .3), ry, 0, 0, 7); g.fill(); g.fillStyle = '#4a7ab0'; g.globalAlpha = .5; g.beginPath(); g.ellipse(0, ry * .45, 8, ry * .35, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(lx * 3 - 3, -ry * .42, 5, ry * .3, 0, 0, 7); g.fill(); if (ba > .3) { g.strokeStyle = '#2f5a22'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 17, -ry * .25 + 2); g.lineTo(s * 15, -ry * 1.15); g.stroke(); } } g.restore(); } g.save(); g.translate(0, y + 40); g.scale(.75, .75); mouth(g, 0, mw, mo, mk, 0, 1); g.restore(); return; }
  const y = eyeY, ex = c.who === 'baba' ? 22 : 19, dark = c.who === 'goto' || c.who === 'nin';
  if (!dark && c.who !== 'gho') { if (red > .06) { g.globalAlpha = red * .5; g.drawImage(blob('235,50,25'), -52, HEADY - 44, 104, 104); } if (blue > .06) { g.globalAlpha = blue * .42; g.drawImage(blob('80,130,235'), -56, HEADY - 62, 112, 96); } }
  if (!dark && cheek > .05) for (const s of [-1, 1]) { g.globalAlpha = cheek * .55; g.drawImage(blob('255,95,85'), s * 32 - 14, y + 11, 28, 22); } g.globalAlpha = 1;
  for (const s of [-1, 1]) {
    const X0 = s * ex, r = 10.8 * (.75 + Math.min(op, 1.4) * .25); g.lineCap = g.lineJoin = 'round';
    if (blink || smile) { g.strokeStyle = '#3a2116'; g.lineWidth = 4; g.beginPath(); if (smile === 1) g.arc(X0, y + 5, 9.5, Math.PI + .25, -.25); else if (smile === 2) { g.moveTo(X0 + s * 8, y - 7); g.lineTo(X0 - s * 7, y); g.lineTo(X0 + s * 8, y + 7); } else { g.moveTo(X0 - 9, y + 1); g.quadraticCurveTo(X0, y + 5, X0 + 9, y + 1); } g.stroke(); }
    else {
      g.save(); const top = y - r * 1.1 + Math.max(0, 1 - op) * r * 1.9; g.beginPath(); g.rect(X0 - r - 2, top, r * 2 + 4, r * 3); g.clip(); g.drawImage(eyeball(), X0 - r, y - r * 1.1, r * 2, r * 2.2);
      if (k === 'daze') { g.strokeStyle = '#2b1a10'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .55 + t * 5 * s, q = i * .36; g.lineTo(X0 + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); }
      else { const px = X0 + lx * 3.8, py = y + ly * 3.8 + Math.max(0, 1 - op) * 2.5, i = 6.6 * pu; g.fillStyle = '#6b3d1e'; g.beginPath(); g.arc(px, py, i, 0, 7); g.fill(); g.fillStyle = '#160d08'; g.beginPath(); g.arc(px, py, i * .66, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - i * .34, py - i * .38, Math.max(1.3, i * .3), 0, 7); g.fill(); }
      g.restore(); g.strokeStyle = 'rgba(58,33,22,.85)'; g.lineWidth = op < .95 ? 3.4 : 2.2; g.beginPath(); if (op < .95) { const q = Math.sqrt(Math.max(0, 1 - ((top - y) / (r * 1.1)) ** 2)) * r; g.moveTo(X0 - q - 1, top); g.quadraticCurveTo(X0, top - 1.5, X0 + q + 1, top); } else g.ellipse(X0, y, r, r * 1.1, 0, Math.PI + .3, -.3); g.stroke();
    }
    if (!dark) { g.fillStyle = c.who === 'baba' ? '#a9a3ae' : '#33221a'; const by = y - 18.5 + bh - (op > 1.2 ? 2 : 0), d = ba * 6; g.beginPath(); g.moveTo(s * (ex - 10), by + d + 3); g.quadraticCurveTo(s * ex, by - 4 + d * .1, s * (ex + 12), by - d * .7 + 2); g.quadraticCurveTo(s * ex, by - 9 + d * .1, s * (ex - 10), by + d - 3.4); g.closePath(); g.fill(); }
  }
  if (c.who === 'baba' && k === 'shock') { g.strokeStyle = '#fff9'; g.lineWidth = 2; g.beginPath(); g.moveTo(-28, y - 8); g.lineTo(-18, y + 4); g.moveTo(16, y - 8); g.lineTo(26, y + 4); g.stroke(); }
  if (!dark) { const sh = k === 'cold' || k === 'fear' ? Math.sin(t * 60) * 1.6 : 0; if (c.who !== 'saru' || mo > .3) mouth(g, y + 34 + sh, mw, k === 'cold' ? mo * (.7 + Math.sin(t * 60) * .3) : mo, mk, teeth, k !== 'fear'); if (k === 'hot') { g.fillStyle = '#e8746b'; g.strokeStyle = '#a8443c'; g.lineWidth = 2; g.beginPath(); g.roundRect(-5.5, y + 40, 11, 13 + Math.sin(t * 9) * 3, [2, 2, 6, 6]); g.fill(); g.stroke(); } if (k === 'sleepy') { const q = .5 + .5 * Math.sin(c.bob * 1.6); g.fillStyle = 'rgba(205,238,255,.75)'; g.strokeStyle = '#8fc4e0'; g.lineWidth = 2; g.beginPath(); g.arc(14 + q * 5, y + 24, 3 + q * 9, 0, 7); g.fill(); g.stroke(); } }
  if (['fear', 'strain', 'annoy'].includes(k) || (k === 'mad' && c.pat < 9 && !c.lost)) { const q = (c.bob * (k === 'annoy' ? .5 : 1.1)) % 1; g.globalAlpha = Math.min(1, (1 - q) * 2); g.drawImage(drop('130,205,250'), 38, y - 24 + q * 36, 9, 13); g.globalAlpha = 1; }
  if (k === 'mad' && !dark) { const s = 1 + Math.sin(t * 14) * .12; g.save(); g.translate(36, HEADY - 44); g.scale(s, s); g.strokeStyle = '#d6202a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .3, x = Math.cos(a), z = Math.sin(a); g.moveTo(x * 4 - z * 9, z * 4 + x * 9); g.quadraticCurveTo(x * 4, z * 4, x * 11 - z * 2, z * 11 + x * 2); } g.stroke(); g.restore(); }
}
const K = 340 / 971; // 原始人の縮尺
const EYE = '#df9264';
function lid(g, x, y, rx, ry) { g.fillStyle = EYE; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = '#5a2c18'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y + 2, rx, ry * .55, 0, .3, 2.85); g.stroke(); }
function puff(g, x, y, a) { // 爆発アフロ
  if (a <= 0) return; const s = clamp(a, 0, 1) * (1 + Math.sin(t * 5) * .015); g.save(); g.translate(x, y); g.scale(s, s);
  for (const [R, r, c] of [[118, 62, '#2c150b'], [100, 58, '#43210f'], [66, 62, '#5a2e16']]) { g.fillStyle = c; for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(q) * R, Math.sin(q) * R * .92 - (c === '#5a2e16' ? 14 : 0), r, 0, 7); g.fill(); } } g.restore();
}
const turn = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); f(); g.restore(); };
const arms = {};
function armParts(k) { // 腕の絵を、ひじの丸みを残して上下に分ける
  if (arms[k]) return arms[k]; const im = vr('p_arm', k); return arms[k] = [0, 1].map(q => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.beginPath(); if (q) g.rect(0, 200, im.width, im.height); else g.rect(0, 0, im.width, 200); g.moveTo(79 + 39, 200); g.arc(79, 200, 39, 0, 7); g.clip(); g.drawImage(im, 0, 0); return c; });
}
function sideBody(g, m, V, afro) { // 元絵は左向き。V は色ちがいの種類
  const far = V || 'dark', leg = (th, sh, k, dx) => { g.save(); g.translate(dx, 0); turn(g, 145, 690, th, () => { turn(g, 148, 757, sh, () => g.drawImage(vr('p_shin', k), 0, 720)); g.drawImage(vr('p_thigh', k), 0, 600); }); g.restore(); };
  const arm = (a, e, k, dx) => { const [u, l] = armParts(k); g.save(); g.translate(dx, 0); turn(g, 170, 335, a, () => { turn(g, 175, 480, e, () => g.drawImage(l, 96, 280)); g.drawImage(u, 96, 280); }); g.restore(); };
  arm(m.armF, m.elF, far, -26); leg(m.tf, m.sf, far, -14); leg(m.tn, m.sn, V, 0); g.drawImage(vr(V === 'ink' ? 'p_torso' : wearOf('p_torso'), V), 0, 0);
  turn(g, 150, 255, -m.head, () => { if (afro) puff(g, 170, 105, m.afro); const fc = V === 'ink' ? '' : m.fc, hd = fc && IMG['h_' + fc] && IMG['h_' + fc].width ? 'h_' + fc : 'p_head'; g.drawImage(vr(hd, V), 0, 0); if (!V || V === 'soot') { const sl = m.emo && m.emo.k === 'sleep'; if (hd === 'p_head' && t % 3.7 < .13) { if (IMG.h_bliss && IMG.h_bliss.width) { g.save(); g.beginPath(); g.ellipse(64, 153, 27, 31, 0, 0, 7); g.clip(); g.drawImage(vr('h_bliss', V), 0, 0); g.restore(); } else lid(g, 67, 154, 13, 20); } if (sl) { const q = .5 + .5 * Math.sin(m.emo.t * 2); g.fillStyle = 'rgba(210,240,255,.75)'; g.strokeStyle = '#8fc4e0'; g.lineWidth = 3; g.beginPath(); g.arc(8 - q * 24, 222 + q * 14, 10 + q * 34, 0, 7); g.fill(); g.stroke(); } } if (V !== 'ink' && V !== 'soot') headOn(g, 'side'); });
  arm(m.arm, m.el, V, 0);
}
function bones(g, m) { // 感電中に見える骨
  g.strokeStyle = g.fillStyle = '#fffbe0'; g.lineCap = 'round'; g.lineWidth = 15; const L = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  g.beginPath(); g.ellipse(120, 130, 74, 78, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(48, 170, 92, 62, 16); g.fill(); g.fillStyle = '#141a3c'; g.beginPath(); g.ellipse(82, 132, 19, 24, 0, 0, 7); g.ellipse(56, 178, 9, 13, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#141a3c'; for (let i = 0; i < 5; i++) L([60 + i * 16, 204], [60 + i * 16, 228]);
  g.strokeStyle = '#fffbe0'; g.lineWidth = 15; L([160, 260], [158, 660]); g.lineWidth = 11; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(140, 350 + i * 44, 62 - i * 4, 17, 0, 0, 7); g.stroke(); } g.lineWidth = 22; L([110, 655], [195, 655]);
  g.lineWidth = 15; for (const [a, b] of [[m.tn, m.sn], [m.tf, m.sf]]) turn(g, 145, 690, a, () => { L([146, 680], [148, 757]); turn(g, 148, 757, b, () => { L([148, 757], [158, 930], [60, 950]); }); }); turn(g, 170, 335, m.arm, () => { L([172, 340], [168, 480], [150, 610]); for (let i = 0; i < 4; i++) L([150, 610], [122 + i * 18, 680]); });
}
function drawMe(g) {
  if (fin && fin.camp) return;
  drawMe0(g);
}
function swish(g, m) { // 叩く時の残像
  if (calm || m.st !== 'act' || !m.cmd || m.cmd.v !== 'hit' || m.t < .15 || m.t > .33) return; const u = (m.t - .15) / .18, how = m.cmd.how, s = m.gs; if (how !== 'smash' && how !== 'kick') return; g.save(); g.translate(m.x, m.y - (how === 'smash' ? 215 : 110) * s); g.scale(m.dir * s, s); if (how === 'kick') g.scale(1, -1); g.globalAlpha = (1 - u) * .75; g.fillStyle = '#fff'; const a0 = -1.9 + u * 1.3, a1 = .15 + u * .5; g.beginPath(); g.arc(0, 0, 172, a0, a1); g.arc(-16, 8, 142, a1, a0, true); g.fill(); g.restore();
}
function drawMe0(g) { drawMe1(g); swish(g, me); }
function drawMe1(g) {
  const m = me, y = m.y - (m.hop || 0), x = m.x + m.ox; shadow(g, x, 105, FLOOR, clamp(.34 - (FLOOR - y) / 1400, .06, .34)); g.save(); g.translate(x, y);
  if (m.st === 'blown' || m.st === 'down') { g.translate(0, -120); g.rotate(m.rot); g.translate(0, 120); } else g.rotate(m.rot);
  g.scale((1 + m.sq) * m.gs, (1 - m.sq) * m.gs); const br = 1 + Math.sin(t * 2.6) * .008;
  if (m.view === 'back') { g.scale(K, K * br); g.translate(-209, -966); for (const V of ['', 'soot']) { const a = V ? m.soot : 1; if (a < .05) continue; if (!V) puff(g, 209, 120, m.afro); g.globalAlpha = a; g.drawImage(vr(wearOf('back'), V || goldK()), 0, 0); } g.globalAlpha = 1; headOn(g, 'back'); g.restore(); return; }
  if (m.view === 'front') {
    g.scale(K, K * br); g.translate(-214, -971); puff(g, 214, 120, m.afro);
    for (const V of ['', 'soot']) { const a = V ? m.soot : 1; if (a < .05) continue; const gr = m.emo && m.emo.k === 'grin' && m.emo.t > .8 && m.emo.t < 2.05 || m.emo && m.emo.k === 'dance', im = vr(wearOf('front'), V || goldK()), hd = gr && IMG.smile && IMG.smile.width ? vr('smile', V || goldK()) : im; g.globalAlpha = a; g.drawImage(im, 0, 250, 429, 721, 0, 250, 429, 721);
      turn(g, 214, 270, m.tilt, () => { g.save(); g.beginPath(); [[-20, -20], [450, -20], [450, 250], [345, 285], [300, 263], [262, 270], [214, 286], [166, 270], [130, 263], [85, 285], [-20, 250]].forEach(q => g.lineTo(...q)); g.clip(); g.drawImage(hd, 0, 0); g.restore(); if (t % 3.7 < .13 && !goldK()) { lid(g, 187, 157, 21, 21); lid(g, 247, 157, 21, 21); } if (!V) headOn(g, 'front'); }); } g.restore(); return;
  }
  { const q = m.dw || m.dir; g.scale(-(Math.sign(q) || 1) * Math.max(.3, Math.abs(q)) * K, K * br); } g.translate(-150, -971);
  if (m.st === 'zap' && (t * 14 | 0) % 2) { sideBody(g, m, 'ink'); bones(g, m); g.restore(); return; }
  sideBody(g, m, goldK(), 1); if (m.soot > .05) { g.globalAlpha = m.soot; sideBody(g, m, 'soot'); } g.restore();
}
/* ---------- 背景と小物の動き（見た目だけ。当たり判定には触れない） ---------- */
const LAMPX = [-499, -99, 301, 699, 1099]; // 蛍光灯の中心
const CITY = [[23, 935, 10, 10], [23, 960, 10, 9], [44, 795, 6, 9], [67, 915, 5, 10], [67, 937, 7, 9], [257, 821, 5, 8], [265, 726, 8, 9], [265, 770, 9, 9], [265, 794, 8, 10], [265, 845, 6, 9], [291, 960, 6, 10], [308, 699, 7, 7], [308, 914, 8, 10], [332, 959, 10, 9], [344, 801, 7, 7], [352, 913, 7, 8], [379, 926, 6, 7], [402, 925, 6, 9], [1661, 913, 5, 9], [1713, 819, 6, 9], [1721, 744, 8, 9], [1723, 914, 6, 7], [1732, 959, 10, 9], [1739, 795, 5, 8], [1788, 889, 10, 9], [1801, 937, 6, 9], [1933, 952, 5, 6], [1934, 868, 6, 7]]; // 夜景の窓明かり（背景の画素）
const BEACON = [[285, 674], [1720, 676], [235, 708], [1702, 718]], LEAFP = [[193, 1040], [412, 1040], [1695, 1040], [1915, 1040]];
const newAmb = () => ({ a: 0, w: 0, ps: 0, pv: 0, drop: 0, ca: 1, cs: 0, cl: 0, fl: 13, fg: 13, ft: 3 });
function ambStep(dt) { boardStep(dt); // ゆれと風を、張り紙・カメラ・階数表示・小物へ伝える
  const m = amb; m.a = Math.max(m.a * .95, Math.min(1, shake / 18)); let w = 0; for (const o of objs) if (o.windT > 0) w = o.wd || 1; m.w += (w - m.w) * .08;
  if (shake > 21 && !m.drop) { m.drop = 1; m.pv += .12; } // 大きな揺れで画びょうが片方とれる
  m.pv += ((m.drop ? .42 : 0) - m.w * .3 - m.ps) * .06 - m.pv * .07 + rnd(-.03, .03) * m.a; m.ps += m.pv;
  if (shake > 20) m.cl = 2.6; m.cl -= dt; const dx = me.x - 726, dy = me.y - 230 - 186, q = m.cl > 0 ? Math.PI / 2 + Math.sin(t * 7) * .3 * clamp(m.cl / 2.6, 0, 1) : clamp(Math.atan2(Math.max(20, dy), dx), .12, Math.PI - .12); m.cs += (q - m.ca) * (m.cl > 0 ? .06 : .02) - m.cs * .22; m.ca += m.cs;
  const come = line.some(c => c.st === 'enter') || adoor > .1; if (come) m.fg = 13; else if ((m.fw = (m.fw || 6) - dt) < 0) { m.fw = rnd(5, 11); m.fg = rnd() < .4 ? 13 : 1 + (rnd(13) | 0); } if (m.fl !== m.fg && (m.ft -= dt) <= 0) { m.ft = come ? .07 : .5; m.fl += Math.sign(m.fg - m.fl); }
  for (const o of objs) { if (o.cust || !LIVE[o.kind]) continue; const v = o.b.velocity, sp = Math.hypot(v.x, v.y), ax = v.x - (o.pvx || 0); o.pvx = v.x; o.jig = Math.max((o.jig || 0) * .94, Math.min(1, (sp > .6 ? sp * .09 : 0) + Math.abs(o.sq || 0) * 3 + m.a * .8)); o.swv = (o.swv || 0) - ax * .022 + (m.w * .22 - (o.sw || 0)) * .09 - (o.swv || 0) * .1 + rnd(-.025, .025) * m.a; o.sw = clamp((o.sw || 0) + o.swv, -.5, .5); if (o.kind === 'chair') { o.csv = (o.csv || 0) + ax * .035; const r = Math.round((o.ca || 0) / 6.283) * 6.283; if (Math.abs(o.csv) < .12) o.csv += (r - (o.ca || 0)) * .012; o.csv *= .965; o.ca = (o.ca || 0) + o.csv; } }
}
const PLATE = {}; // 一度作れば使い回す下絵
function plate(k, w, h, f) { if (PLATE[k]) return PLATE[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return PLATE[k] = c; }
function wallP(S) { // 張り紙をはがした壁。左右の壁の色をつないで作る
  return plate('w' + PL().bg, 133, 160, q => { q.drawImage(S, 1328, 696, 4, 160, 0, 0, 133, 160); q.globalCompositeOperation = 'destination-in'; const d = q.createLinearGradient(0, 0, 133, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, '#000'); q.fillStyle = d; q.fillRect(0, 0, 133, 160); q.globalCompositeOperation = 'destination-over'; q.drawImage(S, 1188, 696, 4, 160, 0, 0, 133, 160); });
}
const POST = [0, ['激辛', '完食したら', '水をあげる'], ['肉まん', '始めました', '助けて'], ['迷い猫', '探して', 'いません'], ['揚げ物', '油に注意', '店員に注意'], ['くじ引き', '特賞は現金', '出所は不明'], ['お知らせ', '何が起きても', '自己責任']];
const postImg = d => plate('post' + d, 333, 417, q => { q.scale(3, 3); const [a, b, c] = POST[d]; let e = q.createLinearGradient(0, 0, 111, 139); e.addColorStop(0, '#fffdf4'); e.addColorStop(1, '#f1e6cc'); q.fillStyle = e; q.fillRect(0, 0, 111, 139); q.fillStyle = ['#d8392b', '#e2632a', '#3a7ec2', '#e08a1a', '#c8321f', '#5b4a8a'][d - 1]; q.fillRect(6, 7, 99, 46); q.textAlign = 'center'; q.fillStyle = '#fff'; q.font = `400 ${a.length > 3 ? 21 : 26}px ${FT}`; q.fillText(a, 55.5, 39); q.fillStyle = '#3a2418'; q.font = `400 17px ${FT}`; for (const [s, y] of [[b, 85], [c, 116]]) { const w = q.measureText(s).width, k = Math.min(1, 99 / w); q.save(); q.translate(55.5, y); q.scale(k, 1); q.fillText(s, 0, 0); q.restore(); } });
function poster(g, S) {
  const own = !D0().mode && POST[day] ? postImg(day) : 0;
  g.drawImage(wallP(S), 644, 343, 133, 160); const m = amb, W0 = 111, H0 = 139, n = 9, px = m.drop ? 7 : W0 / 2; g.save(); g.translate(654 + px, 359); g.rotate(m.ps);
  const wav = u => u * u * (m.w * -16 + Math.sin(t * (1.6 + Math.abs(m.w) * 14) - u * 3) * (1.1 + Math.abs(m.w) * 7 + m.a * 5)); g.fillStyle = 'rgba(20,30,40,.2)'; g.beginPath(); g.moveTo(-px + 4, -3); g.lineTo(W0 - px + 4, -3); g.lineTo(W0 - px + 7 + wav(1), H0 - 1); g.lineTo(-px + 7 + wav(1), H0 - 1); g.fill();
  for (let i = 0; i < n; i++) own ? g.drawImage(own, 0, i * 417 / n, 333, 417 / n, -px + wav((i + .5) / n), -7 + i * H0 / n, W0, H0 / n + .7) : g.drawImage(S, 1204, 705 + i * H0 / n, W0, H0 / n, -px + wav((i + .5) / n), -7 + i * H0 / n, W0, H0 / n + .7);
  g.fillStyle = '#e0483a'; for (const x of m.drop ? [0] : [-W0 / 2 + 8, W0 / 2 - 8]) { g.beginPath(); g.arc(x, 0, 4.5, 0, 7); g.fill(); } g.restore(); if (m.drop) { g.fillStyle = '#e0483a'; g.beginPath(); g.arc(757, 359, 4.5, 0, 7); g.fill(); }
}
function camImg() { return plate('cam', 220, 110, q => { // 防犯カメラ
  q.scale(2, 2); let d = q.createLinearGradient(0, 10, 0, 46); d.addColorStop(0, '#fbfaf6'); d.addColorStop(.55, '#d9d7d2'); d.addColorStop(1, '#96969c'); q.fillStyle = d; q.beginPath(); q.roundRect(16, 12, 66, 32, 9); q.fill(); d = q.createLinearGradient(0, 4, 0, 16); d.addColorStop(0, '#fff'); d.addColorStop(1, '#b9b8b6'); q.fillStyle = d; q.beginPath(); q.roundRect(10, 7, 86, 10, 5); q.fill();
  d = q.createLinearGradient(0, 14, 0, 42); d.addColorStop(0, '#4a4d58'); d.addColorStop(1, '#17181f'); q.fillStyle = d; q.beginPath(); q.roundRect(78, 15, 14, 26, 5); q.fill(); q.fillStyle = '#0c1220'; q.beginPath(); q.ellipse(91, 28, 4, 10, 0, 0, 7); q.fill(); q.fillStyle = '#6fb4ff'; q.beginPath(); q.ellipse(91.5, 24, 1.6, 3.4, 0, 0, 7); q.fill(); q.fillStyle = '#2b2d36'; q.beginPath(); q.arc(30, 30, 4.6, 0, 7); q.fill(); }); }
function camera(g) { // 主人公を目で追う。強く揺れるとうなだれる
  const x = 726, y = 186; g.fillStyle = '#c9c8c6'; g.fillRect(x - 5, 128, 10, 50); g.fillStyle = '#8f9096'; g.fillRect(x + 1, 128, 4, 50); g.fillStyle = '#dddcd9'; g.beginPath(); g.roundRect(x - 20, 126, 40, 9, 4); g.fill(); g.fillStyle = '#77787f'; g.beginPath(); g.arc(x, y - 14, 9, 0, 7); g.fill();
  g.save(); g.translate(x, y); g.rotate(amb.ca); if (Math.cos(amb.ca) < 0) g.scale(1, -1); g.drawImage(camImg(), -42, -26, 110, 55); if (amb.cl <= 0 && t % 1.4 < .7) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(-12, 4, 3.4, 0, 7); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(blob('255,60,40'), -24, -8, 24, 24); } g.restore();
}
function lamps(g, i0) { // 古い蛍光灯のちらつき。揺れると全部、停電では全部消える
  const dark = ev && ev.k === 'dark', sup = PL().bg === 'shop2';
  LAMPX.forEach((x, i) => { const u = (t + 3) % 9, old = i === 3 && u < .55 && Math.sin(u * 46) > 0 ? 1 : 0, off = dark ? 1 : Math.max(old * .75, amb.a > .35 && Math.sin(t * 31 + i * 2.1) > .35 ? .55 : 0); if (!off) return; g.globalAlpha = off; if (!sup) { g.fillStyle = 'rgba(92,104,120,.72)'; g.beginPath(); g.roundRect(x - 121, -8, 242, 22, 6); g.fill(); } g.globalAlpha = off * .34; g.drawImage(blob('10,20,40'), x - 260, -150, 520, 360); g.globalAlpha = 1; });
}
function awning(g, S) { // ひさしが波打つ
  for (let i = 0; i < 32; i++) { const u = i * 62.1 + 24.5, k = 1 + .05 * (1 + Math.sin(t * 1.5 + i * .55)) * (1 + Math.abs(amb.w) * 1.6) + amb.a * .12 * (1 + Math.sin(t * 24 + i * 1.9)); g.drawImage(S, u, 370, 62.1, 62, u - 550, 17, 62.4, 62 * k); }
}
function goods(g, S) { // 左右の商品棚がカタカタ鳴る
  if (amb.a < .06) return; const Y = [[668, 98], [784, 84], [886, 70], [985, 64], [1072, 80], [1168, 78]]; Y.forEach(([y, h], r) => { for (const [x, w] of [[8, 484], [1602, 398]]) { const u = Math.abs(Math.sin(t * 27 + r * 1.7 + x)) * amb.a * 7; g.drawImage(S, x, y, w, h, x - 550, y - 353 - u, w, h); } });
}
function city(g) { // オフィスの夜景
  for (let i = 0; i < CITY.length; i++) { const c = CITY[i]; if (Math.sin(t * (.21 + i % 5 * .05) + i * 2.4) > .35) { g.fillStyle = '#1d2740'; g.fillRect(c[0] - 551, c[1] - 354, c[2] + 2, c[3] + 2); } }
  g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const x = i * 137 % 440, y = 560 + i * 61 % 90, l = i % 2 ? x : 1660 + x * .75; g.globalAlpha = Math.max(0, Math.sin(t * (1.1 + i % 3 * .5) + i * 1.9)) * .8; if (Math.abs(l - 57) > 12 && Math.abs(l - 322) > 12 && Math.abs(l - 1775) > 12) g.fillRect(l - 550, y - 353, 2.6, 2.6); } g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const q = Math.max(0, Math.sin(t * 2.2 + (i % 2) * 1.6)); g.globalAlpha = q; g.drawImage(blob('255,60,40'), BEACON[i][0] - 550 - 17, BEACON[i][1] - 353 - 17, 34, 34); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.save(); g.beginPath(); for (const [x, w] of [[0, 52], [63, 254], [329, 125], [1645, 125], [1783, 217]]) g.rect(x - 550, 195, w, 460); g.clip(); // 窓ガラスの中だけ
  if (dayNo(day) !== 2) { const d = g.createLinearGradient(0, 195, 0, 655), c = dayNo(day) === 1 ? ['rgba(60,40,110,.35)', 'rgba(210,90,70,.5)', 'rgba(255,170,70,.75)'] : ['rgba(40,70,130,.4)', 'rgba(150,130,170,.45)', 'rgba(255,190,150,.7)']; c.forEach((v, i) => d.addColorStop([0, .45, 1][i], v)); g.globalCompositeOperation = 'screen'; g.fillStyle = d; g.fillRect(-560, 195, 2020, 460); g.globalCompositeOperation = 'source-over'; } // 初日は夕焼け、決算日は朝焼け
  const T = t % 23, x = -640 + T * 105, y = 235 + T * 1.5; if ((t / 23 | 0) % 3 === 1) { g.fillStyle = '#9ff0c8'; g.beginPath(); g.ellipse(x, y + Math.sin(t * 3) * 8, 15, 5, 0, 0, 7); g.fill(); g.fillStyle = '#d8fff0'; g.beginPath(); g.ellipse(x, y - 4 + Math.sin(t * 3) * 8, 7, 5, 0, 0, 7); g.fill(); g.globalAlpha = .6; g.drawImage(blob('150,255,200'), x - 34, y - 34, 68, 68); } // たまに円盤
  else { g.fillStyle = '#8b95b8'; g.fillRect(x - 11, y - 1.5, 22, 3); g.fillRect(x - 11, y - 6, 4, 6); g.fillStyle = t % 1 < .15 ? '#fff' : '#ff5a4a'; g.beginPath(); g.arc(x - 2, y + 3, t % 1 < .15 ? 4 : 2.4, 0, 7); g.fill(); }
  g.globalAlpha = 1; const s = t % 11; if (s < .6) { const a = -470 + (t / 11 | 0) * 397 % 1900 + s * 330, b = 205 + s * 110; g.globalAlpha = 1 - s / .6; g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(a - 60, b - 20); g.lineTo(a, b); g.stroke(); } g.restore();
}
function leaves(g) { const L = IMG.leaf; if (L && L.width) LEAFP.forEach(([x, y], i) => { g.save(); g.translate(x - 550, y - 353 + 8); g.rotate(Math.sin(t * 1.1 + i * 1.7) * .028 + amb.w * .09 + Math.sin(t * 23 + i) * amb.a * .06); g.drawImage(L, i * 130, 0, 130, 110, -65, -80, 130, 110); g.restore(); }); }
const BOARD = [470, 72, 452, 46], BOARDY = [540, 72, 388, 46];
function board(g) { // 電光掲示板
  const [x, y, w, h] = yuOn() || kuOn() || ucOn() ? BOARDY : BOARD, K = D0().mode, sale = wave && wave.sale, crash = ev && ev.k === 'crash', blink = !calm && t % .5 < .25; g.save(); g.fillStyle = '#2a2c34'; g.beginPath(); g.roundRect(x - 6, y - 6, w + 12, h + 12, 9); g.fill(); g.fillStyle = sale ? blink ? '#8a1a10' : '#5a0f0a' : crash ? '#0b1a44' : '#12100c'; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.textAlign = 'left';
  const F = z => { g.font = `400 ${z}px ${FT}`; };
  if (K === 'crowd' && wave) { F(25); g.fillStyle = sale ? '#ffe45a' : '#ffb43a'; const s = sale ? '特売' : `${custN}組目`; g.fillText(s, x + 12, y + 33); const ok = wave.ok, wait = line.filter(c => !c.won && c.st !== 'leave').length, x0 = x + 118; for (let i = 0; i < wave.n; i++) { const X = x0 + i * 38, on = i < ok, w0 = i < ok + wait || line.some(c => c.settle > 0) && i < ok + wait + 1; g.beginPath(); g.arc(X + 13, y + 23, 13, 0, 7); g.fillStyle = on ? '#5dff8a' : w0 ? '#4a4030' : '#3a0f0c'; g.fill(); g.strokeStyle = on ? '#12100c' : w0 ? '#ffb43a' : '#ff5a4a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); if (on) { g.moveTo(X + 7, y + 23); g.lineTo(X + 12, y + 28); g.lineTo(X + 20, y + 17); } else if (!w0) { g.moveTo(X + 8, y + 18); g.lineTo(X + 18, y + 28); g.moveTo(X + 18, y + 18); g.lineTo(X + 8, y + 28); } else g.arc(X + 13, y + 23, 11, 0, 7); g.stroke(); }
    F(21); g.textAlign = 'right'; const miss = ok + wait < wave.n && !line.some(c => c.settle > 0); g.fillStyle = miss ? '#9a7a4a' : '#5dff8a'; g.fillText(wave.gain ? yen(wave.gain) : miss ? '次こそ全員' : '全員で+20%', x + w - 12, y + 32); }
  else if (!K && cust && !cust.won && !['enter', 'leave'].includes(cust.st) && !(news && news.big)) { // コンビニ: 次のボーナスまで
    const M = [15, 30, 50], i = tierOf(hid), nx = M[i], X = x + 14, L = 214; g.fillStyle = '#3a3226'; g.beginPath(); g.roundRect(X, y + 14, L, 18, 9); g.fill(); g.fillStyle = ['#ffb43a', '#ff8a2a', '#ff5a2a', blink ? '#fff3b0' : '#ffcf33'][i]; g.beginPath(); g.roundRect(X, y + 14, Math.max(18, L * Math.min(1, hid / 50)), 18, 9); g.fill(); M.forEach((m, j) => { const q = X + L * m / 50; g.fillStyle = hid >= m ? '#5dff8a' : '#6d5c40'; g.beginPath(); g.arc(q - 3, y + 23, 11, 0, 7); g.fill(); }); F(22); g.textAlign = 'right'; g.fillStyle = i ? '#5dff8a' : '#ffb43a'; g.fillText(nx ? `あと${nx - hid}で${TIER[i + 1]}倍` : '給料2倍！', x + w - 12, y + 32); }
  else if (K === 'yu' && !(news && news.big) && (yu.d > 12 || (cust && !cust.won && cust.st === 'wait'))) { // 旅館: 湯かさと、その倍率
    const q = clamp(yu.d / YUMAX, 0, 1), L = 172, X = x + 76, full = q > .8; F(22); g.fillStyle = '#8fe6e0'; g.fillText('湯かさ', x + 8, y + 32); g.fillStyle = '#1c3236'; g.beginPath(); g.roundRect(X + 8, y + 13, L, 20, 10); g.fill(); g.fillStyle = full ? blink ? '#fff' : '#ff5a4a' : '#58d2cc'; g.beginPath(); g.roundRect(X + 8, y + 13, Math.max(20, L * q), 20, 10); g.fill(); g.textAlign = 'right'; g.fillStyle = full ? '#ff8a7a' : '#ffcf33'; g.fillText(yu.out > 0 ? '排水中' : `給料${yuMul()}倍`, x + w - 8, y + 32); }
  else if (K === 'ku' && !(news && news.big) && (kb.h > 4 || kb.out > 0 || (cust && !cust.won && cust.st === 'wait'))) { // 空港: ベルトの速さと、その倍率
    const q = kb.out > 0 ? 1 : clamp(kb.h / 100, 0, 1), L = 172, X = x + 76, full = q > .8; F(22); g.fillStyle = '#ffd76a'; g.fillText('ベルト', x + 8, y + 32); g.fillStyle = '#3a3226'; g.beginPath(); g.roundRect(X + 8, y + 13, L, 20, 10); g.fill(); g.fillStyle = full ? blink ? '#fff' : '#ff5a4a' : '#ffb43a'; g.beginPath(); g.roundRect(X + 8, y + 13, Math.max(20, L * q), 20, 10); g.fill(); g.textAlign = 'right'; g.fillStyle = full ? '#ff8a7a' : '#5dff8a'; g.fillText(kb.out > 0 ? '暴走中' : `給料${kuMul()}倍`, x + w - 8, y + 32); }
  else if (K === 'uc' && !(news && news.big) && (zg.h > 4 || zg.on || (cust && !cust.won && cust.st === 'wait'))) { // 宇宙: 浮かせた長さと、その倍率
    const q = zg.heavy > 0 ? 1 : clamp(zg.h / 100, 0, 1), L = 172, X = x + 76, full = q > .8; F(22); g.fillStyle = '#cdb8ff'; g.fillText('浮き', x + 14, y + 32); g.fillStyle = '#2a2440'; g.beginPath(); g.roundRect(X + 8, y + 13, L, 20, 10); g.fill(); g.fillStyle = full ? blink ? '#fff' : '#ff5a4a' : zg.on ? '#a98bff' : '#6d5ca8'; g.beginPath(); g.roundRect(X + 8, y + 13, Math.max(20, L * q), 20, 10); g.fill(); g.textAlign = 'right'; g.fillStyle = full ? '#ff8a7a' : '#5dff8a'; g.fillText(zg.heavy > 0 ? '重すぎ' : `給料${ucMul()}倍`, x + w - 8, y + 32); }
  else { const L = NEWS[day] || NEWS[7]; if (!news) news = { s: L[newsN++ % L.length], x: calm ? 10 : 440 }; F(25); g.fillStyle = news.big ? blink ? '#fff' : '#ff6a4a' : crash ? '#7fb8ff' : '#ffb43a'; g.fillText(news.s, x + news.x, y + 33); }
  g.globalAlpha = .22; g.fillStyle = '#000'; for (let i = 0; i < h; i += 4) g.fillRect(x, y + i, w, 1.4); g.restore();
  if (sale) for (const X of [x - 4, x + w + 4]) { g.fillStyle = '#e23a2a'; g.beginPath(); g.roundRect(X - 13, y + h + 6, 26, 26, [2, 2, 13, 13]); g.fill(); if (!calm) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 + .45 * Math.sin(t * 13 + X); g.drawImage(blob('255,70,40'), X - 70, y + h - 50, 140, 140); g.restore(); } }
}
function boardStep(dt) { if (!news) return; if (calm) { if ((news.t = (news.t || 0) + dt) > 4) news = null; return; } news.x -= dt * (news.big ? 190 : 125); if (news.x < -news.s.length * 25.5) news = null; }
const fuImg = k => plate('fu' + k, 96, 132, q => { q.scale(2, 2); const c = [['#ff9ab8', '#e0416e'], ['#ffe27a', '#e8a21a'], ['#8fdcff', '#2f86d8']][k], d = q.createRadialGradient(17, 17, 2, 24, 25, 27); d.addColorStop(0, '#fff'); d.addColorStop(.25, c[0]); d.addColorStop(1, c[1]); q.fillStyle = c[1]; q.beginPath(); q.moveTo(20, 56); q.lineTo(24, 49); q.lineTo(28, 56); q.fill(); q.fillStyle = d; q.beginPath(); q.ellipse(24, 26, 20, 24, 0, 0, 7); q.fill(); }); // 風船
const flagImg = k => plate('flag' + k, 96, 132, q => { // 日ごとの飾り: 0〜2と7〜9 三角旗、3・4 大漁旗、5・6 ちょうちん
  q.scale(2, 2); if (k < 3 || k > 6) { q.fillStyle = ['#e2412f', '#fff4dc', '#ffc62f', 0, 0, 0, 0, '#ff8a2a', '#fff4dc', '#1f7f7a'][k]; q.beginPath(); q.moveTo(2, 2); q.lineTo(46, 2); q.lineTo(24, 48); q.fill(); const d = q.createLinearGradient(0, 0, 48, 0); d.addColorStop(0, 'rgba(255,255,255,.35)'); d.addColorStop(.5, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(60,20,0,.28)'); q.fillStyle = d; q.fill(); }
  else if (k < 5) { q.beginPath(); q.rect(1, 2, 46, 52); q.clip(); q.fillStyle = k === 3 ? '#1f5fae' : '#d8392b'; q.fillRect(0, 0, 48, 60); q.fillStyle = '#ffc62f'; q.beginPath(); q.arc(24, 25, 13, 0, 7); q.fill(); for (let i = 0; i < 12; i++) { q.save(); q.translate(24, 25); q.rotate(i * .5236); q.globalAlpha = .55; q.fillRect(15, -1.6, 22, 3.2); q.restore(); } q.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { q.beginPath(); q.arc(i * 16, 57, 11, 0, 7); q.fill(); } q.fillStyle = k === 3 ? '#2f86d8' : '#1f5fae'; for (let i = 0; i < 4; i++) { q.beginPath(); q.arc(i * 16, 60, 10, 0, 7); q.fill(); } }
  else { let d = q.createRadialGradient(20, 26, 3, 24, 32, 27); d.addColorStop(0, '#ff9a5a'); d.addColorStop(.5, '#ea3f2a'); d.addColorStop(1, '#a81d14'); q.fillStyle = d; q.beginPath(); q.ellipse(24, 32, 19, 23, 0, 0, 7); q.fill(); q.strokeStyle = 'rgba(90,10,5,.35)'; q.lineWidth = 1.2; for (let i = -3; i < 4; i++) { q.beginPath(); q.ellipse(24, 32 + i * 5.6, 19 * Math.sqrt(1 - (i * 5.6 / 23) ** 2), 2.4, 0, 0, Math.PI); q.stroke(); } q.fillStyle = '#2b1a10'; q.fillRect(15, 6, 18, 5); q.fillRect(15, 53, 18, 5); q.font = `400 17px ${FT}`; q.textAlign = 'center'; q.fillStyle = '#fff4dc'; q.fillText(k === 5 ? '感' : '謝', 24, 38); }
});
function decor(g, wide) { // 日替わりの飾り
  const K = D0().mode, n = dayNo(day), mv = calm ? 0 : 1;
  if (!K) { // コンビニ: その日の主役を天井から吊るす
    const L = [[], ['kara', 'softc'], ['niku'], ['fu0', 'fu1', 'fu2'], ['age', 'mag'], ['coin', 'bill'], ['kara', 'niku', 'fu1', 'age', 'softc', 'coin']][day], a = wide ? -2500 : -540, z = wide ? 3440 : 1450, gap = day ? 92 : 50; g.strokeStyle = 'rgba(90,60,35,.75)'; g.lineWidth = 2.5;
    for (let i = Math.floor(a / gap), x; (x = i * gap + 30) < z; i++) { const ph = i * 1.7, r = mv * (Math.sin(t * 1.3 + ph) * .06 + amb.w * .3 + Math.sin(t * 22 + ph) * amb.a * .14), up = ((i % 2) + 2) % 2 * 14; g.save(); g.translate(x, 128); g.rotate(r);
      if (!day) { g.drawImage(flagImg(7 + ((i % 3) + 3) % 3), -20, 0, 40, 55); g.restore(); continue; }
      const k = L[((i % L.length) + L.length) % L.length], fu = k.startsWith('fu'); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 18 + up); g.stroke(); if (fu) { g.translate(0, 12 + up + mv * Math.sin(t * 1.1 + ph) * 5); g.drawImage(fuImg(+k[2]), -24, 0, 48, 66); } else if (k === 'bill') { g.fillStyle = '#e9e2c0'; g.fillRect(-29, 16 + up, 58, 28); g.strokeStyle = '#6f8a5c'; g.lineWidth = 3; g.strokeRect(-25, 20 + up, 50, 20); g.fillStyle = '#6f8a5c'; g.beginPath(); g.arc(0, 30 + up, 7, 0, 7); g.fill(); } else { const I = IMG[k], [w, h] = SIZE[k], q = 58 / Math.max(w, h); if (I && I.width) g.drawImage(I, -w * q / 2, 12 + up, w * q, h * q); } g.restore(); }
    board(g); return; }
  if (K === 'crowd') { const a = wide ? -2500 : -540, z = wide ? 3440 : 1450, gap = n === 1 ? 50 : n === 2 ? 74 : 100, span = gap * 6; g.strokeStyle = '#6d4a2c'; g.lineWidth = 3;
    for (let x = Math.floor(a / span) * span + 40; x < z; x += span) { g.beginPath(); g.moveTo(x, 132); g.quadraticCurveTo(x + span / 2, 132 + 34, x + span, 132); g.stroke(); for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, X = x + span * u, Y = 132 + 34 * 2 * u * (1 - u), k = n === 1 ? (i + Math.round(x / span) * 6 + 60) % 3 : n === 2 ? 3 + i % 2 : 5 + i % 2, w = n === 1 ? 40 : n === 2 ? 52 : 46, h = w * 66 / 48; g.save(); g.translate(X, Y - 1); g.rotate(mv * (Math.sin(t * 1.4 + X * .013) * .05 + amb.w * .3 + Math.sin(t * 22 + X) * amb.a * .12)); g.drawImage(flagImg(k), -w / 2, 0, w, h); if (n === 3 && mv) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .2 + .07 * Math.sin(t * 2 + X); g.drawImage(blob('255,150,60'), -46, -14, 92, 92); } g.restore(); } }
    kusu(g); }
  else { if (K === 'yu') yuGauge(g); const s = (K === 'uc' ? ['重力は不安定', '壁に寄るな', '本日帰還'] : K === 'ku' ? ['空港長は新人', '乗り遅れ注意', '全便欠航中'] : K === 'yu' ? ['一番風呂は誰', '卓球大会会場', '大宴会場入口'] : ['目標株価六十', '残業ゼロの日', '決算大感謝'])[n - 1], x = 610, y = 136, w = 54, h = 206, a = mv * (Math.sin(t * .9) * .012 + amb.w * .16 + Math.sin(t * 21) * amb.a * .05); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(10,12,40,.3)'; g.fillRect(-w / 2 + 6, 6, w, h); g.fillStyle = n === 1 ? '#c8321f' : n === 2 ? '#1f7f7a' : '#d99a1c'; g.fillRect(-w / 2, 0, w, h); g.strokeStyle = 'rgba(255,244,220,.8)'; g.lineWidth = 2; g.strokeRect(-w / 2 + 5, 9, w - 10, h - 18); g.fillStyle = '#4a2c1a'; g.beginPath(); g.roundRect(-w / 2 - 6, -5, w + 12, 10, 5); g.roundRect(-w / 2 - 6, h - 5, w + 12, 10, 5); g.fill(); g.fillStyle = '#fff6df'; g.font = `400 28px ${FT}`; g.textAlign = 'center'; const L = [...s], d = (h - 26) / L.length; L.forEach((c, i) => { g.save(); g.translate(0, 13 + d * (i + .5)); if (c === 'ー') g.rotate(Math.PI / 2); g.fillText(c, 0, 10); g.restore(); }); g.restore(); }
  board(g);
}
function kusu(g) { // 全員達成で割れるくす玉
  const I = IMG.kusu; if (!I || !I.width) return; const u = kusuT - t, q = u > 0 ? Math.min(1, (4.6 - u) * 5, u * 3) : 0, [w, h] = SIZE.kusu, x = 620, y = 150; g.strokeStyle = '#c4351d'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 124); g.lineTo(x, y + 6); g.stroke();
  if (q) { g.fillStyle = '#fff8e6'; g.fillRect(x - 25, y + 50, 50, 168 * q); g.strokeStyle = '#c4351d'; g.lineWidth = 3; g.strokeRect(x - 21, y + 54, 42, Math.max(0, 168 * q - 8)); g.save(); g.beginPath(); g.rect(x - 25, y + 50, 50, 168 * q); g.clip(); g.fillStyle = '#c4351d'; g.font = `400 36px ${FT}`; g.textAlign = 'center'; [...'大入り'].forEach((c, i) => g.fillText(c, x, y + 100 + i * 46)); g.restore(); }
  for (const s of [-1, 1]) { g.save(); g.translate(x, y); if (!calm) g.rotate(Math.sin(t * 1.2) * .03 * (1 - q) + amb.w * .1 + Math.sin(t * 20) * amb.a * .06); g.rotate(-s * q * 1.05); g.drawImage(I, s < 0 ? 0 : I.width / 2, 0, I.width / 2, I.height, s < 0 ? -w / 2 : 0, 0, w / 2, h); g.restore(); }
}
function bgLive(g, S, wide) {
  decor(g, wide);
  if (calm) { if (!D0().mode && POST[day]) { g.drawImage(wallP(S), 644, 343, 133, 160); g.drawImage(postImg(day), 654, 352, 111, 139); } return; } // 動きを抑える設定でも張り紙は日替わり
  const k = PL().bg; for (const d of wide ? [0, -1998, 1998] : [0]) { g.save(); g.translate(d, 0); if (k === 'shop3') { city(g); leaves(g); } else if (k === 'shop4') yuNiwa(g); else if (k === 'shop5') kuSora(g); else if (k === 'shop6') ucSora(g, d); else goods(g, S); if (k === 'shop2') awning(g, S); lamps(g); g.restore(); }
  if (k !== 'shop2') { const u = t % 8; if (u < 2.4) { const x = -620 + u / 2.4 * 2150; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k === 'shop3' ? .16 : .34; g.drawImage(plate('sheen', 150, 72, q => { const d = q.createLinearGradient(20, 0, 130, 0); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(.5, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = d; q.transform(1, 0, -.4, 1, 14, 0); q.fillRect(0, 0, 150, 72); }), x, 58, 150, 71); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } } // 看板のつや
  if (k !== 'shop3') { poster(g, S); if (adoor < .02 && k !== 'shop4' && k !== 'shop5' && k !== 'shop6') { const u = (t + 2) % 7; if (u < 1.3) { const x = 700 + u / 1.3 * 330; g.save(); g.beginPath(); g.rect(781, 541, 76, 369); g.rect(863, 541, 76, 369); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(blob('255,236,180'), x - 70, 690, 140, 140); g.globalAlpha = .22; g.drawImage(blob('255,236,180'), x - 120, 560, 240, 360); g.restore(); } } } // 外を通る車の明かり
  else { g.fillStyle = '#17181d'; g.fillRect(828, 508, 63, 24); g.fillStyle = '#ff7a2a'; g.font = `400 19px ${FT}`; g.textAlign = 'center'; const up = amb.fg - amb.fl; g.fillText(amb.fl, up ? 851 : 860, 527); if (up && t % .5 < .34) { g.beginPath(); const s = up > 0 ? -1 : 1; g.moveTo(870, 520 - s * 5); g.lineTo(882, 520 - s * 5); g.lineTo(876, 520 + s * 6); g.fill(); } }
  camera(g); g.fillStyle = '#fff8dc'; for (let i = 0; i < 16; i++) { const x = (i * 173 + t * (5 + i % 4 * 3) + amb.w * 60 * Math.sin(i)) % 1000 - 30, y = 170 + (i * 97 + t * (7 + i % 3 * 4)) % 640, r = 1.5 + i % 3 * .6; g.globalAlpha = (.16 + amb.a * .35) * (1 + Math.sin(t * 1.3 + i)); g.beginPath(); g.arc(x + Math.sin(t * .6 + i) * 18, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; // 空気中のほこり
}
function outside(g) { // 自動ドアの向こう。店は夜の通り、オフィスはエレベーターの中、旅館は雪の庭
  if (PL().bg === 'shop6') { ucAirlock(g); return; }
  if (PL().bg === 'shop5') { g.drawImage(IMG.shop5, 1334, 910, 150, 340, 779, 541, 162, 369); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(779, 541, 162, 369); return; }
  if (PL().bg === 'shop4') { g.drawImage(IMG.shop4, 1650, 655, 236, 538, 779, 541, 162, 369); return; }
  if (PL().bg === 'shop3') { g.drawImage(plate('elv', 324, 738, q => { q.scale(2, 2); let d = q.createLinearGradient(0, 0, 162, 0); d.addColorStop(0, '#6d5a48'); d.addColorStop(.5, '#b59a7c'); d.addColorStop(1, '#6d5a48'); q.fillStyle = d; q.fillRect(0, 0, 162, 369); q.fillStyle = 'rgba(40,26,18,.4)'; q.fillRect(24, 0, 2, 316); q.fillRect(136, 0, 2, 316); d = q.createLinearGradient(26, 40, 136, 200); d.addColorStop(0, '#dfe8f2'); d.addColorStop(.5, '#a7b4c6'); d.addColorStop(1, '#cfd9e6'); q.fillStyle = d; q.fillRect(34, 44, 94, 150); q.fillStyle = '#d8c49a'; q.fillRect(26, 212, 110, 8); d = q.createLinearGradient(0, 316, 0, 369); d.addColorStop(0, '#4a2024'); d.addColorStop(1, '#7c3438'); q.fillStyle = d; q.beginPath(); q.moveTo(24, 316); q.lineTo(138, 316); q.lineTo(162, 369); q.lineTo(0, 369); q.fill(); d = q.createLinearGradient(0, 0, 0, 130); d.addColorStop(0, 'rgba(255,246,214,.85)'); d.addColorStop(1, 'rgba(255,246,214,0)'); q.fillStyle = d; q.fillRect(0, 0, 162, 130); }), 779, 541, 162, 369); return; }
  g.drawImage(plate('out', 324, 738, q => { q.scale(2, 2); let d = q.createLinearGradient(0, 0, 0, 280); d.addColorStop(0, '#0a1030'); d.addColorStop(1, '#3f4f8c'); q.fillStyle = d; q.fillRect(0, 0, 162, 369); q.fillStyle = '#fff6c0'; for (let i = 0; i < 12; i++) q.fillRect(7 + i * 47 % 150, 10 + i * 53 % 110, 2.4, 2.4); q.fillStyle = '#fff1c2'; q.beginPath(); q.arc(122, 46, 15, 0, 7); q.fill(); q.fillStyle = '#0f1638'; q.beginPath(); q.arc(115, 42, 13, 0, 7); q.fill();
    [[0, 150, 44], [40, 110, 36], [78, 168, 40], [114, 128, 50]].forEach(([x, y, w], k) => { q.fillStyle = k % 2 ? '#1d2550' : '#161c40'; q.fillRect(x, y, w, 160); q.fillStyle = '#ffd97a'; for (let a = 0; a < 3; a++) for (let b = 0; b < 9; b++) if ((a * 5 + b * 3 + k * 2) % 4 < 2) q.fillRect(x + 6 + a * 11, y + 9 + b * 14, 6, 7); }); d = q.createLinearGradient(0, 268, 0, 369); d.addColorStop(0, '#5a6076'); d.addColorStop(.16, '#5a6076'); d.addColorStop(.17, '#2a2e40'); d.addColorStop(.72, '#33384c'); d.addColorStop(.73, '#8a8fa3'); d.addColorStop(1, '#a5a9ba'); q.fillStyle = d; q.fillRect(0, 268, 162, 101); q.fillStyle = '#d8dbe6'; for (let i = 0; i < 4; i++) q.fillRect(4 + i * 44, 312, 24, 3.5); q.fillStyle = '#39405c'; q.fillRect(20, 134, 5, 140); q.fillRect(20, 134, 30, 5); q.fillStyle = '#fff2bf'; q.fillRect(38, 138, 16, 5); d = q.createRadialGradient(46, 142, 0, 46, 142, 60); d.addColorStop(0, 'rgba(255,236,170,.7)'); d.addColorStop(1, 'rgba(255,236,170,0)'); q.fillStyle = d; q.fillRect(-20, 80, 140, 130); }), 779, 541, 162, 369);
  if (calm) return; const n = t / 2.6 | 0, u = t % 2.6 / 2.6, r = n % 2, x = r ? 1010 - u * 330 : 710 + u * 330, y = r ? 822 : 846; g.save(); g.translate(x, y + Math.sin(t * 30) * .6); if (r) g.scale(-1, 1); g.globalAlpha = .5; g.globalCompositeOperation = 'lighter'; g.drawImage(blob('255,240,170'), 20, -34, 110, 60); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = ['#d8473a', '#3f8fd0', '#f0b838', '#e9e6df'][n % 4]; g.beginPath(); g.roundRect(-46, -22, 92, 24, 8); g.fill(); g.beginPath(); g.moveTo(-32, -20); g.lineTo(-20, -40); g.lineTo(16, -40); g.lineTo(30, -20); g.fill(); g.fillStyle = '#bfe0f2'; g.beginPath(); g.moveTo(-24, -21); g.lineTo(-16, -35); g.lineTo(12, -35); g.lineTo(21, -21); g.fill(); g.fillStyle = '#fff6c8'; g.fillRect(40, -16, 7, 7); g.fillStyle = '#ff4a3a'; g.fillRect(-47, -16, 5, 7); for (const w of [-26, 26]) { g.fillStyle = '#14161f'; g.beginPath(); g.arc(w, 3, 10, 0, 7); g.fill(); g.fillStyle = '#b9bdc9'; g.beginPath(); g.arc(w, 3, 4.5, 0, 7); g.fill(); } g.restore();
}
/* 小物ごとの動き。座標は絵の左上を0,0、右下を1,1とした割合 */
const HOLE = { shoku: [[.19, 0, .5, .36]], sakana: [[.1, 0, .2, .285], [.4, 0, .2, .285], [.7, 0, .2, .285]], tel: [[0, .1, .272, .43], [.272, .1, .456, .235], [.728, .1, .272, .43]], plant: [[0, 0, 1, .635]], chair: [[0, 0, 1, .665]], shorui: [[0, 0, 1, .172]] }; // 切り離して動かす部分
const holed = (k, v) => plate('h' + k + v, IMG[k].width, IMG[k].height, q => { q.drawImage(vr(k, v), 0, 0); for (const [x, y, w, h] of HOLE[k]) q.clearRect(x * IMG[k].width, y * IMG[k].height, w * IMG[k].width, h * IMG[k].height); });
const LIVE = { // g, o, 道具箱A, 正常か
  soft(g, o, A, ok) { if (!ok) return; const u = t % 3; A.glow(.5, .3, 90, '190,235,255', .2 + .1 * Math.sin(t * 2)); if (o.runaway > 0 || u < .5) A.dot(.5, .52 + (u % .5) * .3, 4, '#fffaf0'); },
  kuji(g, o, A, ok) { if (!ok) return; const n = (t * (o.runaway > 0 ? 12 : 2.5) | 0) % 5; A.glow(.14 + n * .18, .12, 44, '255,235,140', .8); },
  yasai(g, o, A) { if (o.jig > .08) A.sub([.04, .02, .92, .4], Math.sin(t * 19) * o.jig * 3, -Math.abs(Math.sin(t * 24)) * o.jig * 6); },
  jihan(g, o, A, ok) { if (!ok) return; const n = (t * (o.runaway > 0 ? 14 : 2.2) | 0) % 12; A.glow(.25 + n % 4 * .15, .2 + (n / 4 | 0) * .15, 46, '255,240,190', .75); A.glow(.45, .3, 190, '255,235,200', .16 + .05 * Math.sin(t * 2)); },
  kinko(g, o, A, ok) { const u = t % 4; if (ok && u < .7) A.glow(.2 + u * .85, .3 + u * .3, 60, '255,240,190', .6 * Math.sin(u / .7 * Math.PI)); },
  microwave(g, o, A, ok) { const on = o.runaway > 0 || o.food; if (!ok) return; A.scr(.735, .315, .15, .105, '#0b1512'); if (on || t % 1.2 < .85) A.txt(on ? (t * 9 | 0) % 10 + ':' + String((t * 61 | 0) % 60).padStart(2, '0') : '0:00', .81, .368, 12.5, on ? '#ff7a4a' : '#6dffc0', .13); A.glow(.41 + Math.sin(t * 1.9) * .1, .56, on ? 95 : 62, '255,170,70', on ? .75 : .26 + .1 * Math.sin(t * 2.3)); },
  coffee(g, o, A, ok) { if (!ok) return; const n = o.runaway > 0 ? (t * 12 | 0) % 3 : (t * 1.4 | 0) % 3; [[.26, '90,255,70'], [.31, '255,220,60'], [.363, '255,120,50']].forEach(([v, c], i) => { if (i === n) A.glow(.778, v, 26, c, .95); else A.dot(.778, v, 3, 'rgba(20,10,8,.45)'); }); const u = t % 2.4; if (u < .42) A.dot(.5, .55 + (u / .42) ** 2 * .1, 2.8, '#5a2c12'); else if (u < .8) { g.globalAlpha = 1 - (u - .42) / .38; A.ring(.5, .665, 4 + (u - .42) * 26, '#8a5a34'); g.globalAlpha = 1; } },
  oden(g, o, A, ok) { [[.11, .05, .28, .45], [.4, .05, .26, .45], [.67, .05, .25, .45]].forEach((r, i) => A.sub(r, 0, -(1 + Math.sin(t * 2.1 + i * 2)) * 1.5 - Math.abs(Math.sin(t * 22 + i)) * o.jig * 7)); if (!ok) return; for (let i = 0; i < 5; i++) { const u = (t * .8 + i * .37) % 1, x = [.16, .39, .5, .67, .9][i]; g.globalAlpha = 1 - u; A.ring(x, .5, 1.5 + u * 5, '#fff0c8'); } g.globalAlpha = 1; },
  register(g, o, A, ok) { A.scr(.36, .185, .435, .17, '#101513'); if (ok || (t * 9 + o.b.id) % 7 < 2) A.txt(!ok ? '#¥%&' : o.jig > .35 ? '¥' + (t * 997 % 900 + 99 | 0) : pay ? yen(pay) : t % 7 < 5 ? '¥777' : 'うほ', .58, .275, 19, '#6dffc0', .4); },
  copier(g, o, A, ok) { if (!ok) return; const f = o.runaway > 0 ? 3 : 1, u = t * f % 5; if (u < 1.5) { const x = .12 + .76 * (u / 1.5); A.glow(x, .335, 78, '150,255,230', .9); A.scr(x - .05, .326, .1, .014, '#eafff8'); } if (t % 1 < .5) A.dot(.834, .23, 4.6, 'rgba(10,40,20,.55)'); A.scr(.625, .245, .14 * (u / 5), .018, '#fff'); if (o.runaway > 0 && t % .4 < .2) A.scr(.612, .182, .168, .09, '#e23a2a'); },
  freezer(g, o, A, ok) { if (!ok) return; for (let i = 0; i < 4; i++) { const u = (t * .6 + i * .29) % 1, n = (t * .6 + i * .29 | 0) + i * 3; g.globalAlpha = Math.sin(u * Math.PI); cell(g, FX.glint, A.x(.13 + n * .37 % .74), A.y(.24 + n * .23 % .5), 26 * (.5 + u * .5), u); } g.globalAlpha = 1; },
  steam(g, o, A, ok) { if (o.jig > .08) [[.17, .38, .66, .145], [.17, .61, .66, .15]].forEach((r, i) => A.sub(r, 0, -Math.abs(Math.sin(t * 24 + i * 2)) * o.jig * 6)); if (!ok) return; g.save(); g.beginPath(); g.rect(A.x(.17), A.y(.28), A.w * .66, A.h * .5); g.clip(); for (let i = 0; i < 4; i++) { const u = (t * .22 + i / 4) % 1; A.glow(.25 + i * .17 + Math.sin(t + i) * .04, .8 - u * .5, 74, '255,250,240', .16 * Math.sin(u * Math.PI)); } g.restore(); },
  fry(g, o, A, ok) { [[.13, .21, .37, .255], [.51, .21, .37, .255]].forEach((r, i) => A.sub(r, 0, -Math.abs(Math.sin(t * 9 + i * 1.3)) * 1.4 - Math.abs(Math.sin(t * 24 + i)) * o.jig * 6)); if (!ok) return; for (let i = 0; i < 9; i++) { const u = (t * 1.7 + i * .31) % 1; g.globalAlpha = 1 - u; A.ring(.13 + i * .092, .468 - u * .03, 1.2 + u * 4, '#ffe9a8'); } g.globalAlpha = 1; },
  gacha(g, o, A) { const j = o.jig; if (j > .04) { g.save(); g.beginPath(); g.roundRect(A.x(.155), A.y(.19), A.w * .69, A.h * .325, 6); g.clip(); [[.155, .2, .69, .1], [.155, .3, .69, .1], [.155, .4, .69, .112]].forEach((r, i) => A.sub(r, Math.sin(t * 21 + i * 2.2) * j * 7 + o.sw * 14, -Math.abs(Math.sin(t * 26 + i * 1.4)) * j * 7)); g.restore(); } const a = o.sw * 5 + (t % 6 < .5 ? Math.sin(t % 6 / .5 * Math.PI * 2) * .35 : 0); if (Math.abs(a) > .01) { const x = A.x(.408), y = A.y(.73), r = 14; g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.rotate(a); g.translate(-x, -y); A.sub([.29, .63, .24, .2], 0, 0); g.restore(); } },
  atm(g, o, A, ok) { g.save(); g.beginPath(); g.rect(A.x(.207), A.y(.23), A.w * .592, A.h * .187); g.clip(); if (!ok || o.runaway > 0) { A.scr(.2, .22, .61, .2, '#a01a1a'); if (t % .5 < .3) A.txt(ok ? 'お札が出ます' : '故障中', .503, .325, 16, '#fff', .55); } else { const u = t % 9; if (u < 6) { g.font = `400 15px ${FT}`; g.fillStyle = '#0d3a6e'; g.textAlign = 'left'; g.fillText('いらっしゃいませ', A.x(.8) - u / 6 * 230, A.y(.36)); } else A.txt('暗証番号は？', .503, .325, 13, '#0d3a6e', .55); const s = t % 4; if (s < .8) A.glow(.1 + s, .32, 80, '255,255,255', .6); } g.restore(); },
  sakana(g, o, A) { [[.41, .3, .35, .2], [.14, .31, .27, .2]].forEach((r, i) => { const u = (t + i * 2.3) % 4.6, q = u < .5 ? Math.abs(Math.sin(u * 19)) * 5 : 0, k = q + Math.abs(Math.sin(t * 25 + i)) * o.jig * 6; if (k > .2) A.sub(r, 0, -k); }); HOLE.sakana.forEach((r, i) => A.sub(r, 0, 0, r[0] + .1, .36, o.sw * .8 + Math.sin(t * 1.7 + i * 1.4) * .035)); },
  shoku(g, o, A) { const a = o.sw * .8 + Math.sin(t * 1.5) * .03; g.save(); g.translate(A.x(.44), A.y(.6)); g.rotate(a); g.fillStyle = '#c9a26a'; g.fillRect(-2.5, -A.h * .3, 5, A.h * .26); g.restore(); A.sub(HOLE.shoku[0], 0, 0, .44, .6, a); if (o.jig > .08) A.sub([.12, .48, .72, .13], 0, -Math.abs(Math.sin(t * 25)) * o.jig * 5); },
  tama(g, o, A) { const n = (t / 1.9 | 0) * 3 % 7, u = t % 1.9; for (let i = 0; i < 7; i++) { const k = (i === n && u < .35 ? Math.sin(u / .35 * Math.PI) * 5 : 0) + Math.abs(Math.sin(t * 26 + i * 1.7)) * o.jig * 6; if (k > .2) A.sub([.128 + i * .1065, .08, .1065, .17], 0, -k); } },
  robo(g, o, A, ok) { if (!ok || o.mad > 0) return; if (t % 3.3 < .14) for (const u of [.397, .6]) { g.fillStyle = '#1c1d22'; g.beginPath(); g.arc(A.x(u), A.y(.675), 7, 0, 7); g.fill(); g.strokeStyle = '#38e0f0'; g.lineWidth = 2; g.beginPath(); g.moveTo(A.x(u) - 5, A.y(.69)); g.lineTo(A.x(u) + 5, A.y(.69)); g.stroke(); } A.glow(.497, .33, 60, '80,230,255', .3 + .25 * Math.sin(t * 3)); },
  heli(g, o, A) { const x = A.x(.506), y = A.y(.397), a = -.9 + Math.sin(t * 2.2) * .12 + o.jig * (1.6 + Math.sin(t * 40) * .2) + (o.runaway > 0 ? 1.4 : 0); g.strokeStyle = '#d6202a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 7, y - Math.cos(a) * 7); g.stroke(); A.dot(.506, .397, 2, '#33343c'); },
  pc(g, o, A, ok) { if (o.runaway > 0) return; if (!ok) { A.scr(.185, .15, .623, .418, '#10131c'); for (let i = 0; i < 6; i++) A.scr(.185, .16 + (i * .37 + t * (1 + i % 3)) % 1 * .39, .623, .012, i % 2 ? 'rgba(120,200,255,.5)' : 'rgba(255,90,90,.5)'); return; } A.scr(.185, .15, .623, .418, '#1c57dc'); const T = (t + o.b.id * 1.7) % 12; if (T < 8.5) { [['#ffd23c', .3], ['#fff', .5], ['#ffd23c', .42], ['#ff8a4a', .8]].forEach(([c, b], i) => { const h = clamp(b + Math.sin(t * (1.2 + i * .3) + i * 2) * .16 + Math.sin(t * 30 + i) * o.jig * .3, .08, .95) * .33; A.scr(.275 + i * .113, .515 - h, .07, h, c); }); A.scr(.25, .522, .5, .009, '#bcd3ff'); } else { const s = 'うほうほ'.slice(0, (T - 8.5) * 2 | 0); A.txt(s + (t % .6 < .3 ? '｜' : '　'), .5, .37, 18, '#fff', .58); } },
  tel(g, o, A) { const u = (t + o.b.id * .7) % 7, r = u < 1.3 && u % .65 < .45 ? 1 : 0, k = Math.max(r * .6, o.jig), dy = -k * (3 + 5 * Math.abs(Math.sin(t * 34))), a = Math.sin(t * 38) * k * .05; for (const q of HOLE.tel) A.sub(q, 0, dy, .5, .3, a); if (r) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; for (const s of [-1, 1]) for (const d of [0, 11]) { g.beginPath(); g.arc(s * (A.w * .43 + d), A.y(.06), 11, s > 0 ? -1.1 : Math.PI - .5, s > 0 ? .5 : Math.PI + 1.1); g.stroke(); } } },
  shred(g, o, A, ok) { [[.23, .645, .18, .235], [.41, .645, .18, .235], [.59, .645, .19, .235]].forEach((r, i) => { const k = Math.abs(Math.sin(t * 23 + i * 1.8)) * (o.runaway > 0 ? 1 : o.jig) * 6; if (k > .2) A.sub(r, 0, -k); }); if (!ok) return; if (o.runaway > 0) A.glow(.78, .297, 34, '255,60,40', .9); else if (t % 1.6 < .5) A.dot(.78, .297, 5.6, 'rgba(8,40,10,.6)'); else A.glow(.78, .297, 30, '110,255,80', .5); },
  water(g, o, A, ok) { if (!ok) return; g.save(); g.beginPath(); g.rect(A.x(.21), A.y(.09), A.w * .58, A.h * .27); g.clip(); const u = t % 3.6, j = o.jig; g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(225,246,255,.4)'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const v = (u - i * .13) / (1.3 - j * .5); if (v <= 0 || v >= 1) continue; g.beginPath(); g.arc(A.x(.42 + i * .37 % 1 * .2) + Math.sin(v * 9 + i) * 3, A.y(.35 - v * .23), 2 + i % 3 * 1.8, 0, 7); g.fill(); g.stroke(); } g.translate(A.x(.5), A.y(.125)); g.rotate(clamp(o.sw * .9, -.35, .35) + Math.sin(t * 9) * j * .12); g.fillStyle = 'rgba(235,250,255,.75)'; g.fillRect(-50, -1.5, 100, 3); g.restore(); },
  plant(g, o, A) { A.sub(HOLE.plant[0], 0, 0, .5, .64, o.sw * .55 + Math.sin(t * 1.2 + o.b.id) * .022); },
  chair(g, o, A) { const c = Math.cos(o.ca || 0), s = (c < 0 ? -1 : 1) * Math.max(.24, Math.abs(c)); g.save(); g.scale(s, 1); A.sub(HOLE.chair[0], 0, 0); g.restore(); },
  shorui(g, o, A) { A.sub(HOLE.shorui[0], 0, 0, .1, .172, -Math.max(0, Math.sin(t * 1.1) * .018 + Math.abs(o.sw) * .3 + o.jig * .1 * Math.abs(Math.sin(t * 20)))); },
  cola(g, o, A) { if (o.jig < .1 && !(o.runaway > 0)) return; g.strokeStyle = 'rgba(255,230,200,.85)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const u = (t * 2 + i * .29) % 1; g.beginPath(); g.arc(A.x(.34 + i * .37 % 1 * .32), A.y(.42 - u * .17), 1 + i % 3 * .7, 0, 7); g.stroke(); } }
};
function liveObj(g, o, v, w, h, by) { // 本体を描き、上に動く部分を重ねる
  const k = o.kind, x0 = -w / 2, y0 = by - (h - 10), im = vr(k, v), sx = im.width, sy = im.height; o.jig = o.jig || 0; o.sw = o.sw || 0; const cutOut = HOLE[k] && sx; g.drawImage(cutOut ? holed(k, v) : im, x0, y0, w, h); if (!sx) return;
  const A = { w, h, x: u => x0 + u * w, y: u => y0 + u * h, sub(r, dx, dy, px, py, a) { if (a !== undefined) { const X = x0 + px * w, Y = y0 + py * h; g.save(); g.translate(X, Y); g.rotate(a); g.translate(-X, -Y); } g.drawImage(im, r[0] * sx, r[1] * sy, r[2] * sx, r[3] * sy, x0 + r[0] * w + dx, y0 + r[1] * h + dy, r[2] * w, r[3] * h); if (a !== undefined) g.restore(); },
    scr(u, y, a, b, c) { g.fillStyle = c; g.fillRect(x0 + u * w, y0 + y * h, a * w, b * h); }, dot(u, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x0 + u * w, y0 + y * h, r, 0, 7); g.fill(); }, ring(u, y, r, c) { g.strokeStyle = c; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x0 + u * w, y0 + y * h, r, r * .55, 0, 0, 7); g.stroke(); },
    glow(u, y, s, c, a) { g.save(); g.globalAlpha = clamp(a, 0, 1); g.globalCompositeOperation = 'lighter'; g.drawImage(blob(c), x0 + u * w - s / 2, y0 + y * h - s / 2, s, s); g.restore(); }, txt(s, u, y, z, c, m) { g.font = `400 ${z}px ${FT}`; g.fillStyle = c; g.textAlign = 'center'; g.fillText(s, x0 + u * w, y0 + y * h + z * .36, m * w); } };
  LIVE[k](g, o, A, !v);
}
function doors(g) { // 自動ドアとトイレ
  const S = IMG[PL().bg]; if (!S || !S.width || (fin && fin.tiles)) return;
  if (adoor > .02) { g.save(); g.beginPath(); g.rect(779, 541, 162, 369); g.clip(); outside(g); g.drawImage(S, 1330, 894, 78, 369, 780 - adoor * 70, 541, 78, 369); g.drawImage(S, 1412, 894, 78, 369, 862 + adoor * 70, 541, 78, 369); g.restore(); }
  if (tdoor > .02) { g.fillStyle = '#1d3440'; g.fillRect(28, 615, 144, 301); g.fillStyle = '#e9f0f2'; g.beginPath(); g.roundRect(82, 770, 62, 50, 8); g.fill(); g.beginPath(); g.ellipse(113, 838, 42, 20, 0, 0, 7); g.fill(); g.fillRect(94, 840, 38, 60); g.drawImage(S, 578, 968, 144, 301, 28, 615, 144 * (1 - tdoor * .86), 301); }
  else if (line.some(c => c.inToilet)) { const cust = line.find(c => c.inToilet); g.save(); g.translate(Math.sin(t * 60) * 3 * clamp(1.6 - cust.suck, 0, 1), 0); g.drawImage(S, 578, 968, 144, 301, 28, 615, 144, 301); g.restore(); }
}
let dk;
function blackout(g) { // 停電。火や光のまわりだけ見える
  const e = ev.t, a = Math.min(1, e / .1) * Math.min(1, Math.max(0, (11 - e) / .4)) * (e < .5 && (e * 14 | 0) % 2 ? .3 : 1) * .9; if (!dk) { dk = document.createElement('canvas'); dk.width = 300; dk.height = 210; } const q = dk.getContext('2d'), S = .15, hole = (x, y, r) => { q.drawImage(blob('0,0,0'), (x + 530) * S - r * S, (y + 360) * S - r * S, r * 2 * S, r * 2 * S); };
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 300, 210); q.fillStyle = `rgba(6,8,34,${a})`; q.fillRect(0, 0, 300, 210); q.globalCompositeOperation = 'destination-out'; hole(me.x, me.y - 200, 210); for (const c of line) hole(c.b.position.x, c.b.position.y - 60, 170); let n = 0; for (const p of parts) if ((p.k === 'fire' || p.k === 'spark' || p.k[1] === 't' && p.k[2] === 'a') && n++ < 60) hole(p.x, p.y, 190); for (const o of objs) if (o.burn > 0 || o.fuse > 0 || o.windT > 0) hole(o.b.position.x, o.b.position.y, 330); for (const r of rockets) hole(r.x, r.y, 300);
  g.drawImage(dk, -530, -360, 2000, 1400); g.fillStyle = `rgba(6,8,34,${a})`; g.fillRect(-2600, -900, 2070, 2400); g.fillRect(1470, -900, 2130, 2400); g.fillRect(-530, -900, 2000, 540); g.fillRect(-530, 1040, 2000, 460);
}
function manager(g) { // 逆さ吊りで様子を見に来る店長
  if (!mgr) return; const e = mgr.t, k = Math.min(1, e / .35) * Math.min(1, Math.max(0, (2.7 - e) / .3)), top = Math.max(-350, -OY / SC), y = top - 260 + (1 - (1 - k) ** 2) * 330, x = 690 + Math.sin(e * 3) * 14;
  g.save(); g.strokeStyle = '#8a6a42'; g.lineWidth = 9; g.beginPath(); g.moveTo(690, top - 500); g.lineTo(x, y - 120); g.stroke(); g.translate(x, y); g.rotate(Math.PI + Math.sin(e * 3) * .07); g.drawImage(IMG[(e * 5 | 0) % 2 ? 'ten_1' : 'ten_0'], -115, -190, 230, 340); face(g, { who: 'ten', b: { angle: Math.PI, position: { x, y } }, bob: e, pat: 30 }, true); g.restore();
  if (e > .35 && e < 2.4) { const ls = mgr.s.split('\n'); g.font = '800 33px "M PLUS Rounded 1c",sans-serif'; g.textAlign = 'center'; const w = Math.max(...ls.map(l => g.measureText(l).width)) + 44, h = ls.length * 42 + 26, bx = x - 95 - w, by = y + 20; g.fillStyle = '#fffdf6'; g.strokeStyle = '#2b1a10'; g.lineWidth = 5; g.beginPath(); g.roundRect(bx, by, w, h, 22); g.fill(); g.stroke(); g.fillStyle = '#2b1a10'; ls.forEach((l, i) => g.fillText(l, bx + w / 2, by + 44 + i * 42)); }
}
function cutin(g) { // 真顔カットイン
  if (!cut) return; const e = cut.t, k = calm ? 1 : Math.min(1, e / .12) * Math.min(1, Math.max(0, (1 - e) / .12)), y = 210, h = 190 * k; if (h < 2) return;
  g.save(); const band = d => { g.beginPath(); g.moveTo(-1600, y - h / 2 + 46 - d); g.lineTo(2600, y - h / 2 - 46 - d); g.lineTo(2600, y + h / 2 - 46 + d); g.lineTo(-1600, y + h / 2 + 46 + d); g.closePath(); }; band(16); g.fillStyle = '#2b1a10'; g.fill(); band(9); g.fillStyle = '#ffcf33'; g.fill(); band(0); const l = g.createLinearGradient(0, y - 95, 0, y + 95); l.addColorStop(0, '#e8482a'); l.addColorStop(1, '#8e1c10'); g.fillStyle = l; g.fill(); g.clip();
  g.fillStyle = 'rgba(255,190,90,.55)'; for (let i = 0; i < 22; i++) { const x = ((i * 211 - (calm ? 0 : e * 3400)) % 3600 + 3600) % 3600 - 1300, yy = y - 100 + i * 53 % 200, w = 200 + i * 37 % 260; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy - 4); g.lineTo(x + w, yy + 4); g.fill(); }
  const q = calm ? 1 : Math.min(1, e / .16), ez = 1 - (1 - q) ** 3, fx = 300 - (1 - ez) * 700 + (calm ? 0 : e * 26); g.globalAlpha = .5; g.drawImage(blob('255,214,110'), fx - 230, y - 190, 460, 380); g.globalAlpha = 1; g.drawImage(vr(cut.s === 'うほ' && e > .3 && IMG.smile && IMG.smile.width ? 'smile' : 'front', me.soot > .4 ? 'soot' : ''), 70, 85, 290, 175, fx - 190, y - 112, 380, 229);
  if (e > .1) { const s = calm ? 1 : 1 + Math.max(0, .24 - e) * 6; g.translate(640, y); g.rotate(-.03); g.scale(s, s); g.font = `400 92px ${FT}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#2b1a10'; g.strokeText(cut.s, 0, 34); g.fillStyle = '#fff'; g.fillText(cut.s, 0, 30); } g.restore();
}
const COL = { fire: '255,130,30', smoke: '70,62,58', spark: '255,225,110', coffee: '110,62,28', soup: '196,130,50', cola: '120,52,24', snow: '235,250,255', foam: '252,254,255', crumb: '196,140,80', mizu: '110,195,245', juice: '240,70,85', milk: '214,164,116', kimi: '255,190,40', rice: '255,252,240', pon: '255,250,232', seed: '30,20,16', steam: '255,255,255', oil: '232,168,40', gas: '255,170,220' };
const FT = '"Dela Gothic One","M PLUS Rounded 1c",sans-serif';
function draw(g = cx, w = W, h = H, sc = SC, ox = OX, oy = OY, k = dpr, ui = 1) {
  FS = k * sc; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#4fa79d'; g.fillRect(0, 0, w, h);
  const sx = calm ? 0 : rnd(-shake, shake) * sc, sy = calm ? 0 : rnd(-shake, shake) * sc * .7;
  const z = cam.z, zc = k * sc * z; g.setTransform(zc, 0, 0, zc, k * (ox + sx) + (cam.x - cam.x * z) * k * sc, k * (oy + sy) + (cam.y - cam.y * z) * k * sc);
  if (fin && fin.tilt > .0005) { g.translate(470, FLOOR); g.rotate(fin.tilt); g.translate(-470, -FLOOR); }
  const BG = ucOn() && fin && fin.camp ? IMG.shop : IMG[PL().bg]; if (BG && BG.width) { // 宇宙から落ちた先は、最初の店の跡地
    if (fin && fin.tiles) { sky(g, fin.dawn || 0); g.drawImage(BG, 0, 1250, 2000, 150, -550, 897, 2000, 150); if (ox > 500 * sc) { g.drawImage(BG, 0, 1250, 2000, 150, -2548, 897, 2000, 150); g.drawImage(BG, 0, 1250, 2000, 150, 1448, 897, 2000, 150); } for (const p of fin.tiles) if (p.y < 1200) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.drawImage(BG, p.sx, p.sy, 200, 200, -100, -100, 201, 201); g.restore(); } }
    else { if (ox > 500 * sc) { g.drawImage(BG, -2548, -353, 2000, 1400); g.drawImage(BG, 1448, -353, 2000, 1400); } g.drawImage(BG, -550, -353, 2000, 1400); bgLive(g, BG, ox > 500 * sc); }
    if (!(fin && fin.tiles)) { if (fin) gaps(g); drawCrk(g);  }
  }
  doors(g); if (D0().mode === 'kabu' && !(fin && fin.tiles)) chart(g);
  kuBack(g); ucBack(g);
  if (storm) { const q = Math.min(1, storm.t, (6.2 - storm.t) * 2 + .05); g.fillStyle = `rgba(16,24,62,${.42 * q})`; g.fillRect(-2600, -900, 6200, 2100); const x0 = -ox / sc - 60, x1 = (w - ox) / sc + 60, y0 = Math.max(-330, -oy / sc); if (!calm) { g.strokeStyle = 'rgba(190,220,255,.42)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); const m = Math.ceil((x1 - x0) / 17); for (let i = 0; i < m; i++) { const u = (t * (1.5 + i * 7 % 5 * .12) + i * .377) % 1, x = x0 + i * 17 + 40 * (1 - u), y = y0 + 60 + (FLOOR - y0 - 60) * u; g.moveTo(x, y); g.lineTo(x - 5, y + 46); } g.globalAlpha = q; g.stroke(); } const m = Math.ceil((x1 - x0) / 112); for (let i = 0; i <= m; i++) { g.globalAlpha = .95 * q; cell(g, i % 2 ? FX.smoke : FX.smoke2, x0 + i * 112 + Math.sin(t + i) * 20, y0 + 40 + i * 53 % 50 + Math.sin(t * 1.3 + i * 2) * 14, 260, 2.6 + i); } g.globalAlpha = 1; }
  for (const s of slick) { g.fillStyle = `rgba(${s.c},${Math.min(1, s.t) * .55})`; g.beginPath(); g.ellipse(s.x, FLOOR + 8, s.w / 2, 11, 0, 0, 7); g.fill(); }
  if (line.some(c => c.inToilet && c.suck > .5)) { g.fillStyle = '#d6402b'; g.beginPath(); g.roundRect(52, 735, 96, 40, 8); g.fill(); g.fillStyle = '#fff'; g.font = `400 24px ${FT}`; g.textAlign = 'center'; g.fillText('使用中', 100, 764); }
  if (fin && fin.camp) campDraw(g, ox > 60 * sc); else if (fin) for (const c of fin.help) drawCust(g, c);
  fxBack(g); const back = objs.filter(o => !o.cust && !o.d.bit), bits = objs.filter(o => !o.cust && o.d.bit);
  for (const o of back) if (o !== me.hold && o !== me.hat) { const y = o.b.position.y; if (y > 700) shadow(g, o.b.position.x, (o.d.w || 40) * .75, FLOOR, .25); }
  for (const o of back) if (o !== me.hold && o !== me.cartO && o !== me.hat) drawObj(g, o);
  geyserDraw(g); if (yu.plug) { const q = yu.plug; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.drawImage(IMG.sen, -60, -56, 120, 113); g.restore(); }
  for (const c of line) if (me.hold !== c && me.hat !== c) drawCust(g, c); for (const o of bits) if (o !== me.hold && o !== me.hat) drawObj(g, o);
  if (me.hat && me.hat.cust) drawCust(g, me.hat);
  if (me.hold) me.hold.cust ? drawCust(g, me.hold) : drawObj(g, me.hold);
  if (ev && ev.k === 'mam' && !(ev.wait > 0)) { const n = (t * 7 | 0) % 2 ? 'mam1' : 'mam0', h = Math.abs(Math.sin(t * 14)) * 10; shadow(g, ev.x, 300, FLOOR, .35); if (me.st === 'ride') drawMe(g); g.save(); g.translate(ev.x, 0); if (ev.back) g.scale(-1, 1); g.drawImage(IMG[n], -352, FLOOR - 430 - h, 620, 440); g.restore(); if (me.st !== 'ride') drawMe(g); } else drawMe(g);
  if (fin && fin.chk && !fin.tiles) { const c = fin.chk, I = IMG.chick; if (!c.on && !calm) { g.strokeStyle = '#ffffffb0'; g.lineWidth = 5; g.lineCap = 'round'; for (const x of [440, 500]) { g.beginPath(); g.moveTo(x, c.y - 120); g.lineTo(x, c.y - 200); g.stroke(); } } if (I && I.width) { g.globalAlpha = .45; g.drawImage(blob('255,240,170'), 470 - 130, c.y - 190, 260, 260); g.globalAlpha = 1; g.drawImage(I, 470 - 55, c.y - 133, 110, 135); } }
  if (me.hat && !me.hat.cust) drawObj(g, me.hat); if (me.st === 'cart' && me.cartO) drawObj(g, me.cartO);
  for (const b of bolts) { g.lineJoin = 'round'; g.lineCap = 'round'; for (const [w0, c0] of [[54, 'rgba(120,170,255,.22)'], [28, 'rgba(150,200,255,.5)'], [12, '#bfe0ff'], [6, '#fff']]) { g.strokeStyle = c0; g.lineWidth = w0 * (1 - b.t / .32); g.beginPath(); b.p.forEach(q => g.lineTo(...q)); g.stroke(); g.lineWidth *= .5; for (const u of b.br) { g.beginPath(); u.forEach(q => g.lineTo(...q)); g.stroke(); } } } if (me.st === 'lick' && me.hold) { g.strokeStyle = '#ff7f9f'; g.lineWidth = 13; g.lineCap = 'round'; const mx = me.x + me.dir * 58, my = me.y - 252; g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(mx + me.dir * 20, my + 34, me.hold.b.position.x - me.dir * 90, me.hold.b.position.y); g.stroke(); } if (me.stamp > 0) stampMark(g, me.x, me.y - 165, 40);
  if (ufo) { const c = line.find(q => q.how === 'ufo'), on = c && c.how === 'ufo' && c.lt > .7; if (on) { const q = g.createLinearGradient(0, ufo.y, 0, FLOOR); q.addColorStop(0, 'rgba(190,255,220,.75)'); q.addColorStop(1, 'rgba(190,255,220,.12)'); g.fillStyle = q; g.beginPath(); g.moveTo(ufo.x - 60, ufo.y + 30); g.lineTo(ufo.x + 60, ufo.y + 30); g.lineTo(ufo.x + 170, FLOOR); g.lineTo(ufo.x - 170, FLOOR); g.fill(); g.strokeStyle = 'rgba(235,255,240,.8)'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1, y = FLOOR + (ufo.y + 30 - FLOOR) * u, w0 = 170 - 110 * u; g.beginPath(); g.ellipse(ufo.x, y, w0, w0 * .16, 0, 0, 7); g.stroke(); } } g.save(); g.translate(ufo.x, ufo.y); g.rotate(Math.sin(ufo.t * 5) * .07); g.drawImage(IMG.ufo, -155, -100, 310, 180); g.restore(); }
  for (const b of beams) { g.lineCap = 'round'; for (const [w0, c0] of [[40, 'rgba(255,60,200,.2)'], [20, 'rgba(255,60,200,.45)'], [9, '#ff5ad8'], [4, '#fff']]) { g.strokeStyle = c0; g.lineWidth = w0 * (1 - b.t / .3); for (const s of [-18, 18]) { g.beginPath(); g.moveTo(b.x + s, b.y); g.lineTo(b.x2, b.y2); g.stroke(); } } g.globalAlpha = clamp(1 - b.t / .3, 0, 1); cell(g, FX.hit, b.x2, b.y2, 150, b.x2); g.globalAlpha = 1; }
  for (const r of rockets) { g.save(); g.translate(r.x, r.y); g.rotate(r.a + Math.PI / 2); g.fillStyle = `rgb(${r.c})`; g.fillRect(-6, -22, 12, 34); g.fillStyle = '#ff7a3c'; g.beginPath(); g.moveTo(-9, -22); g.lineTo(0, -40); g.lineTo(9, -22); g.fill(); g.restore(); }
  for (const o of objs) if (o.burn > 0 && !o.d.bit) { const s = 250 + Math.sin(t * 13 + o.b.id) * (calm ? 0 : 22); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3; g.drawImage(blob('255,120,40'), o.b.position.x - s, o.b.position.y - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; } // 火の照り返し
  kuFront(g); hikoDraw(g); yuDraw(g, -ox / sc - 80, (w - ox) / sc + 80); for (const q of parts) drawPart(g, q);
  g.globalAlpha = 1; const zr = calm ? 0 : (t * 16 | 0) * 1.9; for (const c of line) if (c.zapT > 0) { g.globalAlpha = .8; cell(g, FX.elec, c.b.position.x, c.b.position.y - 20, 330, zr); } if (me.st === 'zap') { g.globalAlpha = .8; cell(g, FX.elec, me.x, me.y - 190, 400, zr); } g.globalAlpha = 1; fxFront(g);
  for (const w0 of waves) { g.strokeStyle = `rgba(${w0.c},${(1 - w0.r / w0.max) * .9})`; g.lineWidth = 16 * (1 - w0.r / w0.max) + 3; g.beginPath(); if (w0.d) { const q = w0.d > 0 ? 0 : Math.PI; g.arc(w0.x, w0.y, w0.r, q - .75, q + .75); } else g.arc(w0.x, w0.y, w0.r, 0, 7); g.stroke(); g.strokeStyle = `rgba(${w0.c},${(1 - w0.r / w0.max) * .28})`; g.lineWidth *= 3.4; g.stroke(); g.strokeStyle = `rgba(255,255,255,${(1 - w0.r / w0.max) * .9})`; g.lineWidth *= .09; g.stroke(); }
  if (ev && ev.k === 'dark') blackout(g); manager(g); if (ui) { if (run) guide(g); if (D0().mode === 'crowd') icons(g); else balloon(g); } cutin(g); if (fin && !fin.tiles && ui) { const w0 = 520, x0 = 210, y0 = 96, q = clamp(fin.hp / fin.max, 0, 1); g.fillStyle = 'rgba(40,20,8,.3)'; g.beginPath(); g.roundRect(x0 - 10, y0 - 3, w0 + 20, 52, 16); g.fill(); g.fillStyle = '#ffcf33'; g.beginPath(); g.roundRect(x0 - 10, y0 - 10, w0 + 20, 52, 16); g.fill(); g.fillStyle = '#2b1a10'; g.beginPath(); g.roundRect(x0 - 5, y0 - 5, w0 + 10, 42, 12); g.fill(); const lg = g.createLinearGradient(0, y0, 0, y0 + 32); lg.addColorStop(0, '#ff8a4a'); lg.addColorStop(1, '#b8240f'); g.fillStyle = lg; g.beginPath(); g.roundRect(x0, y0, Math.max(8, w0 * q), 32, 9); g.fill(); g.fillStyle = '#2b1a1088'; for (let i = 1; i < 8; i++) g.fillRect(x0 + w0 * i / 8 - 1.5, y0, 3, 32); if (IMG.i_ruin && IMG.i_ruin.width) g.drawImage(IMG.i_ruin, x0 - 62, y0 - 32, 96, 96); g.fillStyle = '#fff'; g.font = `400 26px ${FT}`; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2b1a10'; g.strokeText('建物の根性', 470, y0 + 25); g.fillText('建物の根性', 470, y0 + 25); }
  g.textAlign = 'center'; g.lineJoin = 'round';
  for (const p of pops) { const big = p.z >= 50, e = p.t, s = calm ? 1 : e < .1 ? .4 + e / .1 * (big ? .95 : .75) : e < .22 ? 1 + (big ? .35 : .15) * (1 - (e - .1) / .12) : 1, i = p.im ||= popImg(p), m = i.hw + 16; g.save(); g.globalAlpha = clamp((1.15 - e) * 4, 0, 1); g.translate(clamp(p.x, m, VW - m), p.y - e * 46); if (big) g.rotate(p.r ??= rnd(-.09, .09)); g.scale(s, s); g.drawImage(i.e, -i.w / 2, -i.h * .68, i.w, i.h); g.restore(); }
  g.textAlign = 'center';
  if (ui && les && les.tg && les.tg.o && run && !les.tg.o.dead && (me.st === 'idle' || me.hold)) { const b = les.tg.o.b.bounds, x = (b.min.x + b.max.x) / 2, y = Math.max(b.min.y, 190) + (les.tg.o.cust ? 40 : 0), u = calm ? 0 : Math.abs(Math.sin(t * 4)) * 14; g.fillStyle = '#ffcf33'; g.strokeStyle = '#2b1a10'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 14 - u); g.lineTo(x - 34, y - 58 - u); g.lineTo(x - 13, y - 58 - u); g.lineTo(x - 13, y - 100 - u); g.lineTo(x + 13, y - 100 - u); g.lineTo(x + 13, y - 58 - u); g.lineTo(x + 34, y - 58 - u); g.closePath(); g.stroke(); g.fill(); }
  if (flash > 0 && !calm) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,240,200,${flash * .5})`; g.fillRect(0, 0, w * k, h * k); }
  if (ui) { g.setTransform(k, 0, 0, k, 0, 0); if (run && fin && !fin.tiles) edge(g, w, h, '190,20,10', calm ? .3 : .3 + Math.sin(t * 5) * .14); else if (run && !fin && clock < 10) edge(g, w, h, '190,20,10', calm ? .25 : .22 + Math.sin(t * 6.28) * .14); if (me.giant > 0 || wild >= 60) edge(g, w, h, '255,190,40', .3); banner(g, w, h, sc); }
}
function chart(g) { // 壁の株価モニター
  const x = 645, y = 350, w = 170, h = 120, mx = Math.max(20, ...hist) * 1.2, crash = ev && ev.k === 'crash', top = hid >= 60, Y = v => y + h - 8 - (h - 46) * v / mx; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = crash ? '#101c4e' : top ? '#4a1408' : '#0c1424'; g.fillRect(x, y, w, h); g.strokeStyle = '#2b3d63'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, y + h * i / 4); g.lineTo(x + w, y + h * i / 4); g.stroke(); }
  const up = !crash && idleT < 1.4, col = up ? '#ff5a4a' : '#4aa8ff'; if (mx > 60) { g.strokeStyle = '#ffcf33'; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(x, Y(60)); g.lineTo(x + w, Y(60)); g.stroke(); g.setLineDash([]); }
  if (hist.length) { const X = i => x + (w - 12) * i / 59, n = hist.length - 1, d = g.createLinearGradient(0, y + 30, 0, y + h); d.addColorStop(0, up ? 'rgba(255,90,74,.6)' : 'rgba(74,168,255,.55)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.beginPath(); hist.forEach((v, i) => g.lineTo(X(i), Y(v))); g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.lineTo(X(n), y + h); g.lineTo(x, y + h); g.fillStyle = d; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(n), Y(hist[n]), calm ? 4 : 4.5 + Math.sin(t * 9), 0, 7); g.fill(); }
  g.fillStyle = up ? '#ff8a7a' : '#8ccaff'; g.font = `400 30px ${FT}`; g.textAlign = 'left'; g.fillText(`${up ? '▲' : '▼'}${hid}`, x + 9, y + 33); if ((crash || top) && (calm || t % .6 < .4)) { g.textAlign = 'right'; g.font = `400 ${crash ? 24 : 19}px ${FT}`; g.fillStyle = crash ? '#9fd0ff' : '#ffcf33'; g.fillText(crash ? '暴落' : 'ストップ高', x + w - 7, y + 31); } g.restore();
}
function icons(g) { // 行列の注文は絵で出す
  for (const c of line) { if (c.won || c.st === 'leave' || c.st === 'enter') continue; const x = clamp(c.b.position.x, 60, 890), y = Math.min(c.b.position.y - 232, 560), R = 45, q = c.pat / c.max, sx = q <= .25 && !calm ? Math.sin(t * 46) * 3 : 0, [w, h] = SIZE[c.od.ic] || [60, 60], k = 66 / Math.max(w, h);
    g.save(); g.translate(sx, 0); g.fillStyle = 'rgba(40,20,8,.28)'; g.beginPath(); g.arc(x, y + 7, R + 6, 0, 7); g.fill(); g.fillStyle = '#2b1a10'; g.beginPath(); g.moveTo(x - 20, y + R - 4); g.lineTo(x, y + R + 28); g.lineTo(x + 20, y + R - 4); g.fill(); g.beginPath(); g.arc(x, y, R + 6, 0, 7); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(x - 14, y + R - 6); g.lineTo(x, y + R + 20); g.lineTo(x + 14, y + R - 6); g.fill(); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#0002'; g.beginPath(); g.arc(x, y, R - 1, 0, 7); g.stroke(); g.strokeStyle = q > .5 ? '#3aa76a' : q > .25 ? '#f2a51f' : '#d6402b'; g.beginPath(); g.arc(x, y, R - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q); g.stroke(); g.drawImage(IMG[c.od.ic], x - w * k / 2, y - h * k / 2, w * k, h * k); g.restore(); }
}
function balloon(g) {
  const c = cust; if (!c || c.won || c.st === 'leave' || c.st === 'enter') return; const ls = (c.nag > t ? c.nagS : c.od.s).split('\n'), fs = 35; g.font = `800 ${fs}px "M PLUS Rounded 1c",sans-serif`; g.textAlign = 'center';
  const w = Math.max(...ls.map(l => g.measureText(l).width)) + 44, h = ls.length * 46 + 42, x = 932 - w, y = 590 - h, r = c.pat / c.max;
  const rob = c.od.rob, tx = clamp(c.b.position.x, x + 40, 900), col = r > .5 ? '#3aa76a' : r > .25 ? '#f2a51f' : '#d6402b', edge = rob ? '#ff5a3c' : r <= .25 ? '#c4351d' : '#2b1a10';
  g.save(); if (r <= .25 && !calm) g.translate(Math.sin(t * 46) * 2.5, 0);
  const shape = () => { g.beginPath(); g.moveTo(x + 24, y); g.arcTo(x + w, y, x + w, y + h, 24); g.arcTo(x + w, y + h, x, y + h, 24); g.lineTo(tx + 16, y + h); g.lineTo(tx, y + h + 28); g.lineTo(Math.max(tx - 16, x + 24), y + h); g.arcTo(x, y + h, x, y, 24); g.arcTo(x, y, x + w, y, 24); g.closePath(); };
  g.save(); g.translate(0, 8); shape(); g.fillStyle = 'rgba(40,20,8,.28)'; g.fill(); g.restore();
  const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, rob ? '#4a2c1c' : '#ffffff'); q.addColorStop(1, rob ? '#24140b' : '#fff0c9'); shape(); g.fillStyle = q; g.fill(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = edge; g.stroke();
  g.fillStyle = rob ? '#fff' : '#2b1a10'; ls.forEach((l, i) => g.fillText(l, x + w / 2, y + 44 + i * 46));
  g.fillStyle = '#2b1a10'; g.beginPath(); g.roundRect(x + 18, y + h - 28, w - 36, 17, 9); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(x + 21, y + h - 25, Math.max(11, (w - 42) * r), 11, 6); g.fill(); g.fillStyle = '#ffffff70'; g.beginPath(); g.roundRect(x + 24, y + h - 24, Math.max(5, (w - 48) * r), 3.5, 2); g.fill(); g.restore();
}

/* ---------- 防犯カメラ ---------- */
const CW = 300, CH = 270;
let raw = null, rawL = []; // raw: 一番暴れた場面。注文が1つもかなわなかった日の名場面になる
function rawAdd(p, name) { rawL = rawL.filter(q => t - q.t < 4); rawL.push({ t, p, name }); const s = rawL.reduce((a, q) => a + q.p, 0); if (s > (raw ? raw.p * 1.15 : 0)) raw = { p: s, name: rawL.reduce((a, q) => q.p > a.p ? q : a).name, n: hid, at: t + 1.2, f: null, old: raw && (raw.f ? raw : raw.old) }; }
function rawCut(now) { if (raw && !raw.f && (now || t >= raw.at)) { raw.f = ring.slice(); raw.old = null; } }
function record(dt) { if (!run) return; if ((ringT -= dt) > 0) return; ringT = .1; rawCut(); let c = ring.length >= 55 ? ring.shift() : null; if (c && raw && (raw.f || raw.old && raw.old.f || []).includes(c)) c = null; if (!c) { c = document.createElement('canvas'); c.width = CW; c.height = CH; } const s = CW / VW; draw(c.getContext('2d'), CW, CH, s, 0, CH - 1000 * s, 1, 0); { const now = performance.now(); c.snd = sndL.map(q => [q[0], q[1], Math.max(-.1, (q[2] - now) / 1000)]); sndL = []; } ring.push(c); }
let sndL = []; SND.heard = (k, x) => { if (run && k !== 'click') sndL.push([k, x, performance.now()]); }; // 前のコマの後に鳴った音
function saveClip(n, name) { if (best.length < 2 || n > best[best.length - 1].n) { best.push({ n, name, f: ring }); ring = []; best.sort((a, b) => b.n - a.n); best.length = Math.min(best.length, 2); } }
let camT = 0, camK = -1;
const camClips = () => best.filter(b => b.f.length);
function camBtns() { const z = $('tvb'), L = camClips(); z.textContent = ''; camK = -1; $('tvs').hidden = !L.length; if (L.length > 1) L.forEach((b, i) => { const e = mkEl('button'); e.append(mkEl('span', '', '名場面'), String(i + 1)); e.setAttribute('aria-label', `名場面${i + 1}`); e.onclick = () => camJump(i); z.append(e); }); }
function camJump(i) { const L = camClips(); if (!L.length) return; i %= L.length; camT = L.slice(0, i).reduce((s, b) => s + b.f.length + 8, 0); sfx.click(); }
$('cam').onclick = () => camJump(camK + 1);
function confetti(n) { if (calm) return; const z = $('econf'), C = ['#ffcf33', '#e5484d', '#3aa76a', '#3e9ee5', '#ff8ad1', '#fff']; for (let i = 0; i < n; i++) { const e = mkEl('i'); e.style.cssText = `left:${rnd(100)}%;background:${C[i % 6]};width:${rnd(7, 13)}px;height:${rnd(9, 18)}px`; z.append(e); e.animate([{ transform: `translateY(-30px) rotate(0)` }, { transform: `translate(${rnd(-90, 90)}px,${innerHeight + 40}px) rotate(${rnd(-900, 900)}deg)` }], { duration: rnd(1700, 3300), delay: rnd(500), easing: 'cubic-bezier(.2,.2,.6,1)', fill: 'both' }).onfinish = () => e.remove(); } }
function camPic(g, b, i, lamp) { // 名場面 b の i コマ目を 600×540 に描く
  g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.drawImage(b.f[Math.min(i, b.f.length - 1)], 0, 0, 600, 540);
  g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(90,130,120,.55)'; g.fillRect(0, 0, 600, 540); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < 540; y += 4) g.fillRect(0, y, 600, 1.6);
  g.textAlign = 'left'; g.font = `400 24px ${FT}`; g.fillStyle = '#fff'; g.fillText('防犯カメラ 2番', 22, 42); if (lamp) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(566, 34, 10, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(20,12,8,.82)'; g.fillRect(0, 476, 600, 64); g.fillStyle = '#ffcf33'; g.font = `400 28px ${FT}`; g.fillText(`${PL().unit}×${b.n}`, 22, 518); g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `800 24px "M PLUS Rounded 1c",sans-serif`; g.fillText(b.name, 580, 517);
}
function playCam(dt) {
  if ($('vid').classList.contains('on')) return;
  const g = $('cam').getContext('2d'), all = best.filter(b => b.f.length); if (!all.length) { g.fillStyle = '#111'; g.fillRect(0, 0, 600, 540); g.fillStyle = '#fff'; g.font = `400 34px ${FT}`; g.textAlign = 'center'; g.fillText('何も映っていなかった', 300, 280); return; }
  camT += dt * 10; let i = camT | 0, tot = all.reduce((s, b) => s + b.f.length + 8, 0); i %= tot; let b = all[0]; for (b of all) { if (i < b.f.length + 8) break; i -= b.f.length + 8; }
  { const k = all.indexOf(b); if (k !== camK) { camK = k; [...$('tvb').children].forEach((e, j) => e.setAttribute('aria-pressed', j === k)); } }
  camPic(g, b, i, camT % 10 < 6);
  if (!calm && all.length > 1 && (i > b.f.length + 4 || camT * 1 % tot < 1.5)) { for (let y = 0; y < 540; y += 12) for (let x = 0; x < 600; x += 20) { const v = rnd(20, 215) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 20, 12); } } // 場面の切りかわりは砂嵐
}

/* ---------- 終わらない勤務 ---------- */
// 閉店なし。3回怒らせるとクビ。客の我慢はだんだん短くなり、10人ごとに品ぞろえが入れかわる
const ENDLESS = 6, enDay = { ...DAYS[6], n: '終わらない勤務', last: 0, ev: [], feat: [...new Set(DAYS.slice(1, 7).flatMap(d => d.feat))] };
let en = null, EB = { n: 0, pay: 0 }; try { EB = JSON.parse(localStorage.getItem('genshi-endless')) || EB; } catch { } // EB: 最高記録
function enBtn() { const b = $('endless'); b.hidden = !learned(); b.disabled = !(sets[0] && sets[0].ok); b.textContent = ''; b.append(mkEl('span', '', '終わらない勤務'), mkEl('small', '', EB.n ? `最高 ${EB.n}人` : '3回でクビ')); $('title').classList.toggle('en', !b.hidden); }
function enGo() { if ($('endless').disabled) return; dayWas = day; spec = 0; setDay(5); spec = ENDLESS; begin(); }
function enHud() { const s = en.life ? `あと${en.life}回` : 'クビ'; if ($('time').textContent !== s) { $('time').textContent = s; $('tbar').style.setProperty('--p', en.life / 3); $('tbox').classList.toggle('low', en.life < 2); } }
function enStep(dt) {
  if (en.out) return; if (stats.ok >= en.heal) { en.heal += 15; if (en.life < 3) { en.life++; pop('店長の機嫌が直った', 470, 420, '#b8ffd8', 54, `あと${en.life}回`); sfx.twinkle(); } }
  if (stats.n > 3 && !ev && !evs.length && (en.evT -= dt) <= 0) { en.evT = Math.max(16, 34 - stats.n * .5) + rnd(8); if (!en.evq.length) en.evq = shuf(['mam', 'dark', 'quake', 'hat', 'neko']); evs = [[1e9, en.evq.shift()]]; }
}
function enShift() { // 客がいない間に、店の物をまるごと入れかえる
  if (en.out) return true; if (stats.ok < en.next) return false; en.next += 10; ban = { t: 0, s: '模様替え！', sub: `${stats.ok}人さばいた` }; sfx.shut(); setTimeout(() => sfx.slam(), 280);
  later(.35, () => { for (const o of [...objs]) if (!o.cust && o !== me.hold && o !== me.hat && o.kind !== 'neko') kill(o); layout(); HOME.forEach(h => spawn(...h)); petsIn(); for (let i = 0; i < 14; i++) P(rnd(60, 880), rnd(300, FLOOR), rnd(-3, 3), -rnd(1, 3), 'steam', .8, 26); custN = 0; fillQueue(); }); later(1.3, arrive); return true;
}
function enMiss(c) {
  if (en.out) return; en.life--; en.last = c; shake = Math.max(shake, calm ? 0 : 12); buzz([40, 40, 40]); if (en.life > 0) { pop(`クビまで あと${en.life}回`, 470, 330, '#ff8a70', 60); later(.9, () => { if (run && !mgr && en.life > 0) { mgr = { t: 0, s: en.life > 1 ? '今のは\n見なかった' : '次は\nクビだよ？' }; sfx.drop(); } }); return; }
  en.out = 1; evs = []; pop('クビ！', 470, 380, '#ff5a3a', 110); sfx.dodon(); later(1.9, () => { if (run && spec === ENDLESS && en.out) end(); });
}
function enEnd() {
  const n = stats.ok, p = Math.round(pay), rec = n > EB.n || (n === EB.n && n > 0 && p > EB.pay), c = en.last, was = EB.n; if (rec) { EB = { n, pay: p }; try { localStorage.setItem('genshi-endless', JSON.stringify(EB)); } catch { } }
  const say = c ? `${CNAME[c.who] || '客'}「${c.od.s.replace('\n', '')}」` : ''; en.text = `原始人、採用。終わらない勤務\n${n}人さばいてクビ${rec ? '（自己最高）' : ''}\n${yen(p)}　最大${stats.chain || 0}連鎖${say ? `\nクビの決め手は${say}` : ''}\n#原始人採用`;
  $('etitle').textContent = 'クビの日の名場面'; $('ebest').textContent = rec ? was ? `自己最高。前は${was}人` : '初めての記録' : EB.n ? `最高は${EB.n}人` : 'だれの注文もかなわなかった'; $('erank').textContent = `${n}人でクビ`; $('esay').textContent = say ? `クビの決め手は${say}` : ''; $('eup').textContent = rec ? '自己最高の人数' : EB.n > n ? `最高まで あと${EB.n - n}人` : n ? '最高と同じ人数' : 'まずは1人、かなえよう'; $('ebar').style.setProperty('--p', EB.n ? n / EB.n : 0); $('end').classList.toggle('top', rec); $('eface').src = `img/${rec ? 'smile' : 'front'}.webp`; $('next').textContent = 'もう一度挑む';
}

/* ---------- 購買部 ---------- */
// 給料をためて買う。t: fuku=服(1つだけ着る) head=頭(1つだけ) gear=ふざけた備品 help=役に立つ物
const ITEMS = [
  { id: 'mega', n: 'サングラス', y: 50000, t: 'head', ic: 'mega', s: '前が見えにくい。客からは目が見えない' },
  { id: 'hiyo', n: '店のひよこ', y: 60000, t: 'gear', ic: 'chick', s: '3羽が店内を歩く。給料はいらない' },
  { id: 'sei', n: 'コンビニの制服', y: 80000, t: 'fuku', ic: 'sei_front', s: '入社した日に渡すはずだった物' },
  { id: 'neko', n: '住みこみの猫', y: 100000, t: 'gear', ic: 'neko', s: '開店から閉店までいる。働かない' },
  { id: 'yuka', n: 'よく跳ねる床', y: 120000, t: 'gear', ic: 'yuka', s: '落とした物が帰ってくる' },
  { id: 'zura', n: '社長のカツラ', y: 150000, t: 'head', ic: 'zura', s: '下にも毛はある' },
  { id: 'old', n: '中古の機械', y: 200000, t: 'gear', ic: 'microwave', s: '2回叩くと爆発する。休みもいらない' },
  { id: 'ame', n: '客に配るアメ', y: 250000, t: 'help', ic: 'ame', s: '客の我慢が6秒のびる' },
  { id: 'taiko', n: '雨乞いの太鼓', y: 300000, t: 'help', ic: 'taiko', s: '雨乞いが1.5倍はやくたまる' },
  { id: 'kin', n: '金の毛皮', y: 500000, t: 'fuku', ic: 'kin_front', s: '重い。値段も重い' },
  { id: 'haku', n: '全身金箔', y: 2000000, t: 'fuku', ic: 'zou', s: '像ではない。本人' },
  // 温泉旅館・空港・宇宙ステーションの品
  { id: 'tenu', n: '頭にのせる手ぬぐい', y: 70000, t: 'head', ic: 'tenu', s: '落とさない。湯には入っていない' },
  { id: 'hap', n: '番頭のはっぴ', y: 130000, t: 'fuku', ic: 'hap_front', s: '背中に「湯」。番頭だった証拠' },
  { id: 'tanu', n: 'たぬきの置物', y: 140000, t: 'gear', ic: 'tanuki', s: '叩くと別の物に化ける。返品できない' },
  { id: 'chaga', n: 'お茶と温泉まんじゅう', y: 280000, t: 'help', ic: 'chaga', s: '怒って帰る客を、1日1人だけ引き止める' },
  { id: 'bou', n: '機長の帽子', y: 180000, t: 'head', ic: 'bou_f', s: '飛ぶ資格は付いていない' },
  { id: 'pil', n: '機長の制服', y: 350000, t: 'fuku', ic: 'pil_front', s: 'そでは無い。機長の自覚も無い' },
  { id: 'hikoki', n: '店内を飛ぶ飛行機', y: 220000, t: 'gear', ic: 'mokei', s: 'ときどき勝手に離陸する。着陸はしない' },
  { id: 'pass', n: '優先搭乗券', y: 350000, t: 'help', ic: 'pass', s: '客が小走りで入ってくる' },
  { id: 'omet', n: '宇宙ヘルメット', y: 300000, t: 'head', ic: 'omet_f', s: '前は開いている。意味は無い' },
  { id: 'spc', n: '宇宙服', y: 900000, t: 'fuku', ic: 'spc_front', s: '腕と足は宇宙に出せない' },
  { id: 'juu', n: '重力のスイッチ', y: 450000, t: 'gear', ic: 'juu', s: 'ときどき勝手に切れて、全部浮く' },
  { id: 'toke', n: '宇宙時間の時計', y: 700000, t: 'help', ic: 'toke', s: '閉店が15秒おそくなる' }].sort((a, b) => a.y - b.y), FUKU = ITEMS.filter(q => q.t === 'fuku' && q.id !== 'haku').map(q => q.id);
let WAL = null; try { WAL = JSON.parse(localStorage.getItem('genshi-wallet')); } catch { } // { y:財布, own:持ち物, on:使っている物 }
if (!WAL || !Array.isArray(WAL.own) || !Array.isArray(WAL.on)) { WAL = { y: 0, own: [], on: [] }; try { WAL.y = Object.values(JSON.parse(localStorage.getItem('genshi-days')) || {}).reduce((s, v) => s + (+v || 0), 0); } catch { } } // これまでの日の最高給料は、最初から財布に入れておく
const walSave = () => { try { localStorage.setItem('genshi-wallet', JSON.stringify(WAL)); } catch { } }, item = id => ITEMS.find(q => q.id === id);
let tryOn = null; // 試着中の物
const wears = id => tryOn && tryOn.t === item(id).t ? tryOn.id === id : WAL.on.includes(id);
function got(id) { return WAL.on.includes(id) && spec !== DAILY && !(spec === ENDLESS && item(id).t === 'help'); } // 腕くらべでは効かない
const goldK = () => wears('haku') ? 'gold' : '';
const wearOf = n => { for (const k of FUKU) if (wears(k) && IMG[`${k}_${n}`] && IMG[`${k}_${n}`].width) return `${k}_${n}`; return n; };
function wearLoad() { for (const k of FUKU) if (wears(k)) for (const n of ['front', 'back', 'p_torso']) loadImg(`${k}_${n}`); for (const k of ['bou', 'omet']) if (wears(k)) for (const v of ['f', 's', 'b']) loadImg(`${k}_${v}`); if (wears('tenu')) loadImg('tenu'); if (wears('mega')) loadImg('mega'); if (wears('zura')) loadImg('zura'); }
function headOn(g, v) { // 頭につける物。座標は元絵の画素
  if (wears('zura') && IMG.zura && IMG.zura.width) { const [x, y, w] = { side: [30, -14, 250], front: [82, -16, 270], back: [74, -16, 270] }[v]; g.drawImage(IMG.zura, x, y, w, w * .5); }
  const HAT = { tenu: { front: ['', 214, 30, 170], back: ['', 212, 30, 170], side: ['', 168, 26, 150] }, bou: { front: ['_f', 214, 36, 262], back: ['_b', 212, 40, 262], side: ['_s', 142, 34, 272] }, omet: { front: ['_f', 214, 140, 372], back: ['_b', 212, 140, 372], side: ['_s', 158, 136, 330] } }; // [絵, 中心x, 中心y, 幅]
  for (const k in HAT) if (wears(k)) { const [s, x, y, w] = HAT[k][v], I = IMG[k + s]; if (I && I.width) { const h1 = w * I.height / I.width; g.drawImage(I, x - w / 2, y - h1 / 2, w, h1); } }
  if (!wears('mega')) return; if (v === 'front') { const I = IMG.mega; if (I && I.width) { const w = 172; g.drawImage(I, 217 - w / 2, 160 - w * I.height / I.width / 2, w, w * I.height / I.width); } }
  else if (v === 'side') { g.save(); g.lineCap = 'round'; g.strokeStyle = '#17120f'; g.lineWidth = 11; g.beginPath(); g.moveTo(84, 146); g.lineTo(178, 160); g.stroke(); g.fillStyle = '#17120f'; g.beginPath(); g.roundRect(38, 124, 54, 58, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(56, 139, 9, 5, -.5, 0, 7); g.fill(); g.restore(); }
}
let juu = { n: 0, on: 0 }, hikT = 0;
function gearStep(dt) { // 勝手に飛ぶ飛行機と、勝手に切れる重力
  const ok = run && !fin && !les; if (ok && got('hikoki') && (hikT -= dt) <= 0) { hikT = 20; const o = objs.find(o => o.kind === 'mokei') || spawn('mokei', 470, 230); if (o !== me.hold && o !== me.hat) { const d = rnd() < .5 ? 1 : -1; o.fly = 3.6; o.fa = d > 0 ? -.6 : Math.PI + .6; o.fs = d; o.wasThrown = 1; sfx.jet(o.b.position.x); } } // 自分で叩いていないので図鑑には数えない
  if (ucOn() || !got('juu')) return; const q = juu, out = o => o === me.hold || o === me.hat || o.b.isStatic || (o.cust && !ucFree(o));
  if (q.on > 0) { q.on -= dt; for (const o of objs) { if (out(o)) continue; const b = o.b, v = b.velocity; if (o.cust) ucLift(o); if (b.position.y < 300) Body.setVelocity(b, { x: v.x, y: v.y + .3 }); } if (q.on <= 0 || !ok) { q.on = 0; eng.gravity.y = gBase(); if (ok) { for (const o of objs) if (!out(o)) Body.setVelocity(o.b, { x: o.b.velocity.x * .5, y: 7 }); later(.3, () => { sfx.dosun(); shake = Math.max(shake, 12); pop('ドスン', 470, 780, '#ffe27a', 76); }); } } return; }
  if (ok && (q.n -= dt) <= 0) { q.n = 34; q.on = 3.4; eng.gravity.y = 0; sfx.fuwa(); pop('フワッ', 470, 420, '#d9c8ff', 80); for (const o of objs) if (!out(o) && !o.cust) { Body.setVelocity(o.b, { x: rnd(-1.4, 1.4), y: -rnd(1.4, 3.4) }); Body.setAngularVelocity(o.b, rnd(-.03, .03)); } }
}
function petsIn() { // 備品を店に入れる
  juu = { n: 22, on: 0 }; hikT = 9; if (got('tanu')) { for (const k of ['tanuki', 'oke', 'makura', 'gyunyu', 'yubune']) loadImg(k); if (!objs.some(o => o.kind === 'tanuki')) spawn('tanuki', 130, FLOOR - 4); } if (got('hikoki')) { loadImg('mokei'); if (!objs.some(o => o.kind === 'mokei')) spawn('mokei', 470, 200).cool = t + 2; }
  if (got('hiyo')) for (let i = 0; i < 3; i++) spawn('chick', 240 + i * 90, FLOOR - 4); if (got('neko') && !objs.some(o => o.kind === 'neko')) spawn('neko', 330, FLOOR - 4).life = 1e9;
}
function payIn() { // 1日の給料を財布へ。クビの日は3分の1
  const p = Math.round(pay / (spec === ENDLESS ? 3 : 1) / 10) * 10; WAL.y += p; walSave(); $('ewal').textContent = `${yen(WAL.y)}（+${yen(p)}）`; if (spec === ENDLESS) $('ewal').append(mkEl('small', '', 'クビなので3分の1')); shopBtn();
}
function shopBtn() { const b = $('shopb'), can = ITEMS.some(q => !WAL.own.includes(q.id) && q.y <= WAL.y); b.hidden = !learned(); b.classList.toggle('can', can); b.setAttribute('aria-label', `購買部。財布は${yen(WAL.y)}${can ? '。買える物がある' : ''}`); }
function shopPic() { const c = $('shpic'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); if (!IMG.front || !IMG.front.width) return; shadow(g, 170, 120, 588); g.translate(30, 54); g.scale(.55, .55); const n = wearOf('front'); g.translate(40, 0); g.drawImage(vr(n, goldK()), 0, 0); headOn(g, 'front'); }
function shopSay(s) { $('shsay').textContent = s; }
function shopList() {
  const z = $('shlist'); z.textContent = ''; $('shy').textContent = yen(WAL.y); wearLoad(); shopPic(); Promise.all(Object.values(LOAD)).then(shopPic);
  for (const [t, name, note] of [[['fuku', 'head'], '身だしなみ', '見た目だけ。押すと試着できる'], [['gear'], 'ふざけた備品', '次の出勤から効く。今日の勤務では休み'], [['help'], '役に立つ物', '普段の勤務と特別勤務で効く']]) {
    const h = mkEl('h3', '', name); h.append(mkEl('small', '', note)); const u = mkEl('ul'); z.append(h, u);
    for (const q of ITEMS.filter(q => t.includes(q.t))) {
      const own = WAL.own.includes(q.id), on = WAL.on.includes(q.id), look = q.t === 'fuku' || q.t === 'head', li = mkEl('li', (own ? 'own ' : '') + (on ? 'on ' : '') + (tryOn === q ? 'try' : '')), p = mkEl(look && !own ? 'button' : 'div', 'pc'), d = mkEl('div', 'tx'), b = mkEl('button', 'by');
      p.append(mkImg(q.ic)); if (look && !own) { p.setAttribute('aria-label', `${q.n}を試着`); p.onclick = () => { tryOn = tryOn === q ? null : q; shopSay(tryOn ? `店長\n「${q.t === 'head' ? '似合うね。首から上は' : '試着で壊したら買い取りだよ'}」` : '店長\n「冷やかしかい」'); shopList(); }; }
      d.append(mkEl('b', '', q.n), mkEl('span', '', q.s)); b.textContent = own ? look ? on ? 'はずす' : '着ける' : on ? '使用中' : '休み中' : yen(q.y); b.disabled = !own && WAL.y < q.y; b.setAttribute('aria-label', own ? `${q.n}：${b.textContent}` : `${q.n}を${yen(q.y)}で買う`); if (own) b.setAttribute('aria-pressed', on);
      b.onclick = () => { if (own) shopUse(q); else shopBuy(q); }; li.append(p, d, b); if (b.disabled) d.append(mkEl('em', '', `あと${yen(q.y - WAL.y)}`)); u.append(li);
    }
  }
}
function shopUse(q) { const on = WAL.on.includes(q.id); tryOn = null; WAL.on = WAL.on.filter(k => k !== q.id && (on || q.t === 'gear' || q.t === 'help' || item(k).t !== q.t)); if (!on) WAL.on.push(q.id); walSave(); sfx.pop(); shopList(); }
function shopBuy(q) { if (WAL.y < q.y || WAL.own.includes(q.id)) return; WAL.y -= q.y; WAL.own.push(q.id); shopUse(q); sfx.pay(); buzz([18, 40, 30]); shopSay(`店長\n「${pick(['返品はできないよ', 'その金、店の修理に…いや、いい', '領収書は食べないでね', 'いい買い物だ。うちにとって'])}」`); shopBtn(); }
function shopOpen() { tryOn = null; shopSay('店長\n「給料は、ここで使うといい」'); shopList(); $('shop').classList.add('on'); $('shop').scrollTop = 0; $('shx').focus({ preventScroll: true }); }
function shopShut() { tryOn = null; $('shop').classList.remove('on'); shopBtn(); $('shopb').focus({ preventScroll: true }); }

/* ---------- 名場面の保存 ---------- */
const VMIME = ['video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4;codecs=avc1.4D0028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
const SITE = 'michio24.github.io/genshijin-saiyou';
let vJob = null, vOut = null; // 書き出し中の仕事と、できた物 { file, url }
function vidPic(g, b, i, lamp) { // 720×810。上が映像、下が題名
  g.save(); g.scale(1.2, 1.2); camPic(g, b, i, lamp); g.restore(); g.fillStyle = '#ffcf33'; g.fillRect(0, 648, 720, 162); g.fillStyle = '#c4351d'; g.fillRect(0, 648, 720, 7);
  const L = $('logo2'); if (L.naturalWidth) g.drawImage(L, 18, 662, 225, 140); g.textAlign = 'left'; g.fillStyle = '#c4351d'; g.font = `400 32px ${FT}`; g.fillText('ひどいほど、給料が上がる。', 262, 726); g.fillStyle = '#2b1a10'; g.font = `800 23px "M PLUS Rounded 1c",sans-serif`; g.fillText(SITE, 264, 768);
}
function vidShow(state, msg) { $('vid').dataset.s = state; $('vmsg').textContent = msg; }
function vidDone(b, blob, ext) { // できた物を見せて、保存か共有を選んでもらう
  const f = new File([blob], `原始人採用_${b.name.replace(/[\\/:*?"<>|\s]/g, '')}.${ext}`, { type: blob.type.split(';')[0] }), mv = ext !== 'png'; vOut = { file: f, url: URL.createObjectURL(f), text: `${PL().n}の防犯カメラに「${b.name}」が映っていた。${PL().unit}×${b.n}　#原始人採用\nhttps://${SITE}/` };
  $('vmov').hidden = !mv; $('vcv').hidden = mv; if (mv) { $('vmov').src = vOut.url; $('vmov').muted = SND.muted; if (!calm) $('vmov').play().catch(() => 0); } $('vsave').textContent = mv ? '動画を保存' : '画像を保存'; $('vsave').href = vOut.url; $('vsave').download = f.name;
  let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch { } $('vshare').hidden = !can; $('vpic').hidden = !mv; vidShow('done', mv ? '証拠映像ができました' : '証拠写真ができました'); $('vsave').focus({ preventScroll: true });
}
function vidStop() { const j = vJob; vJob = null; if (!j) return; if (j.rec && j.rec.state !== 'inactive') j.rec.stop(); if (j.tape) j.tape.stop(); if (j.st) j.st.getTracks().forEach(q => q.stop()); }
function vidDrop() { $('vmov').pause(); $('vmov').removeAttribute('src'); $('vmov').load(); if (vOut) { const u = vOut.url; vOut = null; setTimeout(() => URL.revokeObjectURL(u), 60000); } }
function vidPhoto(b) { // 動画が作れない時や、写真がほしい時
  vidStop(); vidDrop(); $('vmov').hidden = true; $('vcv').hidden = false; vidPic($('vcv').getContext('2d'), b, b.f.length >> 1, 1);
  try { $('vcv').toBlob(q => { if (!$('vid').classList.contains('on')) return; if (q) vidDone(b, q, 'png'); else vidFail(); }, 'image/png'); } catch { vidFail(); }
}
function vidFail() { vidShow('ng', location.protocol === 'file:' ? 'この開き方では保存できません。公開ページで遊ぶと保存できます' : 'このブラウザでは保存できませんでした'); $('vclose').focus({ preventScroll: true }); }
function vidMake(b) {
  const cv2 = $('vcv'), g = cv2.getContext('2d'), n = b.f.length, sec = n / 10 + .8; vidDrop(); $('vmov').hidden = true; cv2.hidden = false; $('vbar').style.setProperty('--p', 0); vidPic(g, b, 0, 1); $('vid').classList.add('on'); vidShow('rec', '証拠映像を書き出しています'); $('vclose').focus({ preventScroll: true });
  const type = window.MediaRecorder && cv2.captureStream && VMIME.find(m => MediaRecorder.isTypeSupported(m)); if (!type) { vidPhoto(b); return; }
  const j = vJob = { b }, out = [];
  try {
    j.st = cv2.captureStream(30); j.tape = SND.tape(TUNE[inPl(day)], sec, b.f.flatMap((c, i) => (c.snd || []).map(q => [q[0], q[1], i / 10 + q[2]]))); if (j.tape) j.tape.stream.getAudioTracks().forEach(q => j.st.addTrack(q));
    j.rec = new MediaRecorder(j.st, { mimeType: type, videoBitsPerSecond: 3500000, audioBitsPerSecond: 128000 }); j.rec.ondataavailable = e => { if (e.data.size) out.push(e.data); };
    j.rec.onstop = () => { if (!j.ok || !$('vid').classList.contains('on')) return; const q = new Blob(out, { type }); if (q.size > 1000) vidDone(b, q, type.includes('mp4') ? 'mp4' : 'webm'); else vidPhoto(b); }; j.rec.onerror = () => { if (vJob === j) vidPhoto(b); }; j.rec.start();
  } catch { vidStop(); vidPhoto(b); return; }
  const t0 = performance.now() + 150, f = now => { if (vJob !== j) return; const e = Math.max(0, (now - t0) / 1000); vidPic(g, b, e * 10 | 0, e % 1 < .6); $('vbar').style.setProperty('--p', Math.min(1, e / sec)); if (e >= sec) { j.ok = 1; vidStop(); } else requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function vidClose() { vidStop(); vidDrop(); $('vid').classList.remove('on'); if ($('end').classList.contains('on')) { SND.tune('result'); $('tvs').focus({ preventScroll: true }); } }
$('tvs').onclick = () => { const b = camClips()[Math.max(0, camK)]; if (!b) return; SND.tune(null); vidMake(b); $('vid').b = b; };
$('vclose').onclick = vidClose; $('vpic').onclick = () => vidPhoto($('vid').b); $('vagain').onclick = () => vidMake($('vid').b);
$('vshare').onclick = () => { if (vOut) navigator.share({ files: [vOut.file], text: vOut.text }).catch(e => { if (e.name !== 'AbortError') vidShow('done', '共有できませんでした。保存してから送ってください'); }); };
document.addEventListener('visibilitychange', () => { if (document.hidden && vJob) { vidStop(); vidShow('stop', '画面を離れたので、書き出しが止まりました'); } }); // 裏に回ると映像も音も止まるため
addEventListener('keydown', e => { if (e.key === 'Escape' && $('vid').classList.contains('on')) vidClose(); });

function odEnd() { // 明細のお題欄と「もう一度」
  const z = $('eod'), left = [0, 1, 2].filter(i => !odHas(day, i)).length; z.textContent = ''; z.hidden = !!spec;
  for (let i = 0; i < 3; i++) { const ok = odHas(day, i), e = mkEl('div', (ok ? 'ok' : '') + (odRun >> i & 1 ? ' new' : '')); e.append(odMeat(ok), mkEl('span', '', odText(day, i)), mkEl('small', '', ok ? odRun >> i & 1 ? '達成！' : '達成ずみ' : i === 0 ? `あと${yen(Math.max(0, OD[day][0] - pay))}` : i === 1 ? `きょうは${stats.chain || 0}` : 'まだ')); z.append(e); }
  const a = $('again'); a.textContent = spec === ENDLESS ? '結果を見せる' : spec === DAILY ? '練習でもう一度' : '同じ日をもう一度'; a.classList.toggle('want', left > 0 && !spec); if (left && !spec) a.append(mkEl('small', '', `お題 あと${left}つ`));
}

/* ---------- 進行 ---------- */
const RANK = [[[0, '見習いのまま', '店長「…明日も来るの？」'], [10000, 'バイトリーダーに昇進', '店長「なぜか客は減ってない」'], [30000, '店長に昇進', '元店長「なぜ私が降格なんだ」'], [65000, 'エリア長に昇進', '本部「売上が過去最高です。理由は不明です」'], [120000, '社長に就任', '株主「彼には我々に見えない何かが見えている」']],
  [[0, '試食係のまま', '主任「試食、自分で全部食べたよね？」'], [50000, 'レジ主任に昇進', '客「早い。痛いけど早い」'], [130000, '売り場長に昇進', '本部「たまごの売上だけ異常です」'], [230000, '伝説の店員', '主婦の会「あの店員がいる日に行く」'], [380000, 'スーパーの神', '商店街「像を建てたい」']],
  [[0, '新入社員のまま', '人事「名刺を食べないでください」'], [25000, '主任に昇進', '部長「私のカツラは？」'], [70000, '課長に昇進', '取引先「あの迫力に押し切られた」'], [150000, '専務に昇進', '株主「チャートが燃えているが上がっている」'], [280000, '時の人', '経済誌「常識を知らない経営者、現る」']],
  [[0, '下足番のまま', '女将「お履物が、全部ちがいます」'], [35000, '仲居に昇進', '客「お茶より先に湯が来た」'], [90000, '番頭に昇進', '女将「帳簿がふやけて読めません」'], [180000, '湯守に昇進', '温泉協会「源泉が増えています」'], [320000, '伝説の番頭', '旅行誌「泊まった人が全員、語りたがらない」']],
  [[0, '手荷物のまま', '係員「引き取り手がいません」'], [35000, '案内係に昇進', '客「案内どおりに飛ばされた」'], [90000, '管制官に昇進', '機長「指示が、全部ウホでした」'], [180000, '空港長に昇進', '本部「飛行機より客が飛んでいる」'], [320000, '伝説の空港長', '航空雑誌「荷物は出た。建物は出ていった」']],
  [[0, '宇宙ゴミ', '管制室「浮いているだけです」'], [35000, '船内清掃に昇進', '客「散らかした人が掃除を」'], [90000, '操縦士に昇進', '管制室「どこへ向かっているのか」'], [180000, '船長に昇進', '本部「交信がウホだけです」'], [320000, '伝説の船長', '宇宙新聞「1周して、店に戻った」']]];
function begin() { if (!sets[inPl(day)] || !sets[inPl(day)].ok || !sets[0].ok) return; if (spec < DAILY) try { localStorage.setItem('genshi-day', day); } catch { } SND.on(); SND.level(0); SND.tune(TUNE[inPl(day)]); if (spec === ENDLESS) en = { life: 3, heal: 15, next: 10, evT: 12, evq: [], out: 0, last: null, text: '' }; if (spec === DAILY) seeded(today.no, reset); else reset(); if (spec === ENDLESS) $('tlab').textContent = 'クビまで'; size(); $('title').classList.remove('on'); $('end').classList.remove('on'); hint(''); $('rcpt').classList.remove('on'); over = false; run = true; ban = { t: 0, s: D0().last ? '最終日！' : D0().mode === 'kabu' ? '始業！' : yuOn() ? '開館！' : ucOn() ? '発射！' : kuOn() ? '出発！' : '開店！', sub: `${dayNo(day)}日目「${DAYS[day].n}」` }; later(.45, () => sfx.shut()); later(.6, arrive); odShow(); $('odl').classList.remove('on'); if (spec === DAILY) { ban.sub = `第${today.no}回「${dailyTag()}」`; setTimeout(() => { if (run) dailyCard(); }, 1000); } else if (spec) ban.sub = SPEC[spec][1] + (spec === ENDLESS ? '。3回怒らせるとクビ' : ''); else setTimeout(() => { if (run) odCard(4.5); }, 1000); }
function end() {
  odCheck(); chainEnd(); odCheck(); $('odl').classList.remove('on');
  if (!(fin && fin.tiles)) { ban = { t: 0, c: 1, s: spec === ENDLESS ? 'クビ！' : D0().mode === 'kabu' ? '終業！' : yuOn() ? '閉館！' : ucOn() ? '消灯！' : kuOn() ? '到着！' : '閉店！', sub: spec === ENDLESS ? `${stats.ok}人さばいた` : 'おつかれさまでした' }; sfx.shut(); setTimeout(() => sfx.slam(), 280); }
  if (!camClips().length && raw) { rawCut(1); if (raw.f.length) best = [{ n: raw.n, name: raw.name, f: raw.f }]; }
  run = false; over = true; hint(''); const r = RANK[inPl(day)].filter(q => pay >= q[0]).pop(); if (!spec) saveDay(day, pay); let hi = 0; try { hi = +localStorage.getItem('genshi-best' + (inPl(day) || '')) || 0; if (pay > hi && !spec) localStorage.setItem('genshi-best' + (inPl(day) || ''), pay); } catch { }
  const R = RANK[inPl(day)], lv = R.indexOf(r), up = R[lv + 1], top = pay > hi && !spec, nz = found.length;
  $('etitle').textContent = '本日の名場面'; $('ework').textContent = `${stats.ok}/${stats.n}人`; $('erank').textContent = r[1]; $('esay').textContent = r[2]; $('emedal').src = `img/i_m${lv + 1}.webp`; $('eface').src = `img/${top || lv ? 'smile' : 'front'}.webp`; $('end').classList.toggle('top', top);
  $('efound').textContent = nz ? `${nz}件` : 'なし'; $('ebest').textContent = spec ? `${SPEC[spec][1]}。記録には残らない` : top ? '自己最高の給料。肉がうまい。' : `自己最高は${yen(hi)}`;
  $('eup').textContent = up ? `次の昇進まで あと${yen(up[0] - pay)}` : 'これ以上の出世はない'; $('ebar').style.setProperty('--p', up ? clamp((pay - r[0]) / (up[0] - r[0]), 0, 1) : 1);
  zSave(); const cr = Object.entries(stats.cr || {}).sort((a, b) => b[1] - a[1]), sum = cr.reduce((s, q) => s + q[1], 0), z3 = $('etop'); z3.textContent = ''; $('erep').textContent = yen(sum * 12800 + (fin && fin.tiles ? 98000000 : 0)); // 本日のやらかし上位3つ
  for (const [i, [nm, p]] of cr.slice(0, 3).entries()) { const k = Object.keys(CRIME).find(q => CRIME[q][0] === nm), li = mkEl('li'); li.append(mkEl('em', '', i + 1), zImg('c:' + k), mkEl('span', '', nm), mkEl('b', '', '+' + p)); z3.append(li); } $('etopb').hidden = !cr.length;
  const was = R.indexOf(R.filter(q => hi >= q[0]).pop()), upg = lv > was && !spec; $('end').classList.toggle('upg', upg); $('eupg').textContent = lv === R.length - 1 ? '最高位！' : '昇進！'; camBtns(); $('echain').textContent = stats.chain > 1 ? `${stats.chain}連鎖` : 'なし'; odEnd();
  $('enew').textContent = ''; found.slice(0, 6).forEach(k => { const e = zImg(k); e.title = zName(k); $('enew').append(e); }); if (nz > 6) { const e = document.createElement('b'); e.textContent = `+${nz - 6}`; $('enew').append(e); }
  $('next').textContent = D0().last ? '翌朝の新聞を見る' : `${dayNo(day) + 1}日目「${DAYS[day + 1].n}」へ`; $('zbtn2').textContent = `やらかし図鑑 ${ZU.size}/${zTotal()}`; $('epay').textContent = yen(calm ? pay : 0); if (spec === DAILY) dailyEnd(lv, cr.length ? cr[0][0] : ''); if (spec === ENDLESS) enEnd(); payIn();
  if (!calm) { const v = pay, t0 = performance.now() + 1000, f = now => { if (!over) return; const q = clamp((now - t0) / 900, 0, 1); $('epay').textContent = yen(v * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } // 給料を数え上げる
  setTimeout(() => { $('end').classList.add('on'); $('end').scrollTop = 0; sfx.ok(); const on = (s, f) => setTimeout(() => { if (over && $('end').classList.contains('on')) f(); }, s); on(900, () => SND.tune('result')); on(150, () => sfx.paper()); if (!calm) { on(1250, () => sfx.coin()); on(1500, () => sfx.pay()); } on(calm ? 100 : 1950, () => { sfx.stamp(); if (upg) { sfx.twinkle(); confetti(upg && top ? 70 : 40); } }); }, 700); SND.tune(null); SND.level(0); SND.dim(0); SND.bed('rainL', false); SND.bed('fireL', false); camT = 0;
}
new MutationObserver(() => { const p = $('pbox'); p.classList.remove('pop'); if (run && pay) { void p.offsetWidth; p.classList.add('pop'); } }).observe($('pay'), { childList: true }); // 給料が動いたら弾ませる
for (const [k, n] of Object.entries(VERB)) { const b = document.createElement('button'); b.innerHTML = `<img src="img/i_${k}.webp" alt="">`; b.append(n); b.id = 'v-' + k; b.setAttribute('aria-pressed', k === verb); b.onpointerdown = () => { b.pd = performance.now(); setVerb(k); }; b.onclick = () => { if (!(performance.now() - b.pd < 1500)) setVerb(k); }; $('verbs').append(b); }
function setVerb(k) { verb = k; for (const q in VERB) $('v-' + q).setAttribute('aria-pressed', q === k); sfx.click(); }
$('wild').onclick = rainDance;
const toWorld = (x, y) => [(x - cam.x) / cam.z + cam.x, (y - cam.y) / cam.z + cam.y];
function pickAt(x, y, exact) { // 押した所の物。指でも押しやすいよう、外れたら近くの物を拾う
  const far = exact ? 0 : Math.max(16, 30 / SC); let hit = null, bs = 1e9, near = null, nd = far, edge = null, ed = 1e9, junk = null;
  for (const o of objs) {
    if (o === me.hat || o === me.hold || (o.cust && (o.st === 'leave' || o.st === 'enter'))) continue; const b = o.b.bounds, pad = o.d.bit ? 12 : 16, dx = Math.max(b.min.x - x, 0, x - b.max.x), dy = Math.max(b.min.y - y, 0, y - b.max.y); if (['coin', 'rec', 'paper', 'key', 'bill', 'ken'].includes(o.kind)) { if (dx < 12 && dy < 12) junk = o; continue; } // 散らばった小物は、ほかに候補がない時だけ
    if (dx || dy) { const d = Math.hypot(dx, dy), e = d - (o.d.bit ? 6 : 0); if (dx <= pad && dy <= pad) { if (e < ed) { ed = e; edge = o; } } else if (d < far && e < nd) { nd = e; near = o; } continue; } // 外れた時は近い順。同じくらいなら小物を優先
    const a = (b.max.x - b.min.x) * (b.max.y - b.min.y) + (o.d.bit ? 0 : Math.hypot(x - o.b.position.x, y - o.b.position.y) * 40); if (a < bs) { bs = a; hit = o; }
  }
  if (near && Math.abs(x - me.x) < 70 && y > me.y - 340) near = null; // 自分を押した時は、遠めの物を拾わない
  return hit || (edge && near && nd < ed ? near : edge || near) || junk;
}
let mark = null; // 押した所の印（tは時刻）
function tap(x, y) {
  if (fin && fin.camp) { if (fin.camp > 2 && run) campEnd(); return; } if (fin && fin.fall) return;
  [x, y] = toWorld(x, y);
  if (me.hold) { mark = { x, y, t: performance.now() }; throwAt(x, y); return; }
  if (verb === 'roar') { special(x, y); return; } if (verb === 'wear' && me.hat && Math.abs(x - me.x) < 80 && y < me.y) { offHat(); return; }
  const going = verb === 'toss' && me.cmd && me.cmd.v === 'toss' && ['walk', 'act'].includes(me.st), o = pickAt(x, y, going); mark = { x, y, t: performance.now(), miss: !o };
  if (going && me.cmd.o !== o && (!o || o.cust || o.d.bit)) { mark.miss = 0; me.preTo = { o: me.cmd.o, x, y, t }; return; }
  if (o) order(o, x); else if (me.st === 'idle' && Math.abs(x - me.x) < 70 && y > me.y - 340) { mark.miss = 0; me.sv = .12; me.idle = 1.1; me.emo = { k: pick(['tilt', 'butt', 'belly', 'dance']), t: 0, d: 2 }; sfx.burp(); }
}
// 物を持っている間は、押したまま動かすと軌道が見え、離すと投げる
let aim = null; const evXY = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - OX) / SC, (e.clientY - r.top - OY) / SC]; };
cv.addEventListener('pointerdown', e => { if (!run) return; const [x, y] = evXY(e); if (me.hold && me.st !== 'wind') { aim = { x, y, id: e.pointerId, down: 1 }; try { cv.setPointerCapture(e.pointerId); } catch { } } else tap(x, y); });
cv.addEventListener('pointermove', e => { if (!run) return; const [x, y] = evXY(e); if (aim && aim.down) { if (aim.id === e.pointerId) { aim.x = x; aim.y = y; } } else if (e.pointerType === 'mouse') { aim = me.hold ? { x, y } : null; const o = me.hold ? 1 : verb !== 'roar' && pickAt(...toWorld(x, y)); cv.style.cursor = o ? 'pointer' : 'default'; } });
cv.addEventListener('pointerup', e => { if (!aim || !aim.down || aim.id !== e.pointerId) return; const { x, y } = aim; aim = null; if (run && me.hold) tap(x, y); });
cv.addEventListener('pointercancel', () => { aim = null; });
function guide(g) { // 押した印、狙った相手の枠、投げる軌道
  if (mark && performance.now() - mark.t < 320) { const u = (performance.now() - mark.t) / 320; g.globalAlpha = 1 - u; g.lineWidth = 5; g.strokeStyle = mark.miss ? '#fff' : '#ffcf33'; if (mark.miss) { g.beginPath(); for (const s of [-1, 1]) { g.moveTo(mark.x - 13, mark.y - 13 * s); g.lineTo(mark.x + 13, mark.y + 13 * s); } g.stroke(); } else { g.beginPath(); g.arc(mark.x, mark.y, 14 + (calm ? 20 : u * 34), 0, 7); g.stroke(); } g.globalAlpha = 1; }
  const q = me.next && me.next.o ? me.next.o : me.st === 'walk' && me.cmd ? me.cmd.o : null; if (q && !q.dead) { const b = q.b.bounds, m = 9 + (calm ? 0 : Math.sin(t * 12) * 3), x0 = b.min.x - m, x1 = b.max.x + m, y0 = b.min.y - m, y1 = b.max.y + m, l = Math.min(26, (x1 - x0) * .3); for (const [w, c] of [[10, 'rgba(43,26,16,.75)'], [5, '#ffcf33']]) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (const [x, y, a, d] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.moveTo(x + a * l, y); g.lineTo(x, y); g.lineTo(x, y + d * l); } g.stroke(); } }
  if (aim && me.hold && !['wind', 'lick'].includes(me.st)) { let [x, y] = toWorld(aim.x, aim.y); const c = !me.hold.cust && nearCust(x, y); if (c) { x = c.b.position.x; y = c.b.position.y - 30; } const p = me.hold.b.position, N = clamp(Math.hypot(x - p.x, y - p.y) / 17, 20, 40), G = eng.gravity.y * eng.gravity.scale * (1000 / 60) ** 2, vx = (x - p.x) / N, vy = (y - p.y) / N - G * N / 2;
    for (let i = 1; i < 12; i++) { const k = i / 12 * N; g.globalAlpha = .35 + i / 12 * .6; g.fillStyle = '#2b1a10'; g.beginPath(); g.arc(p.x + vx * k, p.y + vy * k + G * k * k / 2, 8.5, 0, 7); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(p.x + vx * k, p.y + vy * k + G * k * k / 2, 5.5, 0, 7); g.fill(); } g.globalAlpha = 1; for (const [w, s] of [[11, '#2b1a10'], [6, c ? '#ff5a3c' : '#ffcf33']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.arc(x, y, c ? 34 : 24, 0, 7); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x, y - 9); g.lineTo(x, y + 9); g.stroke(); } }
}
addEventListener('keydown', e => { if (helpOn()) { if (e.key === 'Escape') hideHow(); return; } const k = Object.keys(VERB)[+e.key - 1]; if (k) setVerb(k); else if (e.key === '9') rainDance(); });
const showMute = () => { for (const id of ['mute', 'mute2']) { $(id).classList.toggle('off', SND.muted); $(id).setAttribute('aria-label', SND.muted ? '音を出す' : '音を消す'); } }; $('mute').onclick = $('mute2').onclick = () => { SND.mute(!SND.muted); showMute(); }; showMute();
SND.prepare(); SND.tune('title'); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => SND.on(), { capture: true }); // 最初に触られるまで音は出せない
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.id.startsWith('v-')) sfx.click(); });
$('start').onclick = () => { if ($('start').disabled) return; punch0(); begin(); }; $('again').onclick = () => { if (spec === ENDLESS) shareText(en.text, 'again'); else begin(); }; $('next').onclick = () => { if (spec === DAILY) { shareText(DL.text, 'next'); return; } if (spec === ENDLESS) { begin(); return; } if (D0().last) { showNews(); return; } setDay(day + 1); begin(); };
$('jgo').onclick = () => { $('jirei').classList.remove('on'); const last = inPl(day) === LASTP; if (last) { setDay(0); $('end').classList.remove('on'); showEnding(); return; } setDay(last ? 0 : day + 1); $('end').classList.remove('on'); $('title').classList.add('on'); SND.tune('title'); }; $('home').onclick = () => { $('end').classList.remove('on'); $('title').classList.add('on'); if (spec >= DAILY) { spec = 0; day = dayWas; } setDay(day); SND.tune('title'); };
function showLetter() { $('gogai').classList.remove('on'); const [a, b] = PL().letter; $('jbody').textContent = a; $('jwhy').textContent = b; $('jnote').textContent = inPl(day) === LASTP ? '就任式の会場は、まだ建っていません。' : ''; $('jto').src = `img/i_${['super', 'office', 'ryokan', 'airport', 'space', 'm5'][inPl(day)]}.webp`; $('jgo').textContent = PL().go; setTimeout(() => { if ($('jirei').classList.contains('on')) sfx.stamp(); }, 1050); $('jirei').classList.add('on'); $('jirei').scrollTop = 0; sfx.snare(); }
$('ggo').onclick = showLetter;
const GOGAI = [['コンビニ、更地に', '店員「ウホ」', 'コンビニ'], ['スーパーも更地に', '2軒目。店員「ウホ」', 'スーパー'], ['本社、ついに更地', '3棟目。部長「ウホ」', '本社ビル'], ['旅館、湯けむりに消える', '4棟目。番頭「ウホ」', '温泉旅館'], ['空港、空だけ残る', '5棟目。空港長「ウホ」', '空港'], ['宇宙から着陸', '6棟目。船長「ウホ」', '宇宙ステーション']];
function showNews() { // 翌朝の号外。写真は自分のプレイから
  const [a, b, c] = GOGAI[inPl(day)], cr = Object.entries(stats.cr || {}).filter(q => q[0] !== CRIME.wreck[0]).sort((p, q) => q[1] - p[1])[0], n = stats.n, ok = stats.ok; $('ghead').textContent = a; $('gsub').textContent = b;
  $('gtext').textContent = `きのう夕方、マンモス町の${c}が営業中に全壊した。けが人はいない。${ok ? `来店した${n}人のうち${ok}人は「注文はかなった」と話している` : '注文がかなった客は確認されていない'}。`; $('gtext2').textContent = `原因について${c}側は「主に『${cr ? cr[0] : '老朽化'}』だが、ほかにも全部ある」と説明した。店員にはこの日、${yen(pay)}の給料が支払われた。`;
  const q = $('gpic').getContext('2d'), I = (fin && fin.pic) || (best[0] && best[0].f[best[0].f.length >> 1]); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#777'; q.fillRect(0, 0, 600, 420); if (I) q.drawImage(I, 0, 20, 300, 210, 0, 0, 600, 420); q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, 600, 420); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#e8dcc0'; q.fillRect(0, 0, 600, 420); q.fillStyle = 'rgba(60,45,30,.16)'; for (let y = 0; y < 420; y += 5) for (let x = (y / 5 % 2) * 2.5; x < 600; x += 5) q.fillRect(x, y, 2, 2); q.globalCompositeOperation = 'source-over';
  if (inPl(day) === LASTP) loadImg('ending'); $('gogai').classList.add('on'); $('gogai').scrollTop = 0; sfx.paper(); setTimeout(() => { if ($('gogai').classList.contains('on')) sfx.slam(); }, calm ? 0 : 620);
}
// 本編のエンディング。スタッフロールのあとに一枚絵
const CAST = [['f_me', '原始人', '本人'], ['f_sara', '会社員', 'バナナを頼んだだけの人'], ['f_baba', 'おばあさん', '一番動じなかった人'], ['f_hai', '配達員', '荷物は無事ではない'], ['f_rock', 'ロッカー', '音が小さいと言った人'], ['f_riki', '力士', 'ドスコイ担当'], ['f_nin', '忍者', 'だいたい避けた人'], ['f_ali', '宇宙人', '地球を誤解して帰った'], ['f_gho', '幽霊', '通りすがり'], ['f_goto', '強盗', '被害者'], ['f_rob', 'ロボット', '電気代は店持ち'], ['f_ric', '大富豪', '金で解決しなかった人'], ['f_perm', '特売の人', '卵を14個'], ['f_ol', '社員', '有給は残り40日'], ['f_bucho', '部長', '髪は自前と主張'], ['f_tetsu', '徹夜の社員', 'まだ寝ていない'], ['f_sha', '社長', '元'], ['f_okami', '女将', '最後まで会釈した人'], ['f_yukata', '浴衣の客', '湯冷めした人'], ['f_saru', 'サル', '唯一くつろいだ客'], ['f_kicho', '機長', '一度も飛ばなかった人'], ['f_hoan', '保安検査員', '全部没収した人'], ['f_kanko', '観光客', 'まだ迷っている人'], ['f_sencho', '前の船長', '一番に脱出した人'], ['f_uchu', '宇宙飛行士', '訓練には無かった人'], ['f_hakase', '博士', '実験は全部成功した人'], ['neko', '野良猫', '迷ってはいない'], ['mam0', 'マンモス', '社名の由来ではない'], ['chick', 'ひよこ', '建物6棟を破壊']];
let endT = 0;
function showEnding() {
  const z = $('eroll'), el = (t0, c, s0) => { const e = document.createElement(t0); if (c) e.className = c; if (s0 !== undefined) e.textContent = s0; return e; }, img = n => { const i = el('img'); i.src = `img/${n}.webp`; i.alt = ''; return i; }, sec = s0 => z.append(el('h3', '', s0)); z.textContent = ''; loadImg('ending'); $('efin').classList.remove('on'); $('ending').classList.remove('fin');
  z.append(img('logo')); z.append(el('p', 'lead', '建物を6つ失い、社長になった。')); sec('出演'); const u = el('ul'); for (const [k, a, b] of CAST) { const li = el('li'); li.append(img(k), el('b', '', a), el('span', '', b)); u.append(li); } z.append(u);
  sec('建物'); for (const [k, a, b] of [['shop', 'コンビニ', '享年7日'], ['super', 'スーパー', '享年3日'], ['office', '本社ビル', '享年3日'], ['ryokan', '温泉旅館', '享年3日'], ['airport', '空港', '享年3日'], ['space', '宇宙ステーション', '享年3日']]) { const p = el('p', 'bld'); p.append(img('i_' + k), el('b', '', a), el('span', '', b)); z.append(p); }
  let B = PLACE.map(() => 0); try { B = B.map((_, i) => i).map(i => +localStorage.getItem('genshi-best' + (i || '')) || 0); } catch { } sec('あなたの記録'); [['コンビニの最高給料', yen(B[0])], ['スーパーの最高給料', yen(B[1])], ['オフィスの最高給料', yen(B[2])], ['温泉旅館の最高給料', yen(B[3])], ['空港の最高給料', yen(B[4])], ['宇宙の最高給料', yen(B[5])], ['やらかし図鑑', `${ZU.size}/${zTotal()}`], ['お題の肉', `${odSum()}/${OD.length * 3}`]].forEach(([a, b]) => { const p = el('p', 'rec'); p.append(el('span', '', a), el('b', '', b)); z.append(p); });
  sec('監督'); { const d = el('div', 'ten'); const c = el('canvas'), q = c.getContext('2d'); c.width = 460; c.height = 680; if (IMG.ten_0 && IMG.ten_0.width) { q.translate(230, 300); q.rotate(Math.PI); q.scale(2, 2); q.drawImage(IMG.ten_0, -115, -190, 230, 340); face(q, { who: 'ten', b: { angle: Math.PI, position: { x: 0, y: 0 } }, bob: 1, pat: 30 }, true); } d.append(c); z.append(d, el('b', '', '店長'), el('p', '', '最後まで逆さだった')); } z.append(el('p', 'note', 'この作品で壊れた物は、\nすべて本当に壊れました。')); z.append(el('p', 'note', '保険は、入っていませんでした。'));
  $('ending').classList.add('on'); z.parentNode.scrollTop = 0; SND.on(); SND.level(0); SND.tune('ending'); try { localStorage.setItem('genshi-end', '1'); } catch { } $('ebtn').hidden = false; clearTimeout(endT); z.style.animation = 'none'; const H0 = z.offsetHeight + z.parentNode.clientHeight; void z.offsetWidth; const sec0 = clamp(H0 / 78, 24, 62); z.style.animation = ''; z.style.setProperty('--d', sec0 + 's'); if (!calm) endT = setTimeout(endPic, sec0 * 1000 - 900);
}
function endPic() { clearTimeout(endT); if (!$('ending').classList.contains('on') || $('ending').classList.contains('fin')) return; $('ending').classList.add('fin'); $('efin').classList.add('on'); sfx.bless(); }
$('eskip').onclick = endPic; $('ebtn').onclick = showEnding; $('ehome').onclick = () => { clearTimeout(endT); $('ending').classList.remove('on'); $('efin').classList.remove('on'); $('title').classList.add('on'); SND.tune('title'); };
try { $('ebtn').hidden = !localStorage.getItem('genshi-end'); } catch { }
// タイトルのシフト表。先頭の絵が札の目玉、残りはその日の登場物
const DAYIC = [['bento', 'register', 'cola', 'copier'], ['kara', 'softc', 'bana', 'f_riki', 'neko'], ['niku', 'fan', 'f_nin', 'mam0'], ['ufo', 'f_ali', 'gacha', 'heli', 'neko'], ['mag', 'age', 'fry', 'f_gho'], ['kuji', 'atm', 'f_rob', 'f_ric', 'neko'], ['i_ruin', 'mam0', 'ufo', 'f_ric', 'neko'],
  ['tama', 'shoku', 'cart', 'f_perm'], ['tuna', 'yasai', 'robo', 'cart'], ['kusu', 'suika', 'mam0', 'cart', 'i_ruin'], ['tel', 'hanko', 'pc', 'f_bucho'], ['jihan', 'water', 'f_tetsu', 'f_nin'], ['kinko', 'kin', 'f_rob', 'f_sha', 'i_ruin'],
  ['yubune', 'onta', 'gyunyu', 'f_yukata'], ['takkyu', 'zen', 'tanuki', 'f_saru'], ['massage', 'makura', 'mam0', 'f_okami', 'i_ruin'],
  ['suit', 'panel', 'xray', 'f_kanko'], ['mokei', 'hanko', 'kinai', 'f_hoan'], ['engine', 'hiko', 'mam0', 'f_kicho', 'i_ruin'],
  ['sosa', 'pouch', 'helm', 'f_uchu'], ['ueki2', 'sanso', 'tape', 'f_hakase'], ['chikyu', 'antena', 'mam0', 'f_sencho', 'i_ruin']];
$('spb').onclick = () => { const n = odSum(), can = SPEC.filter(q => n >= q[0]).length; if (can < 2) { sfx.pop(); $('dadd').textContent = `お題で肉を集めると、${SPEC[1][1]}ができる`; return; } spec = (spec + 1) % can; sfx.pop(); setDay(day); };
$('odb').onclick = () => { $('odl').classList.contains('on') ? $('odl').classList.remove('on') : odCard(4.5); };
const CATCH = ['やり方は全部まちがい。結果だけ合っている。', 'カートは乗り物ではない。らしい。', 'ハンコは押すものではない。叩くもの。', '湯かげんは見ていない。湯かさだけ。', '荷物は届ける。どこかへは。', '重力は、あとで付けます。'];
let REC = {}; try { REC = JSON.parse(localStorage.getItem('genshi-days')) || {}; } catch { }
function saveDay(d, p) { REC[d] = Math.max(REC[d] || 0, Math.round(p)); try { localStorage.setItem('genshi-days', JSON.stringify(REC)); } catch { } }
const medal = (d, p) => { const R = RANK[inPl(d)], i = R.length - 1 - [...R].reverse().findIndex(q => p >= q[0]); return [`i_m${i + 1}`, R[i][1].replace(/に(昇進|就任)$/, '')]; };
const mkEl = (tag, cls, s) => { const e = document.createElement(tag); if (cls) e.className = cls; if (s !== undefined) e.textContent = s; return e; }, mkImg = (n, cls) => { const i = mkEl('img', cls); i.src = `img/${n}.webp`; i.alt = ''; i.draggable = false; return i; };
function drawShift() { // 職場のふだ、日の札、その日の詳細を作り直す
  const p = inPl(day), foc = document.activeElement && document.activeElement.closest('#days'); [...$('places').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === p); const D = DAYS.map((_, j) => j).filter(j => inPl(j) === i), n = D.filter(j => j in REC).length; b.lastChild.textContent = `${n}/${D.length}`; b.classList.toggle('full', n === D.length); });
  const box = $('days'); box.textContent = ''; box.className = `n${DAYS.filter((_, i) => inPl(i) === p).length}`; const nx = DAYS.findIndex((_, i) => inPl(i) === p && !(i in REC));
  DAYS.forEach((D, i) => { if (inPl(i) !== p) return; const b = mkEl('button', (D.last ? 'last ' : '') + (i in REC ? 'done ' : '') + (i === nx ? 'nx' : '')); b.append(mkImg(DAYIC[i][0], 'pic'), mkEl('b', '', dayNo(i)), mkEl('span', '', D.n)); if (i in REC) b.append(mkImg(medal(i, REC[i])[0], 'md')); b.setAttribute('aria-label', `${dayNo(i)}日目 ${D.n}${i in REC ? '、出勤ずみ' : ''}`); b.setAttribute('aria-pressed', i === day); b.onclick = () => pickDay(i); box.append(b); });
  if (!p) box.append(mkEl('i', 'off', '休みなし')); if (foc) box.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  $('dlic').textContent = ''; for (const k of DAYIC[day]) $('dlic').append(mkImg(k)); const r = $('dlrec'), ok = day in REC; r.textContent = ''; r.className = ok ? 'ok' : ''; if (ok) { const [m, s] = medal(day, REC[day]); const q = mkEl('div'); q.append(mkEl('span', '', s), mkEl('b', '', yen(REC[day]))); r.append(mkImg(m), q); } else r.append(mkEl('span', '', day === nx && nx !== DAYS.findIndex((_, i) => inPl(i) === p) ? '次の出勤日' : '未出勤'));
  { const z = $('dlo'), n = odSum(), nx = [0, 1, 2].find(i => !odHas(day, i)), s = $('spb'), can = SPEC.filter(q => n >= q[0]).length; if (spec >= can) spec = 0; z.textContent = ''; for (let i = 0; i < 3; i++) z.append(odMeat(odHas(day, i))); z.append(mkEl('span', '', nx === undefined ? 'お題はぜんぶ達成' : odText(day, nx))); const u = SPEC[can]; s.textContent = ''; s.append(mkImg('meat'), mkEl('b', '', `${n}/${OD.length * 3}`), mkEl('span', '', can > 1 ? spec ? SPEC[spec][1] : '特別勤務' : `あと${u[0] - n}`)); s.classList.toggle('sel', !!spec); s.setAttribute('aria-label', can > 1 ? `特別勤務を選ぶ。今は${SPEC[spec][1]}` : `肉${n}個。あと${u[0] - n}個で特別勤務`); if (spec) $('dadd').textContent = SPEC[spec][2] + '。記録には残らない'; }
  $('dl').classList.toggle('last', !!D0().last); $('title').classList.toggle('new', !learned()); $('catch').textContent = CATCH[p];
}
function pickDay(i) { const ch = inPl(i) !== inPl(day), same = i === day; setDay(i); if (ch) { sfx.shut(); if (!calm) $('sht').animate([{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'translateY(-102%)' }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }); } else sfx.pop(); if (!calm && !same) $('dl').animate([{ transform: 'translateY(-10px) rotate(-1.5deg)' }, { transform: 'translateY(2px) rotate(.4deg)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); setTimeout(() => flyOut(5), ch ? 330 : 0); }
function flyOut(n, x = 50, y = 58) { // その日の品が原始人の後ろから飛び出す
  const z = $('fly'); if (calm || z.childElementCount > 24 || !$('title').classList.contains('on')) return; const H0 = z.clientHeight, W0 = z.clientWidth, L = DAYIC[day]; for (let i = 0; i < n; i++) { const e = mkImg(L[i % L.length]), dx = rnd(.16, .46) * W0 * (i % 2 ? 1 : -1), up = -rnd(.28, .5) * H0, r = rnd(-200, 200); e.style.left = x + '%'; e.style.top = y + '%'; z.append(e);
    e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', easing: 'cubic-bezier(.1,.6,.4,1)' }, { transform: `translate(-50%,-50%) translate(${dx * .6}px,${up}px) rotate(${r * .5}deg) scale(1)`, offset: .4, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(-50%,-50%) translate(${dx * 1.2}px,${H0 * .75}px) rotate(${r}deg) scale(1)` }], { duration: rnd(1000, 1350), delay: i * 35, fill: 'both' }).onfinish = () => e.remove(); }
}
let poke = 0, logoN = 0, logoT = 0;
$('key').onclick = e => { // 表紙を押すと原始人が反応する
  if (e.target.closest('h1')) return; const k = $('key').getBoundingClientRect(), x = (e.clientX - k.left) / k.width * 100, y = (e.clientY - k.top) / k.height * 100; poke++; const w = mkEl('b', 'say', poke % 10 === 0 ? 'ウホオオオッ！' : ['ウホ', '？', 'うほ…', 'ウホッ', '……', 'まだ？'][(poke - 1) % 6]); w.style.left = clamp(x, 18, 82) + '%'; w.style.top = clamp(y, 30, 80) + '%'; $('fly').append(w); setTimeout(() => w.remove(), 800); sfx.bonk(); if (poke % 10 === 0) sfx.roar();
  if (!calm) { w.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-70%) scale(1.15)', offset: .2 }, { transform: 'translate(-50%,-90%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-120%)', opacity: 0 }], { duration: 800, fill: 'both' }); $('tart').animate([{ scale: '1' }, { scale: '1.035 .955' }, { scale: '.985 1.025' }, { scale: '1' }], { duration: 300 }); flyOut(poke % 10 ? 3 : 14, clamp(x, 25, 75), clamp(y, 45, 75)); }
};
document.querySelector('#title h1').onclick = () => { // 題字を押すと、看板のように傾き、3回目で落ちる
  if (logoT > performance.now()) return; const e = document.querySelector('#title h1 img'); logoN++; if (calm) { sfx.clang(); return; } if (logoN % 3) { sfx.clang(); logoT = performance.now() + 420; const a = logoN % 3 * 5; e.animate([{ transform: `rotate(${a - 5}deg)` }, { transform: `rotate(${a + 7}deg)` }, { transform: `rotate(${a - 3}deg)` }, { transform: `rotate(${a}deg)` }], { duration: 420, fill: 'forwards' }); return; }
  sfx.fall(); logoT = performance.now() + 2100; const z = $('key').clientHeight; e.animate([{ transform: 'rotate(10deg)', easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: `translateY(${z}px) rotate(48deg)`, offset: .3 }, { transform: `translateY(${z}px) rotate(48deg)`, offset: .6 }, { transform: `translateY(${-z * .7}px)`, offset: .601, easing: 'cubic-bezier(.5,0,1,.7)' }, { transform: 'translateY(8px) scale(1.05,.9)', offset: .86 }, { transform: 'none' }], { duration: 1900, fill: 'forwards' }); setTimeout(() => { sfx.slam(); flyOut(4); }, 560); setTimeout(() => sfx.stamp(), 1600);
};
$('key').onpointermove = e => { if (calm || e.pointerType !== 'mouse') return; const k = $('key').getBoundingClientRect(); $('tart').style.translate = `${((e.clientX - k.left) / k.width - .5) * -14}px ${((e.clientY - k.top) / k.height - .5) * -8}px`; };
addEventListener('keydown', e => { // 左右で日、上下で職場を選ぶ
  if (!$('title').classList.contains('on') || document.querySelector('.ov.on:not(#title)')) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], v = { ArrowUp: -1, ArrowDown: 1 }[e.key], n = DAYS.length; if (d) { e.preventDefault(); pickDay((day + d + n) % n); } else if (v) { e.preventDefault(); const p = (inPl(day) + v + PLACE.length) % PLACE.length; pickDay(DAYS.findIndex((_, i) => inPl(i) === p)); }
});
function punch0() { // 出勤。タイムカードが切られて、表紙が上がる
  const T = $('title'); if (calm) return; sfx.stamp(); const c = mkEl('i', 'card', '出勤'); T.append(c); T.classList.add('bye'); setTimeout(() => { T.classList.remove('bye'); c.remove(); }, 480);
}
const zTotal = () => Object.keys(CRIME).length + Object.keys(ORDER).length;
function startLabel() { dailyBtn(); enBtn(); shopBtn(); const p = inPl(day), ok = sets[0] && sets[0].ok && sets[p] && sets[p].ok && booted; $('start').disabled = !ok; $('start').textContent = ok ? '出勤する' : `準備中 ${Math.floor((prog[0] + (p ? prog[p] : 0)) / (FILES[0].length + (p ? FILES[p].length : 0)) * 99)}%`; }
function setDay(d) {
  day = clamp(d | 0, 0, DAYS.length - 1); const p = inPl(day); drawShift();
  { const u = `img/title_${PL().bg}.webp`; if ($('tart').getAttribute('src') !== u) $('tart').src = u; } $('dname').textContent = `${dayNo(day)}日目「${D0().n}」`; $('dadd').textContent = D0().add + (!day && !learned() ? '。練習つき' : ''); $('zbtn2').textContent = `やらかし図鑑 ${ZU.size}/${zTotal()}`; $('zbtn').textContent = ''; $('zbtn').append(mkEl('i', '', 'やらかし'), '図鑑', mkEl('u', '', ` ${ZU.size}/${zTotal()}`)); if (booted) { loadSet(p); reset(); size(); } startLabel();
}
const ZRANK = [[0, '見習い調査員'], [.15, '調査員'], [.4, '主任調査員'], [.7, 'やらかし専門家'], [1, 'やらかし博士']];
let zPg = 0, zRows = [], zAt = 0;
const zChap = () => { const cs = Object.keys(CRIME), at = ZSEC.map(s => cs.indexOf(s[0])); return [...ZSEC.map(([, name, ic], q) => [name, ic, cs.slice(at[q], at[q + 1]).map(k => 'c:' + k)]), ['かなえた注文', 'i_money', Object.keys(ORDER).map(k => 'o:' + k)]]; };
const zHint = k => k[0] === 'c' ? CRIME[k.slice(2)][2] : `「${ORDER[k.slice(2)].s.replace('\n', '')}」`;
function showZ(pg) { // pg: 章の番号。-1は今日の新発見
  const all = zTotal(), q = ZU.size / all; $('ztitle').textContent = 'やらかし図鑑'; $('zcnt').textContent = `${ZU.size}/${all}`; $('zrank').textContent = [...ZRANK].reverse().find(r => q >= r[0])[1]; $('zbar').style.setProperty('--p', q); zPage(typeof pg === 'number' ? pg : zPg < 0 ? 0 : zPg); $('zukan').classList.add('on'); $('zukan').scrollTop = 0;
}
function zPage(pg) {
  const C = zChap(), z = $('zlist'), tb = $('ztabs'), nw = found && found.length ? found : 0; if (pg < 0 && !nw) pg = 0; zPg = pg; tb.textContent = ''; z.textContent = '';
  const tab = (i, name, ic, n, m) => { const b = mkEl('button', n === m && i >= 0 ? 'full' : ''); b.append(mkImg(ic), mkEl('span', '', name), mkEl('small', '', i < 0 ? n : `${n}/${m}`)); b.setAttribute('aria-label', `${name} ${n}`); b.setAttribute('aria-pressed', i === pg); b.onclick = () => { zPage(i); $('zukan').scrollTop = 0; sfx.paper(); }; tb.append(b); };
  if (nw) tab(-1, '今日の新発見', 'i_cam', nw.length, 0); C.forEach(([n, ic, ks], i) => tab(i, n, ic, ks.filter(k => ZU.has(k)).length, ks.length)); tb.className = nw ? 'nw' : '';
  const [name, ic, ks] = pg < 0 ? ['今日の新発見', 'i_cam', nw] : C[pg], n = ks.filter(k => ZU.has(k)).length, full = pg >= 0 && n === ks.length, hd = mkEl('h3', full ? 'full' : ''), m = mkEl('i', 'bar'); m.style.setProperty('--p', n / ks.length); hd.append(mkImg(ic), mkEl('span', '', name), mkEl('b', '', pg < 0 ? `${n}件` : `${n}/${ks.length}`), m); if (full) hd.append(mkEl('em', '', '制覇')); z.append(hd);
  const u = mkEl('ul'); zRows = ks; ks.forEach((k, i) => { const ok = ZU.has(k), v = k[0] === 'c' ? CRIME[k.slice(2)][1] : 0, li = mkEl('li', ok ? v >= 5 ? 'ok big' : 'ok' : ''), b = mkEl('button'), d = mkEl('div', 'tx'); d.append(mkEl('b', '', ok ? zName(k) : '？？？'), mkEl('span', '', ok && v ? `ひどさ +${v}` : zHint(k))); b.append(zImg(k), d); if (!calm) b.style.animationDelay = Math.min(i, 14) * 22 + 'ms'; b.onclick = () => zOpen(i); li.append(b); if (ok && nw && nw.includes(k) && pg >= 0) li.append(mkEl('u', '', 'NEW')); u.append(li); }); z.append(u);
  if (pg >= 0) { const nv = mkEl('div', 'nv'), go = (i, s) => { const b = mkEl('button', 'sub', s); b.onclick = () => { zPage(i); $('zukan').scrollTop = 0; sfx.paper(); }; nv.append(b); }; if (pg > 0) go(pg - 1, `← ${C[pg - 1][0]}`); if (pg < C.length - 1) go(pg + 1, `${C[pg + 1][0]} →`); z.append(nv); }
}
function zOpen(i, d) { // 1件のカード。左右でめくれる
  zAt = (i + zRows.length) % zRows.length; const k = zRows[zAt], ok = ZU.has(k), c = k[0] === 'c' ? CRIME[k.slice(2)] : 0, x = $('zc'), v = c ? c[1] : 0; x.className = ok ? v >= 5 ? 'ok big' : 'ok' : ''; $('zcpic').textContent = ''; $('zcpic').append(zImg(k)); $('zcno').textContent = `No.${1 + [...Object.keys(CRIME).map(q => 'c:' + q), ...Object.keys(ORDER).map(q => 'o:' + q)].indexOf(k)}`; $('zcname').textContent = ok ? zName(k) : '？？？';
  const s = $('zcst'); s.textContent = ''; s.hidden = !c || !ok; if (c && ok) { s.append(mkEl('span', '', 'ひどさ')); for (let j = 0; j < Math.max(v, 5); j++) s.append(mkEl('i', j < v ? 'on' : '')); s.append(mkEl('b', '', '+' + v)); }
  $('zcvoice').textContent = !ok ? 'まだ誰も目撃していない。' : c ? ZVOICE[k.slice(2)] : `客「${ORDER[k.slice(2)].s.replace('\n', '')}」`; $('zchow').textContent = c ? c[2] : ok ? `結果、${zName(k)}` : 'この注文をかなえる'; $('zchl').textContent = c ? ok ? 'やり方' : '手がかり' : ok ? '報告' : '手がかり'; $('zcn').textContent = ok ? ZC[k] ? `これまで ${ZC[k]}回` : 'これまで 1回以上' : ''; $('zcard').classList.add('on');
  if (!calm) x.animate(d ? [{ transform: `translateX(${d * 90}px) rotate(${d * 5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(.7) rotate(-4deg)', opacity: 0 }, { transform: 'scale(1.04) rotate(1deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: d ? 170 : 240, easing: 'ease-out' }); if (d !== undefined) sfx.paper(); $('zcx').focus({ preventScroll: true });
}
const zShut = () => { $('zcard').classList.remove('on'); const e = $('zlist').querySelectorAll('li button')[zAt]; if (e) e.focus(); };
$('zcx').onclick = zShut; $('zcard').onclick = e => { if (e.target === $('zcard')) zShut(); }; $('zcp').onclick = () => zOpen(zAt - 1, -1); $('zcq').onclick = () => zOpen(zAt + 1, 1);
addEventListener('keydown', e => { if (!$('zukan').classList.contains('on')) return; const o = $('zcard').classList.contains('on'); if (e.key === 'Escape') o ? zShut() : $('zukan').classList.remove('on'); else if (o && e.key === 'ArrowLeft') zOpen(zAt - 1, -1); else if (o && e.key === 'ArrowRight') zOpen(zAt + 1, 1); });
// 遊び方。ゲーム中に開いている間は時間を止める
const HOW = {
  verbs: { hit: '機械の中身が客へ飛ぶ。3回で爆発', bite: '機械が暴走する。食べ物なら食べる', toss: '押してつかみ、もう一度押した所へ', rub: '温める。弁当は2回で燃える', roar: '前にいる客も商品も吹き飛ばす', wear: '9秒かぶる。物によって力が出る' },
  pay: [['i_boom', '先にやらかす', '注文がかなうまでに起きた騒ぎが「ひどさ」。多いほど高給料'], ['i_star', '大惨事ボーナス', 'ひどさ×15で1.2倍、×30で1.5倍、×50で2倍'], ['i_money', '怒らせずに続ける', '1人続くごとに+5%。最大+50%'], ['i_rain', '雨乞い', 'やらかすと右のボタンがたまる。満タンで店内に嵐'], ['i_fire', '連鎖', '間を空けずにやらかすと伸びる。8連鎖からボーナス。伸びるほど時間が短くなる'], ['meat', '今日のお題', '1日3つ。達成すると肉がもらえる。貯まると特別勤務ができる']],
  place: [['i_shop', 'コンビニ', '客は1人ずつ。それぞれの注文をかなえる'], ['i_super', 'スーパー', '行列で来る。ひどさは最後の客までたまる。ボーナスは×20、×45、×80から。全員かなえると、くす玉が割れて+20%'], ['i_office', 'オフィス', 'ひどさの代わりに株価。手を止めると下がる。高いうちにかなえる。大暴落の間は、やらかしが2倍'], ['i_ryokan', '温泉旅館', '叩くほど湯がたまり、物が浮く。湯が深いほど高給料、満タンで2倍。あふれると全部流れて、湯は空になる'], ['i_airport', '空港', '叩くほどベルトが速くなり、物も客も一周する。速いほど高給料、最高2倍。限界を超えると暴走して止まる'], ['i_space', '宇宙ステーション', '機械を叩くと重力が切れ、もう一度叩くと全部落ちる。長く浮かせるほど高給料、最高2倍。壁の穴は、大きい物か客でふさぐ']],
  ctl: [['i_hit', '叩く向き', '機械の中身は客のほうへ飛ぶ。端を押すと反対へ'], ['i_toss', '狙って投げる', 'つかんだ後、押したまま動かすと軌道が見える。離すと投げる'], ['i_clock', '先に押す', '動いている間に押した分も、1つだけ覚えている']]
};
function showHow() {
  const z = $('hlist'), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; }, img = n => { const i = el('img'); i.src = `img/${n}.webp`; i.alt = ''; return i; }; z.textContent = '';
  const sec = (name, cls, rows) => { z.append(el('h3', '', name)); const u = el('ul', cls); for (const [ic, a, b, k] of rows) { const li = el('li'), d = el('div'); d.append(el('b', '', a), el('span', '', b)); li.append(img(ic), d); if (k) li.append(el('kbd', '', k)); u.append(li); } z.append(u); };
  sec('まずはこれだけ', 'flow', [['f_baba', '注文を聞く', '吹き出しに出る'], ['i_hit', '技を選ぶ', '画面の下の6つ'], ['microwave', '物か客を押す', '原始人が動く'], ['i_money', 'かなえば給料', 'やり方は問わない']]);
  sec('6つの技', 'vb', Object.entries(HOW.verbs).map(([k, s], i) => ['i_' + k, VERB[k], s, i + 1])); sec('給料の増やし方', '', HOW.pay); sec('職場のちがい', 'three', HOW.place); sec('うまくなるコツ', 'three', HOW.ctl);
  z.append(el('p', 'keys', 'キーボードでは、数字の1〜6で技、9で雨乞い。')); $('hagain').hidden = run; $('hclose').textContent = run ? 'つづける' : '閉じる'; aim = null; $('help').classList.add('on'); $('help').scrollTop = 0; $('hclose').focus({ preventScroll: true });
}
const hideHow = () => $('help').classList.remove('on'), helpOn = () => $('help').classList.contains('on');
$('hbtn').onclick = $('hbtn2').onclick = showHow; $('hclose').onclick = hideHow; $('cskip').onclick = () => lesEnd(1);
$('shopb').onclick = shopOpen; $('shx').onclick = shopShut; addEventListener('keydown', e => { if (e.key === 'Escape' && $('shop').classList.contains('on')) shopShut(); }); wearLoad();
$('endless').onclick = () => { sfx.stamp(); enGo(); };
$('daily').onclick = () => { sfx.stamp(); dailyGo(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('title').classList.contains('on')) dailyBtn(); }); // 日付が変わっていたら出し直す
$('hagain').onclick = () => { if (!sets[0] || !sets[0].ok) return; try { localStorage.removeItem('genshi-tut'); } catch { } hideHow(); setDay(0); begin(); };
PLACE.forEach((q, i) => { const b = document.createElement('button'); b.innerHTML = `<img src="img/i_${TUNE[i]}.webp" alt="">`; b.append(mkEl('span', '', q.tab || q.n), document.createElement('small')); b.setAttribute('aria-label', q.n); b.onclick = () => { if (inPl(day) !== i) { const L = DAYS.map((_, j) => j).filter(j => inPl(j) === i); pickDay(L.find(j => !(j in REC)) ?? L[0]); } }; $('places').append(b); });
for (const q of PLACE) { const i = new Image(); i.src = `img/title_${q.bg}.webp`; } // 切りかえ用に先読み
$('zbtn').onclick = () => showZ(0); $('zbtn2').onclick = $('enew').onclick = () => showZ(found && found.length ? -1 : 0); $('zclose').onclick = () => $('zukan').classList.remove('on'); try { setDay(+localStorage.getItem('genshi-day') || 0); } catch { setDay(0); } addEventListener('resize', size); new ResizeObserver(size).observe($('stage'));

let last = 0, acc = 0, slowCd = 0;
function tick(dt) { // dt 秒だけ進める
  slowCd -= dt;
  if (freeze > 0) freeze -= dt; else { if (slow > 0) slow -= dt; acc += dt * (slow > 0 ? .35 : 1); let n = 0; while (acc >= 1 / 60 && n++ < 4) { step(1 / 60); acc -= 1 / 60; } if (n >= 4) acc = 0; }
  if (ban && (ban.t += dt) > .95 && !ban.c) ban = null; shake *= .86; if (shake < .4) shake = 0; flash = Math.max(0, flash - dt * 2.5); sounds(); record(dt);
}
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!window.__stop) { if (eng && !helpOn() && !($('title').classList.contains('on'))) { if ($('end').classList.contains('on')) playCam(dt); else { tick(dt); draw(); } } } requestAnimationFrame(frame); }
// キャンバスの文字は、使う字を先に読み込まないと書体がそろわない
const TEXT = [...new Set(['まあまあ、お茶でもだけならフワッズシーーンドスンベリッペタッスポッギュムッアッただいまニョキッガブッガシッモシモシウホ？ピポパ差し入れチーズではない回目ドスーーン浮き重すぎ発射消灯ゴゴゴゴ重力は不安定壁に寄るな本日帰還船内放送隕石が当たります窓が1つ増えました穴はテープで直しました重力を戻しすぎました', 'ベルト暴走中逆回転没収ピンポーンプシュー出発到着キーーーンガガガガガ0123456789kgモゴモゴお預かりします空港長は新人乗り遅れ注意全便欠航中館内放送飛行機が通りますベルトが限界です。つかまってください安全装置が働きました。いま', '二番もお願い開館閉館湯かさ給料倍排水中足腰肩満一番風呂は誰卓球大会会場大宴会場入口館内放送床から湯が出ます仕様栓抜けました流れてくださいお返しスポンやったな？ブルブルフカふかホゲ〜♪球ウキーッ女将', '終わらない勤務模様替え！人さばいたクビまであと回店長の機嫌が直った怒らせる今のは見なかった次だよ？', ...TWIST.flat(), '今日の勤務第回「・」', 'ひどいほど、給料が上がる。', SITE, ...Object.values(CRIME).map(c => c[0]), ...Object.values(DEF).map(d => d.n), ...Object.values(ORDER).flatMap(o => [o.s, o.ok]), ...Object.values(VERB), ...MGR, ...Object.values(DAYS).map(d => d.n), ...Object.values(CNAME), ...Object.values(NEWS).flat(), ...Object.values(EVN), ...POST.flat().join(''), ...OMEN.flat().join(''), ...Object.values(FINSAY), ...CAMP.flat(), '連鎖いい流れ止まらない誰か止めて災害伝説ボーナスお題達成！かせぐ勤務', ...OD.map(q => q[3]), 'ピシッメリッミシミシグラッ壁が抜けた天井も最終日！……立ってる肉、いい匂い明日来ますレシートください星がきれい店内放送換気よくなりました本日より露天営業です', 'くじ特賞またハズレゴロゴロフシャーッニャちょいまた来ました今日は何が飛ぶの？前回燃え傘、返しに0を1つ多く押したあと倍給料！店内放送発注が多かったです猫いま触ると損', '組目特売全員で次こそ速報社員が「」。株価理由は不明回復暴落ストップ高大入り感謝目標六十残業ゼロの日決算Ｖ', '野生解放雨乞いウホオオオッヒィッスポッパオーン部長（自称）社長お、おはようございます…草その絵、買います！これ私？マンモス手形をつける描く肩車で景色は見えた大声', '特売！人の行列をさばいたその服どこのスポンッヒヤッモサモサするかたいピカピカあたたかい米ポンッ契約します承認危険送信中ミシッハックション建物の根性▲▼円株価…見たな？摩擦で投げたから食べられた燃えたポン菓子になった再起動しなかった', 'ドロンプシュースカボヨピヨ♪！ハズレ小銭アタリドスコイウホえ、それも？力士忍者宇宙人幽霊ロボット大富豪個ドドドブツグラ初抱えられて髪は乾いた目覚めすぎた皮を知充電されショートで札出', '開閉店始終業おつかれさまでした日目「」0123456789+×…？Z注文達成！店長が補充売上を持っていかれたもういいですドガッゲシッドスンッゴンッガブッゲフッチーン待ちほかほか溶けてきたキラーン使用中うほ客強盗をまだ冷たい炭じゃないか防犯カメラ番ひどさ何も映っていなかった温かい燃えてるけど紙は来焦げ体まった花火届コーラ浴び成功'].join(''))].join('');
const fontsReady = Promise.race([Promise.all([`400 40px "Dela Gothic One"`, `800 35px "M PLUS Rounded 1c"`].map(q => document.fonts.load(q, TEXT))).catch(() => 0), new Promise(r => setTimeout(r, 4000))]);
loadImg('i_ruin'); loadSet(0); loadSet(inPl(day)); Promise.all([sets[0], sets[inPl(day)], fontsReady]).then(() => { for (const n of ['p_thigh', 'p_shin', 'p_arm']) { vr(n, 'dark'); vr(n, 'ink'); } booted = 1; reset(); size(); startLabel(); requestAnimationFrame(frame); loadSet(1).then(() => loadSet(2)).then(() => loadSet(3)).then(() => loadSet(4)).then(() => loadSet(5)); });
window.__g = { get zg() { return zg; }, ucToggle, ucHole, ucSeal, get kb() { return kb; }, kuAdd, kuLoop, get yu() { return yu; }, yuAdd, yuFlood, YUMAX, get WAL() { return WAL; }, got,  get en() { return en; }, set en1(v) { Object.assign(en, v); },  makeToday, dailyGo, get daily() { return { today, DL, spec, evs, HOME, day }; },  win(c) { on(c, () => done()); }, get les() { return les; }, sfx, MOOD, EMO, face, drawCust, drawMe, spawnCust: makeCust, set cut(v) { cut = v; }, set mgr(v) { mgr = v; }, tick, draw, tap, order, begin, setVerb, end, setDay, showNews, showEnding, endPic, startCamp, collapse, startEv, spawn, crime, startFin, loadSet, sets, ORDER, rain() { setWild(60); rainDance(); }, boom, burst, strike, get s() { return { fxs, pops, objs, me, cust, hid, pay, clock, t, run, parts, stats, best, custN, queue, ev, ZU, rockets, line, fin, wave, storm, wild, verb }; }, set wave0(v) { DAYS[day].waves[0] = v; }, force(id) { queue[custN] = id; } };
}
