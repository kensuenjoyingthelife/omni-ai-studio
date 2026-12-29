import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { NocheWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, gradeFor } from "./grade";
import { TOTAL, shotAt, FPS } from "./shots";

export const NOCHE_FRAMES = TOTAL;
type W = { w: string; s: number; e: number; p: number };

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new NocheWorld(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} />
    </EffectComposer>), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const focus = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd); fpt.copy(focus);
  const sh = shotAt(f / FPS);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd)); fx.lens.cInf = sh.cInf;
  gradeFor(fx.grade, "day");
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const useWords = () => {
  const [w, setW] = useState<W[] | null>(null);
  const [h] = useState(() => delayRender("words"));
  useEffect(() => { fetch(staticFile("words.json")).then((r) => r.json()).then((j) => { setW(j); continueRender(h); }); }, [h]);
  return w;
};
const clean = (s: string) => s.replace(/…/g, "").replace(/\.\.\./g, "");
/** caption lines: <=3 words (or short phrase), shown from first word start to next line start */
const buildLines = (ws: W[]) => {
  const lines: { a: number; b: number; ws: W[] }[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) { lines.push({ a: cur[0].s, b: 0, ws: cur }); cur = []; } };
  for (const x of ws) {
    const chars = cur.reduce((n, y) => n + y.w.length + 1, 0) + x.w.length;
    if (cur.length && (cur[0].p !== x.p || x.s - cur[cur.length - 1].e > 0.35 || cur.length >= 3 || chars > 26)) flush();
    cur.push(x);
  }
  flush();
  lines.forEach((l, i) => { const nx = lines[i + 1]; l.b = nx ? Math.max(nx.a, l.ws[l.ws.length - 1].e + 0.05) : l.ws[l.ws.length - 1].e + 0.6; if (nx && l.b > l.ws[l.ws.length - 1].e + 0.45) l.b = l.ws[l.ws.length - 1].e + 0.45; });
  return lines;
};
const BIG = new Set(["GUTOM", "KO!", "WALA", "NANG", "DASAL-DASAL!", "UNAHAN", "LUMPIA!", "HAHAHA!", "Christmas!"]);

const Captions: React.FC<{ ws: W[] }> = ({ ws }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const lines = useMemo(() => buildLines(ws), [ws]);
  const L = lines.find((l) => t >= l.a && t < l.b);
  if (!L) return null;
  // caption spec: Anton 78px, white, 12px black stroke behind the fill, 4px hard shadow, spacing 1.5px, lowercase, centred at y=1344, no animation
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1344, transform: "translateY(-50%)", textAlign: "center", padding: "0 40px", boxSizing: "border-box" }}>
      <span style={{ fontFamily: "Anton, sans-serif", fontSize: 78, lineHeight: 1.1, letterSpacing: 1.5, textTransform: "lowercase", color: "#FFFFFF",
        WebkitTextStroke: "12px #000000", paintOrder: "stroke fill", textShadow: "0 4px 0 #000000", whiteSpace: "nowrap" }}>
        {L.ws.map((x) => clean(x.w)).join(" ")}
      </span>
    </div>);
};

const Overlays: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const out: React.ReactNode[] = [];
  if (t >= 31.5 && t < 33.3) {
    const n = 5 - Math.floor((t - 31.5) / 0.36), u = ((t - 31.5) % 0.36) / 0.36;
    out.push(<div key="cd" style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: 360, color: "#ffe14a", WebkitTextStroke: "22px #1a0f14", paintOrder: "stroke fill", transform: `scale(${1.5 - 0.5 * Math.min(1, u * 3)}) rotate(${(n % 2 ? -1 : 1) * 4}deg)`, opacity: 1 - u * 0.4 }}>{Math.max(1, n)}</div>);
  }
  if (t >= 14.3 && t < 15.4) out.push(<div key="bw" style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: 230, color: "#ff3b3b", WebkitTextStroke: "18px #1a0f14", paintOrder: "stroke fill", transform: `rotate(-6deg) scale(${1 + 0.08 * Math.sin(t * 30)})` }}>BAWAL!</div>);
  if (t >= 38.5) { const u = Math.min(1, (t - 38.5) / 0.35); out.push(<div key="mc" style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: 130, lineHeight: 1.05, color: "#ffffff", WebkitTextStroke: "16px #7d1f2e", paintOrder: "stroke fill", transform: `scale(${0.7 + 0.3 * (1 - (1 - u) ** 3)})`, opacity: u }}>MALIGAYANG<br />PASKO!</div>); }
  if (t >= 34.3 && t < 34.5) out.push(<AbsoluteFill key="fl" style={{ background: "#fff", opacity: 0.8 * (1 - (t - 34.3) / 0.2) }} />);
  return <>{out}</>;
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const NocheShort: React.FC = () => {
  const ws = useWords();
  if (!ws) return null;
  return (
    <AbsoluteFill style={{ background: "#120a1c" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.15, far: 80 }}>
        <Inner />
      </ThreeCanvas>
      <Overlays />
      <Captions ws={ws} />
    </AbsoluteFill>);
};
