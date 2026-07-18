import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Laptop,
  Terminal,
  Cpu,
  Sparkles,
  Volume2,
  VolumeX,
  Palette,
  Check,
  RotateCcw,
  Bot,
  Gamepad2,
  X,
  Minus,
  Maximize2,
  ChevronRight,
  Battery,
  Wifi,
  Monitor,
  FolderHeart,
  Undo2,
  Play,
  PlayCircle,
  Bug,
  Brain,
} from "lucide-react";
import { synth } from "@/lib/synth";
import { askTinyLaptop } from "@/lib/gemini";

// Key rows for our virtual keyboard deck
const KEYBOARD_ROWS = [
  ["Esc", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "Back"],
  ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Minus"],
  ["Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", "Enter"],
  ["Shift", "Z", "X", "C", "V", "B", "N", "M", "Space"],
];

type AppId = "desktop" | "terminal" | "copilot" | "sketchpad" | "specs" | "dodger" | "neuralnet";

interface AppConfig {
  id: AppId;
  name: string;
  icon: React.ReactNode;
  color: string;
}

export function TinyLaptop() {
  const [activeApp, setActiveApp] = useState<AppId>("desktop");
  const [muted, setMuted] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [powerOn, setPowerOn] = useState(true);
  const [sysTime, setSysTime] = useState("");

  // Update virtual OS clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setSysTime(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Synchronize local mute state with project synth
  useEffect(() => {
    setMuted(synth.getMuted());
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    synth.setMuted(m);
    synth.playBeep(800, 0.05);
  };

  const handlePowerToggle = () => {
    if (!powerOn) {
      setPowerOn(true);
      setActiveApp("desktop");
      synth.playPowerUp();
    } else {
      setPowerOn(false);
      setActiveApp("desktop");
      synth.playSweep(400, 100, 0.2);
    }
  };

  // Keyboard press sync
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!powerOn) return;
      let key = e.key;
      if (key === " ") key = "Space";
      if (key === "Enter") key = "Enter";
      if (key === "Backspace") key = "Back";
      if (key === "Shift") key = "Shift";
      if (key === "-") key = "Minus";
      if (key === "Escape") key = "Esc";

      const matchedKey = key.toUpperCase();
      setActiveKey(matchedKey);
      synth.playTick();
    };

    const handleKeyUp = () => {
      setActiveKey(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [powerOn]);

  const apps: AppConfig[] = [
    {
      id: "terminal",
      name: "Anwesh Terminal",
      icon: <Terminal className="w-5 h-5" />,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      id: "copilot",
      name: "Gemini OS AI",
      icon: <Bot className="w-5 h-5" />,
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      id: "sketchpad",
      name: "Pixel Paint",
      icon: <Palette className="w-5 h-5" />,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      id: "dodger",
      name: "Retro Dodger",
      icon: <Gamepad2 className="w-5 h-5" />,
      color: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    },
    {
      id: "specs",
      name: "Telemetry Specs",
      icon: <Cpu className="w-5 h-5" />,
      color: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    },
    {
      id: "neuralnet",
      name: "Neural Trainer",
      icon: <Brain className="w-5 h-5" />,
      color: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    },
  ];

  return (
    <section
      id="laptop-arena"
      className="px-6 md:px-14 py-24 md:py-32 border-t border-b hairline bg-ghost relative overflow-hidden"
    >
      {/* Absolute ambient lights */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-accent/3 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent-coral/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="space-y-4 max-w-3xl">
          <span className="text-[10px] uppercase tracking-[0.35em] text-accent flex items-center gap-1.5 font-bold">
            <Laptop className="w-3.5 h-3.5 text-accent animate-pulse" />[ LABORATORY HARDWARE
            EMULATION ]
          </span>
          <h2 className="font-display text-3xl md:text-5xl leading-none tracking-tight text-foreground">
            Anwesh's Interactive{" "}
            <span className="text-accent italic font-serif lowercase">Tiny Laptop</span>
          </h2>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
            Interact with the simulated 12-inch laptop operating on custom <strong>AnweshOS</strong>
            . Click keyboard keys, execute scripts, sketch pixel art, play retro arcade games, or
            chat with our live <strong>Gemini 3.5 AI</strong>.
          </p>
        </div>

        {/* Laptop Wrapper */}
        <div className="flex flex-col items-center justify-center select-none pt-4 pb-8">
          {/* 1. SCREEN FRAME */}
          <div className="relative w-full max-w-[760px] bg-slate-900 rounded-2xl p-3 shadow-2xl border-4 border-slate-800 transition-all duration-500 relative z-10">
            {/* Screen Notch & Camera */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-28 bg-slate-800 rounded-b-xl flex items-center justify-center gap-2 z-30">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />
              <span
                className={`w-1 h-1 rounded-full ${powerOn ? "bg-green-500 animate-pulse" : "bg-slate-900"}`}
              />
            </div>

            {/* Glossy Screen Glass Reflection Overlay (Pointer events ignored so click passes through) */}
            <div className="absolute inset-3 bg-gradient-to-tr from-transparent via-white/2 to-white/5 rounded-lg pointer-events-none z-20" />

            {/* SCREEN BODY CONTENT */}
            <div className="relative w-full aspect-[16/10] bg-slate-950 rounded-lg overflow-hidden border border-slate-950 flex flex-col justify-between">
              {/* If Power is Off */}
              <AnimatePresence>
                {!powerOn && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black flex flex-col items-center justify-center text-slate-800 z-50 font-mono text-[10px]"
                  >
                    <span className="text-slate-700 animate-pulse">[ POWER DISCONNECTED ]</span>
                    <span className="text-[9px] text-slate-900 mt-2">
                      Double click Trackpad or press Power button below
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* TOP STATUS BAR */}
              <div className="h-6 bg-slate-900/90 border-b border-slate-950/40 px-3 flex items-center justify-between font-mono text-[9px] text-slate-400 select-none z-30">
                <div className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                  <span className="font-bold text-slate-200">AnweshOS v1.0.4</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-500">WiFi: DSCE_ML_LAB</span>
                  <div className="flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-blue-400" />
                    <Battery className="w-3.5 h-3.5 text-green-400" />
                    <span className="text-green-300">98%</span>
                  </div>
                  <span className="text-slate-300 font-semibold">{sysTime}</span>
                </div>
              </div>

              {/* WINDOW WORKSPACE PANEL */}
              <div className="flex-1 relative bg-slate-950 text-slate-100 p-2 overflow-hidden">
                <AnimatePresence mode="wait">
                  {activeApp === "desktop" ? (
                    <motion.div
                      key="desktop"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 p-4 grid grid-cols-3 sm:grid-cols-4 gap-4 items-start content-start"
                    >
                      {apps.map((app) => (
                        <button
                          key={app.id}
                          onClick={() => {
                            setActiveApp(app.id);
                            synth.playBeep(650, 0.08);
                          }}
                          className="flex flex-col items-center gap-2 p-2 rounded-xl border border-transparent hover:border-slate-800 hover:bg-slate-900/40 transition-all cursor-none group"
                        >
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-108 shadow-md ${app.color}`}
                          >
                            {app.icon}
                          </div>
                          <span className="font-mono text-[9px] text-slate-300 text-center font-medium leading-tight">
                            {app.name}
                          </span>
                        </button>
                      ))}

                      {/* Info Panel on Desktop */}
                      <div className="absolute bottom-4 left-4 right-4 bg-slate-900/30 border border-slate-900 rounded-xl p-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-accent animate-ping" />
                          <p className="font-mono text-[9px] text-slate-400 leading-tight">
                            System healthy. Running fully interactive simulated container modules.
                          </p>
                        </div>
                        <span className="font-mono text-[8px] text-slate-600 uppercase tracking-widest shrink-0 hidden md:inline">
                          SECURE CHASSIS
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    // RENDER SPECIFIC OS APPLICATION WINDOW
                    <motion.div
                      key="app-window"
                      initial={{ scale: 0.96, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.96, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="absolute inset-2 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-2xl overflow-hidden"
                    >
                      {/* App Titlebar */}
                      <div className="h-8 bg-slate-950 px-3 flex items-center justify-between border-b border-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500">
                            {apps.find((a) => a.id === activeApp)?.icon}
                          </span>
                          <span className="font-mono text-[9px] font-bold text-slate-300">
                            {apps.find((a) => a.id === activeApp)?.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setActiveApp("desktop");
                              synth.playBeep(450, 0.05);
                            }}
                            className="w-4 h-4 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 cursor-none"
                            title="Minimize"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <button
                            onClick={() => {
                              setActiveApp("desktop");
                              synth.playBeep(400, 0.08);
                            }}
                            className="w-4 h-4 rounded-full bg-rose-950/80 hover:bg-rose-900 flex items-center justify-center text-rose-500 cursor-none"
                            title="Close"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>

                      {/* App Inner Container */}
                      <div className="flex-1 overflow-y-auto p-3 bg-slate-950 text-slate-100 relative">
                        {activeApp === "terminal" && <TerminalApp />}
                        {activeApp === "copilot" && <CopilotApp />}
                        {activeApp === "sketchpad" && <SketchpadApp />}
                        {activeApp === "dodger" && <DodgerApp />}
                        {activeApp === "specs" && <SpecsApp />}
                        {activeApp === "neuralnet" && <NeuralNetApp />}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* BOTTOM DOCK */}
              <div className="h-11 bg-slate-900/90 border-t border-slate-950/40 px-4 flex items-center justify-center gap-3 z-30">
                <button
                  onClick={() => {
                    setActiveApp("desktop");
                    synth.playBeep(500, 0.05);
                  }}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all cursor-none ${
                    activeApp === "desktop"
                      ? "bg-blue-500 border-blue-400/30 text-white"
                      : "bg-slate-850 border-slate-850 text-slate-400 hover:text-slate-200"
                  }`}
                  title="Desktop Home"
                >
                  <Monitor className="w-4 h-4" />
                </button>

                <div className="w-[1px] h-5 bg-slate-800" />

                {apps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => {
                      setActiveApp(app.id);
                      synth.playBeep(600, 0.06);
                    }}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all cursor-none ${
                      activeApp === app.id
                        ? "bg-slate-850 border-slate-700 text-blue-400"
                        : "bg-slate-950/20 border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                    }`}
                    title={app.name}
                  >
                    {app.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. LAPTOP SCREEN HINGE */}
          <div className="w-[50%] h-3 bg-gradient-to-b from-slate-800 to-slate-950 rounded-b-md shadow-inner relative z-0" />

          {/* 3. LAPTOP KEYBOARD BASE DECK */}
          <div className="w-full max-w-[800px] bg-slate-950 rounded-2xl p-4 md:p-6 shadow-2xl border-t border-slate-800 relative z-10 flex flex-col gap-4">
            {/* Top Deck Indicators, Mute, & Power */}
            <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
              <span className="font-mono text-[8px] text-slate-700 tracking-widest uppercase">
                Anwesh UltraBook 12&quot; Simulation
              </span>

              <div className="flex items-center gap-3">
                {/* Mute button */}
                <button
                  onClick={toggleMute}
                  className={`p-1 rounded bg-slate-900 border hover:bg-slate-800 transition-all cursor-none ${
                    muted ? "border-rose-950/50 text-rose-500" : "border-slate-800 text-slate-400"
                  }`}
                  title={muted ? "Unmute sounds" : "Mute sounds"}
                >
                  {muted ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Simulated charging status indicator */}
                <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[8px] font-mono text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span>AC IN</span>
                </div>

                {/* Power button */}
                <button
                  onClick={handlePowerToggle}
                  className={`px-2 py-1 rounded font-mono text-[8px] font-bold border transition-all flex items-center gap-1 cursor-none ${
                    powerOn
                      ? "bg-slate-900 border-green-950/50 text-green-500 hover:bg-slate-850"
                      : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${powerOn ? "bg-green-500 animate-ping" : "bg-slate-700"}`}
                  />
                  POWER
                </button>
              </div>
            </div>

            {/* Simulated Keyboard Grid */}
            <div className="bg-slate-900/80 border border-slate-900 p-2 md:p-3 rounded-xl flex flex-col gap-1 md:gap-1.5 max-w-[740px] mx-auto w-full">
              {KEYBOARD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex justify-center gap-1 md:gap-1.5 w-full">
                  {row.map((key) => {
                    const isKeyActive = activeKey === key.toUpperCase();
                    // Customize width styles for modifier keys
                    let widthClass = "flex-1 min-w-[20px] max-w-[42px]";
                    if (key === "Back" || key === "Tab" || key === "Caps" || key === "Enter") {
                      widthClass = "w-[48px] md:w-[62px] text-[8px]";
                    } else if (key === "Shift") {
                      widthClass = "w-[58px] md:w-[78px] text-[8px]";
                    } else if (key === "Space") {
                      widthClass = "w-[120px] md:w-[180px] text-[8px]";
                    }

                    return (
                      <button
                        key={key}
                        onClick={() => {
                          if (!powerOn) return;
                          setActiveKey(key.toUpperCase());
                          synth.playTick();
                          setTimeout(() => setActiveKey(null), 120);
                        }}
                        className={`h-7 md:h-9 rounded font-mono text-[9px] uppercase font-semibold transition-all flex items-center justify-center select-none cursor-none shadow-md ${widthClass} ${
                          isKeyActive
                            ? "bg-blue-600 text-white translate-y-[2px] shadow-inner scale-95 border-b-0"
                            : "bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-900 hover:text-slate-300 active:scale-97 border-b-[3px] border-slate-950"
                        }`}
                      >
                        {key === "Minus" ? "-" : key}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Trackpad area */}
            <div
              onDoubleClick={() => {
                handlePowerToggle();
                synth.playBeep(900, 0.1);
              }}
              onMouseDown={() => {
                synth.playSweep(120, 480, 0.12);
              }}
              className="w-24 md:w-36 h-14 md:h-18 bg-slate-900 border border-slate-800 rounded-xl mx-auto shadow-inner flex flex-col items-center justify-center gap-1 text-[7px] font-mono text-slate-600 cursor-none hover:border-blue-900/30 transition-all active:bg-slate-850 group"
              title="Click trackpad to sweep note, Double click to toggle Power"
            >
              <div className="w-8 h-0.5 bg-slate-950 rounded-full opacity-60" />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity leading-none text-slate-500 scale-90">
                SWEEP SYNTH
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==========================================
   APP SUB-COMPONENTS (RUNNING INSIDE OS)
   ========================================== */

/**
 * 📟 TERMINAL APPLICATION
 */
function TerminalApp() {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<string[]>([
    "AnweshOS v1.0.4 Terminal (tty1)",
    "Authentication: SUCCESSFUL (User: guest)",
    "Type 'help' to see active binary scripts.",
    "",
  ]);
  const [isMatrix, setIsMatrix] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Scroll terminal to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines, isMatrix]);

  // Matrix falling rain animation
  useEffect(() => {
    if (!isMatrix || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    let animationId: number;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 500;
      canvas.height = canvas.parentElement?.clientHeight || 250;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const columns = Math.floor(canvas.width / 12);
    const drops: number[] = Array(columns).fill(1);

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#10b981"; // emerald-500
      ctx.font = "10px monospace";

      for (let i = 0; i < drops.length; i++) {
        const text = String.fromCharCode(33 + Math.floor(Math.random() * 93));
        const x = i * 12;
        const y = drops[i] * 10;

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isMatrix]);

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const cmdClean = input.trim();
    if (!cmdClean) return;

    synth.playTick();
    const newLines = [...lines, `guest@anwesh-os:~$ ${cmdClean}`];
    setInput("");

    const parts = cmdClean.split(" ");
    const command = parts[0].toLowerCase();
    const args = parts.slice(1).join(" ");

    if (command === "clear") {
      setLines([]);
      return;
    }

    if (command === "matrix") {
      setIsMatrix(true);
      return;
    }

    if (command === "help") {
      setLines([
        ...newLines,
        "Available shell utilities on node bin/ :",
        "  help         - Lists active binary scripts",
        "  matrix       - Initiate Matrix Digital Rain matrix",
        "  specs        - Telemetry check (CPU, battery, uptime)",
        "  ai [prompt]  - Stream witty response from Anwesh's Gemini-backed OS AI",
        "  clear        - Wipe scrollback buffer",
        "",
      ]);
      return;
    }

    if (command === "specs") {
      setLines([
        ...newLines,
        "--- SYSTEM TELEMETRY DIAGNOSTICS ---",
        "HOST CPU   : Dayananda Sagar CSE Core-6",
        "VIRTUAL RAM: 16.0 GB LPDDR5X (Injected)",
        "THERMAL    : 41.5°C (Stable)",
        "UPTIME     : 457.2 Hours",
        "AC LOAD    : Grid connected, trickle charge active",
        "STATUS     : Healthy, Ready for heavy neural training loop",
        "",
      ]);
      return;
    }

    if (command === "ai") {
      if (!args) {
        setLines([...newLines, "Error: AI command requires a prompt. Usage: ai [your prompt]", ""]);
        return;
      }
      setLines([...newLines, "[Gemini AI OS is thinking...]"]);

      try {
        const res = await askTinyLaptop({ prompt: args });
        if (res.success && res.response) {
          setLines((prev) => [...prev, `AI Laptop: ${res.response}`, ""]);
          synth.playPowerUp();
        } else {
          setLines((prev) => [...prev, `Error: ${res.error || "Failed to prompt Gemini."}`, ""]);
        }
      } catch {
        setLines((prev) => [...prev, `Error: Network failure connecting to Gemini.`, ""]);
      }
      return;
    }

    // Default unknown command
    setLines([
      ...newLines,
      `sh: command not found: ${command}`,
      "Try typing 'help' to see active utilities.",
      "",
    ]);
  };

  if (isMatrix) {
    return (
      <div className="absolute inset-0 bg-black cursor-none" onClick={() => setIsMatrix(false)}>
        <canvas ref={canvasRef} className="w-full h-full" />
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 px-3 py-1 border border-emerald-900 rounded font-mono text-[9px] text-emerald-400 select-none animate-pulse">
          Click screen to exit digital rain matrix
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col font-mono text-[11px] leading-relaxed select-text select-none cursor-text">
      <div className="flex-1 overflow-y-auto pr-1 space-y-1">
        {lines.map((line, idx) => (
          <div key={idx} className="whitespace-pre-wrap">
            {line}
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      <form
        onSubmit={handleCommand}
        className="flex items-center gap-1.5 pt-2 border-t border-slate-900 mt-2 select-none"
      >
        <span className="text-emerald-500 shrink-0">guest@anwesh-os:~$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-slate-100 placeholder-slate-700 select-text cursor-text"
          placeholder="type command..."
          autoFocus
        />
        <ChevronRight className="w-3.5 h-3.5 text-slate-600 animate-pulse" />
      </form>
    </div>
  );
}

/**
 * 🧠 GEMINI OS CO-PILOT CHAT APPLICATION
 */
function CopilotApp() {
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: "Hey! I am Anwesh's self-aware Gemini Laptop OS. Ask me anything about Anwesh, his certifications, skills, or what makes him crazy!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  const quickQuestions = [
    "Tell me about Anwesh",
    "What are his top skills?",
    "Does he have certifications?",
    "Tell me a geeky AI joke!",
  ];

  const triggerAsk = async (queryText: string) => {
    if (!queryText.trim() || loading) return;
    setLoading(true);
    synth.playBeep(550, 0.05);

    setHistory((prev) => [...prev, { sender: "user", text: queryText }]);
    setPrompt("");

    try {
      const res = await askTinyLaptop({ prompt: queryText });
      if (res.success && res.response) {
        setHistory((prev) => [...prev, { sender: "ai", text: res.response }]);
        synth.playPowerUp();
      } else {
        setHistory((prev) => [
          ...prev,
          { sender: "ai", text: "My virtual core got hot! Let's try that again." },
        ]);
      }
    } catch {
      setHistory((prev) => [
        ...prev,
        { sender: "ai", text: "Offline. Make sure your GEMINI_API_KEY is configured in Secrets!" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col justify-between font-mono text-[10px] leading-relaxed">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 pb-4">
        {history.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col max-w-[85%] rounded-xl p-2.5 ${
              msg.sender === "user"
                ? "bg-blue-600/15 border border-blue-500/10 text-blue-200 ml-auto"
                : "bg-slate-900 border border-slate-800 text-slate-300 mr-auto"
            }`}
          >
            <span className="text-[8px] text-slate-500 mb-1 font-bold">
              {msg.sender === "user" ? "YOU" : "ANWESH_LAPTOP_AI"}
            </span>
            <p className="whitespace-pre-wrap leading-relaxed select-text cursor-text">
              {msg.text}
            </p>
          </div>
        ))}

        {loading && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 max-w-[85%] mr-auto space-y-1.5">
            <span className="text-[8px] text-slate-500 font-bold">ANWESH_LAPTOP_AI</span>
            <div className="flex items-center gap-1.5 text-blue-400">
              <span
                className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
              <span className="text-[9px] animate-pulse ml-1">computing tokens...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Inputs / Quick Select */}
      <div className="space-y-2 border-t border-slate-900 pt-2 select-none">
        <div className="flex flex-wrap gap-1.5">
          {quickQuestions.map((q) => (
            <button
              key={q}
              onClick={() => triggerAsk(q)}
              disabled={loading}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 text-[8px] transition-all cursor-none"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerAsk(prompt);
          }}
          className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type custom prompt for Anwesh's laptop..."
            disabled={loading}
            className="flex-1 bg-transparent border-none outline-none text-slate-200 px-2 select-text cursor-text placeholder-slate-600 text-[10px]"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-[9px] font-bold uppercase transition-all disabled:opacity-40 cursor-none"
          >
            SEND
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * 🎨 PIXEL PAINT SKETCHPAD APPLICATION
 */
const SKETCH_COLORS = ["#2563eb", "#ea580c", "#10b981", "#8b5cf6", "#f43f5e", "#ffffff"];

function SketchpadApp() {
  const GRID_SIZE = 12;
  const [grid, setGrid] = useState<string[]>(Array(GRID_SIZE * GRID_SIZE).fill("#0f172a"));
  const [activeColor, setActiveColor] = useState("#2563eb");

  const togglePixel = (idx: number) => {
    synth.playTick();
    const next = [...grid];
    next[idx] = next[idx] === activeColor ? "#0f172a" : activeColor;
    setGrid(next);
  };

  const handleClear = () => {
    synth.playBeep(400, 0.08);
    setGrid(Array(GRID_SIZE * GRID_SIZE).fill("#0f172a"));
  };

  const handleInvert = () => {
    synth.playBeep(650, 0.08);
    setGrid(grid.map((c) => (c === "#0f172a" ? activeColor : "#0f172a")));
  };

  return (
    <div className="h-full flex flex-col justify-between font-mono text-[10px] select-none">
      <div className="flex flex-col sm:flex-row items-center gap-4 flex-1 justify-center">
        {/* Drawing Grid */}
        <div
          className="grid gap-[1px] bg-slate-900 border-2 border-slate-800 p-1.5 rounded-xl shadow-2xl shrink-0"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {grid.map((color, idx) => (
            <button
              key={idx}
              onClick={() => togglePixel(idx)}
              className="w-4 h-4 md:w-5 md:h-5 transition-colors border border-slate-900/10 cursor-none"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* Toolbar panel */}
        <div className="flex flex-row sm:flex-col gap-3 justify-center items-stretch w-full sm:w-auto">
          {/* Color select palette */}
          <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl flex sm:grid sm:grid-cols-2 gap-2 justify-center">
            {SKETCH_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => {
                  setActiveColor(color);
                  synth.playBeep(700, 0.04);
                }}
                className={`w-6 h-6 rounded-lg transition-all transform hover:scale-110 flex items-center justify-center border cursor-none ${
                  activeColor === color ? "border-white scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: color }}
              >
                {activeColor === color && <Check className="w-3 h-3 text-slate-950 stroke-[3]" />}
              </button>
            ))}
          </div>

          <div className="flex sm:flex-col gap-2 flex-1 sm:flex-initial">
            <button
              onClick={handleInvert}
              className="flex-1 sm:flex-none py-2 px-3 border border-slate-800 hover:border-slate-700 bg-slate-900 rounded-xl text-center text-[9px] font-bold tracking-wider cursor-none hover:bg-slate-850"
            >
              INVERT
            </button>
            <button
              onClick={handleClear}
              className="flex-1 sm:flex-none py-2 px-3 border border-rose-950/40 hover:border-rose-900 bg-slate-900 text-rose-400 rounded-xl text-center text-[9px] font-bold tracking-wider cursor-none hover:bg-rose-950/20"
            >
              CLEAR
            </button>
          </div>
        </div>
      </div>

      <span className="text-[8px] text-slate-600 text-center uppercase tracking-widest pt-3 border-t border-slate-900">
        Tac-Tile Pixel Drawing Canvas • Interactive Easter Egg
      </span>
    </div>
  );
}

/**
 * 👾 RETRO METEOR DODGER ARCADE GAME
 */
interface DodgerItem {
  id: number;
  x: number; // percentage width 0-100
  y: number; // height (px)
  speed: number;
}

function DodgerApp() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [playerX, setPlayerX] = useState(50); // percentage 0-100
  const [meteors, setMeteors] = useState<DodgerItem[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const gameLoopRef = useRef<number | null>(null);
  const meteorIdRef = useRef(0);

  // Load highscore
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hs = localStorage.getItem("laptop_dodger_hs");
      if (hs) setHighScore(parseInt(hs));
    }
  }, []);

  const startGame = () => {
    synth.playPowerUp();
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setPlayerX(50);
    setMeteors([]);
    meteorIdRef.current = 0;
  };

  // Keyboard controls
  useEffect(() => {
    if (!isPlaying || gameOver) return;
    const handleKeys = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setPlayerX((prev) => Math.max(0, prev - 8));
        synth.playTick();
      } else if (e.key === "ArrowRight") {
        setPlayerX((prev) => Math.min(100, prev + 8));
        synth.playTick();
      }
    };
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, [isPlaying, gameOver]);

  // Game Loop
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const loop = () => {
      // 1. Move Meteors down
      setMeteors((prevMeteors) => {
        let hasCollision = false;
        const updated = prevMeteors
          .map((m) => {
            const nextY = m.y + m.speed;
            // Check collision with player
            // Player is roughly at y = 160px (bottom), width range playerX-8 to playerX+8
            const isNearBottom = nextY >= 140 && nextY <= 165;
            const isWithinX = Math.abs(m.x - playerX) < 12;

            if (isNearBottom && isWithinX) {
              hasCollision = true;
            }
            return { ...m, y: nextY };
          })
          // Filter out escaped meteors
          .filter((m) => {
            if (m.y > 180 && !hasCollision) {
              setScore((s) => s + 10);
            }
            return m.y <= 180;
          });

        if (hasCollision) {
          setGameOver(true);
          setIsPlaying(false);
          synth.playSweep(300, 80, 0.3);
          setHighScore((currentHs) => {
            const nextHs = Math.max(currentHs, score);
            localStorage.setItem("laptop_dodger_hs", String(nextHs));
            return nextHs;
          });
        }
        return updated;
      });

      // 2. Randomly Spawn Meteor
      if (Math.random() < 0.08) {
        setMeteors((prev) => [
          ...prev,
          {
            id: meteorIdRef.current++,
            x: Math.random() * 90 + 5,
            y: -10,
            speed: 2.5 + Math.random() * 2.5,
          },
        ]);
      }

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [isPlaying, gameOver, playerX, score]);

  return (
    <div className="h-full flex flex-col justify-between font-mono text-[10px] select-none text-slate-100">
      {/* Top HUD */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-1.5 px-1">
        <div className="flex gap-4">
          <span>
            SCORE: <strong className="text-blue-400">{score}</strong>
          </span>
          <span>
            HIGH: <strong className="text-slate-400">{highScore}</strong>
          </span>
        </div>
        <span className="text-[8px] uppercase tracking-wider text-slate-500">Retro Dodge v1.0</span>
      </div>

      {/* Game Stage */}
      <div className="flex-1 relative border border-slate-900 bg-slate-950 overflow-hidden my-2 rounded-xl h-[170px]">
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center gap-3 z-20">
            <span className="text-rose-500 font-bold text-xs uppercase tracking-widest animate-pulse">
              🎮 SHIP COLLISION ! GAME OVER 🎮
            </span>
            <p className="text-slate-400 text-[9px]">Final score: {score} pts</p>
            <button
              onClick={startGame}
              className="px-3 py-1.5 rounded-lg border border-blue-500 bg-blue-500/10 text-blue-300 font-bold hover:bg-blue-500 hover:text-white transition-all cursor-none uppercase text-[8px]"
            >
              Respawn Spacecraft
            </button>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center gap-2 z-20">
            <Bug className="w-8 h-8 text-rose-500 animate-bounce" />
            <p className="text-slate-400 text-[9px] max-w-[200px] text-center leading-relaxed">
              Use physical <strong>Left/Right Arrow</strong> keys or the virtual layout below to
              dodge falling bugs!
            </p>
            <button
              onClick={startGame}
              className="px-4 py-2 rounded-lg border border-blue-500 bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all cursor-none uppercase text-[9px]"
            >
              LAUNCH ENGINE
            </button>
          </div>
        )}

        {/* Player spaceship render */}
        {isPlaying && (
          <div
            className="absolute bottom-2 h-4 w-6 -translate-x-1/2 flex items-center justify-center transition-all duration-75"
            style={{ left: `${playerX}%` }}
          >
            {/* Cute retro vector spaceship */}
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-blue-400 fill-current">
              <path d="M12 2L4 18h4l2-3h4l2 3h4L12 2z" />
            </svg>
          </div>
        )}

        {/* Falling bug/meteor renders */}
        {isPlaying &&
          meteors.map((m) => (
            <div
              key={m.id}
              className="absolute -translate-x-1/2"
              style={{ left: `${m.x}%`, top: `${m.y}px` }}
            >
              <Bug className="w-3.5 h-3.5 text-rose-500 rotate-180 animate-pulse" />
            </div>
          ))}
      </div>

      {/* Manual Virtual controller buttons for non-desktop devices or convenience */}
      {isPlaying && (
        <div className="flex gap-2 justify-center py-1">
          <button
            onClick={() => {
              setPlayerX((prev) => Math.max(0, prev - 10));
              synth.playTick();
            }}
            className="px-4 py-1.5 bg-slate-900 border border-slate-800 rounded-lg active:bg-slate-800 text-[9px] font-bold select-none cursor-none flex-1"
          >
            ← SLIDE LEFT
          </button>
          <button
            onClick={() => {
              setPlayerX((prev) => Math.min(100, prev + 10));
              synth.playTick();
            }}
            className="px-4 py-1.5 bg-slate-900 border border-slate-800 rounded-lg active:bg-slate-800 text-[9px] font-bold select-none cursor-none flex-1"
          >
            SLIDE RIGHT →
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * ⚙️ TELEMETRY SYSTEM SPECS DIAGNOSTICS
 */
function SpecsApp() {
  const [cpuUsage, setCpuUsage] = useState(38);
  const [ramUsage, setRamUsage] = useState(6.4);
  const [temp, setTemp] = useState(41.8);

  // Live telemetry fluctuating values
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage((prev) => {
        const spike = Math.random() > 0.85 ? 25 : 0;
        const change = (Math.random() - 0.5) * 8;
        return Math.floor(Math.max(10, Math.min(95, prev + change + spike)));
      });
      setRamUsage((prev) => {
        const change = (Math.random() - 0.5) * 0.15;
        return parseFloat(Math.max(4.2, Math.min(12.8, prev + change)).toFixed(1));
      });
      setTemp((prev) => {
        const change = (Math.random() - 0.5) * 0.6;
        return parseFloat(Math.max(38.0, Math.min(52.5, prev + change)).toFixed(1));
      });
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full flex flex-col justify-between font-mono text-[10px] select-none text-slate-300">
      <div className="space-y-4">
        {/* CPU */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-blue-400 font-bold">
              <Cpu className="w-3.5 h-3.5" />
              ANWESH-CORE CPU
            </span>
            <span className="text-slate-200">{cpuUsage}% LOAD</span>
          </div>
          <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-850">
            <div
              className={`h-full transition-all duration-700 ${
                cpuUsage > 75 ? "bg-rose-500" : cpuUsage > 50 ? "bg-amber-500" : "bg-blue-500"
              }`}
              style={{ width: `${cpuUsage}%` }}
            />
          </div>
        </div>

        {/* RAM */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <Monitor className="w-3.5 h-3.5" />
              LPDDR5X RAM ALLOCATION
            </span>
            <span>{ramUsage} GB / 16.0 GB</span>
          </div>
          <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-850">
            <div
              className="h-full bg-emerald-500 transition-all duration-700"
              style={{ width: `${(ramUsage / 16.0) * 100}%` }}
            />
          </div>
        </div>

        {/* CORE STATS GRID */}
        <div className="grid grid-cols-2 gap-3.5 pt-2 border-t border-slate-900">
          <div className="bg-slate-900 border border-slate-850 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500">THERMAL LOAD</span>
            <span
              className={`text-[11px] font-bold ${temp > 48 ? "text-amber-500" : "text-slate-200"}`}
            >
              {temp}°C
            </span>
          </div>
          <div className="bg-slate-900 border border-slate-850 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500">BATTERY HEALTH</span>
            <span className="text-[11px] font-bold text-slate-200">98% / OPTIMAL</span>
          </div>
          <div className="bg-slate-900 border border-slate-850 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500">DSCE HOST OS UPTIME</span>
            <span className="text-[11px] font-bold text-slate-200">457.2 Hours</span>
          </div>
          <div className="bg-slate-900 border border-slate-850 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500">AC CURRENT</span>
            <span className="text-[11px] font-bold text-green-400">CONNECTING</span>
          </div>
        </div>
      </div>

      <p className="text-[8px] text-slate-600 uppercase tracking-widest text-center pt-2">
        Telemetry system state updates on tick
      </p>
    </div>
  );
}

/**
 * 🧠 NEURAL NETWORK LOSS MINIMIZER & CLICKER GAME
 */
function NeuralNetApp() {
  const [loss, setLoss] = useState<number>(1.2);
  const [accuracy, setAccuracy] = useState<number>(12.5);
  const [epochs, setEpochs] = useState<number>(0);
  const [gigaFlops, setGigaFlops] = useState<number>(10);
  const [activation, setActivation] = useState<string>("ReLU");
  const [hiddenLayers, setHiddenLayers] = useState<number>(2);
  const [lossHistory, setLossHistory] = useState<number[]>([1.2]);

  // Upgrades
  const [gpus, setGpus] = useState<number>(0);
  const [optimLevel, setOptimLevel] = useState<number>(1);
  const [quantumCores, setQuantumCores] = useState<number>(0);

  // Caffeine Boost
  const [boostTimeLeft, setBoostTimeLeft] = useState<number>(0);

  const trainEpochs = useCallback(
    (count: number) => {
      synth.playTick();
      setEpochs((prev) => prev + count);

      setLoss((prev) => {
        let currentLoss = prev;
        for (let i = 0; i < count; i++) {
          // Decrease loss based on layers and optimizer
          const rate = (0.012 + hiddenLayers * 0.002) * (1 + optimLevel * 0.15);
          currentLoss = Math.max(0.001, currentLoss - currentLoss * rate);
        }

        // Update history
        setLossHistory((hist) => {
          const next = [...hist, currentLoss];
          if (next.length > 20) next.shift();
          return next;
        });

        return currentLoss;
      });

      setAccuracy((prev) => {
        // Calculate accuracy from loss
        const calculated = Math.min(99.99, 100 - (100 - prev) * Math.pow(0.98, count));
        return parseFloat(calculated.toFixed(2));
      });

      setGigaFlops((prev) => {
        const reward = count * (5 + hiddenLayers * 2) * (1 + quantumCores * 0.5);
        return Math.floor(prev + reward);
      });
    },
    [hiddenLayers, optimLevel, quantumCores],
  );

  // Auto-train effect based on GPUs and Quantum Cores
  useEffect(() => {
    if (gpus === 0 && boostTimeLeft === 0) return;
    const interval = setInterval(() => {
      // Calculate epochs per tick
      const baseEpochs = gpus * 1;
      const boostMultiplier = boostTimeLeft > 0 ? 5 : 1;
      const totalTicks = baseEpochs * boostMultiplier;

      if (totalTicks > 0) {
        trainEpochs(totalTicks);
      }

      if (boostTimeLeft > 0) {
        setBoostTimeLeft((prev) => Math.max(0, prev - 1));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [gpus, boostTimeLeft, trainEpochs]);

  const handleManualTrain = () => {
    trainEpochs(1);
    synth.playBeep(400 + accuracy * 5, 0.05); // Sound goes up in pitch as accuracy climbs!
  };

  const triggerCaffeineBoost = () => {
    if (gigaFlops < 15) return;
    setGigaFlops((prev) => prev - 15);
    setBoostTimeLeft(8); // 8 seconds of 5x supercharged GPU training
    synth.playSweep(300, 1200, 0.25);
  };

  // Upgrades purchase
  const buyGPU = () => {
    const cost = 20 + gpus * 15;
    if (gigaFlops >= cost) {
      setGigaFlops((prev) => prev - cost);
      setGpus((prev) => prev + 1);
      synth.playPowerUp();
    }
  };

  const buyOptimizer = () => {
    const cost = optimLevel * 45;
    if (gigaFlops >= cost) {
      setGigaFlops((prev) => prev - cost);
      setOptimLevel((prev) => prev + 1);
      synth.playSweep(150, 450, 0.2);
    }
  };

  const buyQuantum = () => {
    const cost = 150 + quantumCores * 120;
    if (gigaFlops >= cost) {
      setGigaFlops((prev) => prev - cost);
      setQuantumCores((prev) => prev + 1);
      synth.playSweep(800, 1500, 0.3);
    }
  };

  // SVG points calculation for Loss Chart
  const svgWidth = 240;
  const svgHeight = 65;
  const maxVal = 1.5;
  const points = lossHistory
    .map((val, idx) => {
      const x = (idx / Math.max(1, lossHistory.length - 1)) * svgWidth;
      const y = svgHeight - (val / maxVal) * svgHeight;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="h-full flex flex-col justify-between font-mono text-[10px] select-none text-slate-300">
      <div className="space-y-3 flex-1">
        {/* Top Training Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 bg-slate-900 border border-slate-850 rounded-xl p-2.5">
          <div className="flex flex-col">
            <span className="text-[7.5px] text-slate-500 uppercase font-bold tracking-wider">
              MODEL LOSS
            </span>
            <span className="text-sm font-bold text-rose-400 font-mono tracking-tight">
              {loss.toFixed(4)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[7.5px] text-slate-500 uppercase font-bold tracking-wider">
              ACCURACY
            </span>
            <span className="text-sm font-bold text-emerald-400 font-mono tracking-tight">
              {accuracy}%
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[7.5px] text-slate-500 uppercase font-bold tracking-wider">
              GIGAFLOPS
            </span>
            <span className="text-sm font-bold text-blue-400 font-mono tracking-tight">
              {gigaFlops} GFs
            </span>
          </div>
        </div>

        {/* Dashboard Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Column A: Graph & Hyperparameters */}
          <div className="space-y-2">
            {/* SVG Loss Curve */}
            <div className="bg-slate-950 border border-slate-900 rounded-lg p-2 relative h-[80px] flex flex-col justify-between">
              <span className="text-[7px] text-slate-500 uppercase absolute top-1.5 left-2">
                Loss Descent Curve
              </span>
              <div className="absolute top-1 right-2 bg-slate-900/60 text-[7px] px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                Epoch: {epochs}
              </div>

              <div className="flex-1 mt-5 flex items-end">
                <svg className="w-full h-[45px] overflow-visible">
                  <polyline fill="none" stroke="#f43f5e" strokeWidth="1.5" points={points} />
                </svg>
              </div>
            </div>

            {/* Hyperparameter Settings */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-lg p-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[7.5px] text-slate-500 uppercase font-semibold">
                  Activation:
                </span>
                <div className="flex gap-1">
                  {["ReLU", "GELU", "Tanh"].map((act) => (
                    <button
                      key={act}
                      onClick={() => {
                        setActivation(act);
                        synth.playBeep(650, 0.04);
                      }}
                      className={`px-1.5 py-0.5 rounded text-[7.5px] font-bold cursor-none transition-colors ${activation === act ? "bg-blue-600 text-white" : "bg-slate-950 text-slate-500 hover:text-slate-300"}`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[7.5px] text-slate-500 uppercase font-semibold">
                  Hidden Layers:
                </span>
                <div className="flex gap-1.5 items-center">
                  <button
                    onClick={() => {
                      setHiddenLayers((p) => Math.max(1, p - 1));
                      synth.playBeep(550, 0.04);
                    }}
                    className="w-4 h-4 bg-slate-950 text-slate-400 rounded hover:text-white flex items-center justify-center cursor-none font-bold transition-colors"
                  >
                    -
                  </button>
                  <span className="text-[9px] font-bold text-slate-200">{hiddenLayers}</span>
                  <button
                    onClick={() => {
                      setHiddenLayers((p) => Math.min(5, p + 1));
                      synth.playBeep(550, 0.04);
                    }}
                    className="w-4 h-4 bg-slate-950 text-slate-400 rounded hover:text-white flex items-center justify-center cursor-none font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Column B: Shop & Upgrades */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-lg p-2.5 flex flex-col justify-between">
            <span className="text-[7.5px] text-slate-500 uppercase mb-1.5 block font-bold">
              Accelerator Upgrades
            </span>

            <div className="space-y-1.5 flex-1">
              {/* GPU Shop item */}
              <button
                onClick={buyGPU}
                className="w-full text-left bg-slate-950/70 hover:bg-slate-950 border border-slate-900 rounded p-1.5 flex items-center justify-between transition-colors cursor-none group"
              >
                <div className="flex flex-col">
                  <span className="text-[8.5px] font-bold text-slate-200 group-hover:text-blue-400">
                    Add Nvidia GPU Cluster
                  </span>
                  <span className="text-[7px] text-slate-500 font-medium">
                    Auto-trains +1 Epoch/sec ({gpus} owned)
                  </span>
                </div>
                <span className="text-[8.5px] font-bold text-blue-400 shrink-0 bg-blue-950/40 px-1.5 py-0.5 rounded border border-blue-900/30">
                  {20 + gpus * 15} GFs
                </span>
              </button>

              {/* Optimizer Shop item */}
              <button
                onClick={buyOptimizer}
                className="w-full text-left bg-slate-950/70 hover:bg-slate-950 border border-slate-900 rounded p-1.5 flex items-center justify-between transition-colors cursor-none group"
              >
                <div className="flex flex-col">
                  <span className="text-[8.5px] font-bold text-slate-200 group-hover:text-emerald-400">
                    Upgrade Optimizer (AdamW)
                  </span>
                  <span className="text-[7px] text-slate-500 font-medium">
                    +15% loss decay rate (Level {optimLevel})
                  </span>
                </div>
                <span className="text-[8.5px] font-bold text-emerald-400 shrink-0 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-900/30">
                  {optimLevel * 45} GFs
                </span>
              </button>

              {/* Quantum Core shop item */}
              <button
                onClick={buyQuantum}
                className="w-full text-left bg-slate-950/70 hover:bg-slate-950 border border-slate-900 rounded p-1.5 flex items-center justify-between transition-colors cursor-none group"
              >
                <div className="flex flex-col">
                  <span className="text-[8.5px] font-bold text-slate-200 group-hover:text-purple-400">
                    Tensor Quantum Cores
                  </span>
                  <span className="text-[7px] text-slate-500 font-medium">
                    +50% accuracy reward multiplier ({quantumCores} owned)
                  </span>
                </div>
                <span className="text-[8.5px] font-bold text-purple-400 shrink-0 bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-900/30">
                  {150 + quantumCores * 120} GFs
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Training Interaction Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleManualTrain}
            className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 border border-blue-500 text-white font-bold text-[9px] tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-1.5 cursor-none active:scale-97 active:translate-y-[1px]"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            TRAIN BACKPROPAGATION
          </button>

          <button
            onClick={triggerCaffeineBoost}
            disabled={gigaFlops < 15 || boostTimeLeft > 0}
            className={`px-3 py-2 rounded-xl border font-bold text-[8.5px] uppercase tracking-wider transition-all cursor-none flex items-center gap-1 shrink-0 ${
              boostTimeLeft > 0
                ? "bg-amber-600/20 border-amber-500 text-amber-400 animate-pulse"
                : "bg-slate-900 border-slate-850 text-amber-400 hover:border-amber-700 disabled:opacity-40"
            }`}
          >
            <Sparkles
              className="w-3.5 h-3.5 text-amber-400 animate-spin"
              style={{ animationDuration: "3s" }}
            />
            {boostTimeLeft > 0 ? `BOOSTING (${boostTimeLeft}s)` : "CAFFEINE (15 GFs)"}
          </button>
        </div>
      </div>

      <span className="text-[8.5px] text-slate-600 text-center uppercase tracking-widest pt-2 border-t border-slate-900 mt-2 select-none flex items-center justify-center gap-1.5">
        <Cpu className="w-3 h-3 text-slate-600" />
        Simulated Neural Network Hyperparameter Clicker • AnweshOS Lab
      </span>
    </div>
  );
}
