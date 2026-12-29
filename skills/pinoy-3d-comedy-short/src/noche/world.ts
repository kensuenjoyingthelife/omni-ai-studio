// Noche Buena dining room: one three.js scene (room, table of handa, clock, parol, tree) + the family as lit billboards.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, rep } from "./paint";
import { TONE, CHAR } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, FxPlace, Place, person, viewOf, hh, SUN } from "./cast";
import { fxBurst, fxRing, fxContact, Outfit, Expr, Pen } from "./toon";
import { camAt, shotAt, SHOTS, FPS } from "./shots";

const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const C = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k);
export const CLOCK_AT = new THREE.Vector3(2.6, 3.0, -5.9);
const T0 = -2.6, TZ = T0; // table centre z
const SEAT_Z = -3.6, SEAT_Y = 0.42;
const SEATS = [-2.75, -1.65, -0.55, 0.55, 1.65, 2.75];

// ---- the cast ----
export const WHO: { o: Outfit; k: string }[] = [
  { k: "lola", o: { jacket: "#f4efe6", pants: "#4a3a50", boots: "#4a3426", hat: "hair", hair: "#ece8e4", dress: "#b03a5b", skin: "#d9a47a" } },
  { k: "mama", o: { jacket: "#fff3e6", pants: "#4a3a50", boots: "#4a3426", hat: "hair", hair: "#2a1c18", dress: "#c0353a", skin: "#c99067" } },
  { k: "papa", o: { jacket: "#f4efe6", pants: "#32364a", boots: "#2a1f1a", hat: "hair", hair: "#1f1815", moustache: "#2a201a", skin: "#c99067", buttons: "#cdbfa0" } },
  { k: "tito", o: { jacket: "#e6b93a", pants: "#2e4a6a", boots: "#3a2a20", hat: "santa", moustache: "#3a2a20", build: "stout", skin: "#b98258", buttons: "#8a5a1e" } },
  { k: "ate", o: { jacket: "#2f7a4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#1c1410", skin: "#d9a47a" } },
  { k: "kid", o: { jacket: "#d8302f", pants: "#3b5b9a", boots: "#f4f1ea", hat: "santa", build: "kid", skin: "#c99067", buttons: "#ffe08a" } },
];

type Pl = { id: number; x: number; y: number; z: number; mode: "stand" | "sit" | "stroll"; expr: Expr; pose?: "cheer" | "belly" | "point" | "reach" | "scold" | "plate"; pv?: number;
  look?: number; tilt?: number; headTilt?: number; dir?: [number, number]; phase?: number; scale?: number };

const blink = (t: number, i: number) => { const p = 2.2 + hh(i, 3) * 1.4, u = (t + hh(i) * 5) % p; return u < 0.14 ? (u < 0.035 || u > 0.105 ? 0.5 : 1) : 0; };

/** where the kid is and what he does, by script time */
export const KID_PATH = (t: number) => {
  const cx = 0, cz = -2.6, a = 4.6, b = 3.0;
  const th = (u: number) => Math.PI / 2 + u * Math.PI * 2 * 1.0; // start in front, go round
  const u = sm((t - 18.4) / 0.5) * 0 + Math.min(1, Math.max(0, (t - 18.5) / 5.4));
  const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  const ang = th(e);
  const x = cx + a * Math.cos(ang), z = cz + b * Math.sin(ang);
  const dx = -a * Math.sin(ang), dz = b * Math.cos(ang), n = Math.hypot(dx, dz) || 1;
  return { x, z, dir: [dx / n, dz / n] as [number, number] };
};

const stageKid = (t: number): Pl => {
  const id = 5, base = { id, y: 0, scale: 1 };
  if (t < 2.3) return { ...base, x: 0.05, z: -0.8, mode: "stand", expr: t < 1.0 ? "shock" : t < 1.7 ? "lick" : "laugh", pose: "belly", pv: t, look: 0, headTilt: 3 * Math.sin(t * 9) };
  if (t < 7.3) return { ...base, x: -1.3, z: -1.0, mode: "stand", expr: t < 5.2 ? "pained" : t < 6.0 ? "nervous" : "pained", pose: "belly", pv: t * 0.9, look: 0, tilt: 2 * Math.sin(t * 3) };
  if (t < 12.45) { const lx = t < 8.1 ? -2.1 : t < 9.1 ? -0.7 : t < 10.0 ? 0.7 : 2.1; const want = Math.min(3.1, Math.max(-2.1, lx + 0.9)); return { ...base, x: t < 10.7 ? want : 3.1, z: -1.15, mode: "stand", expr: "lick", pose: "belly", pv: t, look: -1, headTilt: 5 * Math.sin(t * 7) }; }
  if (t < 14.3) return { ...base, x: 1.0, z: -1.15, mode: "stand", expr: "lick", pose: "reach", pv: t * 0.7, look: 0, tilt: -3 + 4 * Math.sin(t * 5), dir: undefined };
  if (t < 15.35) return { ...base, x: 1.0, z: -1.15, mode: "stand", expr: "pained", pose: "belly", pv: t, look: 0 };
  if (t < 18.4) return { ...base, x: -0.3, z: -0.9, mode: "stand", expr: t < 16.7 ? "pained" : "nervous", pose: "belly", pv: t, look: t > 17.1 ? 1 : 0 };
  if (t < 24.0) {
    const k = KID_PATH(t);
    return { ...base, x: k.x, z: k.z, mode: "stroll", expr: t < 21 ? "neutral" : t < 23.2 ? "grin" : "lick", dir: k.dir, phase: t * 1.9, look: 0 };
  }
  if (t < 27.25) {
    const sn = Math.sin(t * 5) * (t > 25.1 ? 1 : 0.3);
    return { ...base, x: 0.55, z: -1.45, mode: "stand", expr: "lick", pose: "belly", pv: t * 0.5, look: 0, tilt: 8 + 3 * sn, headTilt: 6 + 4 * sn };
  }
  if (t < 34.4) return seated(5, t);
  return jump(5, t);
};

// seated
const SEATX = (i: number) => SEATS[i];
const seated = (i: number, t: number): Pl => {
  let expr: Expr = "smile_closed", look = 0, pose: Pl["pose"], pv = t, tilt = 0;
  if (t < 12.45) expr = i === 3 ? "grin" : "smile_closed";
  else if (t < 18.4) { expr = i === 0 ? "stern" : i === 3 ? "grin" : "neutral"; if (i === 0 && t > 14.2 && t < 15.4) pose = "scold"; if (i === 0 && t > 17.1) pose = "point"; if (i === 0 && t > 15.4 && t < 17.1) pose = undefined; look = 0; }
  else if (t < 27.25) { expr = hh(i, 4) > 0.5 ? "grin" : "smile_closed"; const k = KID_PATH(Math.min(t, 24)); look = k.x > SEATX(i) + 0.3 ? 1 : k.x < SEATX(i) - 0.3 ? -1 : 0; }
  else if (t < 33.3) { expr = t < 29.5 ? "nervous" : i % 2 ? "nervous" : "stern"; look = 1; if (t > 30.0 && i % 3 === 1) pose = "belly"; tilt = 2 * Math.sin(t * 6 + i); }
  else { expr = "shock"; look = 1; }
  if (i === 5) { expr = t < 31.4 ? "pained" : t < 33.3 ? "nervous" : "shock"; pose = "belly"; look = 1; }
  return { id: i, x: SEATX(i), y: SEAT_Y, z: SEAT_Z, mode: "sit", expr, look, pose, pv, tilt };
};
const jump = (i: number, t: number): Pl => {
  const x0 = SEATX(i);
  if (t < 35.4) { const u = (t - 34.4); return { id: i, x: x0, y: Math.abs(Math.sin(u * 9)) * 0.35 * Math.min(1, u * 4), z: SEAT_Z, mode: "stand", expr: "laugh", pose: "cheer", pv: t * 0.8, look: 0 }; }
  if (t < 38.5) {
    const u = t - 35.4, w = hh(i, 8) * 2;
    if (i === 5) { // kid dives to the lumpia
      const k = sm((t - 35.5) / 1.3);
      return { id: i, x: x0 + (-0.7 - x0) * k, y: Math.abs(Math.sin(u * 11)) * 0.18 * (1 - k * 0.7), z: SEAT_Z + 0.5, mode: "stand", expr: t > 37.0 ? "laugh" : "shock", pose: t > 37.2 ? "plate" : "reach", pv: t, look: 0, tilt: 16 * (1 - k) - 4 };
    }
    return { id: i, x: x0 + 0.25 * Math.sin(u * 7 + w), y: Math.abs(Math.sin(u * 8 + w)) * 0.12, z: SEAT_Z + 0.05, mode: "stand", expr: hh(i, 5) > 0.5 ? "laugh" : "shock", pose: "reach", pv: t + w, look: 0, tilt: 10 + 8 * Math.sin(u * 9 + w) };
  }
  const u = t - 38.5;
  return { id: i, x: i === 5 ? -0.7 : x0, y: Math.abs(Math.sin(u * 7 + i)) * 0.22, z: i === 5 ? SEAT_Z + 0.5 : SEAT_Z + 0.05, mode: "stand", expr: "laugh", pose: i === 5 ? "plate" : "cheer", pv: t + i, look: 0, tilt: 3 * Math.sin(u * 7 + i) };
};
const stageAll = (t: number): Pl[] => {
  const L: Pl[] = [];
  for (let i = 0; i < 5; i++) L.push(t < 34.4 ? seated(i, t) : jump(i, t));
  L.push(stageKid(t));
  return L;
};

const q = (v: number, n = 16) => Math.round(v * n) / n;

export class NocheWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private foods: { g: THREE.Object3D; at: number }[] = [];
  private lights: { m: THREE.MeshBasicMaterial; ph: number; col: string }[] = [];
  private paroles: THREE.Object3D[] = [];
  private hourHand: THREE.Object3D; private minHand: THREE.Object3D; private clockG: THREE.Group;
  private flames: THREE.Mesh[] = [];
  private sky: THREE.Mesh;
  private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe2bf", "#8a5a46", 0.7); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    const sc = this.sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 70;
    R.add(this.sun, this.sun.target);
    const B = new Batch();
    const M = (k: string, c: string, o: Partial<THREE.MeshLambertMaterialParameters> = {}) => lam(k, () => ({ color: c, ...o }));
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => B.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), m);
    // textures
    const floorT = rep(ctex("nb_floor", 512, 512, (g, r) => { g.fillStyle = "#b9824f"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(${28 + r() * 8},${48 + r() * 10}%,${42 + r() * 10}%)`; g.fillRect(0, i * 64, 512, 62); g.fillStyle = "rgba(60,30,15,.55)"; g.fillRect(0, i * 64 + 62, 512, 2.5); for (let j = 0; j < 3; j++) g.fillRect(((i * 173 + j * 211) % 512), i * 64, 2, 62); } }), 5, 5);
    const wallT = rep(ctex("nb_wall", 256, 256, (g) => { g.fillStyle = "#f3deb8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ecd2a4"; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 28, 0, 8, 256); g.fillStyle = "#e6c58c"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 4, 0, 7); g.fill(); } }), 3.5, 1.2);
    const gingham = rep(ctex("nb_ging", 128, 128, (g) => { g.fillStyle = "#fbf3e8"; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(214,40,50,.78)"; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 16, 128); for (let j = 0; j < 4; j++) g.fillRect(0, j * 32, 128, 16); }), 4, 1.3);
    const rugT = rep(ctex("nb_rug", 256, 256, (g) => { g.fillStyle = "#7d1f2e"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#e8c45a"; g.lineWidth = 6; g.strokeRect(14, 14, 228, 228); g.strokeStyle = "#2f6b4f"; g.lineWidth = 10; g.strokeRect(34, 34, 188, 188); g.fillStyle = "#e8c45a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(128, 70 + i * 26); g.lineTo(166 - i * 4, 96 + i * 26); g.lineTo(90 + i * 4, 96 + i * 26); g.fill(); } }), 1, 1);
    const FL = M("nb_floor", "#ffffff", { map: floorT }), WL = M("nb_wall", "#ffffff", { map: wallT });
    const WOOD = M("nb_wood", "#8a5a36"), WOODD = M("nb_woodd", "#5d3a22"), TRIM = M("nb_trim", "#fbf3e8"), GREEN = M("nb_green", "#2f6b4f"), CEIL = M("nb_ceil", "#f7ead0");
    // room shell
    box(FL, -6.6, -0.3, -6.4, 6.6, 0, 4.8, 2);
    box(CEIL, -6.6, 4.4, -6.4, 6.6, 4.7, 4.8);
    // back wall with the window hole x -3.8..-1.6, y 1.3..3.5
    const WZ0 = -6.4, WZ1 = -6.0;
    box(WL, -6.6, 0, WZ0, -3.8, 4.4, WZ1, 1.4); box(WL, -1.6, 0, WZ0, 6.6, 4.4, WZ1, 1.4);
    box(WL, -3.8, 0, WZ0, -1.6, 1.3, WZ1, 1.4); box(WL, -3.8, 3.5, WZ0, -1.6, 4.4, WZ1, 1.4);
    box(WL, -6.9, 0, -6.4, -6.6, 4.4, 4.8, 1.4); box(WL, 6.6, 0, -6.4, 6.9, 4.4, 4.8, 1.4); box(WL, -6.6, 0, 4.8, 6.6, 4.4, 5.1, 1.4);
    // wainscot + trim (front faces proud of the wall)
    box(GREEN, -6.6, 0, WZ1, 6.6, 1.0, WZ1 + 0.06); box(TRIM, -6.6, 1.0, WZ1, 6.6, 1.07, WZ1 + 0.09); box(TRIM, -6.6, 0, WZ1, 6.6, 0.12, WZ1 + 0.09);
    box(GREEN, -6.6, 0, -6.4, -6.54, 1.0, 4.8); box(GREEN, 6.54, 0, -6.4, 6.6, 1.0, 4.8);
    // window frame + night + curtains
    box(TRIM, -3.88, 1.22, WZ1 - 0.02, -1.52, 1.3, WZ1 + 0.12); box(TRIM, -3.88, 3.5, WZ1 - 0.02, -1.52, 3.58, WZ1 + 0.12);
    box(TRIM, -3.88, 1.22, WZ1 - 0.02, -3.8, 3.58, WZ1 + 0.12); box(TRIM, -1.6, 1.22, WZ1 - 0.02, -1.52, 3.58, WZ1 + 0.12);
    box(TRIM, -2.73, 1.3, WZ1 - 0.01, -2.67, 3.5, WZ1 + 0.1); box(TRIM, -3.8, 2.37, WZ1 - 0.01, -1.6, 2.43, WZ1 + 0.1);
    box(M("nb_curt", "#b0262f"), -4.3, 0.9, WZ1 + 0.05, -3.8, 3.95, WZ1 + 0.28); box(M("nb_curt", "#b0262f"), -1.6, 0.9, WZ1 + 0.05, -1.1, 3.95, WZ1 + 0.28);
    box(WOODD, -4.5, 3.95, WZ1 + 0.02, -0.9, 4.05, WZ1 + 0.3);
    // rug, table, chairs, sideboard
    box(M("nb_rug", "#ffffff", { map: rugT }), -4.2, 0.0, -5.2, 4.2, 0.025, 0.9);
    const CLOTH = M("nb_cloth", "#ffffff", { map: gingham });
    box(CLOTH, -3.3, 0.72, TZ - 0.9, 3.3, 0.78, TZ + 0.9, 1.5); box(M("nb_clothd", "#c7313b"), -3.34, 0.28, TZ - 0.94, 3.34, 0.74, TZ + 0.94);
    box(M("nb_runner", "#2f6b4f"), -3.3, 0.781, TZ - 0.26, 3.3, 0.79, TZ + 0.26);
    for (const x of SEATS) { box(WOOD, x - 0.3, 0.0, SEAT_Z - 0.5, x + 0.3, 0.4, SEAT_Z - 0.0); box(WOODD, x - 0.3, 0.4, SEAT_Z - 0.5, x + 0.3, 0.46, SEAT_Z); box(WOOD, x - 0.3, 0.4, SEAT_Z - 0.55, x + 0.3, 1.35, SEAT_Z - 0.47);
      box(M("nb_cush", "#c7313b"), x - 0.26, 0.46, SEAT_Z - 0.46, x + 0.26, 0.52, SEAT_Z - 0.04); }
    for (const x of [-3.9, 3.9]) { box(WOOD, x - 0.3, 0.0, TZ - 0.3, x + 0.3, 0.45, TZ + 0.3); box(WOOD, x - 0.3, 0.45, TZ + (x < 0 ? -0.34 : 0.28), x + 0.3, 1.3, TZ + (x < 0 ? -0.28 : 0.34)); }
    box(WOODD, 3.6, 0, -5.9, 6.4, 1.0, -5.1); box(M("nb_lace", "#fbf3e8"), 3.7, 1.0, -5.8, 6.3, 1.03, -5.2);
    B.build(R);
    // lamps in the shell are enough; garland, parol, tree, food, clock
    this.buildFood(R); this.buildClock(R); this.buildTree(R); this.buildDecor(R, M);
    // night behind the window
    const nightT = ctex("nb_night", 512, 512, (g, r) => {
      const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0c1030"); gr.addColorStop(0.6, "#2a2a62"); gr.addColorStop(1, "#5a3a6a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "#fff6d0"; for (let i = 0; i < 70; i++) g.fillRect(r() * 512, r() * 300, 2, 2);
      for (let i = 0; i < 6; i++) { const x = i * 90 - 10, h = 120 + r() * 80; g.fillStyle = "#17142e"; g.fillRect(x, 512 - h, 80, h); g.beginPath(); g.moveTo(x - 6, 512 - h); g.lineTo(x + 40, 512 - h - 46); g.lineTo(x + 86, 512 - h); g.fill();
        for (let j = 0; j < 6; j++) { g.fillStyle = r() > 0.35 ? "#ffd27a" : "#2a2650"; g.fillRect(x + 10 + (j % 3) * 22, 512 - h + 20 + Math.floor(j / 3) * 34, 14, 18); }
        const cols = ["#ff4a4a", "#ffd23a", "#4ad27a", "#4a9aff"]; for (let j = 0; j < 4; j++) { g.fillStyle = cols[(i + j) % 4]; g.beginPath(); g.arc(x + 8 + j * 22, 512 - h - 8 + (j % 2) * 6, 4, 0, 7); g.fill(); } }
    });
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), new THREE.MeshBasicMaterial({ map: nightT, toneMapped: true, fog: false }));
    this.sky.position.set(-2.7, 2.5, -6.6); this.sky.layers.set(NOINK); R.add(this.sky);
  }

  // ---------------- props ----------------
  private mat = (c: string, o: Partial<THREE.MeshLambertMaterialParameters> = {}) => lam("nbm_" + c + JSON.stringify(o), () => ({ color: c, ...o }));
  private add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  private buildFood(R: THREE.Object3D) {
    const m = this.mat, TY = 0.8;
    const plate = (g: THREE.Group, r: number, col = "#fbf6ec") => { this.add(g, new THREE.CylinderGeometry(r, r * 0.85, 0.035, 28), m(col), 0, 0.018, 0); this.add(g, new THREE.TorusGeometry(r * 0.98, 0.012, 6, 28), m("#d9b85a"), 0, 0.036, 0, 1, 1, 1, Math.PI / 2); };
    const mk = (x: number, at: number, z = TZ + 0.0) => { const g = new THREE.Group(); g.position.set(x, TY, z); R.add(g); this.foods.push({ g, at }); return g; };
    // spaghetti: noodle mound + sauce + meatballs
    { const g = mk(-2.1, 8.25); plate(g, 0.42);
      this.add(g, new THREE.SphereGeometry(0.3, 18, 12), m("#f3c968"), 0, 0.08, 0, 1.15, 0.55, 1.15);
      for (let i = 0; i < 5; i++) this.add(g, new THREE.TorusGeometry(0.2 - i * 0.018, 0.028, 6, 20), m(i % 2 ? "#f6d37a" : "#eec05a"), 0, 0.1 + i * 0.04, 0, 1, 1, 1, Math.PI / 2 + 0.05 * i, 0.2 * i);
      this.add(g, new THREE.SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), m("#d2351f"), 0, 0.2, 0, 1, 0.45, 1);
      for (let i = 0; i < 6; i++) { const a = i * 1.05; this.add(g, new THREE.SphereGeometry(0.06, 10, 8), m("#7a3a22"), Math.cos(a) * 0.13, 0.28 + (i % 2) * 0.02, Math.sin(a) * 0.13); }
      this.add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12), m("#ffe27a"), 0, 0.31, 0, 1, 1, 1); }
    // lumpia: criss-cross stack on a platter
    { const g = mk(-0.7, 9.25); plate(g, 0.45, "#e8d7b0");
      for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - (l > 2 ? 2 : 0); i++) { const o = (i - (l > 2 ? 0.5 : 1.5)) * 0.085;
        this.add(g, new THREE.CylinderGeometry(0.034, 0.034, 0.32, 10), m(i % 2 ? "#d9962e" : "#e8a93e"), l % 2 ? o : 0, 0.07 + l * 0.07, l % 2 ? 0 : o, 1, 1, 1, l % 2 ? Math.PI / 2 : 0, 0, l % 2 ? 0 : Math.PI / 2); }
      this.add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.02, 10), m("#7a2020"), 0.38, 0.05, 0.3); this.add(g, new THREE.SphereGeometry(0.055, 8, 6), m("#a83228"), 0.38, 0.08, 0.3, 1, 0.7, 1); }
    // hamon: glazed ham, pineapple rings, cherries
    { const g = mk(0.7, 10.1); plate(g, 0.52, "#f1e8d6");
      this.add(g, new THREE.SphereGeometry(0.3, 20, 14), m("#b8502e"), 0, 0.2, 0, 1.15, 0.8, 0.95);
      this.add(g, new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m("#d98a52"), -0.04, 0.38, 0, 1.1, 0.4, 0.9);
      for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6, x = Math.sin(a) * 0.3, y = 0.2 + Math.cos(a) * 0.1 + (i % 2) * 0.06;
        this.add(g, new THREE.TorusGeometry(0.055, 0.02, 8, 16), m("#f2c94c"), x * 1.05, y, 0.27 - (i % 2) * 0.02, 1, 1, 1, 0, 0, 0);
        this.add(g, new THREE.SphereGeometry(0.03, 8, 6), m("#c11a2a"), x * 1.05, y, 0.29 - (i % 2) * 0.02); }
      for (const [x, z] of [[-0.35, 0.18], [0.36, 0.14], [0.0, -0.4]]) this.add(g, new THREE.SphereGeometry(0.04, 8, 6), m("#3d8a4a"), x, 0.04, z); }
    // fruit salad bowl
    { const g = mk(2.1, 10.72); this.add(g, new THREE.SphereGeometry(0.32, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), this.mat("#f3f7fb", { side: THREE.DoubleSide }), 0, 0.32, 0);
      this.add(g, new THREE.CylinderGeometry(0.12, 0.1, 0.05, 14), m("#f3f7fb"), 0, 0.01, 0);
      this.add(g, new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m("#fff2d8"), 0, 0.28, 0, 1, 0.35, 1);
      const cols = ["#f58aa8", "#ffd34a", "#ff9a3c", "#7ed957", "#fff7e6", "#b66dff"];
      for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.05 + (i % 5) * 0.045; this.add(g, new THREE.BoxGeometry(0.075, 0.07, 0.07), m(cols[i % 6]), Math.cos(a) * r, 0.37 + (i % 3) * 0.025, Math.sin(a) * r, 1, 1, 1, a, a * 0.7, 0); }
      this.add(g, new THREE.SphereGeometry(0.04, 8, 6), m("#c11a2a"), 0, 0.47, 0); }
    // queso de bola, pitcher, candles, bibingka, centrepiece
    { const g = mk(0.0, 0); g.position.z = TZ - 0.05; this.add(g, new THREE.SphereGeometry(0.17, 18, 12), m("#c8242b"), 0, 0.17, 0); this.add(g, new THREE.CylinderGeometry(0.05, 0.07, 0.05, 12), m("#ffd34a"), 0, 0.33, 0);
      this.add(g, new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m("#ffe27a"), 0, 0.15, 0.12, 1, 0.6, 0.5); }
    { const g = mk(-1.4, 0, TZ - 0.6); this.add(g, new THREE.CylinderGeometry(0.1, 0.12, 0.3, 14), m("#ff9a3c"), 0, 0.15, 0); this.add(g, new THREE.CylinderGeometry(0.103, 0.103, 0.04, 14), m("#fff3d6"), 0, 0.32, 0); }
    { const g = mk(1.5, 0, TZ - 0.55); plate(g, 0.3, "#3f8a45"); this.add(g, new THREE.CylinderGeometry(0.22, 0.24, 0.09, 18), m("#d9a35a"), 0, 0.08, 0); this.add(g, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 18), m("#fff3d6"), 0, 0.14, 0); }
    for (const x of [-3.0, -1.0, 1.2, 3.0]) { const g = mk(x, 0, TZ + (x > 0 ? 0.5 : -0.5)); this.add(g, new THREE.CylinderGeometry(0.04, 0.045, 0.2, 10), m("#fff1d0"), 0, 0.1, 0);
      const f = this.add(g, new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: C("#ffb84a", 2.2) }), 0, 0.24, 0, 0.8, 1.6, 0.8); f.castShadow = false; this.flames.push(f); }
    // poinsettia centrepiece
    { const g = mk(-3.0, 0, TZ); this.add(g, new THREE.CylinderGeometry(0.1, 0.08, 0.13, 12), m("#d9a35a"), 0, 0.065, 0); for (let i = 0; i < 8; i++) { const a = i * 0.785; this.add(g, new THREE.SphereGeometry(0.09, 8, 6), m(i % 2 ? "#d11f2e" : "#b81a28"), Math.cos(a) * 0.12, 0.17, Math.sin(a) * 0.12, 1, 0.3, 1.8, 0, -a, 0); } this.add(g, new THREE.SphereGeometry(0.04, 8, 6), m("#ffd34a"), 0, 0.2, 0); }
  }
  private buildClock(R: THREE.Object3D) {
    const g = new THREE.Group(); g.position.copy(CLOCK_AT); R.add(g); this.clockG = g;
    const face = ctex("nb_clockface", 512, 512, (c) => {
      c.fillStyle = "#fbf3e0"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill();
      c.strokeStyle = "#2a1e1a"; c.fillStyle = "#2a1e1a"; c.font = "900 64px Poppins, Arial Black, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); }
      c.lineWidth = 6; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 232 : 224; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 244, 256 - Math.cos(a) * 244); c.stroke(); }
    });
    face.center.set(0.5, 0.5); face.rotation = Math.PI / 2; // map orientation on the cylinder cap
    const m = this.mat;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 40), [m("#6b3d22"), lam("nb_clockface", () => ({ color: "#ffffff", map: face })), m("#6b3d22")]);
    cap.rotation.x = Math.PI / 2; cap.position.z = 0.05; cap.castShadow = cap.receiveShadow = true; g.add(cap);
    this.add(g, new THREE.TorusGeometry(0.56, 0.06, 10, 40), m("#8a4a26"), 0, 0, 0.1);
    this.add(g, new THREE.SphereGeometry(0.1, 10, 8), m("#d9b85a"), 0, 1.0 * 0 + 0.78, 0.04, 1, 1.2, 0.6); // bell dome on top
    const hh1 = new THREE.Group(), mh = new THREE.Group(); hh1.position.z = 0.14; mh.position.z = 0.17; g.add(hh1, mh);
    this.add(hh1, new THREE.BoxGeometry(0.055, 0.3, 0.025), m("#1d1512"), 0, 0.12, 0); this.add(mh, new THREE.BoxGeometry(0.04, 0.45, 0.02), m("#1d1512"), 0, 0.19, 0);
    this.add(g, new THREE.SphereGeometry(0.045, 8, 6), m("#c8242b"), 0, 0, 0.2);
    this.hourHand = hh1; this.minHand = mh;
  }
  private buildTree(R: THREE.Object3D) {
    const g = new THREE.Group(); g.position.set(-5.0, 0, -4.2); R.add(g); const m = this.mat;
    this.add(g, new THREE.CylinderGeometry(0.12, 0.16, 0.5, 8), m("#5d3a22"), 0, 0.25, 0);
    const tiers = [[1.05, 1.05, 0.5], [0.85, 1.0, 1.15], [0.65, 0.95, 1.8], [0.45, 0.85, 2.4]];
    for (const [r, h, y] of tiers) this.add(g, new THREE.ConeGeometry(r, h, 14), m(y > 1.5 ? "#2f8a4a" : "#2a7a42"), 0, y + 0.3, 0);
    this.add(g, new THREE.OctahedronGeometry(0.2), new THREE.MeshBasicMaterial({ color: C("#ffd34a", 2.4) }), 0, 3.55, 0, 1, 1.4, 1);
    const cols = ["#ff4a4a", "#ffd23a", "#4aa8ff", "#ff7ad0", "#ffffff"];
    for (let i = 0; i < 26; i++) { const y = 0.75 + (i / 26) * 2.55, r = (1.05 - (y - 0.6) * 0.31) * 0.92, a = i * 2.4; const col = cols[i % 5];
      if (i % 2) this.add(g, new THREE.SphereGeometry(0.075, 10, 8), m(col, {}), Math.cos(a) * r, y, Math.sin(a) * r); else { const bm = new THREE.MeshBasicMaterial({ color: C(col, 1.8) }); this.lights.push({ m: bm, ph: i, col }); this.add(g, new THREE.SphereGeometry(0.05, 8, 6), bm, Math.cos(a) * r, y, Math.sin(a) * r).castShadow = false; } }
    const gifts = [["#c7313b", 0.45, 0.35, 0.45, 0.9, 0.2], ["#2f6b9a", 0.35, 0.3, 0.35, -0.9, 0.5], ["#e8c45a", 0.3, 0.4, 0.3, 0.3, 1.1], ["#7a3fb0", 0.38, 0.28, 0.38, -0.4, -1.0]] as const;
    for (const [c, w, h, d, x, z] of gifts) { this.add(g, new THREE.BoxGeometry(w, h, d), m(c), x, h / 2, z, 1, 1, 1, 0, x); this.add(g, new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.05), m("#fbf3e8"), x, h / 2, z, 1, 1, 1, 0, x); }
  }
  private buildDecor(R: THREE.Object3D, M: (k: string, c: string, o?: Partial<THREE.MeshLambertMaterialParameters>) => THREE.Material) {
    // parol star lanterns (hanging, emissive, in the window and from the ceiling)
    const starShape = (ro: number, ri: number, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? ri : ro; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; };
    const mkParol = (x: number, y: number, z: number, sc: number, c1: string, c2: string, ph: number) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); R.add(g);
      const geo = new THREE.ExtrudeGeometry(starShape(0.55, 0.26), { depth: 0.22, bevelEnabled: false }); geo.translate(0, 0, -0.11);
      const a = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: C(c1, 2.0) })); const b = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: C(c2, 2.0) })); b.rotation.z = Math.PI / 5; b.scale.setScalar(0.9);
      g.add(a, b); this.lights.push({ m: a.material as THREE.MeshBasicMaterial, ph, col: c1 }, { m: b.material as THREE.MeshBasicMaterial, ph: ph + 1.7, col: c2 });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: C("#fff4c0", 2.6) })); g.add(core);
      for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 6), new THREE.MeshBasicMaterial({ color: C(i % 2 ? c1 : c2, 1.8) })); t.position.set(Math.sin(i * 1.26 - 2.5) * 0.3, -0.62 - (i % 2) * 0.1, 0); t.rotation.z = Math.PI; g.add(t); }
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 3, 4), this.mat("#2a1e1a")); str.position.y = 1.5 / sc * 1 + 0.5; g.add(str); this.paroles.push(g); return g;
    };
    mkParol(-2.7, 3.15, -5.7, 0.38, "#ff4a4a", "#ffd23a", 0.4);
    mkParol(-0.4, 3.35, -4.2, 0.5, "#ffd23a", "#2f9cff", 1.3); mkParol(-4.6, 3.3, -3.0, 0.5, "#ff4a4a", "#4ad27a", 2.1); mkParol(1.9, 3.5, -1.9, 0.46, "#4ad27a", "#ffd23a", 3.2);
    mkParol(4.4, 3.4, -3.8, 0.55, "#2f9cff", "#ff4a4a", 4.4); mkParol(-1.5, 3.55, 0.2, 0.42, "#ff7ad0", "#ffd23a", 5.1);
    // string lights: garland along the back wall + side walls
    const bulbC = ["#ff4a4a", "#ffd23a", "#4ad27a", "#4aa8ff", "#ff7ad0"];
    const pts: [number, number, number][] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([-6.3 + u * 12.6, 4.2 - Math.sin(u * Math.PI * 5) * 0.14 - 0.12, -5.9]); }
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([6.4, 4.2 - Math.sin(u * Math.PI * 3) * 0.14 - 0.12, -5.9 + u * 10]); pts.push([-6.4, 4.2 - Math.sin(u * Math.PI * 3) * 0.14 - 0.12, -5.9 + u * 10]); }
    pts.forEach(([x, y, z], i) => { const bm = new THREE.MeshBasicMaterial({ color: C(bulbC[i % 5], 2) }); this.lights.push({ m: bm, ph: i * 0.9, col: bulbC[i % 5] }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), bm); s.position.set(x, y, z); s.layers.set(NOINK); R.add(s); });
    // banner "MALIGAYANG PASKO"
    const ban = ctex("nb_banner", 1024, 160, (g) => { g.fillStyle = "#c7313b"; g.fillRect(0, 0, 1024, 160); g.fillStyle = "#e8c45a"; g.fillRect(0, 0, 1024, 10); g.fillRect(0, 150, 1024, 10);
      g.fillStyle = "#fff3d6"; g.font = "900 104px Poppins, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MALIGAYANG PASKO!", 512, 84); });
    const bn = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 0.05), [this.mat("#c7313b"), this.mat("#c7313b"), this.mat("#c7313b"), this.mat("#c7313b"), lam("nb_banner", () => ({ color: "#ffffff", map: ban })), this.mat("#c7313b")]);
    bn.position.set(-0.1, 3.55, -5.93); bn.castShadow = bn.receiveShadow = true; R.add(bn);
    // frames on the wall
    const fr = [["#7a3fb0", -5.6, 2.2], ["#2f6b9a", -5.0, 2.45], ["#2f8a4a", 0.2, 2.35], ["#e8a93e", 0.9, 2.45], ["#c7313b", 5.4, 2.4]] as const;
    for (const [c, x, y] of fr) { this.add(R, new THREE.BoxGeometry(0.62, 0.8, 0.06), this.mat("#6b3d22"), x, y, -5.93); this.add(R, new THREE.BoxGeometry(0.5, 0.68, 0.02), this.mat(c), x, y, -5.9); this.add(R, new THREE.SphereGeometry(0.1, 8, 6), this.mat("#f1c9a0"), x, y + 0.1, -5.88, 1, 1, 0.3); this.add(R, new THREE.CylinderGeometry(0.17, 0.2, 0.04, 8), this.mat("#fbf3e8"), x, y - 0.2, -5.88, 1, 1.5, 0.3, Math.PI / 2); }
  }

  // ---------------- per-frame ----------------
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fxm(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, c = camAt(t), sh = c.shot;
    if (sh.follow) { const k = stageKid(t), u = sm((t - 18.3) / 5.6); c.l = [k.x * 0.85, 0.95 + 0.0, k.z * 0.9 - 0.3]; c.p = [-0.8 + 2.8 * u + k.x * 0.3, 1.7 + 0.3 * u, 3.0 - 0.0 * u]; }
    cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l); cam.rotateZ((c.roll * Math.PI) / 180);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 80; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...(sh.focus ?? c.l));
    // lights (a warm room lamp up and in front-right; fixed so the shadows are steady)
    this.hemi.intensity = 0.7;
    this.sun.position.set(0, 1.5, -2.6).addScaledVector(SUN, 22); this.sun.target.position.set(0, 1.0, -2.6); this.sun.target.updateMatrixWorld();
    TONE.uLitCol.value.set(1.45, 1.3, 1.1); TONE.uShadeCol.value.set(0.62, 0.52, 0.58); TONE.uShadeLift.value.set(0.05, 0.04, 0.05);
    TONE.uLambert.value = 0.3; TONE.uSideK.value = 0.86; TONE.uTerm.value = 0.18; TONE.uBounce.value.set(0.05, 0.02, 0); TONE.uSat.value = 1.1;
    CHAR.uCharTint.value.set(1.0, 0.92, 0.84); CHAR.uCharShade.value = 0.88; CHAR.uGrad.value = 0.1; CHAR.uBodyGrad.value = 0.25; CHAR.uSideTint.value.set(0.88, 0.82, 0.96);
    scene.background = new THREE.Color("#120a1c"); scene.fog = null;
    // blinking lights
    const flash = t > 34.3 && t < 34.6 ? 1 : 0;
    for (const L of this.lights) { const on = 0.55 + 0.45 * Math.sin(t * (t > 34.4 ? 9 : 3.2) + L.ph * 1.7); L.m.color.copy(C(L.col, 1.0 + 1.5 * on + flash)); }
    for (const fl of this.flames) fl.scale.set(0.8, 1.5 + 0.35 * Math.sin(t * 17 + fl.position.x * 9), 0.8);
    for (let i = 0; i < this.paroles.length; i++) { const g = this.paroles[i]; g.rotation.z = Math.sin(t * 1.4 + i * 2) * 0.06; g.rotation.y = Math.sin(t * 0.9 + i) * 0.35; }
    // food pops on its word
    for (const fd of this.foods) { let s = 1; if (fd.at) { const u = t - fd.at; if (u > 0 && u < 1.2) s = 1 + 0.28 * Math.exp(-u * 6) * Math.sin(u * 22 + 0.2) + 0.1 * Math.exp(-u * 4); } fd.g.scale.setScalar(s); }
    // clock: 7:00 -> fast forward -> 11:50 -> 11:59 -> DONG at 12:00
    let mins = 7 * 60;
    if (t > 17.0 && t < 27.2) mins = 420 + 290 * sm((t - 17.0) / 10.2) * sm((t - 17.0) / 3 + 0.5);
    if (t >= 27.2) mins = 710 + 9.6 * sm((t - 27.2) / 6.9) + (t > 34.1 ? 0.4 * sm((t - 34.1) / 0.3) : 0);
    this.hourHand.rotation.z = -((mins / 60) % 12) / 12 * Math.PI * 2; this.minHand.rotation.z = -((mins % 60) / 60) * Math.PI * 2;
    const dong = t > 34.2 ? Math.exp(-(t - 34.2) * 5) * Math.sin((t - 34.2) * 60) * 0.09 : (t > 27.2 && t < 34.1 ? Math.sin(t * Math.PI * 2) * 0.012 : 0);
    this.clockG.rotation.z = dong; this.clockG.position.copy(CLOCK_AT);
    // ---- people ----
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const ci = { pos: cam.position, right };
    const places: Place[] = [], fx: FxPlace[] = [];
    for (const p of stageAll(t)) {
      const who = { i: p.id, o: WHO[p.id].o, okey: WHO[p.id].k };
      const moving = p.mode === "stroll" && p.dir;
      const view = moving ? viewOf(ci, p.x, p.z, p.dir![0], p.dir![1]) : { side: false, mirror: false, fs: 0 };
      const phase = q(p.phase ?? 0, 12) % 1;
      const fo = { phase, expr: p.expr, mode: p.mode as "stand" | "sit" | "stroll", look: p.look ?? 0, blink: blink(t, p.id), pose: p.pose, pv: q(p.pv ?? 0, 10), tilt: q(p.tilt ?? 0, 4), headTilt: q(p.headTilt ?? 0, 4), lift: 40 };
      const so = { phase, expr: p.expr, mode: "march" as const, blink: blink(t, p.id), stride: 0.45 * ((view as { fs?: number }).fs ?? 1) };
      const pl = person(ci, who, p.x, p.y, p.z, view, fo, so, p.scale ?? 1);
      places.push(pl);
      fx.push({ key: "blob|contact|#877a9c", cw: 128, ch: 128, draw: (pen: Pen) => fxContact(pen, "#877a9c"), x: p.x, y: p.y + (p.mode === "sit" ? 0.02 : 0.03), z: p.z, w: 0.62, h: 0.42, flat: true });
    }
    // effects
    const smell = (x: number, y: number, z: number, tt: number, n = 3) => { for (let i = 0; i < n; i++) { const u = ((tt * 0.8 + i / n) % 1);
      fx.push({ key: `smell${i}|${Math.round(u * 8)}`, cw: 128, ch: 256, soft: false, draw: (p) => { const w = 14; p.stroke([[64, 250], [64 + w, 200], [64 - w, 150], [64 + w, 100], [64, 50]], 12, "#fff0b8"); }, x: x + (i - 1) * 0.12, y: y + u * 0.7, z, w: 0.14, h: 0.28 }); } };
    if (t > 7.3 && t < 12.5) smell(-2.1 + (t > 9.2 ? 1.4 : 0) + (t > 10.0 ? 1.4 : 0), 1.15, TZ, t, 3);
    if (t > 23.9 && t < 27.25) smell(0.7, 1.2, -2.3, t, 4);
    if (t > 34.2 && t < 34.9) fx.push({ key: `ring${Math.round((t - 34.2) * 12)}`, cw: 500, ch: 500, soft: false, draw: (p) => fxRing(p, Math.min(1, (t - 34.2) / 0.7)), x: CLOCK_AT.x, y: CLOCK_AT.y, z: CLOCK_AT.z + 0.3, w: 2.4, h: 2.4 });
    if (t > 34.4 && t < 41) for (let k = 0; k < 4; k++) { const per = 0.85, tt = (t - 34.4 + k * 0.21) % per, n = Math.floor((t - 34.4 + k * 0.21) / per), hx = hh(n * 7 + k, 2), hy = hh(n * 5 + k, 3);
      fx.push({ key: `fw${k}|${n % 3}|${Math.round(tt * 8)}`, cw: 500, ch: 500, soft: false, draw: (p) => fxBurst(p, tt / per, ["#ff5a5a", "#ffd23a", "#5ad2ff"][(n + k) % 3], 12, 40, 200), x: -3.5 + hx * 1.6, y: 1.7 + hy * 1.4, z: -6.5, w: 1.4, h: 1.4 }); }
    // flying lumpia in the chaos
    if (t > 35.4 && t < 38.5) for (let k = 0; k < 9; k++) { const u = ((t - 35.4) * 0.9 + k * 0.37) % 1, n = Math.floor((t - 35.4) * 0.9 + k * 0.37);
      fx.push({ key: "lumpia", cw: 160, ch: 64, soft: false, draw: (p) => { p.poly([[10, 18], [150, 18], [150, 46], [10, 46]], "#d9962e", 5); p.poly([[10, 18], [30, 18], [30, 46], [10, 46]], "#f6d37a", 3); }, x: -2.2 + hh(n * 3 + k, 1) * 4.4 + (u - 0.5) * 1.2, y: 0.9 + 1.7 * Math.sin(u * Math.PI), z: -2.3 + hh(n + k, 2), w: 0.34, h: 0.14, rot: u * 9 }); }
    // confetti
    if (t > 38.4) for (let k = 0; k < 46; k++) { const sp = 0.5 + hh(k, 1) * 0.6, u = ((t - 38.4) * sp * 0.5 + hh(k, 2)) % 1, col = ["#ff4a4a", "#ffd23a", "#4ad27a", "#4aa8ff", "#ff7ad0"][k % 5];
      fx.push({ key: `conf|${col}`, cw: 32, ch: 32, soft: false, draw: (p) => p.poly([[2, 6], [30, 6], [30, 26], [2, 26]], col, 3), x: -3.4 + hh(k, 3) * 6.8 + Math.sin(t * 3 + k) * 0.2, y: 4.2 - u * 4.0, z: -3.4 + hh(k, 4) * 6, w: 0.14, h: 0.1, rot: t * 4 + k });
    }
    // card pass (same as the bridge world)
    const sun = SUN;
    let ai = 0; const used: Actor[] = [];
    for (const p of places) {
      const a = this.actor(ai++); const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      const sc2 = p.scale ?? 1; a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2); a.mesh.castShadow = false; used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: Fx[] = [];
    for (const p of fx) {
      const e = this.fxm(fi++); e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1); fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush(); for (const a of used) a.bind(); for (const e of fused) e.bind();
    void sun; void SHOTS; void shotAt;
    return focus;
  }
}
