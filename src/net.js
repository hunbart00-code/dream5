// =============================================================
//  net.js — Firebase 실시간 DB 연결 (반·번호·비밀번호 로그인, 진행 저장, 순위, 선생님)
//  FB_CFG.apiKey를 비우면 서버 없이 그 크롬북 안에만 저장됩니다.
// =============================================================
export const FB_CFG = {
  apiKey: 'AIzaSyCmFoCitZugL-fzMUGCUPhVOBQAEJGq9ps',
  authDomain: 'dream5-escape-2c648.firebaseapp.com',
  databaseURL: 'https://dream5-escape-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'dream5-escape',
  storageBucket: 'dream5-escape.firebasestorage.app',
  messagingSenderId: '642797618542',
  appId: '1:642797618542:web:443f065635e77684806d7f',
};
/* 반 나누기 (12/20) — 주소 ?ban=학교-학년-반 (예: ?ban=한동초-4-1)
   · 학교마다 서버 칸이 하나(같은 학교 반끼리는 반 번호로 함께), 우리 학교(조천초)는 예전 데이터 그대로
   · 주소에 반이 있으면 이 기기에 기억(같은 주소의 게임끼리 함께 씀), 없으면 기억한 반, 그것도 없으면 조천초
   · ?ban=조천초-5-2 로 열면 기억을 지우고 조천초로 돌아옴 · MATE 안에서 열리면 늘 조천초
   · &t=1 : 선생님 주소(그 학교·반에 선생님이 아직 없으면 처음 들어온 사람이 선생님) */
export const BAN = (() => {
  const HOME = '조천초', LS = 'ban.v1';
  const school = s => { s = String(s || '').normalize('NFC').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''); s = s.replace(/(초등학교|초교|초등|초)$/, ''); return s ? s.slice(0, 9) + '초' : ''; };
  const parse = v => {
    if (!v) return null; const p = String(v).split(/[-_]/); if (p.length < 3) return null;
    const c = +p.pop(), g = +p.pop(), s = school(p.join(''));
    if (!s || !(g >= 1 && g <= 6) || !(c >= 1 && c <= 30) || c % 1 || g % 1) return null;
    return { s, g, c, cls: s + '_' + g + '_' + c };
  };
  let inMate = false; try { inMate = window.parent !== window && !!parent.MATE_BRIDGE; } catch (e) { }
  let cur = null, q = null, t = false;
  try { const sp = new URLSearchParams(location.search); q = sp.get('ban'); t = sp.get('t') === '1'; } catch (e) { }
  try {
    const u = parse(q);
    if (u) { if (u.s === HOME) localStorage.removeItem(LS); else localStorage.setItem(LS, u.cls); cur = u; }
    else cur = parse(localStorage.getItem(LS));
  } catch (e) { }
  if (inMate || (cur && cur.s === HOME)) cur = null;
  return cur ? { home: false, key: cur.s, cls: cur.cls, s: cur.s, g: cur.g, c: cur.c, name: `${cur.s} ${cur.g}학년 ${cur.c}반`, t }
    : { home: true, key: HOME, cls: '조천초_5_2', s: HOME, g: 5, c: 2, name: '', t: false };
})();
export const D5 = BAN.home ? 'd5' : 'd5x/' + BAN.key;   // 다른 반은 d5x/반 아래
export const ONLINE = !!FB_CFG.apiKey && location.protocol !== 'file:' && !/[?&]local=1/.test(location.search);

export const Net = (() => {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  let c = null, connecting = null;
  async function connect(wait) {
    if (c) return c;
    if (!ONLINE) return null;
    if (!connecting) {
      connecting = (async () => {
        const [a, u, d] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-database.js')]);
        const app = a.getApps().length ? a.getApp() : a.initializeApp(FB_CFG);
        const auth = u.getAuth(app);
        if (auth.authStateReady) await auth.authStateReady();
        if (!auth.currentUser) await u.signInAnonymously(auth);
        c = { uid: auth.currentUser.uid, db: d.getDatabase(app), d };
        return c;
      })().catch((e) => { console.warn('연결 실패', e); return null; }).finally(() => { connecting = null; });
    }
    const p = connecting;
    return (await Promise.race([p, new Promise((r) => setTimeout(() => r(null), wait || 9000))])) || c;
  }
  async function sha(t) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const R = (p) => (p ? c.d.ref(c.db, p) : c.d.ref(c.db));

  async function stuLogin(cls, no, pin) {
    const k = await connect();
    if (!k) return { err: 'net' };
    const id = cls + '_' + no;
    const h = await sha('d5:' + id + ':' + pin);
    try {
      const ex = (await k.d.get(R(D5 + '/u/' + id))).exists();
      if (!ex) {
        const up = {};
        up[D5 + '/u/' + id] = true;
        up[D5 + '/k/' + id + '/' + h] = true;
        up[D5 + '/c/' + k.uid] = { id, h };
        await k.d.update(R(''), up);
      } else {
        try { await k.d.set(R(D5 + '/c/' + k.uid), { id, h }); } catch (e) { return { err: 'pin' }; }
      }
      k.d.remove(R(D5 + '/tc/' + k.uid)).catch(() => {});
      const p = (await k.d.get(R(D5 + '/p/' + id))).val();
      return { ok: true, id, p, isNew: !ex };
    } catch (e) { console.warn(e); return { err: 'net' }; }
  }
  // 새 버전으로 새로고침한 뒤 같은 학생으로 다시 들어가기 (이 브라우저의 지난 접속 그대로)
  async function resume() {
    const k = await connect();
    if (!k) return { err: 'net' };
    try {
      const s = (await k.d.get(R(D5 + '/c/' + k.uid))).val();
      if (!s || !s.id) return { err: 'none' };
      const p = (await k.d.get(R(D5 + '/p/' + s.id))).val();
      return { ok: true, id: s.id, p };
    } catch (e) { return { err: 'net' }; }
  }
  async function reloadAll() { await c.d.set(R(D5 + '/rl'), c.d.serverTimestamp()); }
  async function stuOut() { if (c) try { await c.d.remove(R(D5 + '/c/' + c.uid)); } catch (e) { /* 무시 */ } }

  async function teacherState() {
    const k = await connect();
    if (!k) return { err: 'net' };
    try { return { ok: true, set: (await k.d.get(R(D5 + '/ts'))).exists() }; } catch (e) { return { err: 'net' }; }
  }
  async function teacherSet(pin) {
    const k = await connect();
    if (!k) return { err: 'net' };
    const h = await sha('d5:teacher:' + pin);
    try {
      const up = {};
      up[D5 + '/ts'] = true;
      up[D5 + '/tk/' + h] = true;
      up[D5 + '/tc/' + k.uid] = { h };
      await k.d.update(R(''), up);
      return { ok: true };
    } catch (e) { return { err: 'taken' }; }
  }
  async function teacherLogin(pin) {
    const k = await connect();
    if (!k) return { err: 'net' };
    const h = await sha('d5:teacher:' + pin);
    try { await k.d.set(R(D5 + '/tc/' + k.uid), { h }); return { ok: true }; } catch (e) { return { err: 'pin' }; }
  }
  async function teacherOut() { if (c) try { await c.d.remove(R(D5 + '/tc/' + c.uid)); } catch (e) { /* 무시 */ } }

  function watch(path, cb) {
    let un = null, stop = false;
    connect().then((k) => { if (!k || stop) return; un = k.d.onValue(R(path), (s) => cb(s.val() || {}), (e) => console.warn(e)); });
    return () => { stop = true; if (un) un(); };
  }
  async function resetPin(id) { const up = {}; up[D5 + '/u/' + id] = null; up[D5 + '/k/' + id] = null; await c.d.update(R(''), up); }
  async function delStu(id) { const up = {}; up[D5 + '/u/' + id] = null; up[D5 + '/k/' + id] = null; up[D5 + '/p/' + id] = null; await c.d.update(R(''), up); }

  // 진행 저장 (최고 기록 b는 서버 값과 비교해 더 좋은 쪽을 남김)
  const better = (a, b) => (!a ? b : !b ? a : (b.t < a.t || (b.t === a.t && b.w < a.w)) ? b : a);
  async function push(id, loc) {
    const k = await connect();
    if (!k) return null;
    try {
      let out = null;
      await k.d.runTransaction(R(D5 + '/p/' + id), (cur) => {
        out = Object.assign({}, loc);
        const b = better(cur && cur.b, loc.b);
        if (b) out.b = b; else delete out.b;
        // 마을 기록은 마을마다 가장 좋은 값끼리 합침 (다른 크롬북 기록도 살림)
        const cv = (cur && cur.v) || {}, lv = loc.v || {};
        const vk = [...new Set([...Object.keys(cv), ...Object.keys(lv)])];
        if (loc.v && vk.length) {
          out.v = {};
          vk.forEach((key) => { const a = cv[key], c = lv[key]; out.v[key] = !a ? c : !c ? a : { t: Math.min(a.t, c.t), w: Math.min(a.w, c.w), j: Math.max(a.j, c.j) }; });
        }
        out.n = Math.max((cur && cur.n) || 0, loc.n || 0);
        out.at = k.d.serverTimestamp();
        return out;
      });
      return out;
    } catch (e) { console.warn(e); return null; }
  }
  async function all() {
    const k = await connect();
    if (!k) return null;
    try { return (await k.d.get(R(D5 + '/p'))).val() || {}; } catch (e) { return null; }
  }
  // ---- 반 채팅 (자랑하기) ----
  function chatWatch(cls, cb) {
    let un = null, stop = false;
    connect().then((k) => {
      if (!k || stop) return;
      const q = k.d.query(R(D5 + '/m/' + cls), k.d.orderByChild('at'), k.d.limitToLast(40));
      un = k.d.onValue(q, (s) => { const out = []; s.forEach((ch) => { out.push({ key: ch.key, ...ch.val() }); }); cb(out); }, (e) => console.warn(e));
    });
    return () => { stop = true; if (un) un(); };
  }
  async function chatSend(cls, id, t) {
    const k = await connect();
    if (!k) return false;
    try { await k.d.push(R(D5 + '/m/' + cls), { id, t, at: k.d.serverTimestamp() }); return true; } catch (e) { console.warn(e); return false; }
  }
  async function chatOff(cls, off) { await c.d.set(R(D5 + '/off/' + cls), !!off); }
  async function chatClear(cls) { await c.d.remove(R(D5 + '/m/' + cls)); }
  async function chatDel(cls, key) { await c.d.remove(R(D5 + '/m/' + cls + '/' + key)); }
  // 선생님: 학생 진도 바꾸기 (실수로 처음부터 한 학생 되살리기)
  async function setRoom(id, r, ks, needT) { const up = {}; up[D5 + '/p/' + id + '/r'] = r; up[D5 + '/p/' + id + '/ks'] = ks; if (needT) up[D5 + '/p/' + id + '/t'] = 0; await c.d.update(R(''), up); }
  return { connect, stuLogin, stuOut, teacherState, teacherSet, teacherLogin, teacherOut, watch, resetPin, delStu, push, all, resume, reloadAll, chatWatch, chatSend, chatOff, chatClear, chatDel, setRoom };
})();
