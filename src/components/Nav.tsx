import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Volume2, VolumeX, Cpu } from "lucide-react";
import { synth } from "@/lib/synth";

interface NavProps {
  sandboxActive?: boolean;
  onToggleSandbox?: () => void;
}

export function Nav({ sandboxActive = false, onToggleSandbox }: NavProps) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(synth.getMuted());
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    synth.setMuted(nextMuted);
    if (!nextMuted) {
      synth.playBeep(900, 0.05);
    }
  };

  const handleToggleSandbox = () => {
    if (onToggleSandbox) {
      onToggleSandbox();
    }
    const el = document.getElementById("sandbox");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.header
      initial={{ y: -15, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="absolute top-0 left-0 right-0 z-[70] px-6 md:px-14 py-5 md:py-6 pointer-events-auto"
    >
      <div className="flex items-center justify-between">
        {/* Razorpay AI Builders style Logo */}
        <a
          href="#top"
          onClick={() => synth.playSweep(100, 400, 0.15)}
          className="flex items-center gap-1.5 font-display text-[13px] md:text-[14px] uppercase tracking-wider cursor-none select-none hover:opacity-80 transition-opacity"
        >
          <span className="font-bold text-foreground">anwesh</span>
          <span className="font-mono text-accent text-[11px] md:text-[12px] font-normal tracking-widest lowercase">
            / ml engineer
          </span>
        </a>

        {/* Navigation Actions (No overlap, cleanly separated) */}
        <div className="flex items-center gap-4 md:gap-6">
          <nav className="hidden md:flex items-center gap-6 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-foreground/75 font-mono">
            {[
              ["About", "#about"],
              ["Projects", "#work"],
              ["Sandbox", "#sandbox"],
            ].map(([l, h]) => (
              <a
                key={h}
                href={h}
                onClick={(e) => {
                  if (l === "Sandbox") {
                    e.preventDefault();
                    handleToggleSandbox();
                  } else {
                    synth.playBeep(650, 0.05);
                  }
                }}
                onMouseEnter={() => synth.playTick()}
                className="link-underline hover:text-foreground transition-colors cursor-none select-none"
              >
                {l}
              </a>
            ))}
            <a
              href="/Resume_Anwesh_Kumar_S_V.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => synth.playBeep(800, 0.08)}
              onMouseEnter={() => synth.playTick()}
              className="link-underline text-accent-coral font-bold hover:text-accent transition-colors cursor-none select-none"
            >
              Resume
            </a>
          </nav>

          <span className="hidden md:inline h-4 w-px bg-border/40" />

          {/* Controls Trigger Group */}
          <div className="flex items-center gap-3">
            {/* Audio Toggle */}
            <button
              onClick={handleToggleMute}
              className="p-1.5 rounded-full border border-border/40 hover:border-accent/40 bg-ghost hover:text-accent text-muted-foreground transition-all duration-300 pointer-events-auto cursor-none select-none hover:scale-105 active:scale-95"
              title={muted ? "Unmute UI Sounds" : "Mute UI Sounds"}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            {/* Glowing CTA Button styled exactly like Razorpay's "Apply Now" */}
            <a
              href="#contact"
              onMouseEnter={() => synth.playTick()}
              onClick={() => {
                synth.playBeep(700, 0.08);
                const el = document.getElementById("contact");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-mono text-[10px] md:text-[11px] uppercase tracking-widest font-bold bg-accent hover:bg-accent/90 text-accent-foreground border border-accent hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all duration-300 hover:scale-103 active:scale-95 cursor-none select-none"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent-foreground opacity-75 animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-foreground" />
              </span>
              <span>Contact</span>
            </a>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
