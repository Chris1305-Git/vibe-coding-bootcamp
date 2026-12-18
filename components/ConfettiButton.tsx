"use client";

import { useCallback, useRef } from "react";

const COLORS = ["#E8503E", "#F97066", "#1A1A2E", "#6B7280", "#FACC15", "#38BDF8"];
const PIECE_COUNT = 180;
const LIFETIME_MS = 4500;
const FADE_MS = 1000;

type Piece = {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rotation: number;
  spin: number;
  wobble: number;
  wobbleSpeed: number;
  color: string;
  born: number;
};

type Scene = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  pieces: Piece[];
  width: number;
  height: number;
};

function createScene(): Scene {
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;

  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  return { canvas, ctx, pieces: [], width, height };
}

function makePieces(width: number, height: number, now: number): Piece[] {
  return Array.from({ length: PIECE_COUNT }, () => ({
    x: Math.random() * width,
    y: -20 - Math.random() * height * 0.6,
    w: 6 + Math.random() * 6,
    h: 10 + Math.random() * 8,
    vx: -0.6 + Math.random() * 1.2,
    vy: 2 + Math.random() * 3,
    rotation: Math.random() * Math.PI * 2,
    spin: -0.15 + Math.random() * 0.3,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.03 + Math.random() * 0.05,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    born: now,
  }));
}

export default function ConfettiButton() {
  const sceneRef = useRef<Scene | null>(null);

  const rainConfetti = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const now = performance.now();

    // Läuft schon eine Animation, kommen die neuen Schnipsel einfach dazu.
    if (sceneRef.current) {
      const s = sceneRef.current;
      s.pieces.push(...makePieces(s.width, s.height, now));
      return;
    }

    const scene = createScene();
    scene.pieces = makePieces(scene.width, scene.height, now);
    sceneRef.current = scene;

    const frame = (t: number) => {
      const { ctx, width, height } = scene;
      scene.pieces = scene.pieces.filter(
        (p) => t - p.born < LIFETIME_MS && p.y < height + 40
      );

      ctx.clearRect(0, 0, width, height);

      for (const p of scene.pieces) {
        const age = t - p.born;
        ctx.globalAlpha = Math.min(1, Math.max(0, (LIFETIME_MS - age) / FADE_MS));

        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.8;
        p.y += p.vy;
        p.rotation += p.spin;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.wobble));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (scene.pieces.length > 0) {
        requestAnimationFrame(frame);
      } else {
        scene.canvas.remove();
        sceneRef.current = null;
      }
    };

    requestAnimationFrame(frame);
  }, []);

  return (
    <button
      type="button"
      onClick={rainConfetti}
      className="mt-10 rounded-full bg-[#E8503E] px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-[#d0402f] hover:shadow-lg active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F97066]/50"
    >
      🎉 Konfetti!
    </button>
  );
}
