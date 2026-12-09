// =============================================================
//  avatar.js — 옆 칸의 작은 3D 주인공 + 나침반 요정 나루
//  모자·망토가 바로 보이고, 정답·오답·탈출에 따라 몸짓을 합니다.
// =============================================================
import * as THREE from 'three';
import { Player, Pet } from './player.js?v=14';

export class Avatar {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.canvas = this.renderer.domElement;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 0.8, 0.1, 50);
    this.camera.position.set(0.35, 1.45, 6.2);
    this.camera.lookAt(0.35, 1.05, 0);
    const hemi = new THREE.HemisphereLight(0xfff6fd, 0xc7b6e6, 1.5);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.6);
    sun.position.set(3, 5, 6);
    this.scene.add(sun);
    // 발밑 구름 받침
    const cloudM = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    const ico = new THREE.IcosahedronGeometry(1, 1);
    [[0, -0.2, 0, 1.1, 0.35, 0.8], [-0.75, -0.25, 0.1, 0.55, 0.3, 0.5], [0.8, -0.25, 0.05, 0.6, 0.3, 0.5]].forEach(([x, y, z, sx, sy, sz]) => {
      const m = new THREE.Mesh(ico, cloudM);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      this.scene.add(m);
    });
    this.player = new Player(this.scene);
    this.player.ground = { surface: null };
    this.player.shadow.visible = false;
    this.pet = new Pet(this.scene);
    this.pet.place(this.player.pos);
    this.t = 0;
    this.spin = 0;
    this.w = 0;
    this.h = 0;
  }

  mount(el) {
    el.appendChild(this.canvas);
    this.fit(el);
  }

  fit(el) {
    const w = el.clientWidth || 192, h = el.clientHeight || 240;
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // kind: 'cheer' | 'sad' | 'wave' | 'dance'
  react(kind) {
    const p = this.player;
    if (kind === 'cheer') { p.playEmote(4); p.vel.y = 6; p.ground = null; this.hop = 0.45; }
    else if (kind === 'sad') p.playEmote(3);
    else if (kind === 'wave') p.playEmote(1);
    else if (kind === 'dance') p.playEmote(2);
    else if (kind === 'hint') this.pet.glow = 1.5;
  }

  update(dt) {
    this.t += dt;
    const p = this.player;
    // 제자리 점프 (환호)
    if (this.hop > 0) {
      this.hop -= dt;
      p.pos.y = Math.max(0, p.pos.y + p.vel.y * dt);
      p.vel.y -= 28 * dt;
      if (p.pos.y <= 0 && p.vel.y < 0) { p.pos.y = 0; p.vel.y = 0; p.ground = { surface: null }; this.hop = 0; }
    } else {
      p.pos.y = 0;
      p.ground = { surface: null };
    }
    p.vel.x = 0;
    p.vel.z = 0;
    p.facingTarget = Math.sin(this.t * 0.6) * 0.35;
    p.animate(dt, false);
    this.pet.update(dt, this.t, p, null);
    this.renderer.render(this.scene, this.camera);
  }
}
