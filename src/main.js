// =============================================================
//  main.js — 그림 방 클릭형 방탈출
//  방 그림 조사 · 가방 · 아이템 쓰기 · 퀴즈 자물쇠 · 순서 퍼즐
//  요정 힌트 · 꾸미기 · 오프닝 · 엔딩 · 저장
// =============================================================
import { ROOMS, JOKE_TOTAL } from './rooms.js?v=27';
import { TREASURES, TREASURE_PER, TREASURE_ON } from './treasures.js?v=27';
import { QUESTIONS, QUIZ_SETTINGS } from './questions.js?v=40';
import { HATS, CAPES } from './costume.js?v=27';
import { Avatar } from './avatar.js?v=27';
import { Sound, Music } from './sound.js?v=27';
import { Net, ONLINE, BAN, D5 } from './net.js?v=39';
const MATE=(()=>{try{if(window.parent!==window&&parent.location.origin===location.origin&&parent.MATE_BRIDGE&&parent.MATE_BRIDGE.who())return parent.MATE_BRIDGE;}catch(e){}return null;})();
var MATE_T=(()=>{try{const B=window.parent!==window&&parent.location.origin===location.origin&&parent.MATE_BRIDGE;if(B&&B.teacher&&B.teacher())return B;}catch(e){}return null;})();   // 12/20 메이트 선생님: 선생님 로그인으로 바로, 처음 한 번 넣은 비밀번호는 이 컴퓨터의 메이트가 기억
const MUSIC_KEYS = ['title', 'v1', 'v2', 'v3', 'v4', 'v5', 'boss', 'ending'];

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEBUG = /[?&]debug\b/.test(location.search) && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
if (DEBUG) document.body.classList.add('debug');

/* =============================================================
   화면 크기
   ============================================================= */
const stage = $('stage');
function scaleK() { return Math.min(window.innerWidth / 1280, window.innerHeight / 720) || 1; }
function resize() {
  stage.style.transform = `translate(-50%, -50%) scale(${scaleK()})`;
  fxResize();
}
window.addEventListener('resize', resize);

/* =============================================================
   반짝이 · 꽃가루 (2D)
   ============================================================= */
const fxc = $('fxAll');
const fx2 = fxc.getContext('2d');
const parts = [];
const CONF = ['#ff5d73', '#ff9f43', '#ffd93d', '#6bd96b', '#4fc3ff', '#b36bff', '#ffffff'];
function fxResize() {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  fxc.width = window.innerWidth * d;
  fxc.height = window.innerHeight * d;
  fxc.style.width = window.innerWidth + 'px';
  fxc.style.height = window.innerHeight + 'px';
  fx2.setTransform(d, 0, 0, d, 0, 0);
}
function sparkle(x, y, n = 10, colors = ['#fff3a0', '#ffffff', '#ffd84d'], speed = 160) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = speed * (0.3 + Math.random() * 0.7);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, g: 120, life: 0.7 + Math.random() * 0.4, max: 1.1, c: colors[i % colors.length], r: 2 + Math.random() * 3, star: true });
  }
}
function confetti(n = 120) {
  const w = window.innerWidth;
  for (let i = 0; i < n; i++) {
    parts.push({ x: Math.random() * w, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 160, g: 60, life: 3 + Math.random(), max: 4, c: CONF[i % CONF.length], r: 4 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 });
  }
}
function fxUpdate(dt) {
  fx2.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    fx2.globalAlpha = Math.min(1, p.life / 0.4);
    fx2.fillStyle = p.c;
    if (p.star) {
      fx2.beginPath();
      fx2.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fx2.fill();
    } else {
      p.rot += p.vr * dt;
      fx2.save();
      fx2.translate(p.x, p.y);
      fx2.rotate(p.rot);
      fx2.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
      fx2.restore();
    }
  }
  fx2.globalAlpha = 1;
}
function centerOf(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

/* =============================================================
   게임 상태 · 저장
   ============================================================= */
const SAVE_KEY = 'dream5-escape-room-v1' + (BAN.home ? '' : ':' + BAN.key);   // 다른 학교는 이 기기 저장도 따로
// 이야기 부: 방 번호 범위 · 오프닝 · 마지막 장면 · 엔딩 글 · 서버 최고 기록 칸
const NV = 20; // 마을 칸 (4부까지)
const PARTS = [
  { n: 1, from: 0, to: 4, open: 'opening', fin: 'final', title: '5마을 탈출왕', line: '번쩍! 6교시 종소리에 잠이 깼다.', bg: 'assets/story/t5b.jpg', bk: 'b' },
  { n: 2, from: 5, to: 9, open: 'opening2', fin: 'final2', title: '뒤죽박죽 탈출왕', line: '뒤죽박죽 꿈나라가 제자리를 찾았다!', bg: 'assets/story/f2b.jpg', bk: 'b2' },
];
const BKEYS = ['b', 'b2', 'b3', 'b4'];
const partOf = (ri) => PARTS.find((p) => ri >= p.from && ri <= p.to) || PARTS[PARTS.length - 1];
const zeros = () => Array(NV).fill(0);
const fit = (a) => { const z = zeros(); (Array.isArray(a) ? a : []).slice(0, NV).forEach((v, i) => { z[i] = v | 0; }); return z; };
const SEAL_KEY = 'dream5-escape-seals' + (BAN.home ? '' : ':' + BAN.key);
const game = {
  state: 'title', room: 0,
  keys: Array(20).fill(0), stars: Array(20).fill(0), wrong: 0, time: 0,
  hatsOpen: 0, hat: null, cape: null,
  seals: Array(20).fill(0), // 마을별 도장 (1 시간 안 · 2 안 틀림 · 4 황금 별) — 가장 좋았던 것
  jokes: [],              // 찾은 숨은 장난
  treasures: [],          // 찾은 숨은 보물 (마을id:번호)
  combo: 0, bestCombo: 0, flash: 0,
  rs: null, // 지금 방의 상태
};
function freshRoomState() {
  return { flags: new Set(), once: new Set(), got: new Set(), bag: [], quiz: {}, view: 0, sel: null, boss: 0, fun: {}, t0: game.time, w0: game.wrong };
}
// 마을 안에서 한 일(가방·스위치·쪽지 등)도 같이 저장 → 새로고침해도 그 자리에서 이어 함
function packRS(rs) {
  if (!rs || rs.escaped || !(game.state === 'play' || game.state === 'popup')) return null;
  return {
    room: game.room, flags: [...rs.flags], once: [...rs.once], got: [...rs.got], bag: rs.bag.slice(), quiz: rs.quiz,
    view: rs.view, boss: rs.boss, fun: rs.fun, cool: rs.cool || {}, t0: rs.t0, w0: rs.w0,
  };
}
function unpackRS(o) {
  const rs = freshRoomState();
  rs.flags = new Set(o.flags || []); rs.once = new Set(o.once || []); rs.got = new Set(o.got || []);
  rs.bag = Array.isArray(o.bag) ? o.bag.filter((k) => room().items[k]) : [];
  rs.quiz = o.quiz || {}; rs.view = o.view | 0; rs.boss = o.boss | 0; rs.fun = o.fun || {}; rs.cool = o.cool || {};
  rs.t0 = o.t0 || 0; rs.w0 = o.w0 | 0;
  if (!views()[rs.view] || (rs.view && !canEnterQuiet(rs.view, rs))) rs.view = 0;
  return rs;
}
function saveLocal() {
  if (ME.test) return;   // 선생님 테스트는 이 기기에 안 남김
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      room: game.room, keys: game.keys, stars: game.stars, wrong: game.wrong, time: Math.floor(game.time),
      hatsOpen: game.hatsOpen, hat: game.hat, cape: game.cape,
      seals: game.seals, jokes: game.jokes, treasures: game.treasures, bestCombo: game.bestCombo, flash: game.flash, stampRun: game.stampRun | 0,
      rs: packRS(game.rs),
    }));
  } catch (e) { /* 저장 안 되는 환경 */ }
}
function save() {
  saveLocal();
  pushLater();
}
// ---- 서버 저장 (로그인했을 때) ----
const ME = { id: null, p: null, n: 0, best: {}, v: {}, vOK: true, bk: null };
const bits = (a) => a.reduce((m, v, i) => m | (v ? 1 << i : 0), 0);
const unbits = (m) => zeros().map((_, i) => ((m || 0) >> i) & 1);
function progObj(reset) {
  const o = reset
    ? { r: 0, ks: 0, st: 0, w: 0, t: 0 }
    : { r: game.room, ks: bits(game.keys), st: bits(game.stars), w: game.wrong, t: Math.floor(game.time) };
  o.ho = game.hatsOpen | 0;
  if (game.hat) o.hat = game.hat;
  if (game.cape) o.cape = game.cape;
  o.n = ME.n | 0;
  BKEYS.forEach((k) => { if (ME.best[k]) o[k] = ME.best[k]; });
  if (Object.keys(ME.v).length) o.v = ME.v;
  if (ME.bk) o.bk = ME.bk;
  return o;
}
let pushT = null;
// 서버 규칙이 아직 1부(5마을)만 받으면 1부 범위로 줄여서 다시 저장 (1부 최고 기록은 꼭 남게)
function legacyObj(o) {
  const l = { r: o.r <= 4 ? o.r : 0, ks: o.ks & 31, st: o.st & 31, w: o.w, t: o.t, ho: Math.min(o.ho | 0, 5), n: o.n };
  if (o.hat) l.hat = o.hat;
  if (o.cape) l.cape = o.cape;
  if (o.b) l.b = o.b;
  return l;
}
function pushNow(reset) {
  if (!ME.id) return Promise.resolve(null);
  clearTimeout(pushT);
  const id = ME.id, o = progObj(reset);
  const done = (r) => { if (r && ME.id === id) { ME.p = r; BKEYS.forEach((k) => { if (r[k]) ME.best[k] = r[k]; }); if (r.v) ME.v = Object.assign({}, r.v); } return r; };
  // 마을별 기록(v)을 서버가 아직 못 받으면 빼고 저장, 그것도 안 되면 옛 모양으로
  const noV = () => { const q = Object.assign({}, o); delete q.v; delete q.bk; return q; };
  return Net.push(id, o).then((r) => {
    if (r) { if (o.v) ME.vOK = true; return done(r); }
    if (!o.v) return Net.push(id, legacyObj(o)).then(done);
    return Net.push(id, noV()).then((r2) => { if (r2) { ME.vOK = false; return done(r2); } return Net.push(id, legacyObj(o)).then(done); });
  });
}
function pushLater() { if (!ME.id) return; clearTimeout(pushT); pushT = setTimeout(() => pushNow(false), 600); }
function fromServer(p) {
  return { room: p.r | 0, keys: unbits(p.ks), stars: unbits(p.st), wrong: p.w | 0, time: p.t || 0, hatsOpen: p.ho | 0, hat: p.hat || null, cape: p.cape || null };
}
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 무시 */ } }

/* =============================================================
   주인공 아바타 (옆 칸, 제미나이 그림)
   ============================================================= */
let avatar = null;
try {
  avatar = new Avatar();
  avatar.mount($('avatarBox'));
} catch (e) {
  console.warn('아바타를 만들 수 없음', e);
}
$('avatarBox').addEventListener('click', () => showHint());

/* =============================================================
   화면 전환
   ============================================================= */
function showScreen(name) {
  ['title', 'intro', 'play', 'popup', 'ending', 'teacher'].forEach((s) => $(s).classList.toggle('on', s === name || (name === 'popup' && s === 'play')));
  document.body.dataset.screen = name;
}
function fadeTo(fn) {
  const f = $('fade');
  f.classList.add('on');
  return new Promise((res) => {
    setTimeout(() => { fn(); f.classList.remove('on'); setTimeout(res, 550); }, 600);
  });
}
function setBg(img, tint) {
  const bg = $('bg');
  bg.style.backgroundImage = img ? `url("${img}")` : '';
  bg.style.backgroundColor = tint || '#cfeeff';
  bg.classList.toggle('blur', !!tint);
}

/* =============================================================
   인트로 (오프닝 그림 6장)
   ============================================================= */
// 컷신: 오프닝 · 마을 사이 · 마지막 (그림 + 글 + 오르골)
const SCENES = {
  opening: [
    { t: '5교시, 따뜻한 햇살이 교실 창문으로 쏟아지던 오후…', img: 'assets/opening/01.jpg' },
    { t: '선생님 목소리가 점점 자장가처럼 들리기 시작했다.', img: 'assets/opening/02.jpg' },
    { t: '꾸벅… 꾸벅… 쿨쿨…', img: 'assets/opening/03.jpg' },
    { t: '눈을 떠 보니 처음 보는 구름 위였다!', img: 'assets/opening/04.jpg', flash: true },
    { t: '"어서 와! 나는 나침반 요정 나루야."', who: '나루', img: 'assets/opening/05.jpg' },
    { t: '"다섯 마을에서 탈출해야 꿈에서 깰 수 있어!"', who: '나루', img: 'assets/opening/06.jpg' },
  ],
  opening2: [
    { t: '다음 날 영어 시간. 책상 위 황금 열쇠가 자꾸 신경 쓰였다.', img: 'assets/opening2/01.jpg' },
    { t: '창밖에서 무언가 반짝… 나루? 설마…', img: 'assets/opening2/01.jpg' },
    { t: '그 순간, 열쇠에서 눈부신 빛이 터져 나왔다!', img: 'assets/opening2/02.jpg', flash: true },
    { t: '책도, 연필도, 지우개도 둥둥… 교실이 빙글빙글 돌기 시작했다.', img: 'assets/opening2/02.jpg' },
    { t: '"꺄하하! 꿈나라를 몽땅 뒤섞어 주지!"', who: '뒤죽박죽 마녀', img: 'assets/opening2/03.jpg' },
    { t: '하늘에서 신발, 우산, 곰 인형이 마구 쏟아졌다.', img: 'assets/opening2/03.jpg' },
    { t: '쿵! 정신을 차려 보니 또 구름 위였다.', img: 'assets/opening2/04.jpg', flash: true },
    { t: '"큰일이야! 뒤죽박죽 마녀가 꿈나라를 다 뒤섞어 버렸어!"', who: '나루', img: 'assets/opening2/04.jpg' },
    { t: '"다섯 곳을 고쳐야 마녀의 탑에 갈 수 있어. 공항부터 가 보자!"', who: '나루', img: 'assets/opening2/05.jpg' },
  ],
  t1: [
    { t: '철컥! 다락방 문이 열리자 눈부신 빛이 쏟아졌다.', img: 'assets/story/t1a.jpg', flash: true },
    { t: '폭신폭신한 구름 계단이 아래로 끝없이 이어져 있었다.', img: 'assets/story/t1a.jpg' },
    { t: '째깍째깍… 시곗바늘이 거꾸로 도는 마을이다!', img: 'assets/story/t1b.jpg' },
    { t: '"시계탑 기계실에 다음 문이 숨어 있대!"', who: '나루', img: 'assets/story/t1b.jpg' },
  ],
  t2: [
    { t: '덜컹! 기계실 바닥이 열리며 황금 톱니 미끄럼틀이 나타났다.', img: 'assets/story/t2a.jpg', flash: true },
    { t: '슈우웅~ 빙글빙글 아래로, 아래로!', img: 'assets/story/t2a.jpg' },
    { t: '도착한 곳은 달콤한 냄새가 가득한 과자 마을!', img: 'assets/story/t2b.jpg' },
    { t: '"과자 가게 어딘가에 문을 여는 열쇠가 있어. 먹으면 안 돼!"', who: '나루', img: 'assets/story/t2b.jpg' },
  ],
  t3: [
    { t: '과자 가게 문을 나서자 하늘이 보랏빛 밤으로 바뀌었다.', img: 'assets/story/t3a.jpg', flash: true },
    { t: '쏟아지는 별똥별 사이로 무언가 반짝였다.', img: 'assets/story/t3a.jpg' },
    { t: '책장이 둥둥 떠다니는 별빛 도서관이다!', img: 'assets/story/t3b.jpg' },
    { t: '"쉿, 도서관에서는 조용히! 불부터 켜야 할 거야."', who: '나루', img: 'assets/story/t3b.jpg' },
  ],
  t4: [
    { t: '망원경에서 뻗은 빛이 하늘에 무지개 다리를 놓았다.', img: 'assets/story/t4a.jpg', flash: true },
    { t: '다리 끝에는 파스텔빛 무지개 성이 서 있었다.', img: 'assets/story/t4b.jpg' },
    { t: '성 안에서 커다란 코 고는 소리가 들려왔다… 드르렁~', img: 'assets/story/t4b.jpg' },
    { t: '"졸음 대마왕이야! 대마왕을 깨워야 꿈에서 나갈 수 있어!"', who: '나루', img: 'assets/story/t4b.jpg' },
  ],
  t6: [
    { t: '탑승교 문이 열리자 장난감 같은 비행기가 기다리고 있었다.', img: 'assets/story/t6a.jpg', flash: true },
    { t: '부웅~ 구름 바다 위로 하얀 박물관 섬이 보였다.', img: 'assets/story/t6a.jpg' },
    { t: '그런데 박물관 앞 동상들이 뭔가 이상하다…?', img: 'assets/story/t6b.jpg' },
    { t: '"마녀가 박물관 이름표를 몽땅 뒤섞었나 봐!"', who: '나루', img: 'assets/story/t6b.jpg' },
  ],
  t7: [
    { t: '보석 금고가 열리자 그 너머로 밤하늘 길이 이어졌다.', img: 'assets/story/t7a.jpg', flash: true },
    { t: '별빛을 따라 걷다 보니 어느새 깜깜한 밤이 되었다.', img: 'assets/story/t7a.jpg' },
    { t: '달빛 아래 동물원 정문이 나타났다. 부엉~', img: 'assets/story/t7b.jpg' },
    { t: '"쉿, 동물들이 자고 있어. 동물원 규칙을 잘 지켜야 해!"', who: '나루', img: 'assets/story/t7b.jpg' },
  ],
  t8: [
    { t: '사육사 오두막 뒷문을 열자 안개 낀 언덕이 나타났다.', img: 'assets/story/t8a.jpg', flash: true },
    { t: '언덕 위 낡은 학교 창문마다 무언가 반짝… 유령이다!', img: 'assets/story/t8a.jpg' },
    { t: '그런데 꼬마 유령들이 남의 물건을 들고 고개를 갸웃거린다.', img: 'assets/story/t8b.jpg' },
    { t: '"마녀가 물건 주인을 다 뒤섞었나 봐. 주인을 찾아 주자!"', who: '나루', img: 'assets/story/t8b.jpg' },
  ],
  t9: [
    { t: '땡~ 땡~ 종탑의 종소리가 밤하늘에 울려 퍼졌다.', img: 'assets/story/t9a.jpg', flash: true },
    { t: '종소리를 따라 등불이 하나둘 떠올라 길이 되었다.', img: 'assets/story/t9a.jpg' },
    { t: '등불 길 끝에는 시끌벅적한 야시장, 그리고 마녀의 탑!', img: 'assets/story/t9b.jpg' },
    { t: '"마녀가 저 탑 꼭대기에 있어. 끝까지 가 보자!"', who: '나루', img: 'assets/story/t9b.jpg' },
  ],
  final2: [
    { t: '"헤헤… 혼자 노는 게 심심해서 그랬지 뭐야~"', who: '뒤죽박죽 마녀', img: 'assets/story/f2a.jpg', flash: true },
    { t: '마녀가 국자를 내려놓자 뒤섞였던 물건들이 반짝이며 제자리로 날아갔다.', img: 'assets/story/f2a.jpg' },
    { t: '"다음엔 같이 놀자!" 나루와 함께 손을 흔들었다.', img: 'assets/story/f2a.jpg' },
    { t: '…띵동댕동. 영어 시간 끝 종소리에 눈을 떴다.', img: 'assets/story/f2b.jpg', flash: true },
    { t: '황금 열쇠 옆에 분홍 국자 모양 지우개가 놓여 있었다.', img: 'assets/story/f2b.jpg' },
  ],
  final: [
    { t: '따르르르릉!!! 자명종 소리가 성 안을 가득 채웠다.', img: 'assets/story/t5a.jpg', flash: true },
    { t: '무지개 포털이 활짝 열리고, 나루가 손을 흔들었다.', img: 'assets/story/t5a.jpg' },
    { t: '…번쩍! 눈을 떠 보니 교실이었다.', img: 'assets/story/t5b.jpg', flash: true },
    { t: '꿈이었나? 그런데 책상 위에 작은 황금 열쇠가 놓여 있었다.', img: 'assets/story/t5b.jpg' },
  ],
};
const picOK = {};
function preloadScene(key) {
  (SCENES[key] || []).forEach((l) => {
    if (picOK[l.img] !== undefined) return;
    picOK[l.img] = false;
    const im = new Image();
    im.onload = () => { picOK[l.img] = true; };
    im.src = l.img;
  });
}
Object.keys(SCENES).forEach(preloadScene);

let scene = null, introI = 0, introChar = 0, introTimer = null, introAuto = null, introLayer = 0, introMusic = null, lastPic = null;
function playScenes(key, done) {
  scene = { lines: SCENES[key] || [], done };
  Music.play(null);
  game.state = 'intro';
  showScreen('intro');
  $('introBg').classList.add('on');
  introI = -1;
  lastPic = null;
  startMusicBox();
  nextIntro();
}
function startIntro() { playScenes('opening', () => startRoom(0)); }
function showIntroPic(i) {
  const line = scene.lines[i];
  if (line.img === lastPic && !line.flash) return;
  lastPic = line.img;
  const layers = [$('introPicA'), $('introPicB')];
  const old = layers[introLayer];
  introLayer = 1 - introLayer;
  const el = layers[introLayer];
  const has = !!picOK[line.img];
  el.className = 'pic' + (has ? '' : ' fb' + ((i % 6) + 1));
  el.style.backgroundImage = has ? `url("${line.img}")` : '';
  void el.offsetWidth;
  el.classList.add('on');
  old.classList.remove('on');
  $('intro').classList.toggle('pic', has);
  if (line.flash) {
    const f = $('fade');
    f.style.transition = 'none';
    f.classList.add('on');
    void f.offsetWidth;
    f.style.transition = 'opacity 0.9s ease';
    f.classList.remove('on');
    setTimeout(() => { f.style.transition = ''; }, 950);
    Sound.star();
  }
}
function nextIntro() {
  if (game.state !== 'intro' || !scene) return;
  clearTimeout(introAuto);
  const L = scene.lines;
  const line = L[introI];
  if (line && introChar < line.t.length) { introChar = line.t.length; renderIntro(); scheduleIntro(); return; }
  introI++;
  if (introI >= L.length) { endIntro(); return; }
  introChar = 0;
  showIntroPic(introI);
  clearInterval(introTimer);
  introTimer = setInterval(() => {
    introChar++;
    renderIntro();
    if (introChar >= L[introI].t.length) { clearInterval(introTimer); scheduleIntro(); }
  }, 45);
  renderIntro();
}
function scheduleIntro() {
  clearTimeout(introAuto);
  const i = introI;
  introAuto = setTimeout(() => { if (game.state === 'intro' && introI === i) nextIntro(); }, 3200);
}
function renderIntro() {
  const line = scene && scene.lines[introI];
  if (!line) return;
  $('introTxt').textContent = line.t.slice(0, introChar);
  fitText($('introTxt'), 30, 20);
  $('introName').classList.toggle('hidden', !line.who);
  if (line.who) $('introNameTxt').textContent = line.who;
  $('introNext').classList.toggle('hidden', introChar < line.t.length);
}
function startMusicBox() {
  stopMusicBox();
  const chords = [[523.25, 659.25, 783.99, 987.77], [440, 523.25, 659.25, 783.99], [349.23, 440, 523.25, 659.25], [392, 493.88, 587.33, 783.99]];
  let k = 0;
  const play = () => {
    const c = chords[Math.floor(k / 4) % 4];
    Sound.tone({ f: c[k % 4] * 2, d: 1.3, type: 'sine', v: 0.07 });
    Sound.tone({ f: c[k % 4] * 4, d: 0.5, type: 'triangle', v: 0.015 });
    if (k % 4 === 0) Sound.tone({ f: c[0] / 2, d: 1.6, type: 'sine', v: 0.05 });
    k++;
  };
  play();
  introMusic = setInterval(play, 340);
}
function stopMusicBox() { clearInterval(introMusic); introMusic = null; }
function endIntro() {
  if (!scene) return;
  clearInterval(introTimer);
  clearTimeout(introAuto);
  stopMusicBox();
  const done = scene.done;
  scene = null;
  game.state = 'transition';
  fadeTo(() => {
    $('introBg').classList.remove('on');
    $('intro').classList.remove('pic');
    done();
  });
}
$('intro').addEventListener('pointerdown', (e) => { if (e.target.closest('#btnSkip, #btnSceneOut')) return; nextIntro(); });
$('btnSkip').addEventListener('click', () => { if (game.state === 'intro' && tScenes) endIntro(); });

/* =============================================================
   방 만들기
   ============================================================= */
const room = () => ROOMS[game.room];
const vIndex = () => room().village - 1;
const views = (r = room()) => r.views || [{ img: r.img, spots: r.spots, darks: r.darks, dim: r.dim, glows: r.glows }];
const curView = () => views()[game.rs.view];

const musicOf = (r) => r.music || 'v' + (((r.village - 1) % 5) + 1);
function startRoom(i, keep) {
  popKind = null;
  hintAt = -99;
  game.room = i;
  game.rs = freshRoomState();
  if (keep && keep.room === i) { try { game.rs = unpackRS(keep); } catch (e) { game.rs = freshRoomState(); } }
  const r = room();
  $('rNum').textContent = `${r.village}마을`;
  $('rName').textContent = r.name;
  renderView(true);
  renderBag();
  say('');
  setBg(null, '#f3e6ff');
  showScreen('play');
  game.state = 'play';
  updateHUD();
  save();
  Music.play(musicOf(r));
  const nx = ROOMS[i + 1];
  Music.preload(nx ? [musicOf(nx)] : ['boss', 'ending']);
}

function renderView(instant) {
  const v = curView();
  const img = $('roomImg');
  if (!instant) {
    img.classList.remove('swap');
    void img.offsetWidth;
    img.classList.add('swap');
  }
  img.src = v.img;
  const spots = $('spots');
  spots.innerHTML = '';
  v.spots.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'spot';
    b.dataset.id = s.id;
    b.style.left = s.rect[0] + '%';
    b.style.top = s.rect[1] + '%';
    b.style.width = s.rect[2] + '%';
    b.style.height = s.rect[3] + '%';
    if (DEBUG) b.textContent = s.id;
    if (s.pic) { const im = document.createElement('img'); im.className = 'spotpic'; im.src = s.pic; im.alt = ''; b.appendChild(im); }
    b.addEventListener('click', (e) => clickSpot(s, b, e));
    spots.appendChild(b);
  });
  const n = views().length;
  $('navL').classList.toggle('hidden', n < 2 || game.rs.view === 0);
  $('navR').classList.toggle('hidden', n < 2 || game.rs.view === n - 1);
  renderDarks();
}
function canEnterQuiet(n, rs = game.rs) { const v = views()[n]; return !(v && v.need && !rs.flags.has(v.need.flag)); }
function canEnter(n) {
  const v = views()[n];
  if (v && v.need && !game.rs.flags.has(v.need.flag)) { say(v.need.text, 'locked'); return false; }
  return true;
}
function goView(d) {
  if (game.state !== 'play') return;
  const n = views().length;
  const nv = clamp(game.rs.view + d, 0, n - 1);
  if (nv === game.rs.view) return;
  if (!canEnter(nv)) { const b = $(d < 0 ? 'navL' : 'navR'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
  game.rs.view = nv;
  Sound.step();
  renderView(false);
  saveLocal();
}
$('navL').addEventListener('click', () => goView(-1));
$('navR').addEventListener('click', () => goView(1));

function renderDarks() {
  const v = curView();
  const box = $('darks');
  box.innerHTML = '';
  (v.darks || []).forEach((d) => {
    if (game.rs.flags.has(d.lit)) return;
    const el = document.createElement('div');
    el.className = 'dark';
    el.style.left = d.rect[0] + '%';
    el.style.top = d.rect[1] + '%';
    el.style.width = d.rect[2] + '%';
    el.style.height = d.rect[3] + '%';
    box.appendChild(el);
  });
  (v.glows || []).forEach((d) => {
    if (!game.rs.flags.has(d.on)) return;
    const el = document.createElement('div');
    el.className = 'glow';
    el.style.left = d.rect[0] + '%';
    el.style.top = d.rect[1] + '%';
    el.style.width = d.rect[2] + '%';
    el.style.height = d.rect[3] + '%';
    box.appendChild(el);
  });
  $('dim').classList.toggle('on', !!(v.dim && !game.rs.flags.has(v.dim)));
  renderTreasures();
}

/* ---------- 숨은 보물 (마을마다 5개, 뒤 마을일수록 작고 흐림) ---------- */
const TREASURE_SIZE = [5.6, 5.4, 5.2, 5, 4.8, 4.6, 4.4, 4.2, 4, 3.8];
const TREASURE_ALPHA = [1, 1, 0.97, 0.95, 0.93, 0.9, 0.88, 0.86, 0.84, 0.82];
const tKey = (rid, n) => `${rid}:${n}`;
const treasuresIn = (rid) => game.treasures.filter((k) => k.split(':')[0] === rid).length;
function renderTreasures() {
  const spots = $('spots');
  spots.querySelectorAll('.treasure').forEach((el) => el.remove());
  const r = room(), v = curView(), vi = vIndex();
  if (!TREASURE_ON || !r || v.dim && !game.rs.flags.has(v.dim)) return;
  const inDark = (t) => (v.darks || []).some((d) => !game.rs.flags.has(d.lit) && t.x >= d.rect[0] && t.x <= d.rect[0] + d.rect[2] && t.y >= d.rect[1] && t.y <= d.rect[1] + d.rect[3]);
  (TREASURES[r.id] || []).forEach((t, i) => {
    if (t.view !== game.rs.view || game.treasures.includes(tKey(r.id, t.n)) || inDark(t)) return;
    const b = document.createElement('button');
    b.className = 'treasure';
    const w = TREASURE_SIZE[vi] || 4;
    Object.assign(b.style, { left: `calc(${t.x}% - ${w / 2}%)`, top: `calc(${t.y}% - ${w * 0.9}%)`, width: w + '%', opacity: TREASURE_ALPHA[vi] || 0.85, animationDelay: `${(i * 1.7) % 6}s` });
    b.innerHTML = `<img src="assets/treasure/${r.id}_${t.n}.webp" alt="">`;
    b.addEventListener('click', (e) => { e.stopPropagation(); findTreasure(t, b); });
    spots.appendChild(b);
  });
}
function findTreasure(t, el) {
  if (game.state !== 'play' || game.rs.escaped) return;
  const id = tKey(room().id, t.n);
  if (game.treasures.includes(id)) return;
  game.treasures.push(id);
  const [x, y] = centerOf(el);
  sparkle(x, y, 30, ['#ffd84a', '#ffffff', '#ff9fd0', '#8fe9ff'], 260);
  const fly = el.cloneNode(true);
  fly.className = 'treasure fly';
  el.replaceWith(fly);
  setTimeout(() => fly.remove(), 1300);
  Sound.star();
  say(`💎 보물 발견! ${t.name} (${treasuresIn(room().id)}/${TREASURE_PER})`);
  if (avatar) avatar.react('cheer');
  saveLocal();
}

let tap = { x: 0, y: 0 };
function clickSpot(s, el, e) {
  if (game.state !== 'play') return;
  tap = { x: e.clientX, y: e.clientY };
  sparkle(e.clientX, e.clientY, 6);
  if (s.click) s.click(api(el));
  else if (s.fun) doFun(s.id, s.fun);
}
// 꾸밈 물건: 누를 때마다 다른 말, 마지막(그림이 붙은 것)은 숨은 장난
function doFun(key, lines) {
  const rs = game.rs;
  const n = rs.fun[key] | 0;
  rs.fun[key] = n + 1;
  const it = lines[n % lines.length];
  if (typeof it === 'string') return say(it, 'search');
  say(it.t, it.s || (it.e ? 'boing' : 'search'));
  if (!it.e) return;
  popEmoji(it.e);
  const id = `${room().id}:${key}`;
  if (!game.jokes.includes(id)) { game.jokes.push(id); sparkle(tap.x, tap.y, 22, CONF, 220); save(); }
}
function popEmoji(ch) {
  const rb = $('room').getBoundingClientRect(), k = rb.width / 1024;
  const x = clamp((tap.x - rb.left) / k, 40, 984), y = clamp((tap.y - rb.top) / k, 70, 540);
  const d = document.createElement('div');
  d.className = 'funpop';
  d.textContent = ch;
  d.style.left = x + 'px';
  d.style.top = y + 'px';
  $('room').appendChild(d);
  setTimeout(() => d.remove(), 1500);
}

/* ---------- 방 데이터가 쓰는 도우미 ---------- */
function api(el) {
  const rs = game.rs;
  const g = {
    has: (id) => rs.bag.includes(id),
    got: (id) => rs.got.has(id),
    flag: (f) => rs.flags.has(f),
    set: (f) => { rs.flags.add(f); renderDarks(); saveLocal(); },
    give: (id, text) => {
      if (!rs.bag.includes(id)) rs.bag.push(id);
      rs.got.add(id);
      renderBag(id);
      saveLocal();
      say(text, 'item');
      if (avatar) avatar.react('wave');
      const slot = document.querySelector(`#bag .slot[data-id="${id}"]`);
      if (slot) { const [x, y] = centerOf(slot); sparkle(x, y, 16); }
    },
    take: (id) => { rs.bag = rs.bag.filter((k) => k !== id); if (rs.sel === id) rs.sel = null; renderBag(); saveLocal(); },
    say: (text, snd = 'search') => say(text, snd),
    locked: (text) => {
      say(text, 'locked');
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    },
    once: (key, fn, elseText) => {
      if (rs.once.has(key)) return Array.isArray(elseText) ? doFun(key, elseText) : say(elseText || '아무것도 없다.');
      rs.once.add(key);
      fn();
    },
    did: (key) => rs.once.has(key),
    fun: (lines) => doFun((el && el.dataset.id) || 'x', lines),
    note: (id, title) => openNote(id, title),
    openLock: (opt) => openLock(opt),
    openArrowLock: (opt) => openArrowLock(opt),
    openPatternLock: (opt) => openPatternLock(opt),
    openBellLock: (opt) => openBellLock(opt),
    openGemLock: (opt) => openGemLock(opt),
    openDial: (opt) => openDial(opt),
    ring: (n) => ring(n),
    openOrder: (id, done) => openPuzzle(id, done),
    puzzle: (id, done) => openPuzzle(id, done),
    boss: (done) => openBossQuiz(done),
    view: (n) => { if (!canEnter(n)) return; game.rs.view = n; Sound.step(); renderView(false); saveLocal(); },
    gives: (ids, text) => { ids.forEach((id) => { if (!rs.bag.includes(id)) rs.bag.push(id); rs.got.add(id); }); renderBag(ids[ids.length - 1]); saveLocal(); say(text, 'item'); if (avatar) avatar.react('wave'); },
    glowAt: (x, y) => { const rb = $('room').getBoundingClientRect(); const k = rb.width / 1024; sparkle(rb.left + x * 10.24 * k, rb.top + y * 5.76 * k, 30, ['#fff3a0', '#ffffff', '#ffd84a'], 220); },
    star: (text, elseText) => {
      if (game.stars[vIndex()]) return Array.isArray(elseText) ? doFun((el && el.dataset.id) || 'star', elseText) : say(elseText);
      collectStar(text, el);
    },
    escape: () => escapeRoom(),
    quizDone: (n) => Object.values(rs.quiz).filter(Boolean).length >= n,
    react: (k) => { if (avatar) avatar.react(k); },
    sound: (k) => { if (Sound[k]) Sound[k](); },
  };
  return g;
}

/* ---------- 알림 줄 ---------- */
let msgTimer = null;
function say(text, snd) {
  const m = $('msg');
  clearTimeout(msgTimer);
  if (!text) { m.classList.add('empty'); $('msgTxt').textContent = ''; return; }
  m.classList.remove('empty', 'hint');
  $('msgTxt').textContent = text;
  fitText($('msgTxt'), 24, 15);
  m.classList.remove('pop');
  void m.offsetWidth;
  m.classList.add('pop');
  if (snd && Sound[snd]) Sound[snd]();
  msgTimer = setTimeout(() => m.classList.add('empty'), 5200);
}

/* ---------- 가방 ---------- */
const BAG_SLOTS = 8;
function renderBag(newId) {
  const r = room();
  const bag = $('bag');
  let h = '';
  for (let i = 0; i < BAG_SLOTS; i++) {
    const id = game.rs.bag[i];
    if (!id) { h += '<div class="slot empty"></div>'; continue; }
    const it = r.items[id];
    const solved = (it.quiz !== undefined && game.rs.quiz[id]) || it.reveal !== undefined;
    const digit = solved ? `<b class="digit">${tokHTML(tokList(r)[it.quiz !== undefined ? it.quiz : it.reveal], false, r)}</b>` : '';
    const cool = !solved && it.quiz !== undefined && coolLeft(id) > 0 ? ' cool' : '';
    const cls = ['slot', id === newId ? 'new' : '', solved ? 'solved' : '', game.rs.sel === id ? 'sel' : '', cool].join(' ');
    h += `<button class="${cls}" data-id="${id}"><span class="si">${it.icon}</span><span class="sl">${it.name}</span>${digit}</button>`;
  }
  bag.innerHTML = h;
  bag.querySelectorAll('button.slot').forEach((b) => {
    b.addEventListener('click', () => useBagItem(b.dataset.id, b));
    fitText(b.querySelector('.sl'), 13, 10);
  });
}
function findRecipe(a, b) {
  return (room().combine || []).find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
}
function useBagItem(id, el) {
  if (game.state !== 'play') return;
  const rs = game.rs;
  const it = room().items[id];
  if (it.quiz !== undefined) {
    rs.sel = null;
    renderBag();
    if (rs.quiz[id]) return openDigitNote(id);
    return openQuiz(id);
  }
  if (it.reveal !== undefined) { rs.sel = null; renderBag(); return openDigitNote(id); }
  if (it.note) { rs.sel = null; renderBag(); return openNote(it.note, it.name); }
  if (it.use && room().uses && room().uses[it.use]) { rs.sel = null; renderBag(); return room().uses[it.use](api(el)); }
  // 고른 물건이 있으면 합쳐 보기
  if (rs.sel && rs.sel !== id) {
    const rc = findRecipe(rs.sel, id);
    if (rc) {
      rs.bag = rs.bag.filter((k) => k !== rc.a && k !== rc.b);
      rs.sel = null;
      api(null).give(rc.result, rc.text || '두 물건을 합쳤다!');
      Sound.combine();
      if (avatar) avatar.react('cheer');
      return;
    }
  }
  rs.sel = rs.sel === id ? null : id;
  renderBag();
  if (rs.sel) say(it.desc || `${it.icon} ${it.name}`, 'click');
}

/* ---------- 마을별 방탈출 난이도 (1마을 쉬움 → 10마을 어려움) ----------
   lock: 자물쇠·퍼즐 틀리면 못 누르는 초 · hintGap: 요정 힌트 사이 초 · hintFirst: 마을 들어와서 첫 힌트까지 초 */
const DIFF = [
  { lock: 2, hintGap: 15, hintFirst: 0 },
  { lock: 2, hintGap: 15, hintFirst: 0 },
  { lock: 2.5, hintGap: 20, hintFirst: 0 },
  { lock: 3, hintGap: 25, hintFirst: 15 },
  { lock: 3, hintGap: 30, hintFirst: 20 },
  { lock: 3.5, hintGap: 35, hintFirst: 30 },
  { lock: 4, hintGap: 40, hintFirst: 40 },
  { lock: 4.5, hintGap: 45, hintFirst: 50 },
  { lock: 5, hintGap: 50, hintFirst: 60 },
  { lock: 5, hintGap: 60, hintFirst: 75 },
];
const diff = () => DIFF[Math.max(0, Math.min(DIFF.length - 1, vIndex()))];
const bossNeed = () => room().bossNeed || QUIZ_SETTINGS.bossNeed;

/* ---------- 요정 힌트 ---------- */
let hintAt = -99;
function showHint() {
  if (game.state !== 'play') return;
  const d = diff();
  if (game.time - hintAt < d.hintGap || game.time - (game.rs.t0 || 0) < d.hintFirst) { if (avatar) avatar.react('wave'); return; }
  hintAt = game.time;
  const r = room();
  const text = r.hints ? r.hints(api(null)) : '';
  if (!text) return;
  say('🧚 ' + text, 'hint');
  $('msg').classList.add('hint');
  if (avatar) avatar.react('hint');
}

/* ---------- 비밀의 황금 별 ---------- */
function collectStar(text, el) {
  game.stars[vIndex()] = 1;
  say(text, 'star');
  if (el) { const [x, y] = centerOf(el); sparkle(x, y, 40, ['#ffd84a', '#ffffff', '#fff3a0'], 260); }
  const cnt = capesOpen();
  const cape = CAPES[cnt - 1];
  if (cape) equipCape(cape.id);
  if (avatar) avatar.react('cheer');
  updateHUD();
  save();
}

/* =============================================================
   팝업 (쪽지 · 퀴즈 · 자물쇠 · 순서 퍼즐 · 옷장 · 탈출)
   ============================================================= */
let popKind = null, popClose = null;
function openPop(kind, title, html, onClose) {
  lockWait = 0;
  Voice.stop();
  popKind = kind;
  popClose = onClose || null;
  Music.duck(kind.startsWith('quiz') && !kind.includes('boss'));
  $('pop').className = 'card ' + kind;
  $('popBody').classList.remove('ranked');
  $('popTitle').textContent = title;
  $('popDots').innerHTML = '';
  $('popBody').innerHTML = html;
  $('popX').classList.toggle('hidden', kind === 'clear' || kind === 'rank');
  const pic = $('popPic');
  const who = kind.includes('boss') ? 'boss' : kind.startsWith('quiz') ? 'naru' : '';
  pic.classList.toggle('hidden', !who);
  pic.className = who ? who : 'hidden';
  if (who) pic.src = `assets/ui/${who === 'boss' ? (room().bossPic || 'boss') : who}.webp`;
  showScreen('popup');
  game.state = 'popup';
}
function closePop() {
  if (game.state !== 'popup') return;
  hideCombo();
  if (mash) { clearInterval(mash.t); mash = null; }
  Music.duck(false);
  const cb = popClose;
  popKind = null;
  popClose = null;
  showScreen('play');
  game.state = 'play';
  if (cb) cb();
}
$('popX').addEventListener('click', () => { Sound.click(); closePop(); });
function shakePop() {
  const p = $('pop');
  p.classList.remove('shake');
  void p.offsetWidth;
  p.classList.add('shake');
}

/* ---------- 쪽지 ---------- */
function openNote(noteId, title) {
  const n = room().notes[noteId];
  let inner = '';
  if (n.kind === 'dots') inner = `<div class="row-center dots-note">${n.colors.map((c) => `<i style="background:${c}"></i>`).join('')}</div>`;
  else if (n.kind === 'stars') inner = starMapSVG(n.on);
  else if (n.kind === 'tags') inner = `<div class="row-center tags-note">${n.tags.map((t, i) => `<div class="tagc" style="--c:${t.c}"><b>${i + 1}</b><span>${t.t}</span></div>`).join('')}</div>`;
  else if (n.kind === 'words') inner = n.lines.map((l) => `<div class="note-line" style="color:${l.color || 'inherit'}">${l.t}</div>`).join('');
  else inner = `<div class="note-text" style="font-size:${n.size || 28}px">${n.text || ''}</div>`;
  openPop('note', title, `<div class="paper ${n.kind || ''}">${inner}${n.back ? '<button class="btn flipbtn">↻</button>' : ''}</div>`);
  Sound.paper();
  if (n.back) {
    let side = 0;
    const paper = $('popBody').querySelector('.paper');
    const front = inner;
    const back = n.back.lines ? n.back.lines.map((l) => `<div class="note-line">${l.t}</div>`).join('') : `<div class="note-text" style="font-size:${n.back.size || 28}px">${n.back.text}</div>`;
    paper.querySelector('.flipbtn').addEventListener('click', () => {
      side = 1 - side;
      paper.classList.toggle('back', side === 1);
      [...paper.children].forEach((c) => { if (!c.classList.contains('flipbtn')) c.remove(); });
      paper.insertAdjacentHTML('afterbegin', side ? back : front);
      paper.querySelectorAll('.note-line, .note-text').forEach((el) => fitText(el, parseFloat(getComputedStyle(el).fontSize), 16));
      Sound.paper();
    });
  }
  document.querySelectorAll('#popBody .note-line, #popBody .note-text').forEach((el) => fitText(el, parseFloat(getComputedStyle(el).fontSize), 16));
  Sound.click();
}
// 별 12개 원판 (별 지도 쪽지 · 별 고르기 퍼즐 공용)
function starRing(i) { const a = i * Math.PI / 6; return { x: 50 + 32.5 * Math.sin(a), y: 50 - 38.2 * Math.cos(a) }; }
function starMapSVG(on) {
  const pts = Array.from({ length: 12 }, (_, i) => starRing(i));
  const star = (p, lit) => `<polygon transform="translate(${p.x * 4},${p.y * 3.4}) scale(${lit ? 1.25 : 0.9})" points="0,-12 3.5,-4 12,-4 5,2 8,11 0,5.5 -8,11 -5,2 -12,-4 -3.5,-4" fill="${lit ? '#ffd84a' : '#d9d2f2'}" stroke="${lit ? '#e0a800' : 'none'}" stroke-width="1.5"/>`;
  const line = on.map((i) => `${pts[i].x * 4},${pts[i].y * 3.4}`).join(' ');
  return `<svg class="starmap" viewBox="0 0 400 340"><circle cx="200" cy="170" r="150" fill="none" stroke="#e8dcc0" stroke-width="3" stroke-dasharray="6 8"/><polyline points="${line}" fill="none" stroke="#f0b400" stroke-width="4" stroke-linejoin="round"/>${pts.map((p, i) => star(p, on.includes(i))).join('')}</svg>`;
}
// 퀴즈 카드가 알려 주는 것 (방마다 다름)
const TOK_WORD = { digit: '숫자', arrow: '화살표', symbol: '그림', dot: '점', note: '음', flag: '국기', gem: '보석' };
const GEMS = { R: '#ff5d73', B: '#4dabf7', G: '#51cf66', Y: '#ffd43b', P: '#b197fc', O: '#ff922b' };
const gemSVG = (c, w = 60) => `<svg class="gem" viewBox="0 0 40 36" width="${w}" height="${w * 0.9}"><path d="M8 2h24l8 10-20 22L0 12z" fill="${GEMS[c] || '#ccc'}"/><path d="M8 2l4 10h16l4-10M0 12h40M12 12l8 22 8-22" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6"/><path d="M12 12l8-10 8 10z" fill="rgba(255,255,255,.35)"/></svg>`;
// 국기 (그림 문자 대신 직접 그림: 윈도우에서도 똑같이 보이게)
const FLAG_SVG = {
  KR: '<rect width="30" height="20" fill="#fff"/><path d="M10.2 7.1a5 5 0 0 1 9.6 5.8a2.5 2.5 0 0 0-4.8-1.5a2.5 2.5 0 0 1-4.8-4.3z" fill="#cd2e3a"/><path d="M19.8 12.9a5 5 0 0 1-9.6-5.8a2.5 2.5 0 0 0 4.8 1.5a2.5 2.5 0 0 1 4.8 4.3z" fill="#0047a0"/><g fill="#111"><rect x="3" y="2.6" width="5" height="1" transform="rotate(34 5.5 3.1)"/><rect x="3.6" y="4.1" width="5" height="1" transform="rotate(34 6.1 4.6)"/><rect x="22" y="15" width="5" height="1" transform="rotate(34 24.5 15.5)"/><rect x="21.4" y="13.5" width="5" height="1" transform="rotate(34 23.9 14)"/><rect x="22" y="3.6" width="5" height="1" transform="rotate(-34 24.5 4.1)"/><rect x="3" y="15.4" width="5" height="1" transform="rotate(-34 5.5 15.9)"/></g>',
  CN: '<rect width="30" height="20" fill="#de2910"/><path d="M5 2.2l1 3h3.1l-2.5 1.9 1 3-2.6-1.9-2.6 1.9 1-3L.9 5.2H4z" fill="#ffde00"/><g fill="#ffde00"><circle cx="10.5" cy="2.5" r=".9"/><circle cx="12.3" cy="4.6" r=".9"/><circle cx="12.3" cy="7.3" r=".9"/><circle cx="10.5" cy="9.2" r=".9"/></g>',
  JP: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
  FR: '<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>',
  IT: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
  BR: '<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.2L27 10 15 17.8 3 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/>',
  CA: '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#d52b1e"/><rect x="22.5" width="7.5" height="20" fill="#d52b1e"/><path d="M15 3.5l1 2 1.6-.6-.5 3 2-1.8.4 1.4 2-.4-.8 2.2.9.5L18 12l.4 1.2-2.6-.5.2 3.3h-2l.2-3.3-2.6.5L12 12 8.9 9.8l.9-.5-.8-2.2 2 .4.4-1.4 2 1.8-.5-3 1.6.6z" fill="#d52b1e"/>',
  US: '<rect width="30" height="20" fill="#fff"/><g fill="#b22234"><rect width="30" height="1.54"/><rect y="3.08" width="30" height="1.54"/><rect y="6.15" width="30" height="1.54"/><rect y="9.23" width="30" height="1.54"/><rect y="12.3" width="30" height="1.54"/><rect y="15.4" width="30" height="1.54"/><rect y="18.46" width="30" height="1.54"/></g><rect width="13" height="10.8" fill="#3c3b6e"/><g fill="#fff"><circle cx="2.5" cy="2.3" r=".6"/><circle cx="6.5" cy="2.3" r=".6"/><circle cx="10.5" cy="2.3" r=".6"/><circle cx="4.5" cy="5.4" r=".6"/><circle cx="8.5" cy="5.4" r=".6"/><circle cx="2.5" cy="8.5" r=".6"/><circle cx="6.5" cy="8.5" r=".6"/><circle cx="10.5" cy="8.5" r=".6"/></g>',
};
const flagSVG = (c, w = 60) => `<svg class="flag" viewBox="0 0 30 20" width="${w}" height="${w * 2 / 3}">${FLAG_SVG[c] || ''}<rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".6"/></svg>`;
const BELLS = [['도', '#ff6b6b'], ['레', '#ffa94d'], ['미', '#ffd84d'], ['파', '#69db7c'], ['솔', '#4dabf7'], ['라', '#5c6fe0'], ['시', '#b48cff']];
const tokType = (r = room()) => r.codeType || 'digit';
const tokList = (r = room()) => r.tokens || String(r.code).split('');
function dotSVG(on, size) {
  let h = '';
  for (let i = 0; i < 9; i++) {
    const x = 20 + (i % 3) * 30, y = 20 + Math.floor(i / 3) * 30;
    h += `<circle cx="${x}" cy="${y}" r="${i + 1 === +on ? 11 : 6}" fill="${i + 1 === +on ? '#ffd84a' : '#d9d2f2'}" stroke="${i + 1 === +on ? '#e0a800' : 'none'}" stroke-width="2"/>`;
  }
  return `<svg class="dotsvg" width="${size}" height="${size}" viewBox="0 0 100 100">${h}</svg>`;
}
function tokHTML(t, big, r = room()) {
  const ty = tokType(r);
  if (ty === 'dot') return dotSVG(t, big ? 170 : 34);
  if (ty === 'note') { const b = BELLS.find((x) => x[0] === t) || BELLS[0]; return `<span class="bell-tok ${big ? 'big' : ''}" style="--c:${b[1]}">${t}</span>`; }
  if (ty === 'flag') return flagSVG(t, big ? 210 : 30);
  if (ty === 'gem') return gemSVG(t, big ? 170 : 30);
  return `<span class="tok-${ty}">${t}</span>`;
}
function revealHTML(k, r = room()) {
  return `<div class="digit-big">${tokHTML(tokList(r)[k], true, r)}</div><div class="digit-cap">${ORD[k]} ${TOK_WORD[tokType(r)]}</div>`;
}
const ORD = ['첫째', '둘째', '셋째', '넷째', '다섯째'];
function openDigitNote(id) {
  const r = room();
  const k = r.items[id].quiz !== undefined ? r.items[id].quiz : r.items[id].reveal;
  openPop('note', r.items[id].name, `<div class="paper">${revealHTML(k, r)}</div>`);
  Sound.click();
}

/* ---------- 퀴즈 ---------- */
// 전체 문제를 어휘·표현 두 묶음으로 나눠, 한 바퀴 다 돌 때까지 같은 문제는 다시 안 나옴
const QTYPES = ['어휘', '표현'];
const pools = { 어휘: [], 표현: [] };
let bossType = 0;
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function drawQuestion(type) {
  let src = QUESTIONS.map((q, i) => i).filter((i) => QUESTIONS[i].type === type);
  if (!src.length) { src = QUESTIONS.map((q, i) => i); type = 'all'; }
  if (!src.length) return { q: '문제가 없어요', choices: ['확인'], answer: 1 };
  if (!pools[type] || !pools[type].length) pools[type] = shuffle(src);
  return QUESTIONS[pools[type].pop()];
}
const noteType = (itemId) => QTYPES[((room().items[itemId] && room().items[itemId].quiz) || 0) % 2];
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

let quiz = null;
// 영어 읽어 주기 (크롬북 음성): 문제·보기에 영어가 있으면 🔊
const Voice = (() => {
  const ok = 'speechSynthesis' in window;
  let voices = [];
  const load = () => { try { voices = speechSynthesis.getVoices(); } catch (e) { voices = []; } };
  if (ok) { load(); speechSynthesis.onvoiceschanged = load; }
  const pick = () => voices.find((v) => /en-US/i.test(v.lang) && /Google/i.test(v.name)) || voices.find((v) => /en-US/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
  function speak(text) {
    if (!ok || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pick(); if (v) u.voice = v;
      u.lang = 'en-US'; u.rate = 0.85; u.pitch = 1.05;
      speechSynthesis.speak(u);
    } catch (e) { /* 소리 못 냄 */ }
  }
  const stop = () => { if (ok) try { speechSynthesis.cancel(); } catch (e) { /* 무시 */ } };
  return { ok, speak, stop };
})();
const englishOf = (t) => (String(t).match(/[A-Za-z][A-Za-z0-9'’.,!?\- ]*/g) || []).map((x) => x.trim()).filter((x) => /[A-Za-z]{2,}|^[AI]$/.test(x)).join('. ');
const spk = (text, cls) => (Voice.ok && englishOf(text) ? `<span class="spk ${cls}" data-say="${escapeHTML(englishOf(text))}">🔊</span>` : '');
function quizHTML(q, order) {
  const qs = spk(q.q, 'qspk');
  return `
    <div id="quizQ" class="say${qs ? ' hasspk' : ''}"><span id="quizQText"></span>${qs}</div>
    <div id="quizChoices" class="n${order.length}">${order.map((ci, i) => `<button class="btn choice c${i % 4}" data-i="${i}"><span class="cn">${i + 1}</span><span class="ctw"><span class="ct">${escapeHTML(q.choices[ci])}</span></span>${spk(q.choices[ci], 'cspk')}</button>`).join('')}</div>
    <div id="quizFoot" class="row-center">
      <button id="btnHint" class="btn hint"><img src="assets/ui/naru.webp" alt="">힌트</button>
      <div id="hintSay" class="say hidden"><span id="hintText"></span></div>
    </div>`;
}
function fillQuiz() {
  $('quizQText').textContent = quiz.q.q;
  fitBlock($('quizQText'), 32, 18);
  document.querySelectorAll('#quizChoices .choice').forEach((b) => {
    b.addEventListener('click', () => chooseAnswer(+b.dataset.i));
    fitText(b.querySelector('.ct'), 26, 15, true);
  });
  $('btnHint').addEventListener('click', quizHint);
  document.querySelectorAll('#popBody .spk').forEach((el) => el.addEventListener('click', (e) => {
    e.stopPropagation(); e.preventDefault();
    Voice.speak(el.dataset.say);
    el.classList.remove('talk'); void el.offsetWidth; el.classList.add('talk');
  }));
}
function newQuiz(extra) {
  const type = extra.itemId ? noteType(extra.itemId) : QTYPES[bossType++ % 2];
  const q = drawQuestion(type);
  let order = q.choices.map((_, i) => i);
  if (QUIZ_SETTINGS.shuffleChoices && order.length > 2) order = shuffle(order);
  quiz = Object.assign({ q, order, answered: false, hint: false, at: performance.now() }, extra);
  return quiz;
}
// 틀린 쪽지는 잠깐 못 엶 (찍기 막기)
const QUIZ_COOL = 12;
const coolLeft = (id) => Math.max(0, ((game.rs.cool && game.rs.cool[id]) || 0) - game.time);
function openQuiz(itemId) {
  if (coolLeft(itemId) > 0) {
    say(`글씨가 흐려졌다… ${Math.ceil(coolLeft(itemId))}`, 'locked');
    const el = document.querySelector(`#bag .slot[data-id="${itemId}"]`);
    if (el) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }
    return;
  }
  newQuiz({ itemId });
  openPop('quiz', `${room().items[itemId].name} · ${noteType(itemId)}`, quizHTML(quiz.q, quiz.order), () => { quiz = null; });
  fillQuiz();
  Sound.click();
}
// 졸음 대마왕: 연속 퀴즈
let bossDone = null;
function bossHearts() {
  const need = bossNeed();
  let h = '';
  for (let i = 0; i < need; i++) h += `<span class="heart ${i < need - game.rs.boss ? '' : 'off'}">💜</span>`;
  $('popDots').innerHTML = h;
}
const bossName = () => room().bossName || '졸음 대마왕';
const bossTaunt = () => { if (room().bossSfx === 'witch') Sound.boing(); else Sound.yawn(); };
const bossFinale = () => (room().bossFinale === 'memory' ? bossMemory() : bossMash());
function openBossQuiz(done) {
  bossDone = done;
  Music.play('boss');
  if (game.rs.boss >= bossNeed()) { openPop('quiz boss', bossName(), ''); bossHearts(); bossFinale(); return; }
  newQuiz({ boss: true });
  openPop('quiz boss', bossName(), quizHTML(quiz.q, quiz.order), () => { quiz = null; });
  bossHearts();
  fillQuiz();
  bossTaunt();
}
function chooseAnswer(bi) {
  if (!quiz || quiz.answered || !popKind || !popKind.startsWith('quiz')) return;
  const btns = [...document.querySelectorAll('#quizChoices .choice')];
  if (!btns[bi] || btns[bi].disabled) return;
  quiz.answered = true;
  const right = quiz.q.answer - 1;
  const ok = quiz.order[bi] === right;
  btns.forEach((b, i) => { b.disabled = true; if (quiz.order[i] === right) b.classList.add('ok'); });
  if (!ok) btns[bi].classList.add('bad');
  $('btnHint').disabled = true;
  if (ok) {
    Sound.correct();
    game.combo++;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const fast = !quiz.hint && performance.now() - quiz.at < 5000;
    if (fast) game.flash++;
    showCombo(game.combo, fast);
    confetti(game.combo >= 3 ? 150 : 70);
    if (avatar) avatar.react('cheer');
    if (quiz.boss) {
      game.rs.boss++;
      bossHearts();
      saveLocal();
      setTimeout(() => Sound.bossHit(), 150);
      $('pop').classList.add('hit');
      $('popPic').classList.add('hurt');
      setTimeout(() => { $('pop').classList.remove('hit'); $('popPic').classList.remove('hurt'); }, 500);
      if (game.rs.boss >= bossNeed()) {
        setTimeout(() => { if (popKind && popKind.startsWith('quiz')) bossFinale(); }, 1100);
      } else {
        setTimeout(() => {
          if (!popKind || !popKind.startsWith('quiz')) return;
          newQuiz({ boss: true });
          $('popBody').innerHTML = quizHTML(quiz.q, quiz.order);
          fillQuiz();
        }, 1100);
      }
      return;
    }
    const itemId = quiz.itemId;
    game.rs.quiz[itemId] = true;
    saveLocal();
    setTimeout(() => {
      if (popKind !== 'quiz') return;
      const r = room();
      const k = r.items[itemId].quiz;
      $('popBody').innerHTML = `<div class="paper reveal">${revealHTML(k, r)}</div>`;
      $('pop').className = 'card note';
      popKind = 'note';
      renderBag(itemId);
      Sound.item();
    }, 900);
  } else {
    Sound.wrong();
    game.combo = 0;
    hideCombo();
    game.wrong++;
    updateHUD();
    saveLocal();
    if (avatar) avatar.react('sad');
    if (!quiz.boss && quiz.itemId) {
      game.rs.cool = game.rs.cool || {};
      game.rs.cool[quiz.itemId] = game.time + QUIZ_COOL;
      saveLocal();
      setTimeout(() => renderBag(), 1400);
      setTimeout(() => { if (game.state === 'play' || game.state === 'popup') renderBag(); }, (QUIZ_COOL + 0.3) * 1000);
    }
    if (quiz.boss) {
      game.rs.boss = QUIZ_SETTINGS.bossResetOnWrong ? 0 : Math.max(0, game.rs.boss - 1);
      bossHearts();
      bossTaunt();
      setTimeout(() => {
        if (!popKind || !popKind.startsWith('quiz')) return;
        newQuiz({ boss: true });
        $('popBody').innerHTML = quizHTML(quiz.q, quiz.order);
        fillQuiz();
      }, 1300);
      return;
    }
    setTimeout(() => { if (popKind && popKind.startsWith('quiz')) closePop(); }, 1300);
  }
}
// 대마왕 마무리: 자명종 연타로 잠 깨우기 (느리면 게이지가 다시 내려감)
let mash = null;
const MASH_FACES = ['😴', '😪', '😵', '😳'];
function bossMash() {
  quiz = null;
  popKind = 'quiz boss mash';
  hideCombo();
  $('popBody').innerHTML = `
    <div class="mash-face">😴</div>
    <div class="mash-bar"><i id="mashFill"></i></div>
    <button id="mashBtn" class="btn">⏰</button>`;
  mash = { v: 0, done: false, last: performance.now(), t: setInterval(mashTick, 100) };
  $('mashBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); mashHit(); });
  say('대마왕이 다시 꾸벅꾸벅 졸기 시작했다!', 'yawn');
}
function mashDraw() {
  $('mashFill').style.width = `${Math.round(mash.v * 100)}%`;
  const f = document.querySelector('.mash-face');
  if (f) f.textContent = MASH_FACES[Math.min(3, Math.floor(mash.v * 4))];
}
function mashTick() {
  if (!mash || mash.done) return;
  if (popKind !== 'quiz boss mash') { clearInterval(mash.t); mash = null; return; }
  if (performance.now() - mash.last > 500) { mash.v = Math.max(0, mash.v - 0.015); mashDraw(); }
}
function mashHit() {
  if (!mash || mash.done || popKind !== 'quiz boss mash') return;
  mash.last = performance.now();
  mash.v = Math.min(1, mash.v + 0.04);
  mashDraw();
  Sound.tone({ f: 2093 + mash.v * 800, d: 0.05, type: 'square', v: 0.05, lp: 5000 });
  const b = $('mashBtn');
  b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  const pic = $('popPic');
  pic.classList.remove('hurt'); void pic.offsetWidth; pic.classList.add('hurt');
  const [x, y] = centerOf(b); sparkle(x + (Math.random() - 0.5) * 120, y - 60, 4, ['#ffd84a', '#ffffff'], 200);
  if (mash.v < 1) return;
  mash.done = true;
  clearInterval(mash.t);
  Sound.alarm();
  setTimeout(() => Sound.bossHit(), 200);
  confetti(180);
  if (avatar) avatar.react('cheer');
  say('따르르르릉!!! 대마왕이 벌떡 일어났다!', 'item');
  $('pop').classList.add('hit');
  setTimeout(() => {
    mash = null;
    if (!popKind || !popKind.startsWith('quiz boss')) return;
    $('pop').classList.remove('hit');
    closePop();
    const d = bossDone; bossDone = null; if (d) d();
  }, 1300);
}

// 연속 정답 · 번개 정답 딱지
let comboT = null;
function showCombo(n, fast) {
  if (n < 2 && !fast) return;
  const b = $('comboBadge');
  $('comboN').textContent = n >= 2 ? `🔥 ${n}연속!` : '⚡ 번개!';
  $('comboSub').textContent = n >= 2 && fast ? '⚡ 번개 정답' : '';
  $('comboSub').classList.toggle('hidden', !(n >= 2 && fast));
  b.className = n >= 5 ? 'hot' : '';
  void b.offsetWidth;
  b.classList.add('on');
  if (n >= 2) Sound.combo(n); else Sound.zap();
  clearTimeout(comboT);
  comboT = setTimeout(hideCombo, 2400);
}
function hideCombo() { clearTimeout(comboT); $('comboBadge').className = 'hidden'; }
function quizHint() {
  if (!quiz || quiz.answered || quiz.hint) return;
  quiz.hint = true;
  const btns = [...document.querySelectorAll('#quizChoices .choice')];
  const right = quiz.q.answer - 1;
  const wrongs = btns.filter((b, i) => quiz.order[i] !== right && !b.disabled);
  if (wrongs.length > 1) {
    const b = wrongs[Math.floor(Math.random() * wrongs.length)];
    b.disabled = true;
    b.classList.add('gone');
  }
  if (quiz.q.hint) {
    $('hintText').textContent = quiz.q.hint;
    $('hintSay').classList.remove('hidden');
    fitText($('hintText'), 21, 14, true);
  }
  $('btnHint').disabled = true;
  $('btnHint').classList.add('used');
  const pic = $('popPic');
  pic.classList.remove('talk'); void pic.offsetWidth; pic.classList.add('talk');
  if (avatar) avatar.react('hint');
  Sound.hint();
}

/* ---------- 자물쇠: 숫자 · 영어 글자 · 그림 (돌리는 칸) ---------- */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
let lockWait = 0;   // 틀리면 잠깐 못 누름 (막 누르기 막기)
function lockBusy() {
  const left = lockWait - performance.now();
  if (left > 0) { Sound.locked(); shakePop(); return true; }
  return false;
}
function lockWrong() { const ms = diff().lock * 1000; Sound.locked(); shakePop(); lockWait = performance.now() + ms; $('pop').classList.add('cooling'); setTimeout(() => $('pop').classList.remove('cooling'), ms); }
function lockRight(opt) {
  Sound.unlock();
  $('pop').classList.add('opened');
  setTimeout(() => { closePop(); if (opt.onOpen) opt.onOpen(); }, 600);
}
function openLock(opt) {
  const set = Array.isArray(opt.chars) ? opt.chars : opt.chars === 'letters' ? LETTERS : '0123456789'.split('');
  const code = Array.isArray(opt.code) ? opt.code : String(opt.code || room().code).toUpperCase().split('');
  const reels = code.map(() => 0);
  const kind = Array.isArray(opt.chars) ? ' symbols' : opt.chars === 'letters' ? ' letters' : '';
  const reelHTML = reels.map((_, i) => `
    <div class="reel" data-i="${i}">
      <button class="btn up" data-i="${i}">▲</button>
      <div class="num"><span>${set[0]}</span></div>
      <button class="btn down" data-i="${i}">▼</button>
    </div>`).join('');
  openPop('lock' + (reels.length > 4 ? ' wide' : '') + kind, opt.title || '자물쇠', `<div class="lockface"><div class="shackle"></div><div class="lockbody"><div class="reels row-center">${reelHTML}</div></div></div><div class="btns lockbtns"><button id="btnOpen" class="btn big">열기</button></div>`);
  const face = opt.face === 'flag' ? (c) => flagSVG(c, 62) : opt.face;
  const draw = () => document.querySelectorAll('.reel .num span').forEach((el, i) => { if (face) el.innerHTML = face(set[reels[i]]); else el.textContent = set[reels[i]]; });
  if (face) draw();
  const n = set.length;
  document.querySelectorAll('.reel .up').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; reels[i] = (reels[i] + 1) % n; draw(); Sound.dial(); }));
  document.querySelectorAll('.reel .down').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; reels[i] = (reels[i] + n - 1) % n; draw(); Sound.dial(); }));
  let done = false;
  $('btnOpen').addEventListener('click', () => {
    if (done || lockBusy()) return;
    if (reels.every((k, i) => set[k] === code[i])) { done = true; lockRight(opt); } else lockWrong();
  });
}

/* ---------- 화살표 자물쇠 ---------- */
function openArrowLock(opt) {
  const code = opt.code;
  const seq = [];
  openPop('arrows', opt.title || '화살표 자물쇠', `
    <div class="arrowface">
      <div class="aslots row-center">${code.map(() => '<i></i>').join('')}</div>
      <div class="dpad">
        <button class="btn ab" data-a="↑" style="left:96px;top:0">↑</button>
        <button class="btn ab" data-a="←" style="left:0;top:96px">←</button>
        <button class="btn ab" data-a="→" style="left:192px;top:96px">→</button>
        <button class="btn ab" data-a="↓" style="left:96px;top:192px">↓</button>
        <div class="dcore"></div>
      </div>
    </div>`);
  const draw = () => document.querySelectorAll('.aslots i').forEach((el, i) => { el.textContent = seq[i] || ''; el.classList.toggle('on', !!seq[i]); });
  let done = false;
  document.querySelectorAll('.ab').forEach((b) => b.addEventListener('click', () => {
    if (done || lockBusy()) return;
    seq.push(b.dataset.a);
    Sound.tone({ f: { '↑': 880, '→': 740, '↓': 587, '←': 659 }[b.dataset.a], d: 0.14, type: 'square', v: 0.06, lp: 2500 });
    draw();
    if (seq.length < code.length) return;
    if (seq.every((a, i) => a === code[i])) { done = true; lockRight(opt); } else { setTimeout(() => { seq.length = 0; draw(); }, 350); lockWrong(); }
  }));
}

/* ---------- 패턴 자물쇠 (점 9개 잇기) ---------- */
function openPatternLock(opt) {
  const code = opt.code.map(Number);
  const seq = [];
  const pos = (i) => ({ x: 50 + ((i - 1) % 3) * 100, y: 50 + Math.floor((i - 1) / 3) * 100 });
  openPop('pattern', opt.title || '패턴 자물쇠', `
    <div class="patface"><svg class="patlines" viewBox="0 0 300 300"></svg>
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<button class="pdot" data-i="${i}" style="left:${pos(i).x}px;top:${pos(i).y}px"><i></i></button>`).join('')}
    </div>
    <div class="btns patbtns"><button id="btnPatClear" class="btn">지우기</button><button id="btnPatOk" class="btn big">열기</button></div>`);
  const draw = () => {
    document.querySelectorAll('.pdot').forEach((d) => d.classList.toggle('on', seq.includes(+d.dataset.i)));
    $('popBody').querySelector('.patlines').innerHTML = seq.length > 1 ? `<polyline points="${seq.map((i) => `${pos(i).x},${pos(i).y}`).join(' ')}" fill="none" stroke="#ffd84a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  };
  let down = false, done = false;
  const add = (i) => { if (done || seq.includes(i)) return; seq.push(i); Sound.tone({ f: 523 + seq.length * 70, d: 0.12, type: 'sine', v: 0.1 }); draw(); };
  document.querySelectorAll('.pdot').forEach((d) => {
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); down = true; add(+d.dataset.i); });
    d.addEventListener('pointerenter', () => { if (down) add(+d.dataset.i); });
  });
  window.addEventListener('pointerup', () => { down = false; }, { once: false });
  $('btnPatClear').addEventListener('click', () => { if (done) return; seq.length = 0; draw(); Sound.click(); });
  $('btnPatOk').addEventListener('click', () => {
    if (done || lockBusy()) return;
    if (seq.length === code.length && seq.every((v, i) => v === code[i])) { done = true; lockRight(opt); } else { seq.length = 0; draw(); lockWrong(); }
  });
}

/* ---------- 종 소리 자물쇠 (도레미…) ---------- */
const BELL_F = { 도: 523.25, 레: 587.33, 미: 659.25, 파: 698.46, 솔: 783.99, 라: 880, 시: 987.77 };
function ring(n) { const f = BELL_F[n]; Sound.tone({ f, d: 1.0, type: 'sine', v: 0.14 }); Sound.tone({ f: f * 2, d: 0.5, type: 'sine', v: 0.04 }); Sound.tone({ f: f * 3.01, d: 0.25, type: 'sine', v: 0.02 }); }
function openBellLock(opt) {
  const code = opt.code;
  const seq = [];
  openPop('bells', opt.title || '종', `
    <div class="bellface">
      <div class="aslots row-center">${code.map(() => '<i></i>').join('')}</div>
      <div class="bellrow row-center">${BELLS.map(([n, c], i) => `<button class="bellbtn" data-n="${n}" style="--c:${c};--h:${150 - i * 9}px"><i></i><span>${n}</span></button>`).join('')}</div>
    </div>`);
  const draw = () => document.querySelectorAll('.aslots i').forEach((el, i) => {
    el.textContent = seq[i] || '';
    el.style.background = seq[i] ? BELLS.find((b) => b[0] === seq[i])[1] : '';
    el.classList.toggle('on', !!seq[i]);
  });
  let done = false;
  document.querySelectorAll('.bellbtn').forEach((b) => b.addEventListener('click', () => {
    if (done || lockBusy()) return;
    ring(b.dataset.n);
    b.classList.remove('lit'); void b.offsetWidth; b.classList.add('lit');
    seq.push(b.dataset.n);
    draw();
    if (seq.length < code.length) return;
    if (seq.every((n, i) => n === code[i])) { done = true; setTimeout(() => lockRight(opt), 400); } else { setTimeout(() => { seq.length = 0; draw(); }, 500); setTimeout(lockWrong, 300); }
  }));
}

/* ---------- 퍼즐: 순서 · 별 고르기 · 시계 · 톱니 · 조각 돌리기 · 거울 ---------- */
function openPuzzle(id, done) {
  const pz = room().puzzles[id];
  const k = pz.kind;
  if (k === 'pick') return openPick(pz, done);
  if (k === 'clock') return openClock(pz, done);
  if (k === 'gears') return openGears(pz, done);
  if (k === 'tiles') return openTiles(pz, done);
  if (k === 'mirror') return openMirror(pz, done);
  if (k === 'match') return openMatch(pz, done);
  if (k === 'belt') return openBelt(pz, done);
  if (k === 'words') return openWords(pz, done);
  if (k === 'shadow') return openShadow(pz, done);
  if (k === 'labels') return openLabels(pz, done);
  if (k === 'laser') return openLaser(pz, done);
  if (k === 'torch') return openTorch(pz, done);
  if (k === 'snap') return openSnap(pz, done);
  if (k === 'signs') return openSigns(pz, done);
  if (k === 'owner') return openOwner(pz, done);
  if (k === 'spell') return openSpell(pz, done);
  if (k === 'coins') return openCoins(pz, done);
  return openOrder(pz, done);
}
let winGuard = 0;
function puzzleWin(done) {
  const tok = ++winGuard;
  const [x, y] = centerOf($('pop'));
  sparkle(x, y, 40, CONF, 300);
  Sound.unlock();
  setTimeout(() => { if (tok !== winGuard) return; closePop(); done(); }, 700);
}
// 순서 퍼즐: 끝까지 누른 다음에만 맞았는지 알려 줌 (한 칸씩 찍어 보기 막기)
function openOrder(pz, done) {
  const seq = [];
  let inner;
  if (pz.kind === 'window') {
    const btnHTML = pz.buttons.map((b, i) => `<button class="cloudbtn" data-i="${i}" style="left:${b.x}%;top:${b.y}%;--c:${b.color}"><i></i></button>`).join('');
    inner = `<div class="win"><div class="sky">${btnHTML}</div><div class="frame-v"></div><div class="frame-h"></div></div>`;
  } else {
    const btnHTML = pz.buttons.map((b, i) => `<button class="boardbtn" data-i="${i}" style="left:${b.x}%;top:${b.y}%;--c:${b.color || '#fff'};--s:${b.size || 80}px"><i>${b.icon || ''}</i>${b.label ? `<span>${b.label}</span>` : ''}</button>`).join('');
    inner = `<div class="board ${pz.style || ''}">${pz.center ? `<div class="board-center">${pz.center}</div>` : ''}${btnHTML}</div>`;
  }
  openPop('order', pz.title, `${inner}<div class="row-center seqdots">${pz.answer.map(() => '<i></i>').join('')}</div>`);
  const dots = () => document.querySelectorAll('.seqdots i').forEach((d, k) => { d.className = k < seq.length ? 'on' : ''; d.style.background = k < seq.length ? (pz.buttons[seq[k]].color || '#ffd84d') : ''; });
  let busy = false;
  document.querySelectorAll('.cloudbtn, .boardbtn').forEach((b) => b.addEventListener('click', () => {
    if (busy || lockBusy()) return;
    const i = +b.dataset.i;
    seq.push(i);
    b.classList.remove('lit');
    void b.offsetWidth;
    b.classList.add('lit');
    Sound.tone({ f: [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77][seq.length - 1] || 1046.5, d: 0.25, type: 'triangle', v: 0.14 });
    dots();
    if (seq.length < pz.answer.length) return;
    busy = true;
    if (seq.every((v, k) => v === pz.answer[k])) { puzzleWin(done); return; }
    setTimeout(() => { lockWrong(); seq.length = 0; dots(); busy = false; }, 300);
  }));
}
function openPick(pz, done) {
  const on = new Set();
  const btnHTML = pz.buttons.map((b, i) => `<button class="pickbtn" data-i="${i}" style="left:${b.x}%;top:${b.y}%"><i></i></button>`).join('');
  openPop('pick', pz.title, `<div class="board night">${btnHTML}<svg class="pick-lines" viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><div class="btns pickbtns"><button id="btnPickOk" class="btn big">확인</button></div>`);
  const draw = () => document.querySelectorAll('.pickbtn').forEach((b, i) => b.classList.toggle('on', on.has(i)));
  let won = false;
  document.querySelectorAll('.pickbtn').forEach((b) => b.addEventListener('click', () => {
    if (won) return;
    const i = +b.dataset.i;
    if (on.has(i)) on.delete(i); else on.add(i);
    Sound.tone({ f: on.has(i) ? 1046.5 : 659.25, d: 0.15, type: 'sine', v: 0.1 });
    draw();
  }));
  $('btnPickOk').addEventListener('click', () => {
    if (won || lockBusy()) return;
    const ok = on.size === pz.answer.length && pz.answer.every((i) => on.has(i));
    if (!ok) return lockWrong();
    won = true;
    if (pz.lines) $('popBody').querySelector('.pick-lines').innerHTML = `<polyline points="${pz.answer.map((i) => `${pz.buttons[i].x},${pz.buttons[i].y}`).join(' ')}" fill="none" stroke="#fff3a0" stroke-width="0.8" />`;
    puzzleWin(done);
  });
}
function openClock(pz, done) {
  let h = pz.start ? pz.start[0] : 10, m = pz.start ? pz.start[1] : 10;
  const ticks = Array.from({ length: 12 }, (_, i) => `<i class="tick" style="transform:rotate(${i * 30}deg)"></i>`).join('');
  openPop('clock', pz.title, `<div class="clockface">${ticks}<div class="hand hour"></div><div class="hand minute"></div><div class="pin"></div></div>
    <div class="row-center clockbtns"><button id="btnHour" class="btn">시침 ↻</button><button id="btnMin" class="btn">분침 ↻</button><button id="btnClockOk" class="btn big">확인</button></div>`);
  const draw = () => {
    document.querySelector('.hand.hour').style.transform = `rotate(${(h % 12) * 30 + m * 0.5}deg)`;
    document.querySelector('.hand.minute').style.transform = `rotate(${m * 6}deg)`;
    document.querySelector('.clockface').dataset.t = `${h % 12}:${m}`;
  };
  draw();
  let won = false;
  $('btnHour').addEventListener('click', () => { if (won) return; h = (h % 12) + 1; draw(); Sound.tick(); });
  $('btnMin').addEventListener('click', () => { if (won) return; m = (m + 5) % 60; draw(); Sound.tick(); });
  $('btnClockOk').addEventListener('click', () => {
    if (won || lockBusy()) return;
    if ((h % 12) === (pz.answer[0] % 12) && m === pz.answer[1]) { won = true; puzzleWin(done); } else lockWrong();
  });
}
// 톱니 맞추기: 누르면 그 톱니와 맞물린 옆 톱니가 함께 돎. 화살표가 모두 위를 보면 성공
function gearSVG(teeth, r) {
  let t = '';
  for (let i = 0; i < teeth; i++) t += `<rect x="-9" y="${-r - 14}" width="18" height="20" rx="4" transform="rotate(${(360 / teeth) * i})" />`;
  return `<g class="teeth">${t}</g><circle r="${r}" /><circle class="hub" r="${r * 0.32}" /><path class="arrow" d="M0,${-r * 0.92} L${r * 0.2},${-r * 0.55} L${-r * 0.2},${-r * 0.55} Z" />`;
}
function openGears(pz, done) {
  const st = pz.start.slice();
  const n = st.length;
  const W = 640, gx = (i) => W / 2 + (i - (n - 1) / 2) * 172;
  openPop('gears', pz.title, `<svg class="gearbox" viewBox="0 0 ${W} 300">${st.map((_, i) => `<path class="goal" d="M${gx(i)},44 l14,22 h-28 z" /><g class="gear" data-i="${i}" transform="translate(${gx(i)},160)"><g class="rot" style="transform:rotate(${st[i] * 90}deg)">${gearSVG(10, 62)}</g></g>`).join('')}</svg>`);
  let won = false;
  const draw = () => document.querySelectorAll('.gear .rot').forEach((g, i) => { g.style.transform = `rotate(${st[i] * 90}deg)`; });
  const turns = st.map(() => 0);
  document.querySelectorAll('.gear').forEach((g) => g.addEventListener('click', () => {
    if (won) return;
    const i = +g.dataset.i;
    [i - 1, i, i + 1].forEach((j) => { if (j >= 0 && j < n) { st[j]++; turns[j]++; } });
    document.querySelectorAll('.gear .rot').forEach((el, j) => { el.style.transform = `rotate(${(pz.start[j] + turns[j]) * 90}deg)`; });
    Sound.clunk();
    if (st.every((v) => v % 4 === 0)) { won = true; setTimeout(() => puzzleWin(done), 450); }
  }));
}
// 조각 돌리기: 그림 조각을 눌러 돌려서 원래 그림 맞추기
function openTiles(pz, done) {
  const n = pz.n || 3, S = 300 / n;
  const rot = pz.start.slice();
  const [cx, cy, cw, ch] = pz.crop;          // 원본 그림에서 쓸 부분 (%)
  const bw = 300 * 100 / cw, bh = 300 * 100 / ch;
  const tiles = rot.map((r, i) => {
    const tx = (i % n) * S, ty = Math.floor(i / n) * S;
    const bx = -(bw * cx / 100) - tx, by = -(bh * cy / 100) - ty;
    return `<button class="tile9" data-i="${i}" style="left:${tx}px;top:${ty}px;width:${S}px;height:${S}px;background-image:url('${pz.img}');background-size:${bw}px ${bh}px;background-position:${bx}px ${by}px;transform:rotate(${r * 90}deg)"></button>`;
  }).join('');
  openPop('tiles', pz.title, `<div class="tileboard">${tiles}</div>`);
  const turns = rot.map(() => 0);
  let won = false;
  document.querySelectorAll('.tile9').forEach((t) => t.addEventListener('click', () => {
    if (won) return;
    const i = +t.dataset.i;
    rot[i] = (rot[i] + 1) % 4; turns[i]++;
    t.style.transform = `rotate(${(pz.start[i] + turns[i]) * 90}deg)`;
    Sound.tick();
    if (rot.every((r) => r === 0)) { won = true; $('popBody').querySelector('.tileboard').classList.add('done'); setTimeout(() => puzzleWin(done), 500); }
  }));
}
// 거울 퍼즐: 거울을 눌러 기울기를 바꿔 빛이 목표에 닿게 하기
function openMirror(pz, done) {
  const { w, h } = pz;
  const C = 72;
  const mir = {};
  pz.mirrors.forEach((m) => { mir[m.x + ',' + m.y] = m.d; });
  const blocks = new Set((pz.blocks || []).map((b) => b.x + ',' + b.y));
  const cell = (x, y) => `left:${x * C}px;top:${y * C}px;width:${C}px;height:${C}px`;
  let cells = '';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = x + ',' + y;
    if (mir[k] !== undefined) cells += `<button class="mcell mir" data-k="${k}" style="${cell(x, y)}"><i></i></button>`;
    else if (blocks.has(k)) cells += `<div class="mcell blk" style="${cell(x, y)}"></div>`;
    else cells += `<div class="mcell" style="${cell(x, y)}"></div>`;
  }
  const src = pz.source, tgt = pz.target;
  openPop('mirror', pz.title, `<div class="mirrorboard" style="width:${w * C}px;height:${h * C}px">${cells}
    <div class="msrc" style="${cell(src.x, src.y)}">${pz.srcIcon || '⭐'}</div><div class="mtgt" style="${cell(tgt.x, tgt.y)}">${pz.tgtIcon || '🔭'}</div>
    <svg class="mbeam" viewBox="0 0 ${w * C} ${h * C}"></svg></div>`);
  let won = false;
  const trace = () => {
    let x = src.x, y = src.y, [dx, dy] = src.dir;
    const pts = [[x * C + C / 2, y * C + C / 2]];
    let hit = false;
    for (let step = 0; step < 60; step++) {
      x += dx; y += dy;
      if (x < 0 || y < 0 || x >= w || y >= h) { pts.push([(x - dx) * C + C / 2 + dx * C / 2, (y - dy) * C + C / 2 + dy * C / 2]); break; }
      const k = x + ',' + y;
      if (blocks.has(k)) { pts.push([x * C + C / 2 - dx * C / 2, y * C + C / 2 - dy * C / 2]); break; }
      if (x === tgt.x && y === tgt.y) { pts.push([x * C + C / 2, y * C + C / 2]); hit = true; break; }
      if (mir[k] !== undefined) {
        pts.push([x * C + C / 2, y * C + C / 2]);
        if (mir[k] === '/') [dx, dy] = [-dy, -dx]; else [dx, dy] = [dy, dx];
      }
    }
    $('popBody').querySelector('.mbeam').innerHTML = `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#fff3a0" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
    document.querySelectorAll('.mcell.mir').forEach((b) => { b.classList.toggle('back', mir[b.dataset.k] === '\\'); });
    return hit;
  };
  trace();
  document.querySelectorAll('.mcell.mir').forEach((b) => b.addEventListener('click', () => {
    if (won) return;
    const k = b.dataset.k;
    mir[k] = mir[k] === '/' ? '\\' : '/';
    Sound.tick();
    if (trace()) { won = true; $('popBody').querySelector('.mtgt').classList.add('hit'); Sound.shimmer(); setTimeout(() => puzzleWin(done), 600); }
  }));
}

/* ---------- 옷장 ---------- */

/* ---------- 선 잇기: 왼쪽 카드와 오른쪽 카드를 이어서 짝 맞추기 (다 이은 뒤에만 채점) ---------- */
function openMatch(pz, done) {
  const L = pz.left, R = pz.right;
  const link = {}; // 왼쪽 번호 → 오른쪽 번호
  let pick = null, busy = false;
  const lh = L.map((c, i) => `<button class="mcard ml" data-i="${i}"><span class="mface">${c.face}</span><span class="msay">${escapeHTML(c.say)}</span><i class="mdot"></i></button>`).join('');
  const rh = R.map((c, i) => `<button class="mcard mr" data-i="${i}"><i class="mdot"></i>${c.flag ? flagSVG(c.flag, 66) : `<span class="mface">${c.face || ''}</span>`}</button>`).join('');
  openPop('match', pz.title, `<div class="matchbox n${L.length}"><svg class="mlines" viewBox="0 0 632 340"></svg><div class="mcol mcol-l">${lh}</div><div class="mcol mcol-r">${rh}</div></div>`);
  const box = document.querySelector('.matchbox');
  const pt = (el, side) => { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), k = b.width / 632; return [((side ? r.left : r.right) - b.left) / k, (r.top + r.height / 2 - b.top) / k]; };
  const COL = ['#ff7eb6', '#4dabf7', '#69db7c', '#ffa94d', '#b48cff'];
  const draw = () => {
    const ls = document.querySelectorAll('.ml'), rs = document.querySelectorAll('.mr');
    let h = '';
    Object.entries(link).forEach(([a, b]) => { const p1 = pt(ls[a], 0), p2 = pt(rs[b], 1); h += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${COL[a % 5]}" stroke-width="7" stroke-linecap="round"/>`; });
    document.querySelector('.mlines').innerHTML = h;
    ls.forEach((e, i) => { e.classList.toggle('on', pick === i); e.classList.toggle('linked', link[i] !== undefined); e.style.setProperty('--c', link[i] !== undefined ? COL[i % 5] : ''); });
    rs.forEach((e, j) => { const a = Object.keys(link).find((k) => link[k] === j); e.classList.toggle('linked', a !== undefined); e.style.setProperty('--c', a !== undefined ? COL[a % 5] : ''); });
  };
  document.querySelectorAll('.ml').forEach((b) => b.addEventListener('click', () => { if (busy || lockBusy()) return; const i = +b.dataset.i; pick = pick === i ? null : i; delete link[i]; Sound.click(); draw(); }));
  document.querySelectorAll('.mr').forEach((b) => b.addEventListener('click', () => {
    if (busy || lockBusy() || pick === null) return;
    const j = +b.dataset.i;
    Object.keys(link).forEach((k) => { if (link[k] === j) delete link[k]; });
    link[pick] = j; pick = null;
    Sound.tone({ f: 660 + Object.keys(link).length * 90, d: 0.18, type: 'triangle', v: 0.12 });
    draw();
    if (Object.keys(link).length < L.length) return;
    busy = true;
    if (L.every((_, i) => link[i] === pz.answer[i])) { setTimeout(() => puzzleWin(done), 250); return; }
    setTimeout(() => { lockWrong(); Object.keys(link).forEach((k) => delete link[k]); draw(); busy = false; }, 400);
  }));
  draw();
}

/* ---------- 수하물 벨트: 지나가는 가방을 쪽지 순서대로 집기 ---------- */
function openBelt(pz, done) {
  const bags = pz.bags; // [{c: 색, t: 꼬리표 그림}]
  const one = bags.map((b, i) => `<button class="bbag" data-i="${i}" style="--c:${b.c}"><i class="bh"></i><b class="bt" data-t="${b.t}"></b></button>`).join('');
  openPop('belt', pz.title, `<div class="beltwin"><div class="beltstrip">${one}${one}</div><div class="beltline"></div></div><div class="row-center seqdots">${pz.answer.map(() => '<i></i>').join('')}</div>`);
  const strip = document.querySelector('.beltstrip');
  const got = [];
  let busy = false;
  const dots = () => document.querySelectorAll('.seqdots i').forEach((d, k) => { d.className = k < got.length ? 'on' : ''; d.style.background = k < got.length ? bags[got[k]].c : ''; });
  strip.querySelectorAll('.bbag').forEach((b) => b.addEventListener('click', () => {
    if (busy || lockBusy()) return;
    const i = +b.dataset.i;
    if (got.includes(i)) return;
    got.push(i);
    strip.querySelectorAll(`.bbag[data-i="${i}"]`).forEach((x) => x.classList.add('taken'));
    Sound.pop();
    dots();
    if (got.length < pz.answer.length) return;
    busy = true;
    if (got.every((v, k) => v === pz.answer[k])) { strip.classList.add('stop'); puzzleWin(done); return; }
    setTimeout(() => { lockWrong(); got.length = 0; strip.querySelectorAll('.bbag').forEach((x) => x.classList.remove('taken')); dots(); busy = false; }, 350);
  }));
}

/* ---------- 문장 만들기: 낱말 블록을 눌러 영어 문장 완성 ---------- */
function openWords(pz, done) {
  const blocks = shuffle(pz.words.map((w, i) => i));
  const line = [];
  openPop('words', pz.title, `
    <div class="wq"><span class="wface">${pz.face || ''}</span><span class="wsay say">${escapeHTML(pz.ask)}</span></div>
    <div class="wline"></div>
    <div class="wbank row-center">${blocks.map((i) => `<button class="btn wblk" data-i="${i}">${escapeHTML(pz.words[i])}</button>`).join('')}</div>
    <div class="btns wbtns"><button id="btnWordsOk" class="btn big">확인</button></div>`);
  const drawLine = () => {
    $('popBody').querySelector('.wline').innerHTML = line.map((i, k) => `<button class="btn wblk inline" data-k="${k}">${escapeHTML(pz.words[i])}</button>`).join('');
    $('popBody').querySelectorAll('.wline .wblk').forEach((b) => b.addEventListener('click', () => { if (lockBusy()) return; line.splice(+b.dataset.k, 1); Sound.click(); drawLine(); }));
    $('popBody').querySelectorAll('.wbank .wblk').forEach((b) => b.classList.toggle('used', line.includes(+b.dataset.i)));
  };
  $('popBody').querySelectorAll('.wbank .wblk').forEach((b) => b.addEventListener('click', () => {
    if (lockBusy()) return;
    const i = +b.dataset.i;
    if (line.includes(i) || line.length >= 6) return;
    line.push(i);
    Sound.tone({ f: 523.25 * Math.pow(2, line.length / 12), d: 0.15, type: 'triangle', v: 0.12 });
    drawLine();
  }));
  let won = false;
  $('btnWordsOk').addEventListener('click', () => {
    if (won || lockBusy()) return;
    const said = line.map((i) => pz.words[i]).join(' ');
    if (said === pz.answer) { won = true; puzzleWin(done); return; }
    lockWrong();
    line.length = 0;
    drawLine();
  });
  drawLine();
}

/* ---------- 보석 자물쇠: 보석을 눌러 구멍에 차례로 끼우기 ---------- */
function openGemLock(opt) {
  const code = opt.code, set = opt.gems || Object.keys(GEMS);
  const put = [];
  openPop('gemlock', opt.title || '보석 금고', `
    <div class="gemdoor"><div class="row-center gemslots">${code.map((_, i) => `<button class="gslot" data-k="${i}"></button>`).join('')}</div></div>
    <div class="row-center gemtray">${set.map((c) => `<button class="gbtn" data-c="${c}">${gemSVG(c, 56)}</button>`).join('')}</div>
    <div class="btns gembtns"><button id="btnGemOk" class="btn big">열기</button></div>`);
  const draw = () => document.querySelectorAll('.gslot').forEach((b, k) => { b.innerHTML = put[k] ? gemSVG(put[k], 52) : ''; b.classList.toggle('full', !!put[k]); });
  document.querySelectorAll('.gbtn').forEach((b) => b.addEventListener('click', () => {
    if (lockBusy() || put.length >= code.length) return;
    put.push(b.dataset.c);
    Sound.tone({ f: 880 + put.length * 120, d: 0.16, type: 'sine', v: 0.12 });
    draw();
  }));
  document.querySelectorAll('.gslot').forEach((b) => b.addEventListener('click', () => { if (lockBusy()) return; const k = +b.dataset.k; if (k < put.length) { put.splice(k, 1); Sound.click(); draw(); } }));
  let done = false;
  $('btnGemOk').addEventListener('click', () => {
    if (done || lockBusy()) return;
    if (put.length === code.length && put.every((c, i) => c === code[i])) { done = true; lockRight(opt); return; }
    lockWrong(); put.length = 0; draw();
  });
}

/* ---------- 그림자 맞추기: 그림자를 보고 영어 문장 고르기 (세 번 연달아) ---------- */
function openShadow(pz, done) {
  let round = 0, busy = false;
  const order = shuffle(pz.rounds.map((_, i) => i));
  openPop('shadow', pz.title, `
    <div class="shbox"><div class="shask say">${escapeHTML(pz.ask || 'What are these?')}</div><div class="shcase"><span class="shpic"></span></div></div>
    <div class="shopts"></div>
    <div class="row-center seqdots shdots">${pz.rounds.map(() => '<i></i>').join('')}</div>`);
  const show = () => {
    const r = pz.rounds[order[round]];
    const pic = $('popBody').querySelector('.shpic');
    pic.textContent = r.e; pic.classList.remove('lit');
    const opts = shuffle(r.opts.map((_, i) => i));
    $('popBody').querySelector('.shopts').innerHTML = opts.map((i) => `<button class="btn shopt" data-i="${i}">${escapeHTML(r.opts[i])}</button>`).join('');
    $('popBody').querySelectorAll('.shopt').forEach((b) => { fitText(b, 24, 15); b.addEventListener('click', () => pick(+b.dataset.i, b)); });
    document.querySelectorAll('.shdots i').forEach((d, k) => { d.className = k < round ? 'on' : ''; d.style.background = k < round ? '#ffd84d' : ''; });
  };
  const pick = (i, b) => {
    if (busy || lockBusy() || round >= pz.rounds.length) return;
    busy = true;
    const r = pz.rounds[order[round]];
    if (i === r.a) {
      b.classList.add('ok'); $('popBody').querySelector('.shpic').classList.add('lit'); Sound.correct();
      round++;
      setTimeout(() => { if (round >= pz.rounds.length) { document.querySelectorAll('.shdots i').forEach((d) => { d.className = 'on'; d.style.background = '#ffd84d'; }); puzzleWin(done); } else { busy = false; show(); } }, 800);
    } else {
      b.classList.add('bad'); round = 0;
      setTimeout(() => { lockWrong(); shuffle(order); show(); busy = false; }, 350);
    }
  };
  show();
}

/* ---------- 이름표 붙이기: 영어 이름표를 끌어다(또는 눌러서) 전시물 아래에 ---------- */
function openLabels(pz, done) {
  const items = pz.items, n = items.length;
  const at = Array(n).fill(null); // 전시물 칸 → 이름표 번호
  let sel = null, busy = false;
  const labelsOrder = shuffle(items.map((_, i) => i));
  openPop('labels', pz.title, `
    <div class="row-center lbexh n${n}">${items.map((it, k) => `<div class="lbitem"><span class="lbpic">${it.e}</span><i class="lbstand"></i><button class="lbslot" data-k="${k}"></button></div>`).join('')}</div>
    <div class="row-center lbtray"></div>
    <div class="btns lbbtns"><button id="btnLbOk" class="btn big">확인</button></div>`);
  const draw = () => {
    $('popBody').querySelectorAll('.lbslot').forEach((b, k) => { b.textContent = at[k] === null ? '' : items[at[k]].w; b.classList.toggle('full', at[k] !== null); });
    const used = new Set(at.filter((v) => v !== null));
    $('popBody').querySelector('.lbtray').innerHTML = labelsOrder.map((i) => `<button class="btn lbl ${used.has(i) ? 'used' : ''} ${sel === i ? 'sel' : ''}" data-i="${i}">${escapeHTML(items[i].w)}</button>`).join('');
    $('popBody').querySelectorAll('.lbl').forEach((b) => b.addEventListener('pointerdown', (e) => startDrag(e, +b.dataset.i, b)));
  };
  const place = (i, k) => { const old = at.indexOf(i); if (old >= 0) at[old] = null; at[k] = i; sel = null; Sound.pop(); draw(); };
  let drag = null;
  const startDrag = (e, i, b) => {
    if (busy || lockBusy() || at.includes(i)) return;
    e.preventDefault();
    const g = b.cloneNode(true); g.classList.add('ghost'); document.body.appendChild(g);
    const k = scaleK();
    g.style.transform = `scale(${k})`; g.style.transformOrigin = '0 0';
    drag = { i, g, x0: e.clientX, y0: e.clientY, moved: false };
    const mv = (ev) => { drag.moved = drag.moved || Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 8; g.style.left = (ev.clientX - 40 * k) + 'px'; g.style.top = (ev.clientY - 30 * k) + 'px'; };
    const up = (ev) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      g.remove();
      const d = drag; drag = null;
      if (!d.moved) { sel = sel === d.i ? null : d.i; Sound.click(); draw(); return; }
      const t = document.elementFromPoint(ev.clientX, ev.clientY);
      const slot = t && t.closest && t.closest('.lbslot');
      if (slot) place(d.i, +slot.dataset.k); else draw();
    };
    mv(e);
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };
  $('popBody').querySelectorAll('.lbslot').forEach((b) => b.addEventListener('click', () => {
    if (busy || lockBusy()) return;
    const k = +b.dataset.k;
    if (sel !== null) return place(sel, k);
    if (at[k] !== null) { at[k] = null; Sound.click(); draw(); }
  }));
  $('btnLbOk').addEventListener('click', () => {
    if (busy || lockBusy()) return;
    if (at.some((v) => v === null)) { shakePop(); return; }
    if (at.every((v, k) => v === k)) { busy = true; puzzleWin(done); return; }
    lockWrong(); at.fill(null); sel = null; draw();
  });
  draw();
}

/* ---------- 레이저 복도: 앞 레이저가 꺼졌을 때만 한 칸씩 ---------- */
function openLaser(pz, done) {
  const beams = pz.beams; // [{p: 주기(ms), on: 켜진 시간(ms), o: 시작 어긋남}]
  let pos = 0, busy = false, won = false;
  openPop('laser', pz.title, `
    <div class="lzhall">${beams.map((_, i) => `<i class="lzb" data-i="${i}" style="left:${(i + 1) * (100 / (beams.length + 1))}%"></i>`).join('')}
      <span class="lzgoal">${pz.goal || '💎'}</span><span class="lzme">${pz.me || '🏃'}</span></div>
    <div class="btns lzbtns"><button id="btnLzGo" class="btn big">▶</button></div>`);
  const t0 = performance.now();
  const isOn = (i, t) => { const b = beams[i]; return ((t - t0 + b.o) % b.p) < b.on; };
  const me = $('popBody').querySelector('.lzme');
  const place = () => { me.style.left = `calc(${(pos + 0.5) * (100 / (beams.length + 1))}% - 28px)`; };
  const tick = setInterval(() => {
    if (popKind !== 'laser') { clearInterval(tick); return; }
    const t = performance.now();
    document.querySelectorAll('.lzb').forEach((el, i) => el.classList.toggle('on', isOn(i, t)));
  }, 50);
  $('btnLzGo').addEventListener('click', () => {
    if (busy || won || lockBusy()) return;
    const next = pos; // 다음에 지날 레이저 번호
    if (next >= beams.length) return;
    if (isOn(next, performance.now())) {
      busy = true;
      Sound.alarm(); me.classList.add('zap'); shakePop();
      setTimeout(() => { pos = 0; place(); me.classList.remove('zap'); busy = false; }, 700);
      return;
    }
    pos++; place(); Sound.step();
    if (pos >= beams.length) { won = true; clearInterval(tick); setTimeout(() => { me.classList.add('goal'); puzzleWin(done); }, 300); }
  });
  place();
}

/* ---------- 손전등 찾기: 어둠 속을 비춰서 숨은 동물 찾아 누르기 ---------- */
function openTorch(pz, done) {
  const found = new Set();
  openPop('torch', pz.title, `
    <div class="tchbox">
      ${pz.props.map((p) => `<span class="tprop" style="left:${p.x}%;top:${p.y}%;font-size:${p.s || 64}px">${p.e}</span>`).join('')}
      ${pz.animals.map((a, i) => `<button class="tani" data-i="${i}" style="left:${a.x}%;top:${a.y}%">${a.e}</button>`).join('')}
      <div class="tdark"></div>
    </div>
    <div class="row-center seqdots tdots">${pz.animals.map(() => '<i></i>').join('')}</div>`);
  const box = $('popBody').querySelector('.tchbox'), dark = box.querySelector('.tdark');
  const seen = {};
  let lx = -999, ly = -999;
  const R = 70;
  const light = (cx, cy) => {
    const b = box.getBoundingClientRect(), k = b.width / 712;
    lx = (cx - b.left) / k; ly = (cy - b.top) / k;
    dark.style.setProperty('--x', lx + 'px'); dark.style.setProperty('--y', ly + 'px');
  };
  const tick = setInterval(() => {
    if (popKind !== 'torch') { clearInterval(tick); return; }
    box.querySelectorAll('.tani').forEach((el) => {
      const i = +el.dataset.i, a = pz.animals[i];
      const ax = a.x / 100 * 712 + 30, ay = a.y / 100 * 320 + 30;
      const near = Math.hypot(ax - lx, ay - ly) < R;
      seen[i] = near ? (seen[i] || 0) + 1 : 0;
      el.classList.toggle('seen', found.has(i) || seen[i] >= 3);
    });
  }, 100);
  box.addEventListener('pointermove', (e) => light(e.clientX, e.clientY));
  box.addEventListener('pointerdown', (e) => light(e.clientX, e.clientY));
  box.querySelectorAll('.tani').forEach((el) => el.addEventListener('click', () => {
    const i = +el.dataset.i;
    if (found.has(i) || !el.classList.contains('seen')) return;
    found.add(i);
    el.classList.add('found');
    Sound.star();
    const [x, y] = centerOf(el); sparkle(x, y, 16);
    document.querySelectorAll('.tdots i').forEach((d, k) => { d.className = k < found.size ? 'on' : ''; d.style.background = k < found.size ? '#ffd84d' : ''; });
    if (found.size >= pz.animals.length) { clearInterval(tick); box.classList.add('allfound'); puzzleWin(done); }
  }));
}

/* ---------- 사진 찍기: 튀어나오는 동물 중 찍어도 되는 동물만 찰칵 ---------- */
function openSnap(pz, done) {
  const need = pz.need; // 찍어야 할 동물 (순서 없음)
  const got = [];
  let busy = false, won = false;
  const holes = pz.holes || 6;
  openPop('snap', pz.title, `
    <div class="snapbox">${Array.from({ length: holes }, (_, i) => `<div class="shole" data-h="${i}"><button class="spop" data-h="${i}"></button><i class="sbush"></i></div>`).join('')}</div>
    <div class="row-center sfilm"><span class="ssign">${pz.sign || ''}</span>${need.map(() => '<i class="sframe"></i>').join('')}</div>`);
  const pool = [...need, ...pz.no];
  let timer = null;
  const pop = () => {
    if (popKind !== 'snap' || won) return;
    const h = Math.floor(Math.random() * holes);
    const b = document.querySelector(`.spop[data-h="${h}"]`);
    if (!b || b.classList.contains('up')) { timer = setTimeout(pop, 200); return; }
    const e = pool[Math.floor(Math.random() * pool.length)];
    b.textContent = e; b.dataset.e = e; b.classList.add('up');
    setTimeout(() => b.classList.remove('up'), pz.stay || 1300);
    timer = setTimeout(pop, (pz.gap || 700) + Math.random() * 400);
  };
  const film = () => document.querySelectorAll('.sframe').forEach((f, k) => { f.textContent = got[k] || ''; f.classList.toggle('full', !!got[k]); });
  document.querySelectorAll('.spop').forEach((b) => b.addEventListener('click', () => {
    if (busy || won || lockBusy() || !b.classList.contains('up')) return;
    const e = b.dataset.e;
    b.classList.remove('up');
    const box = $('popBody').querySelector('.snapbox');
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    if (pz.no.includes(e)) { Sound.wrong(); got.length = 0; film(); lockWrong(); return; }
    Sound.tone({ f: 2400, d: 0.05, type: 'square', v: 0.06, lp: 5000 }); Sound.noise({ d: 0.12, v: 0.08, f: 3000 });
    if (!got.includes(e)) got.push(e);
    film();
    if (need.every((x) => got.includes(x))) { won = true; clearTimeout(timer); puzzleWin(done); }
  }));
  timer = setTimeout(pop, 500);
}

/* ---------- 표지판 대답: Can I ~? 마다 Yes / No 고르기 ---------- */
function openSigns(pz, done) {
  const ans = pz.items.map(() => -1);
  const YN = ['Yes, you can.', "No, you can't."];
  openPop('signs', pz.title, `
    <div class="row-center sgrow${pz.items.length > 4 ? ' many' : ''}">${shuffle(pz.items.slice()).map((it) => `<div class="sgcard"><span class="sgic">${it.e}</span><b class="sgmark ${it.ok ? 'ok' : 'no'}">${it.ok ? '○' : '✕'}</b></div>`).join('')}</div>
    <div class="sglist${pz.items.length > 4 ? ' many' : ''}">${pz.items.map((it, i) => `<div class="sgq"><span class="sgtxt">${escapeHTML(it.q)}</span><button class="btn sgans" data-i="${i}">?</button></div>`).join('')}</div>
    <div class="btns sgbtns"><button id="btnSgOk" class="btn big">확인</button></div>`);
  const draw = () => document.querySelectorAll('.sgans').forEach((b, i) => { b.textContent = ans[i] < 0 ? '?' : YN[ans[i]]; b.classList.toggle('yes', ans[i] === 0); b.classList.toggle('no', ans[i] === 1); });
  document.querySelectorAll('.sgans').forEach((b) => b.addEventListener('click', () => { if (lockBusy()) return; const i = +b.dataset.i; ans[i] = ans[i] === 0 ? 1 : 0; Sound.click(); draw(); }));
  document.querySelectorAll('.sgtxt').forEach((el) => fitText(el, pz.items.length > 4 ? 21 : 24, 15));
  let won = false;
  $('btnSgOk').addEventListener('click', () => {
    if (won || lockBusy()) return;
    if (ans.some((v) => v < 0)) { shakePop(); return; }
    if (ans.every((v, i) => v === (pz.items[i].ok ? 0 : 1))) { won = true; puzzleWin(done); return; }
    lockWrong(); ans.fill(-1); draw();
  });
  draw();
}

/* ---------- 주인 찾기: 영어 단서를 읽고 물건마다 주인 고르기 ---------- */
function openOwner(pz, done) {
  const pick = pz.items.map(() => -1);
  const many = pz.items.length > 3 || pz.clues.length > 2 ? ' many' : '';
  const cell = many ? 40 : 60;
  openPop('owner', pz.title, `
    <div class="row-center owclues${many}">${pz.clues.map((c) => `<div class="say owclue">${escapeHTML(c)}</div>`).join('')}</div>
    <div class="owgrid${many}" style="grid-template-columns: 110px repeat(${pz.names.length}, 1fr); grid-template-rows: ${many ? 34 : 40}px repeat(${pz.items.length}, ${cell}px)">
      <i></i>${pz.names.map((n, j) => `<b class="owname">${pz.faces ? pz.faces[j] + ' ' : ''}${escapeHTML(n)}</b>`).join('')}
      ${pz.items.map((it, i) => `<span class="owitem">${it.e}</span>${pz.names.map((_, j) => `<button class="owcell" data-i="${i}" data-j="${j}"></button>`).join('')}`).join('')}
    </div>
    <div class="btns owbtns"><button id="btnOwOk" class="btn big">확인</button></div>`);
  const draw = () => document.querySelectorAll('.owcell').forEach((b) => { const on = pick[+b.dataset.i] === +b.dataset.j; b.textContent = on ? '○' : ''; b.classList.toggle('on', on); });
  document.querySelectorAll('.owclue').forEach((el) => fitText(el, many ? 22 : 24, 15));
  document.querySelectorAll('.owcell').forEach((b) => b.addEventListener('click', () => {
    if (lockBusy()) return;
    const i = +b.dataset.i, j = +b.dataset.j;
    pick[i] = pick[i] === j ? -1 : j;
    Sound.click(); draw();
  }));
  let won = false;
  $('btnOwOk').addEventListener('click', () => {
    if (won || lockBusy()) return;
    if (pick.some((v) => v < 0)) { shakePop(); return; }
    if (pick.every((v, i) => v === pz.answer[i])) { won = true; puzzleWin(done); return; }
    lockWrong(); pick.fill(-1); draw();
  });
  draw();
}

/* ---------- 철자 잡기: 둥둥 떠다니는 유령 글자를 순서대로 잡아 낱말 완성 ---------- */
function openSpell(pz, done) {
  let round = 0, k = 0, busy = false;
  openPop('spell', pz.title, `
    <div class="spcard"><span class="sppic"></span><div class="row-center spslots"></div></div>
    <div class="spfield"></div>
    <div class="row-center seqdots spdots">${pz.rounds.map(() => '<i></i>').join('')}</div>`);
  const field = $('popBody').querySelector('.spfield');
  const show = () => {
    const r = pz.rounds[round];
    k = 0;
    $('popBody').querySelector('.sppic').textContent = r.pic;
    $('popBody').querySelector('.spslots').innerHTML = r.word.split('').map(() => '<i class="spslot"></i>').join('');
    const letters = shuffle((r.word + r.extra).split(''));
    field.innerHTML = letters.map((c, n) => {
      const x = 4 + (n % 4) * 23 + Math.random() * 6, y = 8 + Math.floor(n / 4) * 44 + Math.random() * 10;
      const dx = (Math.random() * 2 - 1) * 40, dy = (Math.random() * 2 - 1) * 26, d = 2.4 + Math.random() * 1.8;
      return `<button class="spghost" data-c="${c}" style="left:${x}%;top:${y}%;--dx:${dx}px;--dy:${dy}px;animation-duration:${d}s"><b>${c}</b></button>`;
    }).join('');
    field.querySelectorAll('.spghost').forEach((b) => b.addEventListener('click', () => tap(b)));
    document.querySelectorAll('.spdots i').forEach((d, n) => { d.className = n < round ? 'on' : ''; d.style.background = n < round ? '#ffd84d' : ''; });
  };
  const tap = (b) => {
    if (busy || lockBusy() || b.classList.contains('got')) return;
    const r = pz.rounds[round];
    if (b.dataset.c === r.word[k]) {
      b.classList.add('got');
      $('popBody').querySelectorAll('.spslot')[k].textContent = b.dataset.c;
      k++;
      Sound.tone({ f: 660 + k * 110, d: 0.15, type: 'triangle', v: 0.12 });
      if (k < r.word.length) return;
      busy = true; Sound.correct();
      round++;
      setTimeout(() => { if (round >= pz.rounds.length) { document.querySelectorAll('.spdots i').forEach((d) => { d.className = 'on'; d.style.background = '#ffd84d'; }); puzzleWin(done); } else { busy = false; show(); } }, 700);
    } else {
      busy = true;
      b.classList.add('bad');
      setTimeout(() => { lockWrong(); busy = false; show(); }, 300);
    }
  };
  show();
}

/* ---------- 다이얼 자물쇠: 돌려서 바늘이 가리킬 때 딸깍 (네 번) ---------- */
function openDial(opt) {
  const set = opt.chars, code = opt.code, n = set.length;
  let at = 0;
  const got = [];
  openPop('dial', opt.title || '사물함', `
    <div class="dialbox"><i class="dialptr"></i><div class="dialface">${set.map((c, i) => `<span class="dialsym" style="--a:${i * 360 / n}deg">${c}</span>`).join('')}</div><button class="btn dialclick">딸깍</button></div>
    <button class="btn dialrot dl" data-d="-1">⟲</button><button class="btn dialrot dr" data-d="1">⟳</button>
    <div class="row-center dialslots">${code.map(() => '<i class="dslot"></i>').join('')}</div>`);
  const face = $('popBody').querySelector('.dialface');
  let rot = 0;
  const draw = () => { face.style.transform = `rotate(${rot}deg)`; document.querySelectorAll('.dslot').forEach((s, i) => { s.textContent = got[i] || ''; s.classList.toggle('full', !!got[i]); }); };
  document.querySelectorAll('.dialrot').forEach((b) => b.addEventListener('click', () => {
    if (lockBusy()) return;
    const d = +b.dataset.d;
    at = (at + d + n) % n; rot -= d * 360 / n;
    Sound.tick(); draw();
  }));
  let done = false;
  $('popBody').querySelector('.dialclick').addEventListener('click', () => {
    if (done || lockBusy()) return;
    got.push(set[at]);
    Sound.dial(); draw();
    if (got.length < code.length) return;
    if (got.every((c, i) => c === code[i])) { done = true; lockRight(opt); return; }
    setTimeout(() => { lockWrong(); got.length = 0; draw(); }, 250);
  });
  draw();
}

/* ---------- 동전 내기: 영어로 말한 값만큼 동전 놓기 ---------- */
function openCoins(pz, done) {
  const COINS = [500, 100, 50, 10];
  let round = 0, busy = false;
  const tray = [];
  openPop('coins', pz.title, `
    <div class="cnshop"><span class="cnwho">${pz.who || '🦝'}</span><span class="say cnsay"></span><span class="cnitem"></span></div>
    <div class="cntray"><div class="cntin"></div><b class="cnsum">0원</b></div>
    <div class="row-center cnbank">${COINS.map((v) => `<button class="cncoin c${v}" data-v="${v}">${v}</button>`).join('')}<button id="btnPay" class="btn big cnpay">내기</button></div>
    <div class="row-center seqdots cndots">${pz.rounds.map(() => '<i></i>').join('')}</div>`);
  const sum = () => tray.reduce((a, b) => a + b, 0);
  const drawTray = () => {
    $('popBody').querySelector('.cntin').innerHTML = tray.map((v, i) => `<button class="cncoin small c${v}" data-k="${i}">${v}</button>`).join('');
    $('popBody').querySelector('.cnsum').textContent = `${sum()}원`;
    $('popBody').querySelectorAll('.cntin .cncoin').forEach((b) => b.addEventListener('click', () => { if (busy) return; tray.splice(+b.dataset.k, 1); Sound.click(); drawTray(); }));
  };
  const show = () => {
    const r = pz.rounds[round];
    $('popBody').querySelector('.cnsay').textContent = r.say;
    $('popBody').querySelector('.cnitem').textContent = r.e;
    fitText($('popBody').querySelector('.cnsay'), 26, 15);
    tray.length = 0; drawTray();
    document.querySelectorAll('.cndots i').forEach((d, n) => { d.className = n < round ? 'on' : ''; d.style.background = n < round ? '#ffd84d' : ''; });
  };
  $('popBody').querySelectorAll('.cnbank .cncoin').forEach((b) => b.addEventListener('click', () => {
    if (busy || lockBusy() || tray.length >= 14) return;
    tray.push(+b.dataset.v); Sound.coin(); drawTray();
  }));
  $('btnPay').addEventListener('click', () => {
    if (busy || lockBusy()) return;
    if (sum() === pz.rounds[round].price) {
      busy = true; Sound.register(); round++;
      setTimeout(() => { if (round >= pz.rounds.length) { document.querySelectorAll('.cndots i').forEach((d) => { d.className = 'on'; d.style.background = '#ffd84d'; }); puzzleWin(done); } else { busy = false; show(); } }, 700);
      return;
    }
    lockWrong(); tray.length = 0; drawTray();
  });
  show();
}

/* ---------- 마녀 마무리: 낱말·그림 카드 짝 맞추기 (중간에 마녀가 뒤섞음) ---------- */
function bossMemory() {
  quiz = null;
  popKind = 'quiz boss memory';
  hideCombo();
  const pairs = room().bossPairs;
  let cards = shuffle([...pairs.map((p, i) => ({ id: i, t: p.e, pic: true })), ...pairs.map((p, i) => ({ id: i, t: p.w, pic: false }))]);
  const matched = new Set();
  let open = [], busy = false, mixes = 0;
  $('popBody').innerHTML = `<div class="memgrid"></div>`;
  const grid = $('popBody').querySelector('.memgrid');
  const draw = () => {
    grid.innerHTML = cards.map((c, k) => `<button class="memcard ${matched.has(c.id) ? 'done' : ''} ${open.includes(k) || matched.has(c.id) ? 'up' : ''} ${c.pic ? 'pic' : 'word'}" data-k="${k}"><span class="mback">?</span><span class="mfront">${escapeHTML(c.t)}</span></button>`).join('');
    grid.querySelectorAll('.memcard').forEach((b) => b.addEventListener('click', () => flip(+b.dataset.k)));
  };
  const flip = (k) => {
    if (busy || open.includes(k) || matched.has(cards[k].id) || popKind !== 'quiz boss memory') return;
    open.push(k); Sound.click(); draw();
    if (open.length < 2) return;
    busy = true;
    const [a, b] = open.map((x) => cards[x]);
    if (a.id === b.id) {
      matched.add(a.id); open = []; Sound.correct();
      const pic = $('popPic'); pic.classList.remove('hurt'); void pic.offsetWidth; pic.classList.add('hurt');
      setTimeout(() => {
        draw(); busy = false;
        if (matched.size >= pairs.length) return memoryWin();
        if ((matched.size === 2 || matched.size === 4) && mixes < 2) {
          mixes++;
          say('"뒤죽박죽~!" 마녀가 국자로 카드를 휘저었다!', 'boing');
          grid.classList.add('mix');
          setTimeout(() => {
            const rest = cards.map((c, i) => i).filter((i) => !matched.has(cards[i].id));
            const moved = shuffle(rest.map((i) => cards[i]));
            rest.forEach((i, n) => { cards[i] = moved[n]; });
            grid.classList.remove('mix'); draw();
          }, 600);
        }
      }, 400);
    } else {
      Sound.locked();
      setTimeout(() => { open = []; draw(); busy = false; }, 900);
    }
  };
  const memoryWin = () => {
    busy = true;
    Sound.fanfare(); confetti(180);
    say(room().bossWinText || '마녀가 국자를 툭 떨어뜨렸다!', 'item');
    $('pop').classList.add('hit');
    setTimeout(() => {
      if (!popKind || !popKind.startsWith('quiz boss')) return;
      $('pop').classList.remove('hit');
      closePop();
      const d = bossDone; bossDone = null; if (d) d();
    }, 1300);
  };
  say(room().bossFinaleText || '마녀가 카드를 뒤죽박죽 섞어 버렸다!', 'boing');
  draw();
}

const GOAL_MIN = [6, 8, 10, 10, 13, 12, 13, 15, 16, 18]; // 마을마다 목표 시간(분)
const capesOpen = () => game.stars.reduce((a, b) => a + b, 0);
function openCloset() {
  const hatTiles = [{ id: null, name: '기본', icon: '🙂' }, ...HATS];
  const capeTiles = [{ id: null, name: '없음' }, ...CAPES];
  const sw = (c) => `<i class="swatch" style="background:#${c.color.toString(16).padStart(6, '0')}"></i>`;
  openPop('closet', '옷장', `
    <div class="closet-sec cs1"><div class="closet-label">모자</div>
    <div class="row-center tiles wrap">${hatTiles.map((h, i) => { const lock = i > game.hatsOpen; return `<button class="tile ${lock ? 'locked' : ''} ${!lock && h.id === game.hat ? 'on' : ''}" data-kind="hat" data-i="${i}"><span class="ti">${lock ? '🔒' : h.icon}</span><span class="tl">${lock ? '?' : h.name}</span></button>`; }).join('')}</div></div>
    <div class="closet-sec cs2"><div class="closet-label">망토</div>
    <div class="row-center tiles wrap">${capeTiles.map((c, i) => { const lock = i > capesOpen(); return `<button class="tile ${lock ? 'locked' : ''} ${!lock && c.id === game.cape ? 'on' : ''}" data-kind="cape" data-i="${i}"><span class="ti">${lock ? '🔒' : c.id ? sw(c) : '✖'}</span><span class="tl">${lock ? '?' : c.name}</span></button>`; }).join('')}</div></div>`);
  document.querySelectorAll('#popBody .tile').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    if (b.dataset.kind === 'hat') { if (i > game.hatsOpen) return; equipHat(i ? HATS[i - 1].id : null); }
    else { if (i > capesOpen()) return; equipCape(i ? CAPES[i - 1].id : null); }
    Sound.click();
    if (avatar) avatar.react('wave');
    openCloset();
  }));
}
function equipHat(id) { game.hat = id; if (avatar) avatar.player.setHat(id); save(); }
function equipCape(id) { game.cape = id; if (avatar) avatar.player.setCape(id); save(); }
$('btnCloset').addEventListener('click', () => { if (game.state === 'play') { Sound.click(); openCloset(); } });
$('btnSound').addEventListener('click', () => {
  Sound.on = !Sound.on;
  Music.mute();
  $('btnSound').textContent = Sound.on ? '🔊' : '🔇';
  $('btnSound').classList.toggle('off', !Sound.on);
});

/* ---------- 탈출 ---------- */
function escapeRoom() {
  if (game.rs.escaped) return;
  game.rs.escaped = true;
  const vi = vIndex();
  game.keys[vi] = 1;
  updateHUD();
  Sound.door();
  setTimeout(() => Sound.fanfare(), 500);
  confetti(160);
  if (avatar) avatar.react('dance');
  const unlock = HATS[vi];
  if (unlock) { if (vi + 1 > game.hatsOpen) game.hatsOpen = vi + 1; equipHat(unlock.id); }
  const part = partOf(game.room);
  const last = game.room >= part.to;
  // 마을 도장: 목표 시간 안 · 하나도 안 틀리기 · 황금 별
  const dt = game.time - game.rs.t0, dw = game.wrong - game.rs.w0, goal = GOAL_MIN[vi] * 60;
  const got = [dt <= goal, dw === 0, !!game.stars[vi]];
  const before = game.seals[vi] | 0;
  game.seals[vi] = before | bits(got);
  // 마을 기록(서버 랭킹용): 걸린 시간·틀린 수·찾은 보물 — 마을마다 가장 좋은 값만 남김
  const jk = treasuresIn(room().id);
  if (dt >= 30) { const key = 'v' + vi, o = ME.v[key]; ME.v[key] = o ? { t: Math.min(o.t, Math.round(dt)), w: Math.min(o.w, dw), j: Math.max(o.j, jk) } : { t: Math.round(dt), w: dw, j: jk }; }
  if (!ME.test) try { localStorage.setItem(SEAL_KEY, JSON.stringify(game.seals)); } catch (e) { /* 무시 */ }
  const seal = (i, icon, label, val) => `<div class="tile seal${got[i] ? ' got' : ''}" data-i="${i}"><span class="sic">${icon}</span><span class="slb">${label}</span><b class="sval">${val}</b>${got[i] && !(before >> i & 1) ? '<i class="snew">처음!</i>' : ''}</div>`;
  openPop('clear', '탈출 성공!', `
    <div class="clear-main">🚪✨</div>
    <div class="clear-title">${room().name} 탈출!</div>
    <div class="seals">
      ${seal(0, '⏱', `${GOAL_MIN[vi]}분 안에`, fmtTime(dt))}
      ${seal(1, '🎯', '안 틀리기', dw ? `${dw}개 틀림` : '완벽!')}
      ${seal(2, '★', '황금 별', got[2] ? '찾음' : '못 찾음')}
    </div>
    ${unlock ? `<div class="tile clear-reward"><span class="ti">${unlock.icon}</span><span>새 모자 · ${unlock.name}</span></div>` : ''}
    <div class="btns"><button id="btnNext" class="btn big">${last ? '꿈에서 깨기' : '다음 마을로 ▶'}</button></div>`);
  game.stampRun = (game.stampRun | 0) + got.filter(Boolean).length;
  // 탈출 화면에서 창을 닫아도 다음 마을부터 이어 하도록
  if (!last) { const k = game.room; game.room = k + 1; saveLocal(); game.room = k; }
  chat.brags = [`🚪 ${vi + 1}마을 탈출! ⏱ ${fmtTime(dt)}`];
  const rankP = ME.id ? (classOrder(vi), pushNow(false).then(() => Net.all()).catch(() => null)) : null;
  document.querySelectorAll('.seal').forEach((el, i) => setTimeout(() => {
    if (popKind !== 'clear') return;
    el.classList.add('stamped');
    if (got[i]) { Sound.stamp(); const [x, y] = centerOf(el); sparkle(x, y, 14, ['#ffd84a', '#ff7eb6', '#ffffff'], 200); } else Sound.stampMiss();
  }, 700 + i * 450));
  $('btnNext').addEventListener('click', () => {
    Sound.click();
    if (rankP) showRanks(vi, dt, dw, jk, rankP, last, goOn);
    else goOn();
  });
  function goOn() {
    game.state = 'transition';
    const next = game.room + 1;
    if (!last) { game.room = next; game.rs = freshRoomState(); save(); }
    fadeTo(() => {
      if (last) playScenes(part.fin, () => showEnding(part));
      else if (next >= ROOMS.length) showSoon();
      else playScenes('t' + next, () => startRoom(next));
    });
  }
}

// 같은 반에서 이 마을을 이미 넘은 친구 수 + 1 (끝까지 깬 친구도 넘은 것으로 셈)
async function classOrder(vi) {
  const id = ME.id, cls = id.split('_')[0];
  const all = await Net.all().catch(() => null);
  if (!all || popKind !== 'clear' || ME.id !== id) return;
  const n = Object.entries(all).filter(([k, v]) => k !== id && k.split('_')[0] === cls && v && (((v.ks | 0) >> vi) & 1 || v[partOf(vi).bk])).length + 1;
  const el = document.querySelector('.clear-main');
  if (!el) return;
  el.classList.add('rank');
  el.textContent = n === 1 ? '🥇 우리 반 첫 번째 탈출!' : `🏃 우리 반 ${n}번째 탈출!`;
  if (n === 1) { Sound.star(); const [x, y] = centerOf(el); sparkle(x, y, 30, ['#ffd84a', '#ffffff'], 240); }
}

// 마을마다 우리 반 랭킹: 탈출 화면 → [랭킹 창] → 다음 마을 컷신
function showRanks(vi, dt, dw, jk, rankP, last, goOn) {
  const id = ME.id, cls = id.split('_')[0], key = 'v' + vi;
  const cats = [
    { icon: '⚡', label: '빠른 탈출', sort: (a, b) => a.t - b.t || a.w - b.w, val: (r) => fmtTime(r.t) },
    { icon: '🎯', label: '안 틀리기', sort: (a, b) => a.w - b.w || a.t - b.t, val: (r) => `${r.w}개` },
    { icon: '💎', label: '보물 찾기', sort: (a, b) => b.j - a.j || a.t - b.t, val: (r) => `${r.j}개` },
  ].filter((c) => TREASURE_ON || c.icon !== '💎');
  const col = (c, body) => `<div class="rcol">${'<div class="rch">' + c.icon + ' ' + c.label + '</div>'}${body}</div>`;
  openPop('rank', `🏆 ${vi + 1}마을 우리 반 랭킹`, `
    <div class="rcols n${cats.length}">${cats.map((c) => col(c, '<div class="rr wait">⋯</div>')).join('')}</div>
    <div class="btns"><button id="btnRankGo" class="btn big">${last ? '꿈에서 깨기' : '다음 마을로 ▶'}</button></div>`);
  let gone = false;
  $('btnRankGo').addEventListener('click', () => { if (gone) return; gone = true; Sound.click(); goOn(); });
  const medal = ['🥇', '🥈', '🥉'];
  const fill = (all) => {
    if (gone || popKind !== 'rank' || ME.id !== id) return;
    const rows = Object.entries(all || {}).filter(([k, v]) => k !== id && k.split('_')[0] === cls && v && v.v && v.v[key]).map(([k, v]) => ({ id: k, ...v.v[key] }));
    const me = ME.v[key] || { t: Math.round(dt), w: dw, j: jk };
    rows.push({ id, ...me });
    const row = (r, k) => `<div class="rr${r.id === id ? ' me' : ''}"><span class="rn">${medal[k] || k + 1}</span><span class="rw">${r.id === id ? '나' : escapeHTML(r.id.split('_')[1]) + '번'}</span><span class="rv">${r._v}</span></div>`;
    const cols = $('popBody').querySelectorAll('.rcol');
    cats.forEach((c, ci) => {
      const L = rows.slice().sort(c.sort).map((r) => ({ ...r, _v: c.val(r) }));
      const k = L.findIndex((r) => r.id === id);
      if (k === 0 && L.length > 1) chat.brags.unshift(`🥇 ${vi + 1}마을 ${c.icon}${c.label} 1등!`);
      let h = L.slice(0, 5).map(row).join('');
      if (k >= 5) h += `<div class="rr gap">⋮</div>` + row(L[k], k);
      cols[ci].innerHTML = '<div class="rch">' + c.icon + ' ' + c.label + '</div>' + h;
      cols[ci].classList.toggle('first', k === 0);
    });
    if (rows.length && cats.some((c) => rows.slice().sort(c.sort)[0].id === id)) { Sound.star(); const el = $('popBody').querySelector('.rcol.first'); if (el) { const [x, y] = centerOf(el); sparkle(x, y, 24, ['#ffd84a', '#ffffff'], 220); } }
  };
  Promise.race([rankP, new Promise((r) => setTimeout(() => r(null), 6000))]).then(fill, () => fill(null));
}

/* ---------- 반 채팅 (자랑하기) — 같은 반끼리만, 선생님이 끄고 지울 수 있음 ---------- */
const BAD = /(시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|ㅅ1ㅂ|시바|씨바|병신|븅신|ㅂㅅ|개새|새끼|ㅅㄲ|지랄|ㅈㄹ|존나|졸라|ㅈㄴ|닥쳐|꺼져|미친|ㅁㅊ|죽어|뒤져|엿\s?먹|느금|니애미|애미|애비|fuck|shit|bitch)/gi;
const cleanChat = (t) => t.replace(BAD, (m) => '♥'.repeat(Math.min(3, m.length)));
const FUN_BRAG = ['😎 이 정도는 쉽지~', '🏃 따라올 수 있으면 와 봐!', '👀 누가 나보다 빨라?', '🔥 오늘 컨디션 최고!', '🤫 힌트 안 쓰고 깼다', '👑 탈출왕은 나야 나'];
const chat = { stop: null, offStop: null, msgs: [], off: false, open: false, last: 0, seenAt: 0, brags: [] };
function chatStopAll() {
  if (chat.stop) chat.stop(); if (chat.offStop) chat.offStop();
  chat.stop = chat.offStop = null; chat.msgs = []; chat.open = false;
  $('chatBox').classList.add('hidden'); $('btnChat').classList.add('hidden');
}
function chatStart() {
  chatStopAll();
  if (!ME.id || !ONLINE) return;
  $('btnChat').classList.remove('hidden');
  const cls = ME.id.split('_')[0];
  chat.stop = Net.chatWatch(cls, (list) => { chat.msgs = list; drawChat(); });
  chat.offStop = Net.watch(D5 + '/off/' + cls, (v) => { chat.off = v === true; drawChat(); });
}
function bragList() {
  const out = chat.brags.slice(0, 2);
  const tc = game.treasures.length;
  if (tc) out.push(`💎 보물 ${tc}개 찾았다`);
  const st = game.stars.reduce((a, b) => a + b, 0);
  if (st) out.push(`★ 황금 별 ${st}개`);
  const f = FUN_BRAG.slice().sort(() => Math.random() - 0.5);
  while (out.length < 4) out.push(f.pop());
  return out.slice(0, 4);
}
function drawChat() {
  const mine = ME.id;
  chat.msgs = chat.msgs.filter((x) => Date.now() - (x.at || 0) < 3 * 3600e3);   // 12/20 3시간 지난 말은 안 보임
  const newest = chat.msgs.reduce((m, x) => Math.max(m, x.at || 0), 0);
  if (chat.open) chat.seenAt = newest;
  const unread = chat.msgs.some((x) => x.id !== mine && (x.at || 0) > chat.seenAt);
  $('chatDot').classList.toggle('hidden', !unread || chat.open);
  if (!chat.open) return;
  const L = $('chatList');
  L.innerHTML = chat.msgs.map((x) => `<div class="cm${x.id === mine ? ' me' : ''}"><b>${escapeHTML(String(x.id).split('_')[1] || '?')}번</b><span>${escapeHTML(cleanChat(String(x.t || '')))}</span></div>`).join('') || '<div class="cm none">💬</div>';
  L.scrollTop = L.scrollHeight;
  $('chatTxt').disabled = chat.off; $('btnChatSend').disabled = chat.off;
  $('chatTxt').placeholder = chat.off ? '🔒' : '';
  $('chatBrag').innerHTML = chat.off ? '' : bragList().map((t) => `<button class="btn brag">${escapeHTML(t)}</button>`).join('');
  $('chatBrag').querySelectorAll('.brag').forEach((b) => b.addEventListener('click', () => sendChat(b.textContent)));
}
async function sendChat(text) {
  const t = cleanChat(String(text || '').trim()).slice(0, 40);
  if (!t || chat.off || !ME.id) return;
  if (Date.now() - chat.last < 5000) { const b = $('btnChatSend'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); Sound.locked(); return; }
  chat.last = Date.now();
  $('chatTxt').value = '';
  Sound.click();
  const ok = await Net.chatSend(ME.id.split('_')[0], ME.id, t);
  if (!ok) Sound.locked();
}
$('btnChat').addEventListener('click', () => { Sound.click(); chat.open = !chat.open; $('chatBox').classList.toggle('hidden', !chat.open); drawChat(); if (chat.open) setTimeout(() => $('chatTxt').focus(), 50); });
$('btnChatX').addEventListener('click', () => { Sound.click(); chat.open = false; $('chatBox').classList.add('hidden'); drawChat(); });
$('btnChatSend').addEventListener('click', () => sendChat($('chatTxt').value));
$('chatTxt').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') sendChat($('chatTxt').value); });

/* ---------- 아직 안 만든 마을 ---------- */
function showSoon() {
  setBg(null, '#f3e6ff');
  showScreen('play');
  game.state = 'play';
  openPop('clear', '꿈나라', `
    <div class="clear-main">🚧</div>
    <div class="clear-title">다음 마을은 곧 열려요!</div>
    <div class="btns"><button id="btnSoon" class="btn big">처음 화면</button></div>`);
  $('btnSoon').addEventListener('click', () => { Sound.click(); location.reload(); });
}

/* ---------- 엔딩 ---------- */
let endFxT = 0;
async function showRank(p, nx) {
  const row = $('endRankRow');
  row.classList.toggle('hidden', !ME.id);
  if (!ME.id) return;
  $('endRank').textContent = '…';
  const bk = p.bk, cur = ME.best[bk];
  const mine = { t: Math.floor(game.time), w: game.wrong, s: partStars(p) };
  ME.n = (ME.n | 0) + 1;
  if (mine.t >= 240 && (!cur || mine.t < cur.t || (mine.t === cur.t && mine.w < cur.w))) ME.best[bk] = mine;
  if (nx) { startPartState(nx); await pushNow(false); } else await pushNow(true);
  const all = await Net.all();
  if (!all) { $('endRank').textContent = '-'; return; }
  const list = Object.entries(all).filter(([, v]) => v && v[bk]).map(([id, v]) => ({ id, t: v[bk].t, w: v[bk].w }));
  list.sort((a, b) => a.t - b.t || a.w - b.w);
  const k = list.findIndex((x) => x.id === ME.id);
  $('endRank').textContent = k < 0 ? '-' : `${k + 1}등 / ${list.length}명`;
}
// 다음 부가 만들어져 있으면 그 부 처음으로 (시간·틀림은 부마다 새로)
const nextPart = (p) => PARTS.find((q) => q.n === p.n + 1 && q.from < ROOMS.length);
function startPartState(p) {
  game.room = p.from; game.time = 0; game.wrong = 0;
  game.combo = 0; game.bestCombo = 0; game.flash = 0; game.stampRun = 0;
  game.rs = freshRoomState();
}
function saveAt(p) {
  const keep = { room: game.room, time: game.time, wrong: game.wrong };
  Object.assign(game, { room: p.from, time: 0, wrong: 0 });
  save();
  Object.assign(game, keep);
}
function showEnding(p = PARTS[0]) {
  game.hatsOpen = Math.max(game.hatsOpen, Math.min(HATS.length, p.to + 1));
  const nx = nextPart(p);
  setBg(p.bg, '#fff1e0');
  showScreen('ending');
  game.state = 'ending';
  $('endTitle').textContent = p.title;
  $('endLine').textContent = p.line;
  $('endTime').textContent = fmtTime(game.time);
  $('endWrong').textContent = `${game.wrong}개`;
  $('endStars').textContent = `${partStars(p)} / 5`;
  const ids = ROOMS.slice(p.from, p.to + 1).map((r) => r.id);
  const jk = game.treasures.filter((j) => ids.includes(j.split(':')[0])).length;
  $('endJokes').textContent = `${jk} / ${ids.length * TREASURE_PER}`;
  $('endJokes').parentElement.classList.toggle('hidden', !TREASURE_ON);
  $('endStars').parentElement.classList.toggle('wide', !TREASURE_ON);
  const titles = [
    [game.wrong === 0, '🎯 백발백중'],
    [game.bestCombo >= 8, '🔥 콤보왕'],
    [(game.stampRun | 0) >= 15, '🏅 도장왕'],
    [partStars(p) >= 5, '⭐ 보물 사냥꾼'],
    [jk >= 20, '💎 보물 사냥꾼'],
    [game.flash >= 8, '⚡ 번개손'],
    [game.time < 20 * 60, '🚀 번개 탈출'],
  ].filter((t) => t[0]).map((t) => t[1]).slice(0, 3);
  if (!titles.length) titles.push('🌱 꿈나라 모험가');
  $('endTitles').innerHTML = titles.map((t, i) => `<span class="ttl" style="animation-delay:${0.4 + i * 0.25}s">${t}</span>`).join('');
  $('btnNextPart').classList.toggle('hidden', !nx);
  if (nx) $('btnNextPart').textContent = `${nx.n}부로 ▶`;
  $('btnAgain').classList.toggle('alt', !!nx);
  $('btnNextPart').onclick = () => {
    Sound.click();
    fadeTo(() => {
      if (avatar) avatar.mount($('avatarBox'));
      startPartState(nx);
      save();
      game.state = 'transition';
      playScenes(nx.open, () => startRoom(nx.from));
    });
  };
  // 이 크롬북 저장: 다음 부가 있으면 그 부 처음으로, 없으면 지움 (서버 저장은 showRank에서)
  if (nx) saveAt(nx); else clearSave();
  if (avatar) { avatar.mount($('endAvatar')); avatar.react('dance'); }
  showRank(p, nx);
  Sound.fanfare();
  confetti(200);
  setTimeout(() => { if (game.state === 'ending') Music.play('ending'); }, 1600);
}
$('btnAgain').addEventListener('click', () => {
  Sound.click();
  fadeTo(() => {
    if (avatar) avatar.mount($('avatarBox'));
    newGame(null);
    $('btnContinue').classList.add('hidden');
    if (ME.id) $('titleBtns').classList.remove('hidden');
    setBg('assets/opening/06.jpg');
    showScreen('title');
    game.state = 'title';
    Music.play('title');
  });
});

/* =============================================================
   HUD
   ============================================================= */
const KEY_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="10" cy="16" r="6.5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M16 16h13M24 16v6M28.5 16v4.5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
$('keySlots').innerHTML = [0, 1, 2, 3, 4].map(() => `<span class="keyslot">${KEY_SVG}</span>`).join('');
const fmtTime = (s) => { s = Math.floor(s); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const partStars = (p) => game.stars.slice(p.from, p.to + 1).reduce((a, b) => a + b, 0);
function updateHUD() {
  const p = partOf(game.room);
  document.querySelectorAll('.keyslot').forEach((el, k) => el.classList.toggle('got', !!game.keys[p.from + k]));
  $('starTxt').textContent = partStars(p);
  $('wrongTxt').textContent = game.wrong;
  $('timeTxt').textContent = fmtTime(game.time);
}

/* 글자가 칸을 넘으면 글씨를 줄임 */
function inner(box) {
  const cs = getComputedStyle(box);
  return {
    w: box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2,
    h: box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2,
  };
}
function fitText(el, max, min, allowWrap = false) {
  const room = inner(el.parentElement);
  el.style.whiteSpace = 'nowrap';
  el.style.display = '';
  el.style.maxWidth = '';
  el.style.fontSize = max + 'px';
  let s = max;
  const wide = () => Math.max(el.offsetWidth, el.scrollWidth) > room.w;
  while (s > min && wide()) { s -= 1; el.style.fontSize = s + 'px'; }
  if (allowWrap && wide()) {
    el.style.whiteSpace = 'normal';
    el.style.display = 'block';
    el.style.maxWidth = room.w + 'px';
    s = max;
    el.style.fontSize = s + 'px';
    while (s > min && el.offsetHeight > room.h) { s -= 1; el.style.fontSize = s + 'px'; }
  }
}
function fitBlock(el, max, min) {
  const room = inner(el.parentElement);
  el.style.fontSize = max + 'px';
  let s = max;
  while (s > min && (el.offsetHeight > room.h || el.scrollWidth > room.w + 2)) { s -= 1; el.style.fontSize = s + 'px'; }
}

/* =============================================================
   시작 · 이어하기
   ============================================================= */
function newGame(from) {
  Object.assign(game, { room: 0, keys: zeros(), stars: zeros(), wrong: 0, time: 0, hatsOpen: 0, hat: null, cape: null, jokes: [], treasures: [], combo: 0, bestCombo: 0, flash: 0, stampRun: 0 });
  try { const o = JSON.parse(localStorage.getItem(SEAL_KEY) || 'null'); if (Array.isArray(o)) game.seals = fit(o); } catch (e) { /* 무시 */ }
  if (from) {
    game.room = clamp(from.room | 0, 0, NV - 1);
    game.keys = fit(from.keys);
    game.stars = fit(from.stars);
    game.wrong = from.wrong | 0;
    game.time = from.time || 0;
    game.hatsOpen = from.hatsOpen | 0;
    game.hat = from.hat || null;
    game.cape = from.cape || null;
    if (Array.isArray(from.jokes)) game.jokes = from.jokes.slice(0, 200);
    if (Array.isArray(from.treasures)) game.treasures = from.treasures.slice(0, 100);
    game.bestCombo = from.bestCombo | 0;
    game.flash = from.flash | 0;
    game.stampRun = from.stampRun | 0;
  }
  if (avatar) { avatar.player.setHat(game.hat); avatar.player.setCape(game.cape); }
}
// 처음 화면을 한 번 누르면 소리 준비 + 처음 화면 음악
$('title').addEventListener('pointerdown', () => {
  Sound.init();
  if (game.state === 'title') Music.play('title');
});
// 실수로 처음부터 누르는 것 막기: 기록이 있으면 한 번 더 묻고, 지난 기록은 보관해 되돌릴 수 있게
const BK_KEY = SAVE_KEY + '-bk';
function progressOf() {
  const lc = loadSave(), sp = ME.p;
  const lr = lc ? (lc.room | 0) + (lc.rs && lc.rs.bag && lc.rs.bag.length ? 0.5 : 0) : -1;
  const sr = sp ? (sp.r | 0) : -1;
  const far = Math.max(lr, sr, sp && sp.ks ? unbits(sp.ks).lastIndexOf(1) + 1 : -1);
  const has = (lc && ((lc.room | 0) > 0 || (lc.time | 0) > 60 || (lc.rs && lc.rs.bag && lc.rs.bag.length))) || (sp && ((sp.r | 0) > 0 || (sp.ks | 0) > 0));
  return { has: !!has, room: Math.floor(Math.max(0, far)), lc, sp };
}
function backupNow(pr) {
  try { if (pr.lc) localStorage.setItem(BK_KEY, JSON.stringify(pr.lc)); } catch (e) { /* 무시 */ }
  const src = pr.sp && (pr.sp.r | 0) >= ((pr.lc && pr.lc.room) | 0) ? { r: pr.sp.r | 0, ks: pr.sp.ks | 0, st: pr.sp.st | 0, t: pr.sp.t | 0, w: pr.sp.w | 0 }
    : pr.lc ? { r: pr.lc.room | 0, ks: bits(pr.lc.keys || []), st: bits(pr.lc.stars || []), t: pr.lc.time | 0, w: pr.lc.wrong | 0 } : null;
  if (src && src.r > 0) ME.bk = src;
}
function showRestore() {
  let bk = null;
  try { bk = JSON.parse(localStorage.getItem(BK_KEY) || 'null'); } catch (e) { bk = null; }
  const lr = bk ? bk.room | 0 : -1, sr = ME.bk ? ME.bk.r | 0 : -1;
  const pr = progressOf();
  const best = Math.max(lr, sr);
  const on = best > 0 && best > pr.room;
  $('btnRestore').classList.toggle('hidden', !on);
  if (on) $('restoreTxt').textContent = `지난 기록 ${best + 1}마을부터`;
}
$('btnRestore').addEventListener('click', () => {
  Sound.init(); Sound.click();
  let bk = null;
  try { bk = JSON.parse(localStorage.getItem(BK_KEY) || 'null'); } catch (e) { bk = null; }
  const useLocal = bk && (!ME.bk || (bk.room | 0) >= (ME.bk.r | 0));
  if (useLocal) { newGame(bk); }
  else { newGame(null); game.room = ME.bk.r | 0; game.keys = unbits(ME.bk.ks); game.stars = unbits(ME.bk.st); game.time = ME.bk.t | 0; game.wrong = ME.bk.w | 0; }
  game.rs = null;
  save();
  if (ME.id) pushNow(true);
  try { localStorage.removeItem(BK_KEY); } catch (e) { /* 무시 */ }
  ME.bk = null;
  $('btnRestore').classList.add('hidden');
  $('btnContinue').classList.remove('hidden');
  $('btnContinue').click();
});
$('btnNewKeep').addEventListener('click', () => { Sound.click(); $('newCard').classList.add('hidden'); $('titleBtns').classList.remove('hidden'); $('btnContinue').click(); });
$('btnNewGo').addEventListener('click', () => { Sound.click(); $('newCard').classList.add('hidden'); $('titleBtns').classList.remove('hidden'); backupNow(progressOf()); startNew(); });
$('btnStart').addEventListener('click', () => {
  Sound.init();
  Sound.click();
  const pr = progressOf();
  if (pr.has) {
    $('newTxt').textContent = `${pr.room + 1}마을까지 했어요. 처음부터 할까요?`;
    $('titleBtns').classList.add('hidden');
    $('btnRestore').classList.add('hidden');
    $('newCard').classList.remove('hidden');
    return;
  }
  startNew();
});
function startNew() {
  Music.preload(['v1']);
  clearSave();
  newGame(null);
  if (ME.p) {
    game.hatsOpen = ME.p.ho | 0;
    game.hat = ME.p.hat || null;
    game.cape = ME.p.cape || null;
    if (avatar) { avatar.player.setHat(game.hat); avatar.player.setCape(game.cape); }
    pushNow(true);
  }
  startIntro();
}
$('btnContinue').addEventListener('click', () => {
  Sound.init();
  Music.preload(['v1']);
  Sound.click();
  // 서버 기록과 이 크롬북 기록 중 더 많이 간 쪽에서 이어 하기
  const sv = ME.id && ME.p ? fromServer(ME.p) : null, lc = loadSave();
  const from = sv && lc ? ((lc.room | 0) >= sv.room ? lc : sv) : (sv || lc);
  newGame(from);
  const keep = from && from.rs && from.rs.room === game.room ? from.rs : null;
  const pt = PARTS.find((q) => q.n > 1 && q.from === game.room);
  game.state = 'transition';
  fadeTo(() => {
    if (game.room >= ROOMS.length) return showSoon();
    if (pt && !keep && !game.time) { if (avatar) avatar.mount($('avatarBox')); return playScenes(pt.open, () => startRoom(game.room)); }
    startRoom(game.room, keep);
  });
});

/* =============================================================
   메인 루프
   ============================================================= */
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frame(dt);
}
let lastSec = -1;
function frame(dt) {
  if (game.state === 'play' || game.state === 'popup') game.time += dt;
  const sec = Math.floor(game.time);
  if (sec !== lastSec) { lastSec = sec; $('timeTxt').textContent = fmtTime(game.time); if (sec % 10 === 0 && (game.state === 'play' || game.state === 'popup')) saveLocal(); }
  if (avatar && (game.state === 'play' || game.state === 'popup' || game.state === 'ending' || game.state === 'transition')) {
    avatar.fit(avatar.canvas.parentElement);
    avatar.update(dt);
    if (game.state === 'ending' && !avatar.player.emote) avatar.react('dance');
  }
  if (game.state === 'ending') {
    endFxT -= dt;
    if (endFxT <= 0) { endFxT = 2.5; confetti(60); }
  }
  fxUpdate(dt);
}

/* 처음 화면 */
resize();
setBg('assets/opening/06.jpg');

/* =============================================================
   로그인 (반·번호·비밀번호 4자리) · 선생님 화면
   ============================================================= */
let tMode = false, tFirst = false, fails = 0, lockUntil = 0;
const onlyNum = (e) => { e.target.value = e.target.value.replace(/\D/g, ''); lMsg(''); };
['inCls', 'inNo', 'inPin', 'inT1'].forEach((k) => {
  $(k).addEventListener('input', onlyNum);
  $(k).addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnLogin').click(); e.stopPropagation(); });
});
$('inCls').addEventListener('input', (e) => { if (e.target.value.length >= 1 && +e.target.value > 1) $('inNo').focus(); });
$('inNo').addEventListener('input', (e) => { if (e.target.value.length >= 2) $('inPin').focus(); });
function lMsg(t) { $('lMsg').textContent = t || ''; }
function lBad(t) {
  lMsg(t);
  Sound.locked();
  const c = $('loginCard');
  c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
}
function lBusy(b) { $('loginCard').classList.toggle('busy', b); }
async function setLoginMode(t) {
  tMode = t; tFirst = false;
  lMsg('');
  $('btnTeacher').textContent = t ? '학생' : '선생님';
  $('rowStu').classList.toggle('hidden', t);
  $('rowT1').classList.add('hidden');
  $('pinL').textContent = '비밀번호';
  $('inPin').maxLength = 6; ME.newPin = null;
  $('inPin').value = ''; $('inT1').value = '';
  if (!t) { $('inCls').focus(); return; }
  lBusy(true);
  const st = await Net.teacherState();
  lBusy(false);
  if (!tMode) return;
  if (st.err) { lMsg('인터넷 연결을 확인해 주세요'); return; }
  tFirst = !st.set;   // 12/20 비밀번호가 아직 없으면 초기 비밀번호 000000
  $('inPin').focus();
}
$('btnTeacher').addEventListener('click', () => { Sound.init(); Sound.click(); setLoginMode(!tMode); });
$('btnLogin').addEventListener('click', async () => {
  Sound.init();
  if (Date.now() < lockUntil) return lBad('잠시 뒤에 다시 해 주세요');
  const pin = $('inPin').value;
  if (tMode) {
    if (pin.length !== 6) return lBad('비밀번호 6자리');
    if (tFirst) {   // 12/20 아직 비밀번호가 없음: 초기 비밀번호 000000 → 새 비밀번호 정하기
      if (pin !== TPW.INIT) { fails++; if (fails >= 5) { lockUntil = Date.now() + 30000; fails = 0; } return lBad('비밀번호가 달라요'); }
      const np = await TPW.ask();
      lBusy(true); const r = await Net.teacherSet(np); lBusy(false);
      if (r.err) return lBad(r.err === 'net' ? '인터넷 연결을 확인해 주세요' : '이미 만들어져 있어요');
      if (MATE_T) MATE_T.setTKey('dream5', np);
      return openTeacher();
    }
    lBusy(true); const r = await Net.teacherLogin(pin); lBusy(false);
    if (r.err) { fails++; if (fails >= 5) { lockUntil = Date.now() + 30000; fails = 0; } return lBad(r.err === 'net' ? '인터넷 연결을 확인해 주세요' : '비밀번호가 달라요'); }
    let use = pin;
    if (pin === TPW.INIT) {
      use = await TPW.ask();
      lBusy(true); const r2 = await Net.teacherChange(pin, use); lBusy(false);
      if (r2.err) return lBad('인터넷 연결을 확인해 주세요');
    }
    if (MATE_T) MATE_T.setTKey('dream5', use);
    return openTeacher();
  }
  if (ME.newPin) {   // 예전 4자리로 들어온 뒤 새 6자리 정하기
    if (!/^\d{6}$/.test(pin)) { $('inPin').focus(); return lBad('비밀번호 6자리'); }
    lBusy(true); const c = await Net.changePin(ME.newPin.r.id, ME.newPin.r.h, pin); lBusy(false);
    if (c.err) return lBad('인터넷 연결을 확인해 주세요');
    const r0 = ME.newPin.r; ME.newPin = null; $('pinL').textContent = '비밀번호'; fails = 0;
    if (mateLink && r0.id === mateLink.cls + '_' + mateLink.no) { MATE.setKey('dream5', pin); mateLink = null; }
    return loggedIn(r0);
  }
  const cls = +$('inCls').value, no = +$('inNo').value;
  if (!(cls >= 1 && cls <= 19)) { $('inCls').focus(); return lBad('반을 넣어 주세요'); }
  if (!(no >= 1 && no <= 30)) { $('inNo').focus(); return lBad('번호는 1~30'); }
  if (!/^(\d{4}|\d{6})$/.test(pin)) { $('inPin').focus(); return lBad('비밀번호 6자리'); }
  lBusy(true);
  const r = await Net.stuLogin(cls, no, pin);
  lBusy(false);
  if (r.err) {
    if (r.err === 'pin') { fails++; if (fails >= 5) { lockUntil = Date.now() + 30000; fails = 0; } }
    return lBad(r.err === 'net' ? '인터넷 연결을 확인해 주세요' : r.err === 'pin6' ? '비밀번호 6자리' : '비밀번호가 달라요');
  }
  fails = 0;
  if (r.old4) { ME.newPin = { r }; $('inPin').value = ''; $('pinL').textContent = '새 비밀번호'; lMsg(''); $('inPin').focus(); return; }
  if (mateLink && r.id === mateLink.cls + '_' + mateLink.no) { MATE.setKey('dream5', pin); mateLink = null; }
  loggedIn(r);
});
function loggedIn(r) {
  const [cls, no] = r.id.split('_');
  ME.test = false; ME.id = r.id; ME.p = r.p || null; ME.n = (r.p && r.p.n) | 0; ME.best = {}; BKEYS.forEach((k) => { if (r.p && r.p[k]) ME.best[k] = r.p[k]; }); ME.v = Object.assign({}, (r.p && r.p.v) || {}); ME.bk = (r.p && r.p.bk) || null;
  Sound.unlock();
  $('whoTxt').textContent = `${cls}반 ${no}번`;
  $('loginCard').classList.add('hidden');
  $('btnTeacher').classList.add('hidden');
  $('whoTag').classList.remove('hidden');
  $('titleBtns').classList.remove('hidden');
  const p = ME.p;
  $('btnContinue').classList.toggle('hidden', !(p && (p.r > 0 || p.ks > 0 || p.t > 0) || loadSave()));
  showRestore();
  chatStart();
}
$('btnOut').addEventListener('click', () => {
  Sound.click();
  Net.stuOut();
  ME.id = null; ME.p = null; ME.n = 0; ME.best = {}; ME.v = {}; ME.bk = null;
  chatStopAll();
  $('newCard').classList.add('hidden'); $('btnRestore').classList.add('hidden');
  $('whoTag').classList.add('hidden');
  $('titleBtns').classList.add('hidden');
  $('loginCard').classList.remove('hidden');
  $('btnTeacher').classList.remove('hidden');
  $('inPin').value = '';
  setLoginMode(false);
});

// ---- 선생님 화면 ----
let tStop = null, tData = { u: {}, p: {} }, tArm = null;
function openTeacher() {
  Sound.unlock();
  $('inPin').value = ''; $('inT1').value = '';
  showScreen('teacher');
  game.state = 'teacher';
  const s1 = Net.watch(D5 + '/u', (v) => { tData.u = v; drawTeacher(); });
  const s2 = Net.watch(D5 + '/p', (v) => { tData.p = v; drawTeacher(); });
  tStop = () => { s1(); s2(); };
}
function drawTeacher() {
  const ids = [...new Set([...Object.keys(tData.u), ...Object.keys(tData.p)])];
  ids.sort((a, b) => { const [ac, an] = a.split('_').map(Number), [bc, bn] = b.split('_').map(Number); return ac - bc || an - bn; });
  const cnt = (m) => unbits(m).reduce((x, y) => x + y, 0);
  $('tList').innerHTML = ids.map((id) => {
    const p = tData.p[id] || {};
    const [c, n] = id.split('_');
    const now = p.t > 0 || p.r > 0 ? `${(p.r | 0) + 1}마을` : '-';
    const bk = [...BKEYS].reverse().find((k) => p[k]);
    const best = bk ? `${BKEYS.indexOf(bk) + 1}부 ${fmtTime(p[bk].t)}` : '-';
    return `<div class="trow td" data-id="${id}"><span>${c}-${n}</span><span><button class="btn tnow" data-room="1">${now}</button></span><span>${cnt(p.ks)}</span><span>${cnt(p.st)}</span><span>${p.w | 0}</span><span>${fmtTime(p.t || 0)}</span><span>${best}</span><span>${p.n | 0}</span>
      <span class="tb"><button class="btn" data-act="pin">비밀번호 초기화</button><button class="btn warn" data-act="del">지우기</button></span></div>`;
  }).join('') || '<div class="trow"><span>아직 들어온 학생이 없어요</span></div>';
  $('tList').querySelectorAll('button[data-room]').forEach((b) => b.addEventListener('click', () => openRoomPick(b.closest('.trow').dataset.id)));
  $('tList').querySelectorAll('button[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.closest('.trow').dataset.id, act = b.dataset.act, key = act + id;
    if (tArm !== key) { tArm = key; b.textContent = '한 번 더'; setTimeout(() => { if (tArm === key) { tArm = null; drawTeacher(); } }, 3000); return; }
    tArm = null;
    try { if (act === 'pin') await Net.resetPin(id); else await Net.delStu(id); Sound.unlock(); } catch (e) { Sound.locked(); }
  }));
}

// 선생님: 학생 진도(이어 할 마을) 바꾸기 — 실수로 처음부터 한 학생 되살리기
function openRoomPick(id) {
  const p = tData.p[id] || {};
  const [c, n] = id.split('_');
  $('tRoomTxt').textContent = `${c}반 ${n}번 이어 할 마을`;
  $('tRoomBtns').innerHTML = ROOMS.map((r, i) => `<button class="btn${(p.r | 0) === i ? ' on' : ''}" data-r="${i}">${i + 1}</button>`).join('');
  $('tRoomBtns').querySelectorAll('button').forEach((b) => b.addEventListener('click', async () => {
    const r = +b.dataset.r, ks = ((p.ks | 0) | ((1 << r) - 1)) >>> 0;
    try { await Net.setRoom(id, r, ks, typeof p.t !== 'number'); Sound.unlock(); } catch (e) { Sound.locked(); }
    $('tRoomPick').classList.add('hidden');
  }));
  $('tRoomPick').classList.remove('hidden');
}
$('btnTRoomX').addEventListener('click', () => { Sound.click(); $('tRoomPick').classList.add('hidden'); });
// 선생님: 반 채팅 보기·끄기·지우기
const tChat = { stops: [], msgs: {}, off: {} };
const tClasses = () => [...new Set([...Object.keys(tData.u), ...Object.keys(tData.p)].map((id) => id.split('_')[0]))].sort((a, b) => a - b);
function drawTChat() {
  const all = Object.entries(tChat.msgs).flatMap(([cls, L]) => L.map((x) => ({ cls, ...x }))).sort((a, b) => (a.at || 0) - (b.at || 0)).slice(-80);
  $('tChatList').innerHTML = all.map((x) => `<div class="tcm"><b>${escapeHTML(String(x.id).replace('_', '-'))}</b><span>${escapeHTML(String(x.t || ''))}</span><button class="btn x" data-c="${x.cls}" data-k="${x.key}">✕</button></div>`).join('') || '<div class="tcm"><span>-</span></div>';
  $('tChatList').querySelectorAll('button[data-k]').forEach((b) => b.addEventListener('click', () => Net.chatDel(b.dataset.c, b.dataset.k).catch(() => Sound.locked())));
  $('tChatList').scrollTop = $('tChatList').scrollHeight;
  const off = tClasses().some((c) => tChat.off[c]);
  $('btnTChatOff').textContent = off ? '🔒 꺼짐' : '💬 켜짐';
}
$('btnTChat').addEventListener('click', () => {
  Sound.click();
  tChat.stops.forEach((f) => f()); tChat.stops = []; tChat.msgs = {};
  tClasses().forEach((cls) => {
    tChat.stops.push(Net.chatWatch(cls, (L) => { tChat.msgs[cls] = L; drawTChat(); }));
    tChat.stops.push(Net.watch(D5 + '/off/' + cls, (v) => { tChat.off[cls] = v === true; drawTChat(); }));
  });
  $('tChatBox').classList.remove('hidden');
  drawTChat();
});
let tRlArm = false;
$('btnTReload').addEventListener('click', async () => {
  const b = $('btnTReload');
  if (!tRlArm) { tRlArm = true; b.textContent = '한 번 더 누르기'; setTimeout(() => { tRlArm = false; b.textContent = '🔄 모두 새로고침'; }, 3000); return; }
  tRlArm = false;
  try { await Net.reloadAll(); Sound.unlock(); b.textContent = '✔ 보냈어요'; } catch (e) { Sound.locked(); b.textContent = '✖ 다시'; }
  setTimeout(() => { b.textContent = '🔄 모두 새로고침'; }, 3000);
});
$('btnTChatX').addEventListener('click', () => { Sound.click(); tChat.stops.forEach((f) => f()); tChat.stops = []; $('tChatBox').classList.add('hidden'); });
$('btnTChatOff').addEventListener('click', async () => {
  Sound.click();
  const off = !tClasses().some((c) => tChat.off[c]);
  try { await Promise.all(tClasses().map((c) => Net.chatOff(c, off))); } catch (e) { Sound.locked(); }
});
let tClrArm = false;
$('btnTChatClr').addEventListener('click', async () => {
  if (!tClrArm) { tClrArm = true; $('btnTChatClr').textContent = '한 번 더'; setTimeout(() => { tClrArm = false; $('btnTChatClr').textContent = '모두 지우기'; }, 3000); return; }
  tClrArm = false; $('btnTChatClr').textContent = '모두 지우기';
  try { await Promise.all(tClasses().map((c) => Net.chatClear(c))); Sound.unlock(); } catch (e) { Sound.locked(); }
});

// 선생님: 컷신만 처음부터 끝까지 이어 보기 (패스 = 다음 컷신)
const SCENE_ORDER = ['opening', 't1', 't2', 't3', 't4', 'final', 'opening2', 't6', 't7', 't8', 't9', 'final2'];
let tScenes = false;
function teacherScenes(i) {
  if (!tScenes || i >= SCENE_ORDER.length) {
    tScenes = false;
    $('btnSkip').classList.add('hidden');
    $('btnSceneOut').classList.add('hidden');
    Music.play(null);
    showScreen('teacher');
    game.state = 'teacher';
    return;
  }
  playScenes(SCENE_ORDER[i], () => teacherScenes(i + 1));
}
$('btnTScenes').addEventListener('click', () => {
  Sound.click();
  tScenes = true;
  $('btnSkip').classList.remove('hidden');
  $('btnSceneOut').classList.remove('hidden');
  game.state = 'transition';
  fadeTo(() => teacherScenes(0));
});
$('btnSceneOut').addEventListener('click', () => { if (game.state !== 'intro') return; tScenes = false; endIntro(); });
// 12/20 선생님 테스트: 마을을 골라 바로 들어감 (앞 마을 열쇠는 다 있는 것으로). 이 기기·서버·순위에 안 남음
$('btnTTest').addEventListener('click', () => {
  Sound.init(); Sound.click();
  $('tTestList').innerHTML = ROOMS.map((r, i) => `<button class="btn" data-i="${i}">${r.village}마을 · ${r.name}</button>`).join('');
  $('tTestPick').classList.toggle('hidden');
});
$('tTestList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const i = +b.dataset.i;
  Sound.click(); Music.preload(['v1']);
  $('tTestPick').classList.add('hidden');
  if (tStop) { tStop(); tStop = null; }
  ME.test = true; ME.id = null; ME.p = null;
  newGame({ room: i, keys: zeros().map((_, k) => (k < i ? 1 : 0)), stars: zeros() });
  game.state = 'transition';
  fadeTo(() => startRoom(i));
});
$('btnTOut').addEventListener('click', () => {
  Sound.click();
  if (tStop) tStop();
  Net.teacherOut();
  showScreen('title');
  game.state = 'title';
  setLoginMode(false);
  if (location.hash === '#teacher') history.replaceState(null, '', location.pathname + location.search);
});

showScreen('title');
if (ONLINE) {
  $('titleBtns').classList.add('hidden');
  $('loginCard').classList.remove('hidden');
  $('btnTeacher').classList.remove('hidden');
  if (location.hash === '#teacher') setLoginMode(true);
  else if (MATE) mateAuto();
  else if (MATE_T) mateTeach();
} else { if (loadSave()) $('btnContinue').classList.remove('hidden'); showRestore(); }
requestAnimationFrame(loop);

/* ---------- 새 버전이 올라오면 저절로 새로고침 (하던 곳 저장 → 다시 들어가서 이어 하기) ---------- */
const APP_V = 40;
let updWant = 0, rlWant = false, rlBase = null;
// 선생님 화면 「모두 새로고침」: d5/rl 값이 바뀌면 새로고침 (처음 받은 값은 기준으로만 씀)
if (ONLINE) Net.watch(D5 + '/rl', (v) => { const n = typeof v === 'number' ? v : 0; if (rlBase === null) { rlBase = n; return; } if (n > rlBase) { rlBase = n; rlWant = true; } });
async function checkUpdate() {
  if (DEBUG && !/updtest/.test(location.search)) return;
  try {
    const j = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.json());
    if ((j.v | 0) > APP_V) updWant = j.v | 0;
  } catch (e) { /* 무시 */ }
}
function tryUpdate() {
  if (updWant) {
    let g = null;
    try { g = JSON.parse(sessionStorage.getItem('d5-upd') || 'null'); } catch (e) { g = null; }
    if (g && g.v === updWant && Date.now() - g.at < 300000) updWant = 0; // 같은 버전으로 계속 새로고침되는 것 막기
  }
  if (!updWant && !rlWant) return;
  if (!['title', 'play', 'ending'].includes(game.state)) return;
  if (game.state === 'title' && !$('newCard').classList.contains('hidden')) return;
  try {
    if (updWant) sessionStorage.setItem('d5-upd', JSON.stringify({ v: updWant, at: Date.now() }));
    if (ME.id) sessionStorage.setItem('d5-re', JSON.stringify({ id: ME.id, cont: game.state === 'play' }));
  } catch (e) { /* 무시 */ }
  if (game.state === 'play') saveLocal();
  if (ME.id) pushNow(false);
  const q = new URLSearchParams(location.search); q.set('u', updWant ? String(updWant) : 'r' + (Date.now() % 1e6));
  setTimeout(() => location.replace(location.pathname + '?' + q.toString() + location.hash), 400);
  updWant = 0; rlWant = false;
}
setInterval(checkUpdate, 60000);
setInterval(tryUpdate, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
setTimeout(checkUpdate, 5000);
async function autoResume() {
  let re = null;
  try { re = JSON.parse(sessionStorage.getItem('d5-re') || 'null'); sessionStorage.removeItem('d5-re'); } catch (e) { re = null; }
  if (!re || !ONLINE) return;
  const r = await Net.resume();
  if (!r.ok || r.id !== re.id || ME.id) return;
  loggedIn(r);
  if (re.cont && game.state === 'title' && !$('btnContinue').classList.contains('hidden')) $('btnContinue').click();
}
autoResume();
/* 메이트 통행증(12/15): 메이트 오락실에서 열면 메이트 로그인으로 바로 들어감. 이미 계정이 있으면 처음 한 번만 원래 비밀번호 */
async function mateTeach() {   // 12/20: 기억한 번호가 틀리면 지우고, 아직 없거나 초기 비밀번호 000000이면 바로 새 비밀번호 정하기
  await setLoginMode(true); if (!tMode) return;
  const k = MATE_T.tKey('dream5'), go = v => { $('inPin').value = v; $('btnLogin').click(); };
  if (tFirst) return go(TPW.INIT);
  if (k) { const r = await Net.teacherLogin(k); if (!r.err) return go(k); if (r.err !== 'net') MATE_T.setTKey('dream5', ''); }
  const r0 = await Net.teacherLogin(TPW.INIT); if (!r0.err) return go(TPW.INIT);
  $('inPin').focus();
}
var mateLink = null;
async function mateAuto() {
  const w = MATE.who(); if (!w) return;
  $('btnTeacher').classList.add('hidden'); $('btnOut').classList.add('hidden');
  let key = MATE.key('dream5'); if (!key) { key = MATE.newKey(); await MATE.setKey('dream5', key); }
  lBusy(true); const r = await Net.stuLogin(w.cls, w.no, key); lBusy(false);
  if (ME.id) return;
  if (r.ok) { fails = 0; loggedIn(r); return; }
  $('inCls').value = w.cls; $('inNo').value = w.no; $('inCls').disabled = $('inNo').disabled = true;
  if (r.err === 'pin') { mateLink = w; $('inPin').focus(); } else lMsg('인터넷 연결을 확인해 주세요');
}

// 선생님 점검용: 주소 끝에 ?debug → 물건 자리 표시, 콘솔에서 __dbg 사용
if (DEBUG) {
  window.__dbg = {
    game, ROOMS, startRoom, renderView, frame, openCloset, showHint, escapeRoom, closePop, chooseAnswer, newGame, startIntro, endIntro, openQuiz, checkUpdate, chat, drawChat, drawTeacher, tData, openRoomPick, drawTChat, tChat, ME,
    setLook(h, c, k) { if (!avatar) return; avatar.player.setHat(h); avatar.player.setCape(c); if (k) avatar.react(k); },
    get quiz() { return quiz; }, get popKind() { return popKind; },
    showQ(vi, qi, boss) { const q = QUESTIONS[qi]; const order = q.choices.map((_, i) => i); quiz = { q, order, answered: false, hint: false, boss: !!boss, itemId: boss ? null : 'q1' }; openPop(boss ? 'quiz boss' : 'quiz', boss ? '졸음 대마왕' : `쪽지 1 · ${q.type}`, quizHTML(q, order), () => { quiz = null; }); if (boss) bossHearts(); fillQuiz(); return QUESTIONS.length; },
    click(id) { const s = curView().spots.find((k) => k.id === id); const el = document.querySelector(`.spot[data-id="${id}"]`); s.click(api(el)); },
    playScenes, get scene() { return scene; }, views, curView, Music, Sound,
    bag(id) { useBagItem(id, document.querySelector(`#bag .slot[data-id="${id}"]`)); },
    correctIndex() { return quiz ? quiz.order.indexOf(quiz.q.answer - 1) : -1; },
    ME, Net, classOrder,
    P: { openShadow, openLabels, openLaser, openTorch, openSnap, openSigns, openGemLock, openMatch, openBelt, openWords, openOwner, openSpell, openDial, openCoins, bossMemory },
  };
}
