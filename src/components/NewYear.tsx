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

// A short original bell tune made with the Web Audio API (no audio files).
const NOTES = [659.25, 783.99, 880, 783.99, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25];

function useBells(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = 0.18;
    master.connect(ac.destination);
    let i = 0;
    let next = ac.currentTime + 0.1;

    const bell = (freq: number, t: number) => {
      for (const [mult, vol] of [[1, 1], [2.76, 0.35], [5.4, 0.12]] as const) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.value = freq * mult;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + 1.7);
      }
    };

    const timer = window.setInterval(() => {
      while (next < ac.currentTime + 0.6) {
        bell(NOTES[i % NOTES.length], next);
        i++;
        next += i % NOTES.length === 0 ? 1.2 : 0.42;
      }
    }, 150);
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
