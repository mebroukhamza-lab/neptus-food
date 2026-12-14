"use client";

import { ContactShadows, Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ---------------------------------------------------------------------------
 * 3D hero: a phone showing the app, with food floating around it.
 * Follows the pointer, turns as the page scrolls, sleeps when off screen.
 * ------------------------------------------------------------------------- */

const damp = THREE.MathUtils.damp;

export type ScreenRow = { emoji: string; name: string; qty: string; low: boolean; pct: number };
export type ScreenData = { hello: string; place: string; rows: ScreenRow[]; rtl: boolean };

type Props = {
  screen: ScreenData;
  badge: string;
  alert: string;
  rtl: boolean;
  onReady: () => void;
};

export default function HeroScene({ screen, badge, alert, rtl, onReady }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const [calm, setCalm] = useState(false);
  const [small, setSmall] = useState(false);

  useEffect(() => {
    setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSmall(window.innerWidth < 640);

    // Scroll progress through the hero, 0 at the top, 1 once it has left
    let frame = 0;
    const read = () => {
      frame = 0;
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      scroll.current = THREE.MathUtils.clamp(1 - (r.bottom / (r.height + window.innerHeight * 0.3)), 0, 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    read();

    // Pointer anywhere on the page, -1 to 1 (the canvas lets clicks through)
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Stop drawing while the hero is off screen
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 8.6], fov: 32 }}
        frameloop={visible ? (calm ? "demand" : "always") : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={() => requestAnimationFrame(onReady)}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-4, -1, 2]} intensity={0.4} color="#ffe2d6" />
        {/* Soft studio reflections, built here so nothing is downloaded */}
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2.2} position={[0, 4, 3]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1} position={[-5, 0, 2]} scale={[2, 6, 1]} color="#ffe2d6" />
          <Lightformer form="rect" intensity={0.8} position={[5, 0, 1]} scale={[2, 6, 1]} color="#dbe7ff" />
        </Environment>

        <Stage scroll={scroll} pointer={pointer} calm={calm} small={small} rtl={rtl} screen={screen} badge={badge} alert={alert} />

        <ContactShadows position={[0, -2.15, 0]} opacity={0.28} scale={9} blur={2.6} far={4} color="#0d1d42" />
      </Canvas>
    </div>
  );
}

function Stage({
  scroll,
  pointer,
  calm,
  small,
  rtl,
  screen,
  badge,
  alert,
}: {
  scroll: React.RefObject<number>;
  pointer: React.RefObject<{ x: number; y: number }>;
  calm: boolean;
  small: boolean;
  rtl: boolean;
  screen: ScreenData;
  badge: string;
  alert: string;
}) {
  const root = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const born = useRef(0);
  const side = rtl ? -1 : 1;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (!born.current) born.current = t;
    const intro = calm ? 1 : Math.min(1, (t - born.current) / 1.4);
    const s = scroll.current ?? 0;
    const g = root.current;
    const p = phone.current;
    const r = ring.current;
    if (!g || !p || !r) return;

    // Pointer parallax on the whole scene
    const px = calm ? 0 : pointer.current.x;
    const py = calm ? 0 : pointer.current.y;
    g.rotation.y = damp(g.rotation.y, px * 0.28, 4, dt);
    g.rotation.x = damp(g.rotation.x, -py * 0.16, 4, dt);

    // Intro: the phone rises and turns into place; scroll turns it away
    const ease = 1 - Math.pow(1 - intro, 4);
    p.position.y = damp(p.position.y, (1 - ease) * -2.4 + s * 1.2, 6, dt);
    p.rotation.y = damp(p.rotation.y, side * (-0.32 + (1 - ease) * 0.9 + s * 0.55), 5, dt);
    p.rotation.z = damp(p.rotation.z, side * 0.04, 5, dt);

    // The food drifts outward while scrolling
    const spread = 1 + s * 0.35;
    r.scale.setScalar(damp(r.scale.x, ease * spread, 5, dt));
    if (!calm) r.rotation.z = Math.sin(t * 0.25) * 0.04;
  });

  const items = useMemo(() => {
    const all = [
      { el: <Orange />, pos: [-1.45, 1.25, 0.4], speed: 1.6 },
      { el: <Tomato />, pos: [1.4, -1.1, 0.6], speed: 1.9 },
      { el: <MilkCarton />, pos: [-1.45, -1.2, -0.2], speed: 1.3 },
      { el: <CoffeeCup />, pos: [1.4, 1.3, -0.3], speed: 1.5 },
      { el: <TeaGlass />, pos: [-1.75, 0.1, -0.9], speed: 1.7 },
      { el: <Croissant />, pos: [1.75, 0.15, -0.7], speed: 1.4 },
    ] as const;
    return small ? all.slice(0, 4) : all;
  }, [small]);

  return (
    <group ref={root} scale={small ? 1.08 : 0.9}>
      <group ref={phone}>
        <Phone screen={screen} alert={alert} />
      </group>
      <group ref={ring}>
        {items.map(({ el, pos, speed }, i) => (
          <Float
            key={i}
            position={[pos[0] * side, pos[1], pos[2]]}
            speed={calm ? 0 : speed}
            rotationIntensity={calm ? 0 : 0.9}
            floatIntensity={calm ? 0 : 0.8}
          >
            {el}
          </Float>
        ))}
      </group>
      {/* WhatsApp confirmation floating in front of the phone */}
      <Float speed={calm ? 0 : 2} rotationIntensity={0} floatIntensity={calm ? 0 : 0.4} position={[0.4 * side, -1.5, 0.9]}>
        <Label text={badge} icon="✓" bg="#1f8f4e" />
      </Float>    </group>
  );
}

/* ------------------------------- Models -------------------------------- */

const W = 1.62;
const H = 3.3;

function Phone({ screen, alert }: { screen: ScreenData; alert: string }) {
  return (
    <group>
      {/* Body */}
      <RoundedBox args={[W, H, 0.16]} radius={0.2} smoothness={6}>
        <meshPhysicalMaterial color="#0d1d42" metalness={0.55} roughness={0.28} clearcoat={1} clearcoatRoughness={0.2} />
      </RoundedBox>
      {/* The app screen, drawn as a texture so it turns with the phone */}
      <Screen data={screen} />
      {/* Camera island */}
      <mesh position={[0, H / 2 - 0.13, 0.09]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.03, 0.16, 4, 12]} />
        <meshStandardMaterial color="#08122a" />
      </mesh>
      {/* Low stock alert popping out of the screen */}
      <Float speed={1.4} rotationIntensity={0} floatIntensity={0.3} position={[0, 0.84, 0.4]}>
        <Label text={alert} icon="🔔" bg="#e8592c" />
      </Float>    </group>
  );
}

function Orange() {
  return (
    <group scale={0.36}>
      <mesh>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color="#f2892a" roughness={0.55} />
      </mesh>
      <mesh position={[0.18, 1.02, 0]} rotation={[0, 0, -0.7]} scale={[0.42, 0.14, 0.24]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#2f8f4e" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Tomato() {
  return (
    <group scale={0.34}>
      <mesh scale={[1, 0.82, 1]}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color="#e2412b" roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0.8, 0]} rotation={[0, (i * Math.PI * 2) / 5, 0.9]}>
          <coneGeometry args={[0.1, 0.55, 6]} />
          <meshStandardMaterial color="#2f8f4e" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function MilkCarton() {
  return (
    <group scale={0.42} rotation={[0.1, 0.5, 0.12]}>
      <mesh>
        <boxGeometry args={[1, 1.5, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.01, 0.5, 1.01]} />
        <meshStandardMaterial color="#3a74e0" roughness={0.5} />
      </mesh>
      {/* Gable top */}
      <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.5, 1, 3]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>
    </group>
  );
}

function CoffeeCup() {
  return (
    <group scale={0.4} rotation={[0.35, -0.4, 0]}>
      <mesh>
        <cylinderGeometry args={[0.62, 0.48, 0.9, 40]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.02, 40]} />
        <meshStandardMaterial color="#6b3e22" roughness={0.4} />
      </mesh>
      <mesh position={[0.66, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.22, 0.07, 12, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[1, 0.9, 0.08, 40]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
    </group>
  );
}

function TeaGlass() {
  return (
    <group scale={0.36} rotation={[0.2, 0, -0.15]}>
      <mesh>
        <cylinderGeometry args={[0.5, 0.38, 1.3, 32]} />
        <meshPhysicalMaterial color="#c97b16" roughness={0.1} transmission={0.4} thickness={0.5} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <torusGeometry args={[0.5, 0.04, 8, 32]} />
        <meshStandardMaterial color="#f7b733" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Mint sprig */}
      <mesh position={[0.15, 0.85, 0]} rotation={[0, 0, -0.5]} scale={[0.2, 0.36, 0.08]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial color="#179063" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Croissant() {
  return (
    <group scale={0.5} rotation={[1.1, 0.2, 0.3]}>
      <mesh>
        <torusGeometry args={[0.55, 0.26, 20, 40, Math.PI * 1.15]} />
        <meshStandardMaterial color="#d89b45" roughness={0.6} />
      </mesh>
    </group>
  );
}

/* ------------------------------ Screen --------------------------------- */

const SW = W - 0.1;
const SH = H - 0.1;
const PX = 2; // canvas pixels per CSS pixel
const CW = 300; // screen width in CSS pixels
const CH = Math.round((CW * SH) / SW);

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Draws the app's home screen on a canvas and maps it on the phone. */
function Screen({ data }: { data: ScreenData }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = CW * PX;
    canvas.height = CH * PX;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

  useEffect(() => {
    let alive = true;
    const draw = () => {
      if (!alive) return;
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const font = getComputedStyle(document.querySelector(".landing") ?? document.body).fontFamily;
      const f = (weight: number, size: number) => `${weight} ${size}px ${font}`;
      const rtl = data.rtl;
      const start = (x: number) => (rtl ? CW - x : x);

      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      ctx.clearRect(0, 0, CW, CH);
      // Screen, rounded like the glass
      roundRect(ctx, 0, 0, CW, CH, 30);
      ctx.fillStyle = "#faf6ef";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.direction = rtl ? "rtl" : "ltr";

      // Status bar
      ctx.fillStyle = "#0d1d42";
      ctx.font = f(600, 12);
      ctx.textAlign = "left";
      ctx.direction = "ltr";
      ctx.fillText("9:41", 26, 26);
      ctx.textAlign = "right";
      ctx.fillText("5G", CW - 26, 26);
      ctx.direction = rtl ? "rtl" : "ltr";

      // Header card
      roundRect(ctx, 12, 42, CW - 24, 104, 16);
      ctx.fillStyle = "#0d1d42";
      ctx.fill();
      ctx.textAlign = rtl ? "right" : "left";
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = f(500, 12);
      ctx.fillText(data.hello, start(28), 70);
      ctx.fillStyle = "#ffffff";
      ctx.font = f(600, 20);
      ctx.fillText(data.place, start(28), 96);

      // Product rows
      let y = 160;
      for (const row of data.rows) {
        roundRect(ctx, 12, y, CW - 24, 62, 12);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#e9dfcf";
        ctx.lineWidth = 1;
        ctx.stroke();
        // Emoji tile
        const tx = rtl ? CW - 24 - 36 : 24;
        roundRect(ctx, tx, y + 13, 36, 36, 10);
        ctx.fillStyle = "#f3ece0";
        ctx.fill();
        ctx.textAlign = "center";
        ctx.font = `20px ${font}`;
        ctx.fillText(row.emoji, tx + 18, y + 38);
        // Name and quantity
        const left = rtl ? 24 : 72;
        const right = rtl ? CW - 72 : CW - 24;
        ctx.font = f(600, 14);
        ctx.fillStyle = "#0d1d42";
        ctx.textAlign = rtl ? "right" : "left";
        ctx.fillText(row.name, rtl ? right : left, y + 28);
        ctx.fillStyle = row.low ? "#c4441b" : "#0f7550";
        ctx.textAlign = rtl ? "left" : "right";
        ctx.fillText(row.qty, rtl ? left : right, y + 28);
        // Level bar
        roundRect(ctx, left, y + 40, right - left, 4, 2);
        ctx.fillStyle = "#f3ece0";
        ctx.fill();
        const w = Math.max(4, ((right - left) * row.pct) / 100);
        roundRect(ctx, rtl ? right - w : left, y + 40, w, 4, 2);
        ctx.fillStyle = row.low ? "#e8592c" : "#179063";
        ctx.fill();
        y += 70;
      }
      ctx.restore();
      texture.needsUpdate = true;
    };
    draw();
    document.fonts.ready.then(draw);
    return () => {
      alive = false;
    };
  }, [data, texture]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[0, 0, 0.082]}>
      <planeGeometry args={[SW, SH]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}

/** A pill shaped label (icon and text) drawn on a canvas, facing the camera side. */
function Label({ text, icon, bg }: { text: string; icon: string; bg: string }) {
  const [state, setState] = useState<{ tex: THREE.CanvasTexture; w: number; h: number } | null>(null);

  useEffect(() => {
    let alive = true;
    let tex: THREE.CanvasTexture | null = null;
    const draw = () => {
      if (!alive) return;
      const font = getComputedStyle(document.querySelector(".landing") ?? document.body).fontFamily;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.font = `600 14px ${font}`;
      const textW = ctx.measureText(text).width;
      const w = Math.ceil(12 + 20 + 8 + textW + 12);
      const h = 36;
      canvas.width = w * PX;
      canvas.height = h * PX;
      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      roundRect(ctx, 0, 0, w, h, 12);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.font = `600 14px ${font}`;
      ctx.fillText(icon, 12 + 10, h / 2 + 1);
      ctx.textAlign = "left";
      ctx.direction = document.documentElement.dir === "rtl" ? "rtl" : "ltr";
      ctx.textAlign = ctx.direction === "rtl" ? "right" : "left";
      ctx.fillText(text, ctx.direction === "rtl" ? 12 + 20 + 8 + textW : 12 + 20 + 8, h / 2 + 1);
      tex?.dispose();
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      setState({ tex, w, h });
    };
    draw();
    document.fonts.ready.then(draw);
    return () => {
      alive = false;
      tex?.dispose();
    };
  }, [text, icon, bg]);

  if (!state) return null;
  const unit = 1 / 150; // 150 CSS pixels per world unit
  return (
    <mesh>
      <planeGeometry args={[state.w * unit, state.h * unit]} />
      <meshBasicMaterial map={state.tex} transparent toneMapped={false} />
    </mesh>
  );
}
