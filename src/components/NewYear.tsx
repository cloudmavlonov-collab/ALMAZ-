import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";

// Falling snow: one canvas on top of the page that never takes taps.
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let flakes: { x: number; y: number; r: number; v: number; d: number }[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(130, Math.max(45, w / 9)) * (reduce ? 0.4 : 1));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 3,
        v: 0.5 + Math.random() * 1.3,
        d: Math.random() * Math.PI * 2,
      }));
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const f of flakes) {
        f.y += f.v;
        f.d += 0.015;
        f.x += Math.sin(f.d) * 0.6;
        if (f.y > h + 5) {
          f.y = -5;
          f.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}

// "Jingle Bells" (1857, public domain) played as a music box with the Web Audio API.
const F: Record<string, number> = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
const BAR1: [string, number][] = [["E", 1], ["E", 1], ["E", 2], ["E", 1], ["E", 1], ["E", 2], ["E", 1], ["G", 1], ["C", 1.5], ["D", 0.5], ["E", 4]];
const TUNE: [string, number][] = [
  ...BAR1,
  ["F", 1], ["F", 1], ["F", 1.5], ["F", 0.5], ["F", 1], ["E", 1], ["E", 1], ["E", 0.5], ["E", 0.5],
  ["E", 1], ["D", 1], ["D", 1], ["E", 1], ["D", 2], ["G", 2],
  ...BAR1,
  ["F", 1], ["F", 1], ["F", 1], ["F", 1], ["F", 1], ["E", 1], ["E", 1], ["E", 1],
  ["G", 1], ["G", 1], ["F", 1], ["D", 1], ["C", 4],
];
const BEAT = 0.27;

function useBells(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = 0.22;
    master.connect(ac.destination);
    let i = 0;
    let next = ac.currentTime + 0.15;

    const tone = (freq: number, t: number, len: number) => {
      for (const [mult, vol, type] of [[1, 1, "triangle"], [2, 0.3, "sine"], [4, 0.1, "sine"]] as const) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type;
        o.frequency.value = freq * mult;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, len * 1.3));
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + Math.max(0.6, len * 1.3) + 0.05);
      }
    };

    const timer = window.setInterval(() => {
      while (next < ac.currentTime + 0.5) {
        const [n, beats] = TUNE[i % TUNE.length];
        tone(F[n], next, beats * BEAT);
        i++;
        next += beats * BEAT;
        if (i % TUNE.length === 0) next += BEAT * 2;
      }
    }, 120);
    void ac.resume();
    return () => {
      window.clearInterval(timer);
      void ac.close();
    };
  }, [on]);
}

export function NewYear() {
  const [on, setOn] = useState(false);
  useBells(on);

  // Browsers only allow sound after a tap, so the button is the switch.
  return (
    <>
      <Snow />
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        aria-label={on ? "Sound off" : "Sound on"}
        className="fixed bottom-4 left-4 z-[70] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line bg-coal text-gold shadow-lg hover:border-crimson"
      >
        {on ? <Music className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      </button>
    </>
  );
}
