import { useEffect, useRef, useState } from "react";

export function HeroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Use willReadFrequently for repeated readbacks (getImageData)
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Respect prefers-reduced-motion and touch devices
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    // Matrix Rain Setup
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
    const fontSize = 12;
    const columns = Math.floor(width / fontSize);
    const drops: number[] = [];
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * -100; // Start at random negative y to stagger
    }

    // Dot Grid Setup
    const spacing = 28;
    let mouse = { x: -1000, y: -1000 };

    // Cursor-local ASCII rain particles
    type Particle = { x: number; y: number; vy: number; life: number; char: string; size: number };
    const cursorParticles: Particle[] = [];
    const maxParticles = 400;

    const handleMouseMove = (e: MouseEvent) => {
      if (isTouch || prefersReduced) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      // spawn a few localized ascii rain particles at the pointer
      if (cursorParticles.length < maxParticles) {
        const spawn = 4 + Math.floor(Math.random() * 4);
        for (let s = 0; s < spawn; s++) {
          const offX = (Math.random() - 0.5) * 40;
          const offY = (Math.random() - 0.5) * 20;
          cursorParticles.push({
            x: mouse.x + offX,
            y: mouse.y + offY,
            vy: 1 + Math.random() * 3.5,
            life: 1,
            char: chars[Math.floor(Math.random() * chars.length)],
            size: 10 + Math.floor(Math.random() * 10),
          });
        }
      }
    };
    const handleMouseLeave = () => {
      mouse = { x: -1000, y: -1000 };
    };
    if (!isTouch && !prefersReduced) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseleave", handleMouseLeave);
    }

    let animFrame: number;
    let lastTime = 0;
    const fps = prefersReduced ? 12 : 30;
    const interval = 1000 / fps;

    const draw = (time: number) => {
      animFrame = requestAnimationFrame(draw);
      if (time - lastTime < interval) return;
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Reactive Dot Grid
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          const x = i * spacing;
          const y = j * spacing;

          const dx = mouse.x - x;
          const dy = mouse.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const maxDist = 200;
          if (dist < maxDist && !prefersReduced) {
            const intensity = 1 - dist / maxDist;
            ctx.fillStyle = `rgba(37, 99, 235, ${0.15 + intensity * 0.55})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.5 + intensity * 1.8, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = prefersReduced ? "rgba(15, 23, 42, 0.015)" : "rgba(15, 23, 42, 0.035)";
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }

      // 2. Draw Matrix Rain
      ctx.fillStyle = prefersReduced ? "rgba(15, 23, 42, 0.005)" : "rgba(37, 99, 235, 0.045)";
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillText(text, x, y);
        if (y > height && Math.random() > (prefersReduced ? 0.99 : 0.985)) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      // 3. Draw cursor-local ASCII rain particles
      if (!prefersReduced) {
        ctx.save();
        for (let p = cursorParticles.length - 1; p >= 0; p--) {
          const part = cursorParticles[p];
          ctx.globalAlpha = Math.max(0, Math.min(1, part.life));
          ctx.fillStyle = `rgba(37, 99, 235, ${0.85 * part.life})`;
          ctx.font = `${part.size}px monospace`;
          ctx.fillText(part.char, part.x, part.y);

          // small trailing column below
          ctx.globalAlpha = 0.2 * part.life;
          ctx.fillStyle = `rgba(37, 99, 235, ${0.2 * part.life})`;
          ctx.fillRect(part.x, part.y + 4, 1.5, 6 + part.vy * 2);

          part.y += part.vy;
          part.life -= 0.02 + Math.random() * 0.02;

          if (part.life <= 0 || part.y > height + 50) {
            cursorParticles.splice(p, 1);
          }
        }
        ctx.restore();
      }
    };

    animFrame = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animFrame);
      setMounted(false);
    };
  }, []);

  return mounted ? (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.55]"
      style={{ mixBlendMode: "multiply" }}
    />
  ) : null;
}
