// =============================================================
//  player.js — 로우폴리 캐릭터 · 코스튬 · 나침반 요정 펫
//              이동/점프 물리 · 걷기/이모트/대두 애니메이션
// =============================================================
import * as THREE from 'three';

export const HATS = [
  { id: 'sprout', name: '새싹', icon: '🌱' },
  { id: 'shades', name: '선글라스', icon: '🕶️' },
  { id: 'propeller', name: '프로펠러', icon: '🚁' },
  { id: 'wizard', name: '마법사', icon: '🧙' },
  { id: 'crown', name: '왕관', icon: '👑' },
  { id: 'pilot', name: '기장 모자', icon: '✈️' },
  { id: 'explorer', name: '탐험가 모자', icon: '🧭' },
  { id: 'bear', name: '곰돌이 귀', icon: '🐻' },
  { id: 'ghost', name: '유령 모자', icon: '👻' },
  { id: 'witchhat', name: '마녀 모자', icon: '🧹' },
];
export const CAPES = [
  { id: 'red', name: '빨강', color: 0xff5b6e },
  { id: 'blue', name: '파랑', color: 0x4d8dff },
  { id: 'purple', name: '보라', color: 0xa86bff },
  { id: 'green', name: '초록', color: 0x34c98a },
  { id: 'gold', name: '황금', color: 0xffc93c },
  { id: 'sky', name: '하늘', color: 0x7fd7ff },
  { id: 'pink', name: '분홍', color: 0xff9ccb },
  { id: 'orange', name: '주황', color: 0xff9f43 },
  { id: 'mint', name: '민트', color: 0x5fe0c0 },
  { id: 'navy', name: '남색', color: 0x3b4cc0 },
];

// 물리 값 (점프 높이 약 2칸, 제자리 점프 체공 약 0.75초)
export const PHYS = { G: 28, JUMP: 10.5, SPEED: 6.5, R: 0.38, H: 1.55 };

const BOX = new THREE.BoxGeometry(1, 1, 1);
const ICO = new THREE.IcosahedronGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const CONE = new THREE.ConeGeometry(1, 1, 10);
const OCT = new THREE.OctahedronGeometry(1, 0);
const TORUS = new THREE.TorusGeometry(1, 0.12, 6, 20);
const DOME = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const CROWN = new THREE.CylinderGeometry(0.31, 0.29, 0.2, 10, 1, true);

const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...o });
function part(geo, material, x, y, z, sx, sy = sx, sz = sx, parent) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
}
function pivot(x, y, z, parent) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
const lerp = (a, b, k) => a + (b - a) * k;
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Player {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.pos = this.root.position;
    this.vel = new THREE.Vector3();
    this.ext = new THREE.Vector3(); // 트램펄린·부스터·넉백처럼 밖에서 밀어주는 속도
    this.facing = 0;
    this.facingTarget = 0;
    this.ground = null;
    this.coyote = 0;
    this.jumpBuf = 0;
    this.launched = false;
    this.emote = 0;
    this.emoteT = 0;
    this.emoteDur = 0;
    this.bigT = 0;
    this.headScale = 1;
    this.walkPhase = 0;
    this.t = 0;
    this.hat = null;
    this.cape = null;
    this._build();
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.45, 18), new THREE.MeshBasicMaterial({ color: 0x2a1a40, transparent: true, opacity: 0.22, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    scene.add(this.shadow);
  }

  _build() {
    const skin = lam(0xffd9b8), hair = lam(0x5b3a24), shirt = lam(0x6ecbff), pants = lam(0x3c5aa6);
    const shoe = lam(0xff6b6b), white = lam(0xffffff), dark = lam(0x2a2233), cheek = lam(0xff9cae);
    this.model = pivot(0, 0, 0, this.root);
    this.pose = pivot(0, 0, 0, this.model);
    // 다리
    this.legL = pivot(0.14, 0.46, 0, this.pose);
    this.legR = pivot(-0.14, 0.46, 0, this.pose);
    for (const leg of [this.legL, this.legR]) {
      part(BOX, pants, 0, -0.2, 0, 0.22, 0.4, 0.24, leg);
      part(BOX, shoe, 0, -0.41, 0.04, 0.24, 0.1, 0.32, leg);
    }
    // 몸통
    this.body = pivot(0, 0.46, 0, this.pose);
    part(BOX, shirt, 0, 0.25, 0, 0.56, 0.5, 0.36, this.body);
    part(BOX, white, 0, 0.44, 0.185, 0.22, 0.1, 0.02, this.body);
    part(BOX, lam(0xffd84a), 0, 0.2, 0.185, 0.12, 0.12, 0.02, this.body);
    // 팔
    this.armL = pivot(0.37, 0.46, 0, this.body);
    this.armR = pivot(-0.37, 0.46, 0, this.body);
    for (const arm of [this.armL, this.armR]) {
      part(BOX, shirt, 0, -0.12, 0, 0.17, 0.26, 0.19, arm);
      part(BOX, skin, 0, -0.33, 0, 0.15, 0.17, 0.17, arm);
    }
    // 머리
    this.head = pivot(0, 0.5, 0, this.body);
    part(BOX, skin, 0, 0.3, 0, 0.64, 0.58, 0.58, this.head);
    part(BOX, hair, 0, 0.62, -0.02, 0.68, 0.14, 0.64, this.head);
    part(BOX, hair, 0, 0.42, -0.3, 0.68, 0.42, 0.08, this.head);
    part(BOX, hair, 0.14, 0.52, 0.29, 0.38, 0.1, 0.06, this.head);
    part(BOX, hair, -0.26, 0.5, 0.29, 0.14, 0.14, 0.06, this.head);
    for (const s of [-1, 1]) {
      part(BOX, hair, s * 0.33, 0.42, 0, 0.06, 0.3, 0.5, this.head);
      part(BOX, dark, s * 0.14, 0.3, 0.295, 0.09, 0.13, 0.02, this.head);
      part(BOX, white, s * 0.14 + 0.02, 0.34, 0.306, 0.03, 0.04, 0.01, this.head);
      part(BOX, cheek, s * 0.23, 0.2, 0.293, 0.1, 0.05, 0.01, this.head);
    }
    this.mouth = part(BOX, dark, 0, 0.15, 0.295, 0.1, 0.03, 0.01, this.head);
    this.hatSlot = pivot(0, 0, 0, this.head);
    // 망토
    this.capePivot = pivot(0, 0.48, -0.19, this.body);
    this.capeMat = lam(0xff5b6e);
    this.capeMesh = part(BOX, this.capeMat, 0, -0.36, -0.02, 0.5, 0.72, 0.04, this.capePivot);
    part(BOX, lam(0xffd84a), 0, -0.01, 0.01, 0.56, 0.06, 0.06, this.capePivot);
    this.capePivot.visible = false;
  }

  setHat(id) {
    this.hatSlot.clear();
    this.prop = null;
    this.hat = id || null;
    const g = this.hatSlot;
    const gold = lam(0xffcf33, { emissive: 0x664400, emissiveIntensity: 0.6 });
    const black = lam(0x1d1d2b), white = lam(0xffffff);
    switch (id) {
      case 'sprout': {
        part(CYL, lam(0x4fbf5a), 0, 0.78, 0, 0.03, 0.2, 0.03, g);
        const l1 = part(ICO, lam(0x7ee06b), 0.11, 0.9, 0, 0.14, 0.04, 0.08, g);
        l1.rotation.z = 0.5;
        const l2 = part(ICO, lam(0x7ee06b), -0.11, 0.9, 0, 0.14, 0.04, 0.08, g);
        l2.rotation.z = -0.5;
        break;
      }
      case 'shades': {
        for (const s of [-1, 1]) {
          part(BOX, black, s * 0.15, 0.33, 0.31, 0.22, 0.13, 0.03, g);
          part(BOX, black, s * 0.32, 0.35, 0.15, 0.03, 0.03, 0.32, g);
          part(BOX, white, s * 0.15 + 0.05, 0.36, 0.327, 0.05, 0.025, 0.01, g);
        }
        part(BOX, black, 0, 0.35, 0.31, 0.1, 0.03, 0.03, g);
        break;
      }
      case 'propeller': {
        part(DOME, lam(0xffd84a), 0, 0.68, 0, 0.36, 0.3, 0.36, g);
        part(CYL, lam(0xff5d73), 0, 0.7, 0, 0.37, 0.06, 0.37, g);
        part(CYL, black, 0, 1.02, 0, 0.025, 0.1, 0.025, g);
        this.prop = pivot(0, 1.07, 0, g);
        part(BOX, lam(0x4d8dff), 0, 0, 0, 0.75, 0.02, 0.11, this.prop);
        part(BOX, lam(0xff5d73), 0, 0.005, 0, 0.11, 0.02, 0.75, this.prop);
        break;
      }
      case 'wizard': {
        const purple = lam(0x6a4bd8);
        part(CYL, purple, 0, 0.7, 0, 0.5, 0.04, 0.5, g);
        const cone = part(CONE, purple, 0, 1.08, -0.03, 0.34, 0.76, 0.34, g);
        cone.rotation.x = -0.16;
        part(CYL, gold, 0, 0.76, 0, 0.335, 0.07, 0.335, g);
        part(OCT, gold, 0.12, 1.0, 0.2, 0.06, 0.06, 0.06, g);
        part(OCT, gold, -0.1, 1.18, 0.12, 0.05, 0.05, 0.05, g);
        break;
      }
      case 'crown': {
        const ring = new THREE.Mesh(CROWN, lam(0xffcf33, { emissive: 0x664400, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
        ring.position.y = 0.78;
        g.add(ring);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          part(CONE, gold, Math.sin(a) * 0.29, 0.95, Math.cos(a) * 0.29, 0.06, 0.16, 0.06, g);
          part(OCT, lam(i % 2 ? 0xff4d7a : 0x4dc3ff), Math.sin(a) * 0.31, 0.78, Math.cos(a) * 0.31, 0.04, 0.05, 0.04, g);
        }
        break;
      }
      case 'pilot': {
        const navy = lam(0x23306b);
        part(CYL, navy, 0, 0.74, 0, 0.36, 0.14, 0.36, g);
        part(CYL, navy, 0, 0.84, 0.02, 0.42, 0.08, 0.42, g);
        part(BOX, black, 0, 0.7, 0.3, 0.46, 0.04, 0.2, g);
        part(CYL, gold, 0, 0.75, 0.0, 0.365, 0.04, 0.365, g);
        part(OCT, gold, 0, 0.82, 0.38, 0.09, 0.07, 0.03, g);
        for (const s of [-1, 1]) part(BOX, gold, s * 0.1, 0.82, 0.385, 0.09, 0.03, 0.02, g);
        break;
      }
      case 'explorer': {
        const khaki = lam(0xd9c08a), band = lam(0x8a5a2b);
        part(DOME, khaki, 0, 0.7, 0, 0.4, 0.32, 0.4, g);
        part(CYL, khaki, 0, 0.7, 0, 0.56, 0.04, 0.56, g);
        part(CYL, band, 0, 0.75, 0, 0.405, 0.06, 0.405, g);
        part(OCT, lam(0xff7a45), 0.3, 0.8, 0.22, 0.06, 0.06, 0.06, g);
        break;
      }
      case 'bear': {
        const brown = lam(0x9a6338), pinkEar = lam(0xffb3c7);
        part(BOX, lam(0x5d3a1f), 0, 0.7, 0, 0.7, 0.05, 0.12, g);
        for (const s of [-1, 1]) {
          part(CYL, brown, s * 0.27, 0.86, 0, 0.17, 0.05, 0.17, g).rotation.x = Math.PI / 2;
          part(CYL, pinkEar, s * 0.27, 0.86, 0.03, 0.1, 0.03, 0.1, g).rotation.x = Math.PI / 2;
        }
        break;
      }
      case 'ghost': {
        const sheet = lam(0xf4f6ff, { emissive: 0x334466, emissiveIntensity: 0.25 });
        part(DOME, sheet, 0, 0.66, 0, 0.42, 0.42, 0.42, g);
        for (const s of [-1, 1]) part(BOX, black, s * 0.12, 0.86, 0.36, 0.08, 0.1, 0.02, g);
        part(BOX, black, 0, 0.75, 0.38, 0.1, 0.06, 0.02, g);
        break;
      }
      case 'witchhat': {
        const purple = lam(0x7a4bd8), green = lam(0x3fbf84);
        part(CYL, purple, 0, 0.7, 0, 0.52, 0.04, 0.52, g);
        const c1 = part(CONE, purple, 0.04, 1.02, -0.02, 0.32, 0.6, 0.32, g);
        c1.rotation.z = -0.25;
        part(CYL, green, 0, 0.76, 0, 0.33, 0.07, 0.33, g);
        part(BOX, lam(0xcfd3e0), 0.2, 0.98, 0.12, 0.04, 0.3, 0.04, g).rotation.z = 0.5;
        part(OCT, lam(0xcfd3e0), 0.28, 1.12, 0.12, 0.07, 0.05, 0.05, g);
        break;
      }
      default:
        break;
    }
  }

  setCape(id) {
    const c = CAPES.find((k) => k.id === id);
    this.cape = c ? c.id : null;
    this.capePivot.visible = !!c;
    if (c) this.capeMat.color.setHex(c.color);
  }

  place(p, facing = 0) {
    this.pos.copy(p);
    this.vel.set(0, 0, 0);
    this.ext.set(0, 0, 0);
    this.facing = this.facingTarget = facing;
    this.model.rotation.y = facing;
    this.ground = null;
    this.launched = false;
    this.jumpBuf = 0;
  }

  playEmote(n) {
    this.emote = n;
    this.emoteT = 0;
    this.emoteDur = [0, 2.2, 3.2, 3.0, 2.0][n] || 2;
  }
  stopEmote() { this.emote = 0; }
  bigHead(sec = 3) { this.bigT = sec; }

  // 입력으로 속도 정하기 (dt마다 호출)
  control(dt, mx, mz, speedMul = 1, jumpMul = 1) {
    const grounded = !!this.ground;
    const top = PHYS.SPEED * speedMul;
    const rate = grounded ? 14 : this.launched ? 2 : 10;
    const lim = this.launched ? 0.25 : 1;
    const k = 1 - Math.exp(-rate * dt);
    this.vel.x += (mx * top * lim - this.vel.x) * k;
    this.vel.z += (mz * top * lim - this.vel.z) * k;
    if (Math.hypot(mx, mz) > 0.15 && !this.launched) this.facingTarget = Math.atan2(mx, mz);
    if (grounded) this.coyote = 0.12;
    else this.coyote -= dt;
    this.jumpBuf -= dt;
    let jumped = false;
    if (this.jumpBuf > 0 && this.coyote > 0) {
      this.vel.y = PHYS.JUMP * jumpMul;
      this.jumpBuf = 0;
      this.coyote = 0;
      this.ground = null;
      jumped = true;
    }
    this.vel.y = Math.max(-32, this.vel.y - PHYS.G * dt);
    return jumped;
  }

  // 모양 애니메이션
  animate(dt, fever) {
    this.t += dt;
    const t = this.t;
    const grounded = !!this.ground;
    const sp = Math.min(1.5, Math.hypot(this.vel.x, this.vel.z) / PHYS.SPEED);
    this.facing += wrapAngle(this.facingTarget - this.facing) * Math.min(1, dt * 14);
    this.model.rotation.y = this.facing;

    let legL = 0, legR = 0, armLx = 0, armRx = 0, armLz = 0.08, armRz = -0.08;
    let bodyX = 0, bodyY = 0, poseY = 0, headX = 0, headZ = 0, bob = 0;

    if (this.emote) {
      this.emoteT += dt;
      const e = this.emoteT;
      if (this.emote === 1) { // 인사
        armRz = -2.7 + Math.sin(e * 12) * 0.35;
        headZ = 0.15;
        bob = Math.sin(e * 4) * 0.02;
      } else if (this.emote === 2) { // 춤추기
        const ph = e * 8;
        bob = Math.abs(Math.sin(ph)) * 0.12;
        bodyY = Math.sin(ph / 2) * 0.5;
        armLz = 1.3 + Math.sin(ph) * 1.0;
        armRz = -(1.3 - Math.sin(ph) * 1.0);
        legL = Math.sin(ph) * 0.4;
        legR = -legL;
        headZ = Math.sin(ph / 2) * 0.2;
      } else if (this.emote === 3) { // 좌절 (엎드리기)
        const k = Math.min(1, e * 4);
        poseY = -0.21 * k;
        bodyX = 1.25 * k;
        legL = legR = 1.3 * k;
        armLx = armRx = -1.25 * k;
        headX = 0.3 * k + Math.sin(e * 3) * 0.05;
      } else if (this.emote === 4) { // 점프 환호
        armLz = 2.6 + Math.sin(e * 14) * 0.25;
        armRz = -(2.6 + Math.sin(e * 14) * 0.25);
        if (!grounded) { legL = -0.6; legR = 0.4; }
      }
      if (this.emoteT > this.emoteDur) this.emote = 0;
    } else if (!grounded) {
      legL = -0.55; legR = 0.35;
      armLz = 2.2; armRz = -2.2;
      if (this.vel.y < -4) { armLz = 1.4; armRz = -1.4; }
    } else if (sp > 0.05) {
      this.walkPhase += dt * (7 + 7 * sp);
      const s = Math.sin(this.walkPhase);
      legL = s * 0.85 * Math.min(1, sp);
      legR = -legL;
      armLx = -s * 0.75 * Math.min(1, sp);
      armRx = -armLx;
      bob = Math.abs(Math.cos(this.walkPhase)) * 0.07 * Math.min(1, sp);
      bodyX = 0.08 * sp;
    } else {
      bob = Math.sin(t * 2.4) * 0.015;
    }

    const k = Math.min(1, dt * 16);
    this.legL.rotation.x = lerp(this.legL.rotation.x, legL, k);
    this.legR.rotation.x = lerp(this.legR.rotation.x, legR, k);
    this.armL.rotation.x = lerp(this.armL.rotation.x, armLx, k);
    this.armR.rotation.x = lerp(this.armR.rotation.x, armRx, k);
    this.armL.rotation.z = lerp(this.armL.rotation.z, armLz, k);
    this.armR.rotation.z = lerp(this.armR.rotation.z, armRz, k);
    this.body.rotation.x = lerp(this.body.rotation.x, bodyX, k);
    this.body.rotation.y = lerp(this.body.rotation.y, bodyY, k);
    this.head.rotation.x = lerp(this.head.rotation.x, headX, k);
    this.head.rotation.z = lerp(this.head.rotation.z, headZ, k);
    this.pose.position.y = lerp(this.pose.position.y, poseY + bob, k);

    // 대두 효과
    if (this.bigT > 0) this.bigT -= dt;
    const target = this.bigT > 0 ? 3 : 1;
    this.headScale = lerp(this.headScale, target, Math.min(1, dt * 9));
    const wob = this.bigT > 0 ? Math.sin(t * 18) * 0.14 * Math.min(1, this.bigT) : 0;
    this.head.scale.set(this.headScale + wob, this.headScale - wob, this.headScale + wob);
    this.mouth.scale.set(this.bigT > 0 ? 0.14 : 0.1, this.bigT > 0 ? 0.09 : 0.03, 0.01);

    // 망토 펄럭임
    if (this.capePivot.visible) {
      const swing = 0.12 + Math.min(1, sp) * 0.75 + (grounded ? 0 : this.vel.y < 0 ? 0.9 : 0.4) + (fever ? 0.2 : 0);
      this.capePivot.rotation.x = lerp(this.capePivot.rotation.x, swing + Math.sin(t * 9) * 0.06 * (0.3 + sp), Math.min(1, dt * 8));
    }
    if (this.prop) this.prop.rotation.y += dt * (6 + sp * 20 + (grounded ? 0 : 24));
  }

  updateShadow(groundY) {
    if (groundY === -Infinity || this.pos.y - groundY > 30) { this.shadow.visible = false; return; }
    this.shadow.visible = true;
    const h = this.pos.y - groundY;
    this.shadow.position.set(this.pos.x, groundY + 0.03, this.pos.z);
    const s = Math.max(0.35, 1 - h * 0.06);
    this.shadow.scale.setScalar(s);
    this.shadow.material.opacity = 0.24 * s;
  }
}

/* =============================================================
   나침반 요정 펫 — 바늘이 늘 다음 목표를 가리킵니다
   ============================================================= */
export class Pet {
  constructor(scene) {
    this.g = new THREE.Group();
    scene.add(this.g);
    this.pos = this.g.position;
    const body = lam(0x9ff3ff, { emissive: 0x2aa6c9, emissiveIntensity: 0.55 });
    this.bodyMat = body;
    part(ICO, body, 0, 0, 0, 0.2, 0.2, 0.2, this.g);
    part(ICO, new THREE.MeshBasicMaterial({ color: 0xbffaff, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0, 0, 0.34, 0.34, 0.34, this.g);
    const dark = lam(0x1d2a3a);
    for (const s of [-1, 1]) {
      part(BOX, dark, s * 0.07, 0.03, 0.18, 0.04, 0.06, 0.02, this.g);
      part(BOX, lam(0xff9cae), s * 0.12, -0.04, 0.17, 0.05, 0.025, 0.01, this.g);
    }
    const wingM = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, emissive: 0xbfe9ff, emissiveIntensity: 0.4 });
    this.wL = pivot(0.12, 0.06, -0.1, this.g);
    this.wR = pivot(-0.12, 0.06, -0.1, this.g);
    part(ICO, wingM, 0.16, 0.05, 0, 0.17, 0.03, 0.1, this.wL);
    part(ICO, wingM, -0.16, 0.05, 0, 0.17, 0.03, 0.1, this.wR);
    // 머리 위 나침반
    const cmp = pivot(0, 0.27, 0, this.g);
    part(CYL, lam(0xffcf33, { emissive: 0x664400, emissiveIntensity: 0.5 }), 0, 0, 0, 0.13, 0.03, 0.13, cmp);
    part(TORUS, lam(0xffcf33), 0, 0.02, 0, 0.13, 0.13, 0.13, cmp).rotation.x = Math.PI / 2;
    this.needle = pivot(0, 0.035, 0, cmp);
    const n1 = part(CONE, lam(0xff4d6d, { emissive: 0x660010, emissiveIntensity: 0.5 }), 0, 0, 0.06, 0.035, 0.12, 0.02, this.needle);
    n1.rotation.x = Math.PI / 2;
    const n2 = part(CONE, lam(0xffffff), 0, 0, -0.05, 0.03, 0.1, 0.02, this.needle);
    n2.rotation.x = -Math.PI / 2;
    this.want = new THREE.Vector3();
    this.glow = 0;
  }

  place(p) { this.pos.set(p.x, p.y + 1.8, p.z); }

  update(dt, t, player, goal) {
    const f = player.facing;
    const ox = 0.75, oz = -0.35;
    this.want.set(
      player.pos.x + ox * Math.cos(f) + oz * Math.sin(f),
      player.pos.y + 1.8 + Math.sin(t * 2.2) * 0.12 + (player.headScale - 1) * 0.5,
      player.pos.z - ox * Math.sin(f) + oz * Math.cos(f)
    );
    this.pos.lerp(this.want, 1 - Math.exp(-dt * 4));
    this.g.rotation.y += wrapAngle(f - this.g.rotation.y) * Math.min(1, dt * 3);
    this.wL.rotation.z = 0.3 + Math.sin(t * 24) * 0.6;
    this.wR.rotation.z = -0.3 - Math.sin(t * 24) * 0.6;
    if (goal) {
      const ang = Math.atan2(goal.x - this.pos.x, goal.z - this.pos.z);
      this.needle.rotation.y += wrapAngle(ang - this.g.rotation.y - this.needle.rotation.y) * Math.min(1, dt * 8);
    } else {
      this.needle.rotation.y += dt * 6;
    }
    this.glow = Math.max(0, this.glow - dt);
    this.bodyMat.emissiveIntensity = 0.55 + this.glow * 1.2 + Math.sin(t * 3) * 0.1;
  }
}
