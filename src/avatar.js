// =============================================================
//  avatar.js — 옆 칸 주인공 (제미나이로 그린 3D 렌더 그림)
//  자세 그림 5장(서기·환호·시무룩·인사·춤) + 모자 10개 + 망토 10색을 겹쳐 보여 주고,
//  정답·오답·탈출에 따라 자세를 바꾸며 움직입니다.
// =============================================================
const INFO = {"poses": {"idle": {"cx": 119, "top": 15, "w": 192, "W": 232, "H": 528}, "cheer": {"cx": 158, "top": 16, "w": 178, "rot": 0, "W": 320, "H": 514}, "sad": {"cx": 114, "top": 18, "w": 196, "rot": -4, "ey": 0.06, "W": 230, "H": 513}, "wave": {"cx": 180, "top": 17, "w": 196, "rot": 3, "W": 293, "H": 525}, "dance": {"cx": 198, "top": 15, "w": 182, "rot": 5, "W": 358, "H": 510}}, "hats": {"sprout": {"w": 0.42, "by": 0.12, "dx": 0.12, "W": 180, "H": 159}, "shades": {"w": 0.92, "by": 0.85, "W": 262, "H": 138}, "propeller": {"w": 1.05, "by": 0.47, "W": 238, "H": 216}, "wizard": {"w": 1.25, "by": 0.44, "W": 280, "H": 214}, "crown": {"w": 0.78, "by": 0.27, "W": 245, "H": 181}, "pilot": {"w": 1.02, "by": 0.5, "W": 264, "H": 194}, "explorer": {"w": 1.3, "by": 0.48, "W": 283, "H": 189}, "bear": {"w": 1.05, "by": 0.56, "W": 266, "H": 216}, "ghost": {"w": 1.15, "by": 0.62, "W": 234, "H": 246}, "witchhat": {"w": 1.35, "by": 0.44, "W": 293, "H": 223}}, "cape": {"W": 380, "H": 413}};
const VW = 400, VH = 660, FOOT = 640; // 가상 무대 크기(이 크기로 배치한 뒤 칸에 맞춰 줄임)
const A = 'assets/avatar/';
const DUR = { cheer: 1.8, sad: 2.6, wave: 2.0, dance: 3.2 };

export class Avatar {
  constructor() {
    const el = document.createElement('div');
    el.className = 'av2';
    el.innerHTML = `
      <div class="av-stage">
        <i class="av-cloud"></i>
        <div class="av-body">
          <img class="av-cape hidden" alt="">
          <img class="av-pose" alt="">
          <img class="av-hat hidden" alt="">
        </div>
        <img class="av-naru" src="assets/ui/naru.webp" alt="">
      </div>`;
    this.canvas = el;
    this.stage = el.querySelector('.av-stage');
    this.bodyEl = el.querySelector('.av-body');
    this.poseEl = el.querySelector('.av-pose');
    this.hatEl = el.querySelector('.av-hat');
    this.capeEl = el.querySelector('.av-cape');
    this.naruEl = el.querySelector('.av-naru');
    this.hat = null; this.cape = null;
    this.pose = ''; this.kind = 'idle'; this.left = 0; this.t = 0; this.glow = 0; this.flip = 1;
    this.w = 0; this.h = 0;
    Object.values(INFO.poses).forEach((_, i) => { const im = new Image(); im.src = A + Object.keys(INFO.poses)[i] + '.webp'; });
    this.player = { setHat: (id) => { this.hat = id || null; this.place(true); }, setCape: (id) => { this.cape = id || null; this.place(true); } };
    this.setPose('idle');
  }

  mount(el) { el.appendChild(this.canvas); this.w = 0; this.fit(el); }

  fit(el) {
    const w = el.clientWidth || 192, h = el.clientHeight || 240;
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    const k = Math.min(w / VW, h / VH);
    this.stage.style.transform = `translate(${(w - VW * k) / 2}px, ${h - VH * k}px) scale(${k})`;
  }

  setPose(p) {
    if (this.pose === p) return;
    this.pose = p;
    this.poseEl.src = A + p + '.webp';
    this.place(false);
  }

  // 자세에 맞춰 그림·모자·망토 자리 잡기 (가상 무대 좌표)
  place() {
    const pa = INFO.poses[this.pose];
    if (!pa) return;
    const ox = VW / 2 - pa.cx, oy = FOOT - pa.H;
    Object.assign(this.poseEl.style, { left: ox + 'px', top: oy + 'px', width: pa.W + 'px', height: pa.H + 'px' });
    const hp = this.hat && INFO.hats[this.hat];
    this.hatEl.classList.toggle('hidden', !hp);
    if (hp) {
      const w = hp.w * pa.w, h = (hp.H * w) / hp.W;
      const cx = ox + pa.cx + (hp.dx || 0) * pa.w;
      const by = oy + pa.top + (hp.by + (this.hat === 'shades' ? pa.ey || 0 : 0)) * pa.w;
      if (!this.hatEl.src.endsWith('hat_' + this.hat + '.webp')) this.hatEl.src = A + 'hat_' + this.hat + '.webp';
      Object.assign(this.hatEl.style, { left: cx - w / 2 + 'px', top: by - h + 'px', width: w + 'px', height: h + 'px', transform: `rotate(${(pa.rot || 0) + (hp.rot || 0)}deg)`, transformOrigin: '50% 100%' });
    }
    this.capeEl.classList.toggle('hidden', !this.cape);
    if (this.cape) {
      const w = pa.w * 1.32, h = (INFO.cape.H * w) / INFO.cape.W;
      const neckY = oy + pa.top + pa.w * 1.1;
      if (!this.capeEl.src.endsWith('cape_' + this.cape + '.webp')) this.capeEl.src = A + 'cape_' + this.cape + '.webp';
      Object.assign(this.capeEl.style, { left: VW / 2 - w / 2 + 'px', top: neckY - h * 0.13 + 'px', width: w + 'px', height: h + 'px' });
    }
  }

  // kind: 'cheer' | 'sad' | 'wave' | 'dance' | 'hint'
  react(kind) {
    if (kind === 'hint') { this.glow = 1.5; return; }
    if (!DUR[kind]) return;
    this.kind = kind; this.left = DUR[kind]; this.t0 = this.t;
    this.setPose(kind);
  }

  update(dt) {
    this.t += dt;
    const t = this.t;
    if (this.left > 0) { this.left -= dt; if (this.left <= 0) { this.kind = 'idle'; this.setPose('idle'); } }
    const e = t - (this.t0 || 0);
    let y = Math.sin(t * 2.4) * 3, rot = 0, sx = 1, sy = 1 + Math.sin(t * 2.4) * 0.008;
    if (this.kind === 'cheer') { const p = Math.max(0, Math.sin(Math.min(e, 0.9) * Math.PI / 0.9)); y = -46 * p; sy = 1 + 0.03 * p; }
    else if (this.kind === 'sad') { y = 4 + Math.sin(t * 1.4) * 1.5; sy = 0.985; }
    else if (this.kind === 'wave') { rot = Math.sin(e * 6) * 2.5; }
    else if (this.kind === 'dance') { const ph = e * 6.4; sx = Math.floor(ph / Math.PI) % 2 ? -1 : 1; y = -Math.abs(Math.sin(ph)) * 18; rot = Math.sin(ph) * 4; }
    this.bodyEl.style.transform = `translate(0, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sx}, ${sy.toFixed(3)})`;
    // 나루: 둥실둥실, 힌트 때 반짝
    this.glow = Math.max(0, this.glow - dt);
    const ny = Math.sin(t * 2.2) * 8 - (this.glow > 0 ? Math.abs(Math.sin(t * 12)) * 10 : 0);
    this.naruEl.style.transform = `translate(0, ${ny.toFixed(1)}px) rotate(${(Math.sin(t * 1.7) * 6).toFixed(1)}deg)`;
    this.naruEl.style.filter = this.glow > 0 ? `drop-shadow(0 0 ${(10 + this.glow * 10).toFixed(0)}px #8fe9ff) brightness(1.15)` : 'drop-shadow(0 6px 6px rgba(60,30,90,.25))';
  }
}
