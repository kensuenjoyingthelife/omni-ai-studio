// Camera + timing for "GUTOM NA KO!" (Noche Buena). Keys are Hermite-interpolated (zero velocity at the ends of a shot).
export const FPS = 30;
export const DUR = 41.0;
export const TOTAL = Math.round(DUR * FPS);
export type V3 = [number, number, number];
export type Key = { t: number; p: V3; l: V3; fov?: number; roll?: number };
export type Shot = { a: number; b: number; k: Key[]; fov: number; cInf: number; shake?: number; follow?: "kid"; focus?: V3; name: string };
const K = (t: number, p: V3, l: V3, fov?: number, roll?: number): Key => ({ t, p, l, fov, roll });

export const SHOTS: Shot[] = [
  { name: "hook", a: 0, b: 2.25, fov: 38, cInf: 10, k: [K(0, [0.25, 1.08, 1.75], [0.0, 1.0, -0.8]), K(2.25, [0.1, 1.05, 1.2], [0.0, 1.0, -0.8], 36, 2)] },
  { name: "clock7", a: 2.25, b: 4.4, fov: 36, cInf: 6, k: [K(2.25, [2.0, 3.0, -2.4], [2.6, 3.0, -5.9]), K(4.4, [2.4, 3.02, -3.0], [2.6, 3.0, -5.9], 34, -2)] },
  { name: "belly", a: 4.4, b: 7.3, fov: 38, cInf: 10, k: [K(4.4, [-0.1, 1.1, 1.4], [-1.3, 1.0, -1.0], 38, -3), K(7.3, [-0.7, 1.15, 0.8], [-1.3, 1.05, -1.0], 36, 2)] },
  { name: "food", a: 7.3, b: 12.45, fov: 40, cInf: 9, focus: [0, 0.95, -2.6], k: [
    K(7.3, [-3.3, 1.2, -0.5], [-2.7, 0.95, -2.6], 40, 3), K(8.25, [-2.6, 1.22, -0.5], [-2.1, 0.95, -2.6]), K(9.25, [-1.2, 1.2, -0.5], [-0.7, 0.95, -2.6]),
    K(10.1, [0.2, 1.2, -0.5], [0.7, 0.95, -2.6]), K(10.9, [1.6, 1.2, -0.5], [2.1, 0.95, -2.6]), K(12.45, [3.2, 1.25, -0.4], [3.1, 1.2, -1.4], 38, -3)] },
  { name: "reach", a: 12.45, b: 14.3, fov: 38, cInf: 9, k: [K(12.45, [0.0, 1.25, 1.1], [0.9, 1.1, -1.6], 38, -2), K(14.3, [0.35, 1.25, 0.7], [1.0, 1.15, -1.6], 36, 2)] },
  { name: "lola", a: 14.3, b: 15.35, fov: 34, cInf: 10, k: [K(14.3, [-1.5, 1.5, -1.1], [-2.7, 1.45, -3.6], 34, 3), K(15.35, [-1.7, 1.52, -1.5], [-2.7, 1.45, -3.6], 32, 1)] },
  { name: "wide-rule", a: 15.35, b: 18.3, fov: 42, cInf: 7, k: [K(15.35, [0.5, 1.7, 2.6], [0.1, 1.15, -3.5], 42, -2), K(18.3, [0.1, 1.6, 1.9], [0.3, 1.2, -3.5], 40, 1)] },
  { name: "orbit", a: 18.3, b: 23.9, fov: 44, cInf: 8, follow: "kid", k: [K(18.3, [-0.8, 1.7, 3.0], [0, 1.0, -2.6], 44, -3), K(23.9, [2.0, 2.0, 2.6], [0, 1.0, -2.6], 44, 3)] },
  { name: "sniff", a: 23.9, b: 27.25, fov: 36, cInf: 11, k: [K(23.9, [1.7, 1.3, 0.2], [0.8, 1.15, -1.9], 36, -3), K(27.25, [1.2, 1.3, -0.1], [0.75, 1.2, -1.9], 33, 2)] },
  { name: "clock1150", a: 27.25, b: 29.5, fov: 34, cInf: 6, k: [K(27.25, [2.0, 3.05, -2.6], [2.6, 3.0, -5.9]), K(29.5, [2.5, 3.0, -3.4], [2.6, 3.0, -5.9], 30, 3)] },
  { name: "stare", a: 29.5, b: 31.4, fov: 40, cInf: 7, k: [K(29.5, [0.0, 1.8, 2.4], [0.2, 1.5, -3.5], 40, 0), K(31.4, [0.3, 1.7, 1.8], [0.4, 1.5, -3.5], 36, -2)] },
  { name: "countdown", a: 31.4, b: 33.3, fov: 32, cInf: 10, k: [K(31.4, [0.0, 1.65, -0.4], [0.7, 1.55, -3.6], 32, 3), K(33.3, [0.5, 1.6, -1.2], [1.1, 1.55, -3.6], 28, -3)] },
  { name: "strike", a: 33.3, b: 34.4, fov: 32, cInf: 6, shake: 0.0, k: [K(33.3, [2.2, 3.0, -1.9], [2.6, 3.0, -5.9], 32, 0), K(34.4, [2.4, 3.0, -2.5], [2.6, 3.0, -5.9], 28, 0)] },
  { name: "boom", a: 34.4, b: 35.4, fov: 44, cInf: 7, shake: 0.03, k: [K(34.4, [0.0, 2.0, 2.8], [0.0, 1.8, -4.0], 44, 0), K(35.4, [0.0, 1.9, 2.3], [0.0, 1.6, -4.0], 40, 0)] },
  { name: "chaos", a: 35.4, b: 37.0, fov: 46, cInf: 8, shake: 0.07, k: [K(35.4, [0.0, 0.95, 0.4], [0.0, 1.2, -3.0], 46, 4), K(37.0, [0.3, 1.0, -0.2], [0.0, 1.2, -3.0], 44, -4)] },
  { name: "lumpia", a: 37.0, b: 38.5, fov: 30, cInf: 12, shake: 0.02, focus: [-0.7, 1.35, -3.1], k: [K(37.0, [-0.4, 1.25, -0.9], [-0.7, 1.35, -3.1], 30, -3), K(38.5, [-0.55, 1.3, -1.4], [-0.7, 1.35, -3.1], 27, 2)] },
  { name: "cheer", a: 38.5, b: 41.0, fov: 44, cInf: 7, shake: 0.0, k: [K(38.5, [0.0, 1.7, 3.0], [0.0, 1.55, -3.4], 44, 0), K(41.0, [0.0, 1.65, 2.0], [0.0, 1.55, -3.4], 40, 0)] },
];

export const shotAt = (t: number) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
const herm = (p0: number, p1: number, m0: number, m1: number, h: number, u: number) => {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * h * m1;
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const camAt = (t: number) => {
  const s = shotAt(t), k = s.k;
  let i = 0;
  while (i < k.length - 2 && t >= k[i + 1].t) i++;
  const a = k[i], b = k[i + 1], h = b.t - a.t, u = Math.min(1, Math.max(0, (t - a.t) / h));
  const tan = (c: number, comp: (x: Key) => number) => {
    const prev = k[c - 1], next = k[c + 1];
    if (!prev || !next) return 0;
    return (comp(next) - comp(prev)) / (next.t - prev.t);
  };
  const ch = (comp: (x: Key) => number) => herm(comp(a), comp(b), tan(i, comp), tan(i + 1, comp), h, u);
  const out = {
    p: [ch((x) => x.p[0]), ch((x) => x.p[1]), ch((x) => x.p[2])] as V3,
    l: [ch((x) => x.l[0]), ch((x) => x.l[1]), ch((x) => x.l[2])] as V3,
    fov: lerp(a.fov ?? s.fov, b.fov ?? s.fov, u * u * (3 - 2 * u)), roll: lerp(a.roll ?? 0, b.roll ?? 0, u * u * (3 - 2 * u)),
  };
  if (s.shake) { const f = t * 30, amp = s.shake; out.p = [out.p[0] + amp * 0.6 * Math.sin(f * 1.9), out.p[1] + amp * Math.sin(f * 2.7 + 1), out.p[2]]; out.roll += amp * 18 * Math.sin(f * 1.3); }
  return { ...out, shot: s };
};
