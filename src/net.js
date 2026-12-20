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
/* 학교 코드 (12/20) — 게임을 열 때 '학교 코드' 창(/grimchingu/ban/gate.js)에서 정한 학교 칸만 씀
   · 조천초 코드이거나 MATE 안이면 예전 데이터 그대로(home)
   · 다른 학교는 코드 목록의 칸 이름(c + 16진수 8자리) 아래에 따로 저장 */
export const BAN = (() => {
  let inMate = false; try { inMate = window.parent !== window && !!parent.MATE_BRIDGE; } catch (e) { }
  let s = null; try { s = JSON.parse(localStorage.getItem('ban.v2') || 'null'); } catch (e) { }
  if (inMate || !s || !/^c[0-9a-f]{8}$/.test(s.k || '')) return { home: true, key: '조천초', cls: '조천초_5_2', s: '조천초', name: '', t: false };
  const n = String(s.n || '').slice(0, 20);
  return { home: false, key: s.k, cls: s.k, s: n, name: n, t: false };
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
      if (!ex && /^\d{4}$/.test(pin)) return { err: 'pin6' };   // 새 계정은 6자리(메이트 열쇠는 그대로)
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
      return { ok: true, id, p, isNew: !ex, h, old4: ex && /^\d{4}$/.test(pin) };
    } catch (e) { console.warn(e); return { err: 'net' }; }
  }
  // 예전 4자리 → 새 6자리: 새 열쇠를 더하고, 접속 표시를 새 열쇠로 바꾼 뒤 예전 열쇠를 지움
  async function changePin(id, oldH, pin) {
    const k = await connect();
    if (!k) return { err: 'net' };
    const h = await sha('d5:' + id + ':' + pin);
    try {
      await k.d.set(R(D5 + '/k/' + id + '/' + h), true);
      await k.d.set(R(D5 + '/c/' + k.uid), { id, h });
      k.d.remove(R(D5 + '/k/' + id + '/' + oldH)).catch(() => {});
      return { ok: true };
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
  // 12/20 비밀번호 바꾸기: 들어와 있는 선생님만 (예전 확인값 지우고 새 확인값)
  async function teacherChange(oldPin, pin) {
    const k = await connect();
    if (!k) return { err: 'net' };
    const h0 = await sha('d5:teacher:' + oldPin), h = await sha('d5:teacher:' + pin);
    try {
      const up = {};
      up[D5 + '/tk/' + h] = true;
      if (h0 !== h) up[D5 + '/tk/' + h0] = null;
      up[D5 + '/tc/' + k.uid] = { h };
      await k.d.update(R(''), up);
      return { ok: true };
    } catch (e) { return { err: 'net' }; }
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
      const path = D5 + '/m/' + cls, TTL = 3 * 3600e3;   // 12/20 대화는 3시간이 지나면 안 보이고 지워짐(지우기는 선생님 접속 때)
      const q = k.d.query(R(path), k.d.orderByChild('at'), k.d.limitToLast(40));
      un = k.d.onValue(q, (s) => { const out = [], lim = Date.now() - TTL; s.forEach((ch) => { const v = ch.val() || {}; if ((v.at || 0) >= lim) out.push({ key: ch.key, ...v }); }); cb(out); }, (e) => console.warn(e));
      k.d.get(k.d.query(R(path), k.d.orderByChild('at'), k.d.endAt(Date.now() - TTL))).then((s) => { const old = {}; s.forEach((ch) => { old[ch.key] = null; }); if (Object.keys(old).length) return k.d.update(R(path), old); }).catch(() => { });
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
  return { connect, stuLogin, changePin, stuOut, teacherState, teacherSet, teacherLogin, teacherChange, teacherOut, watch, resetPin, delStu, push, all, resume, reloadAll, chatWatch, chatSend, chatOff, chatClear, chatDel, setRoom };
})();
