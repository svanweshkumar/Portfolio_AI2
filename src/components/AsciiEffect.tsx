import { useEffect, useRef, useState } from "react";
import { motion, MotionValue } from "motion/react";

interface AsciiImageProps {
  src: string;
  imgY?: MotionValue<string>;
  imgScale?: MotionValue<number>;
}

export function AsciiImage({ src, imgY, imgScale }: AsciiImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const trailRef = useRef<
    {
      x: number;
      y: number;
      age: number;
      width: number;
      height: number;
      offsetX: number;
      offsetY: number;
    }[]
  >([]);
  const [hovered, setHovered] = useState(false);
  const [hoverContent, setHoverContent] = useState<string>("");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Respect prefers-reduced-motion
    try {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.("change", onChange);
      return () => mq.removeEventListener?.("change", onChange);
    } catch (e) {
      // ignore in SSR or older browsers
    }
  }, []);
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement("canvas");
    }
    const offCtx = offscreenRef.current.getContext("2d");
    if (!offCtx) return;

    let animFrame: number;

    const renderAscii = () => {
      if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) {
        return;
      }
      if (img.offsetWidth === 0) {
        animFrame = requestAnimationFrame(renderAscii);
        return;
      }
      const w = img.offsetWidth;
      const h = img.offsetHeight;

      canvas.width = w;
      canvas.height = h;
      if (offscreenRef.current) {
        offscreenRef.current.width = w;
        offscreenRef.current.height = h;
      }

      const charSize = 8;
      try {
        offCtx.drawImage(img, 0, 0, w, h);
        const imageData = offCtx.getImageData(0, 0, w, h);
        const data = imageData.data;

        offCtx.clearRect(0, 0, w, h);
        offCtx.fillStyle = "#ffffff";
        offCtx.fillRect(0, 0, w, h);

        offCtx.font = `${charSize}px monospace`;
        offCtx.fillStyle = "#2563eb";

        const chars = " .:-=+*#%@";
        for (let y = 0; y < h; y += charSize) {
          for (let x = 0; x < w; x += charSize) {
            const i = (y * w + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const charIdx = Math.floor(brightness * (chars.length - 1));
            offCtx.fillText(chars[charIdx], x, y);
          }
        }
      } catch (err) {
        console.warn("Failed to render ASCII from image:", err);
      }
    };

    const handleImageError = () => {
      console.warn("AsciiImage portrait failed to load.");
    };

    if (img.complete && img.naturalWidth > 0) {
      renderAscii();
    } else {
      img.addEventListener("load", renderAscii);
      img.addEventListener("error", handleImageError);
    }

    window.addEventListener("resize", renderAscii);

    // Animation Loop
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (trailRef.current.length > 0 && offscreenRef.current) {
        // Draw glitch blocks
        ctx.fillStyle = "white";
        for (let i = 0; i < trailRef.current.length; i++) {
          const t = trailRef.current[i];
          ctx.globalAlpha = 1 - t.age;
          ctx.fillRect(t.x + t.offsetX, t.y + t.offsetY, t.width, t.height);
          t.age += 0.03; // Fade speed
        }

        ctx.globalAlpha = 1.0;
        ctx.globalCompositeOperation = "source-in";
        try {
          ctx.drawImage(offscreenRef.current, 0, 0);
        } catch (err) {
          // ignore offscreen errors if canvas drawing fails due to incomplete loads
        }
        ctx.globalCompositeOperation = "source-over";

        // Remove old trails
        trailRef.current = trailRef.current.filter((t) => t.age < 1);
      }

      animFrame = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      img.removeEventListener("load", renderAscii);
      img.removeEventListener("error", handleImageError);
      window.removeEventListener("resize", renderAscii);
      cancelAnimationFrame(animFrame);
    };
  }, [src]);

  const makeRandomAscii = () => {
    // Choose either a numeric string or ASCII-art-like string
    if (Math.random() > 0.5) {
      // random number
      return String(Math.floor(Math.random() * 90000) + 10000);
    }
    const pool = "@#%?*+=-:.";
    let out = "";
    const len = 8 + Math.floor(Math.random() * 8);
    for (let i = 0; i < len; i++) out += pool[Math.floor(Math.random() * pool.length)];
    return out;
  };

  const handleMouseEnter = () => {
    setHoverContent(makeRandomAscii());
    setHovered(true);
  };
  const handleMouseLeave = () => {
    setHovered(false);
  };
  const handleMouseMoveLocal = (e: React.MouseEvent) => {
    // keep adding trails for the ascii glitch as before
    handleMouseMove(e);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Add 2-3 glitch blocks per movement
    for (let i = 0; i < 2; i++) {
      trailRef.current.push({
        x,
        y,
        age: 0,
        width: 20 + Math.random() * 60,
        height: 10 + Math.random() * 20,
        offsetX: (Math.random() - 0.5) * 60,
        offsetY: (Math.random() - 0.5) * 60,
      });
    }
  };

  return (
    <motion.div
      ref={containerRef}
      style={{ y: imgY, scale: imgScale }}
      onMouseMove={handleMouseMoveLocal}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="absolute inset-0 w-full h-full group/ascii cursor-none"
    >
      <img
        ref={imgRef}
        src={src}
        alt="Portrait"
        className="absolute inset-0 w-full h-full object-cover object-top grayscale contrast-[1.05] transition-all duration-700 ease-out group-hover:grayscale-0 group-hover:contrast-100 pointer-events-none"
        crossOrigin="anonymous"
      />
      <div className="absolute inset-0 pointer-events-none">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-95 transition-opacity duration-500"
        />
      </div>

      {/* Hover overlay: shows random number or ASCII string */}
      <div
        aria-hidden
        className={`absolute inset-0 flex items-center justify-center pointer-events-none z-20`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={
            hovered && !reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }
          }
          transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          className="select-none font-mono text-[20px] md:text-[28px] tracking-wider text-accent bg-background/60 px-4 py-2 rounded-md border border-accent/20 backdrop-blur-sm"
        >
          {hoverContent}
        </motion.div>
      </div>
    </motion.div>
  );
}

export function HeroAnnotations() {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 font-mono text-[9px] uppercase tracking-widest text-accent opacity-0 group-hover:opacity-100 transition-opacity duration-700">
      {/* Top Left Bracket */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-accent/50" />

      {/* Top Right Bracket */}
      <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-accent/50" />

      {/* Bottom Left Bracket */}
      <div className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-accent/50" />

      {/* Bottom Right Bracket */}
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-accent/50" />

      {/* Label 1: Top Left */}
      <div className="absolute -top-2 left-10 flex items-center gap-2">
        <div className="w-10 h-px bg-accent/30" />
        <span className="bg-background px-1 border border-accent/30">
          THINKS IN TRAIN/TEST SPLITS
        </span>
      </div>

      {/* Label 2: Right Middle */}
      <div className="absolute top-1/2 -right-8 md:-right-24 flex items-center gap-2 -translate-y-1/2">
        <span className="bg-background px-1 border border-accent/30 max-w-[120px] text-right">
          SEES EVERY MESSY DATASET AS A MODELING PROBLEM
        </span>
        <div className="w-10 h-px bg-accent/30" />
      </div>

      {/* Label 3: Bottom Left */}
      <div className="absolute bottom-10 -left-6 md:-left-20 flex items-center gap-2">
        <div className="w-8 h-px bg-accent/30" />
        <span className="bg-background px-1 border border-accent/30 max-w-[120px]">
          DEBUGS AT 2AM, SHIPS BY MORNING
        </span>
      </div>

      {/* Coord marks */}
      <div className="absolute top-1 left-5 text-[8px] text-accent/50">x100:y450</div>
      <div className="absolute bottom-1 right-5 text-[8px] text-accent/50">obj: engineer</div>
    </div>
  );
}
