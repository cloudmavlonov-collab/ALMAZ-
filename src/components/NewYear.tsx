import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";

// Falling snow: one canvas on top of the page that never takes taps.
// Three depth layers (far = small and slow, near = big, soft and fast), a gentle
// wind that drifts and reacts to finger / mouse movement and to scrolling,
// soft glowing flakes plus a few turning six-arm crystals.
type Flake = {
  x: number;
  y: number;
  z: number; // 0 far … 1 near
  r: number;
  vy: number;
  sway: number;
  phase: number;
  spin: number;
  rot: number;
  crystal: boolean;
  a: number;
};

function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;
    let t = 0;
    let wind = 0; // current horizontal push (px/s)
    let gust = 0; // extra push from pointer / scroll, decays on its own
    let lastScroll = window.scrollY;
    let lastPointerX = -1;
    let sprites: HTMLCanvasElement[] = [];
    let spriteLight: boolean | null = null;

    const make = (z: number, anywhere: boolean): Flake => {
      const near = z > 0.66;
      return {
        x: Math.random() * (w + 80) - 40,
        y: anywhere ? Math.random() * h : -20 - Math.random() * 60,
        z,
        r: 1.1 + z * 3.4 + Math.random() * 1.2,
        vy: 22 + z * 70 + Math.random() * 22,
        sway: 10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.6,
        rot: Math.random() * Math.PI * 2,
        crystal: near ? Math.random() < 0.28 : z > 0.35 && Math.random() < 0.08,
        a: 0.35 + z * 0.55,
      };
    };

    // Pre-drawn soft flake so thousands of frames stay cheap on a phone.
    const buildSprites = (light: boolean) => {
      spriteLight = light;
      const core = light ? "175,205,240" : "255,255,255";
      const edge = light ? "120,160,215" : "215,235,255";
      sprites = [0, 1].map((kind) => {
        const s = document.createElement("canvas");
        s.width = s.height = 64;
        const c = s.getContext("2d")!;
        c.translate(32, 32);
        if (kind === 0) {
          const g = c.createRadialGradient(0, 0, 0, 0, 0, 30);
          g.addColorStop(0, `rgba(${core},1)`);
          g.addColorStop(0.35, `rgba(${core},0.85)`);
          g.addColorStop(1, `rgba(${edge},0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(0, 0, 30, 0, Math.PI * 2);
          c.fill();
          if (light) {
            c.strokeStyle = `rgba(${edge},0.35)`;
            c.lineWidth = 1.5;
            c.beginPath();
            c.arc(0, 0, 12, 0, Math.PI * 2);
            c.stroke();
          }
        } else {
          c.strokeStyle = `rgba(${light ? "110,150,210" : "240,248,255"},0.95)`;
          c.lineCap = "round";
          c.shadowColor = `rgba(${edge},0.9)`;
          c.shadowBlur = 6;
          for (let i = 0; i < 6; i++) {
            c.save();
            c.rotate((i * Math.PI) / 3);
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, -26);
            c.stroke();
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(0, -15);
            c.lineTo(-7, -21);
            c.moveTo(0, -15);
            c.lineTo(7, -21);
            c.stroke();
            c.restore();
          }
        }
        return s;
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, Math.max(55, w / 8)) * (reduce ? 0.4 : 1));
      flakes = Array.from({ length: count }, (_, i) => make(i / count, true));
    };

    const onPointer = (e: PointerEvent) => {
      if (lastPointerX >= 0) gust += Math.max(-60, Math.min(60, (e.clientX - lastPointerX) * 4));
      lastPointerX = e.clientX;
    };
    const onPointerEnd = () => {
      lastPointerX = -1;
    };
    const onScroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      gust += Math.max(-40, Math.min(40, dy * 0.6));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      t += dt;
      const light = root.classList.contains("light");
      if (light !== spriteLight) buildSprites(light);

      // Slow breathing wind with an occasional stronger gust, plus the user's own push.
      gust *= Math.pow(0.12, dt);
      const target = Math.sin(t * 0.35) * 22 + Math.sin(t * 0.13 + 1.7) * 16 + gust;
      wind += (target - wind) * Math.min(1, dt * 1.6);

      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += dt * (0.8 + f.z);
        f.y += f.vy * dt;
        f.x += (Math.sin(f.phase) * f.sway + wind * (0.35 + f.z * 0.9)) * dt;
        f.rot += f.spin * dt;
        if (f.y > h + 24 || f.x < -60 || f.x > w + 60) {
          Object.assign(f, make(f.z, false));
          if (wind > 8) f.x = Math.random() * w - 60;
          else if (wind < -8) f.x = Math.random() * w + 60;
        }
        const size = f.r * (f.crystal ? 5.2 : 3.2);
        ctx.globalAlpha = f.a;
        if (f.crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(sprites[1], -size / 2, -size / 2, size, size);
          ctx.restore();
        } else {
          // near flakes are a touch out of focus, far ones crisp and dim
          ctx.drawImage(sprites[0], f.x - size / 2, f.y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    buildSprites(root.classList.contains("light"));
    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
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
