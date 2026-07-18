import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Brain,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Cpu,
  Award,
  Terminal as TerminalIcon,
  Plus,
  ChevronUp,
  Volume2,
  VolumeX,
  RefreshCw,
  ListTodo,
  Music,
  Radio,
  ChevronRight,
  CornerDownLeft,
  Sparkles,
} from "lucide-react";
import { synth } from "@/lib/synth";
import { ModelViewer3D } from "./ModelViewer3D";

// Interacting Types
interface ProjectItem {
  id: string;
  title: string;
  tag: string;
  votes: number;
  status: "Idea" | "Active" | "Shipped" | "Compiling";
}

interface LeaderboardModel {
  rank: number;
  name: string;
  provider: string;
  elo: number;
  speed: number; // tokens/sec
  accuracy: string;
  active: boolean;
}

export function DeveloperMindsetDashboard() {
  const [activeTab, setActiveTab] = useState<
    "terminal" | "songs" | "projects" | "tokens" | "leaderboard"
  >("terminal");
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(synth.getMuted());
  }, []);

  // --- SONGS STATE ---
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [songProgress, setSongProgress] = useState(42);
  const songsList = [
    {
      title: "Deep Focus - Neural Imputation",
      artist: "MIMIC-IV Beats",
      duration: "3:45",
      freq: 440,
    },
    { title: "Recursive Agent Loop", artist: "PyTorch Ambient", duration: "4:20", freq: 494 },
    { title: "Linear Regression Chime", artist: "Tableau Chill", duration: "2:55", freq: 554 },
    { title: "Stochastic Descent", artist: "SGD Odyssey", duration: "5:12", freq: 659 },
  ];

  // --- PROJECTS STATE ---
  const [projects, setProjects] = useState<ProjectItem[]>([
    { id: "p1", title: "Autonomous Kaggle Model Searcher", tag: "ML", votes: 42, status: "Active" },
    {
      id: "p2",
      title: "MIMIC-IV 3D Realtime Vital Imputer",
      tag: "Deep Learning",
      votes: 89,
      status: "Idea",
    },
    {
      id: "p3",
      title: "Multi-Agent Repository Synthesizer",
      tag: "GenAI",
      votes: 124,
      status: "Shipped",
    },
    {
      id: "p4",
      title: "LLM Tokens-as-Sound Piano Synth",
      tag: "WebAudio",
      votes: 56,
      status: "Idea",
    },
  ]);
  const [newProjectTitle, setNewProjectTitle] = useState("");

  // --- AI TOKENS STATE ---
  const [tokenRate, setTokenRate] = useState(58.4);
  const [promptTokens, setPromptTokens] = useState(1480451);
  const [completionTokens, setCompletionTokens] = useState(493121);
  const [isStreamingTokens, setIsStreamingTokens] = useState(true);
  const [tokenHistory, setTokenHistory] = useState<number[]>([40, 50, 45, 60, 55, 75, 65, 80, 58]);

  // --- AI LEADERBOARD STATE ---
  const [models, setModels] = useState<LeaderboardModel[]>([
    {
      rank: 1,
      name: "Gemini 2.5 Pro",
      provider: "Google",
      elo: 1354,
      speed: 85,
      accuracy: "94.2%",
      active: false,
    },
    {
      rank: 2,
      name: "Claude 3.5 Sonnet",
      provider: "Anthropic",
      elo: 1341,
      speed: 72,
      accuracy: "93.8%",
      active: false,
    },
    {
      rank: 3,
      name: "Gemini 2.0 Flash",
      provider: "Google",
      elo: 1290,
      speed: 145,
      accuracy: "89.5%",
      active: false,
    },
    {
      rank: 4,
      name: "GPT-4o Premium",
      provider: "OpenAI",
      elo: 1285,
      speed: 68,
      accuracy: "91.1%",
      active: false,
    },
    {
      rank: 5,
      name: "DeepSeek-V3 Coder",
      provider: "DeepSeek",
      elo: 1278,
      speed: 92,
      accuracy: "90.7%",
      active: false,
    },
  ]);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [benchmarkProgress, setBenchmarkProgress] = useState(0);

  // --- TERMINAL STATE ---
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLogs, setTerminalLogs] = useState<
    Array<{ text: string; type: "input" | "system" | "success" | "warning" }>
  >([
    { text: "Initializing Mindset Developer Console...", type: "system" },
    { text: "Loading 3D Cognitive Mind mesh (1s and 0s)... Status: OK", type: "success" },
    {
      text: "Audio synthesis modules connected. Type 'help' to inspect brain commands.",
      type: "system",
    },
  ]);
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  // Toggle Volume helper
  const toggleMute = () => {
    const nextMute = !muted;
    setMuted(nextMute);
    synth.setMuted(nextMute);
    if (!nextMute) {
      synth.playBeep(800, 0.08);
    }
  };

  // --- 3D MIND DIAGRAM CANVAS (Removed ASCII Cloud fully in favor of high-performance WebGL 3D model) ---

  // --- MUSIC LOOP SIMULATOR ---
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setSongProgress((prev) => {
          if (prev >= 100) {
            // Auto skip next
            handleSongSkip(1);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, currentSongIndex]);

  const togglePlayPause = () => {
    const nextPlay = !isPlaying;
    setIsPlaying(nextPlay);
    synth.playBeep(songsList[currentSongIndex].freq, 0.15);
    writeToTerminal(
      `${nextPlay ? "Resuming" : "Pausing"} audio playback: "${songsList[currentSongIndex].title}"`,
      "system",
    );
  };

  const handleSongSkip = (dir: number) => {
    let nextIdx = currentSongIndex + dir;
    if (nextIdx < 0) nextIdx = songsList.length - 1;
    if (nextIdx >= songsList.length) nextIdx = 0;
    setCurrentSongIndex(nextIdx);
    setSongProgress(0);
    synth.playSweep(150, songsList[nextIdx].freq, 0.22);
    writeToTerminal(
      `Loading new audio carrier waves: "${songsList[nextIdx].title}" by ${songsList[nextIdx].artist}`,
      "success",
    );
  };

  // --- TOKEN SIMULATOR ---
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isStreamingTokens) {
      interval = setInterval(() => {
        const change = (Math.random() - 0.5) * 12;
        setTokenRate((prev) => Math.max(10, Math.min(220, Number((prev + change).toFixed(1)))));
        setPromptTokens((prev) => prev + Math.floor(Math.random() * 85));
        setCompletionTokens((prev) => prev + Math.floor(Math.random() * 60));

        setTokenHistory((prev) => {
          const updated = [...prev.slice(1), Math.floor(Math.random() * 120 + 30)];
          return updated;
        });
      }, 400);
    }
    return () => clearInterval(interval);
  }, [isStreamingTokens]);

  // --- TERMINAL LOGGER HELPERS ---
  const writeToTerminal = (
    text: string,
    type: "input" | "system" | "success" | "warning" = "system",
  ) => {
    setTerminalLogs((prev) => [...prev, { text, type }]);
  };

  // Scroll terminal to bottom
  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLogs]);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalInput.trim().toLowerCase();
    if (!cmd) return;

    synth.playBeep(650, 0.05);
    writeToTerminal(`$ ${terminalInput}`, "input");
    setTerminalInput("");

    // Command Parser
    const args = cmd.split(" ");
    const primaryCmd = args[0];

    switch (primaryCmd) {
      case "help":
        writeToTerminal("Mindset Shell v2.0 - Available commands:", "system");
        writeToTerminal("  neofetch       Display mind system specifications", "system");
        writeToTerminal("  songs          Print current playlist, toggle playback", "system");
        writeToTerminal("  projects       List passive and active project ideas", "system");
        writeToTerminal(
          "  tokens         Print neural token generation throughput metrics",
          "system",
        );
        writeToTerminal("  leaderboard    View benchmarks of underlying local Models", "system");
        writeToTerminal("  clear          Reset standard output buffer console logs", "system");
        break;
      case "neofetch":
        writeToTerminal("             _             Anwesh@DSCE-Developer-Mind", "success");
        writeToTerminal("   _  _     | | _          --------------------------", "success");
        writeToTerminal(
          "  | || |    | || |         OS: Developer Mindset v3.5 (DSCE Bengaluru)",
          "success",
        );
        writeToTerminal(
          "  | || |___/| || |___      Kernel: PyTorch-Core // Deep Learning Engine",
          "success",
        );
        writeToTerminal("  | | \\____/| | \\____/     Uptime: CS Student Stage, 9 CGPA", "success");
        writeToTerminal(
          "  |_|       |_|            CPU: Intel Core i9-Neural (High Intensity)",
          "success",
        );
        writeToTerminal("                           Memory: Unlimited Coffee Loop", "success");
        writeToTerminal(
          "                           GPU: RTX 4090 Mindset (Dual Hemisphere)",
          "success",
        );
        writeToTerminal(
          "                           Terminal: MacBook Pro Terminal Mock",
          "success",
        );
        break;
      case "clear":
        setTerminalLogs([{ text: "Console cleared. Interactive shell active.", type: "system" }]);
        break;
      case "songs":
        setActiveTab("songs");
        writeToTerminal(
          `Current audio track active: "${songsList[currentSongIndex].title}"`,
          "success",
        );
        writeToTerminal("Type 'songs play' to play or pause.", "system");
        if (args[1] === "play") {
          togglePlayPause();
        }
        break;
      case "projects":
        setActiveTab("projects");
        writeToTerminal("Development Backlog Ideas loaded to HUD view:", "system");
        projects.forEach((p) => {
          writeToTerminal(` - [${p.status}] ${p.title} (Upvotes: ${p.votes})`, "success");
        });
        break;
      case "tokens":
        setActiveTab("tokens");
        writeToTerminal(
          `Current rate: ${tokenRate} tokens/sec. Total: ${promptTokens + completionTokens} tokens.`,
          "success",
        );
        break;
      case "leaderboard":
        setActiveTab("leaderboard");
        writeToTerminal("Starting real-time evaluation of model parameters...", "system");
        triggerBenchmark();
        break;
      default:
        writeToTerminal(
          `Command not found: '${primaryCmd}'. Type 'help' to see list of valid brain processes.`,
          "warning",
        );
    }
  };

  // --- PROJECT ACTIONS ---
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;
    synth.playPowerUp();
    const newProj: ProjectItem = {
      id: `p-${Date.now()}`,
      title: newProjectTitle.trim(),
      tag: "Idea",
      votes: 1,
      status: "Idea",
    };
    setProjects((prev) => [newProj, ...prev]);
    writeToTerminal(`New developer project proposal queued: "${newProj.title}"`, "success");
    setNewProjectTitle("");
  };

  const upvoteProject = (id: string) => {
    synth.playTick();
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          writeToTerminal(`Upvoted idea pipeline: "${p.title}" (+1 Dev Priority)`, "system");
          return { ...p, votes: p.votes + 1 };
        }
        return p;
      }),
    );
  };

  // --- LEADERBOARD ACTIONS ---
  const triggerBenchmark = () => {
    if (isBenchmarking) return;
    synth.playSweep(100, 1100, 0.6);
    setIsBenchmarking(true);
    setBenchmarkProgress(0);
    writeToTerminal("Simulating synthetic sequence evaluation metrics on all models...", "system");

    const timer = setInterval(() => {
      setBenchmarkProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsBenchmarking(false);
          synth.playPowerUp();

          // Mutate model rankings slightly for real-time playfulness
          setModels((prevModels) => {
            const reordered = prevModels.map((m) => {
              const eloOffset = Math.floor((Math.random() - 0.4) * 15);
              const speedOffset = Math.floor((Math.random() - 0.4) * 10);
              return {
                ...m,
                elo: m.elo + eloOffset,
                speed: Math.max(30, m.speed + speedOffset),
              };
            });
            reordered.sort((a, b) => b.elo - a.elo);
            return reordered.map((m, idx) => ({ ...m, rank: idx + 1 }));
          });

          writeToTerminal(
            "Benchmark pipeline compilation completed! Rankings refreshed.",
            "success",
          );
          return 100;
        }
        // Write outputs periodically
        if (prev % 30 === 0) {
          writeToTerminal(`Calculating token loss curves... ${prev}%`, "system");
        }
        return prev + 10;
      });
    }, 250);
  };

  return (
    <div className="w-full bg-slate-950/95 border border-slate-900 rounded-2xl p-4 md:p-6 text-slate-100 shadow-2xl relative overflow-hidden my-12">
      {/* Visual Ambient Grid Backdrops */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/25 via-slate-950/40 to-slate-950/90 pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.012] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 mb-6 relative z-10 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400">
              Cortex Stage // Developer Mindset
            </span>
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight uppercase flex items-center gap-3">
            <Brain className="w-7 h-7 text-blue-400 animate-pulse-subtle" />
            Obsession &amp; Mindset
          </h2>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <button
            onClick={() => {
              synth.playSweep(100, 350, 0.2);
              window.dispatchEvent(new Event("open-sandbox"));
            }}
            className="flex items-center gap-1.5 font-mono text-[10px] bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 px-3 py-1.5 rounded text-blue-400 hover:text-blue-300 shadow-[0_0_15px_rgba(37,99,235,0.25)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all duration-300 cursor-none select-none"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Launch Immersive 3D Sandbox</span>
          </button>

          <button
            onClick={toggleMute}
            className="p-2 border border-slate-800 rounded-lg hover:border-slate-700 bg-slate-900/60 transition-colors text-slate-400 hover:text-slate-200 cursor-none"
            title={muted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
          </button>

          <span className="font-mono text-[10px] bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded text-blue-400 select-none">
            COGNITIVE_SIM_V2
          </span>
        </div>
      </div>

      {/* Main Grid: Left is 3D Mind Mesh, Right is Macbook Dashboard */}
      <div className="grid lg:grid-cols-12 gap-6 relative z-10 items-stretch">
        {/* LEFT COLUMN: The rotatable 3D Mind Coordinate GLB Model */}
        <div className="lg:col-span-5 flex flex-col justify-between items-center relative border border-slate-800/80 rounded-2xl bg-slate-900/35 overflow-hidden shadow-inner group">
          {/* Top Info Header Overlay */}
          <div className="absolute top-3 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
            <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">
              MODEL: HIGH-FIDELITY GLB
            </span>
            <span className="font-mono text-[8px] text-blue-400 bg-blue-500/5 border border-blue-500/10 px-1.5 py-0.5 rounded uppercase select-none">
              Drag to Rotate
            </span>
          </div>

          <div className="w-full h-full aspect-square flex items-center justify-center relative z-0 mt-2 p-2">
            <ModelViewer3D
              modelUrl="/V2KE8b4pSMXXNP76LW-UY_model.glb"
              className="w-full h-full aspect-square border-none bg-transparent"
            />
          </div>

          {/* Hotspots Instructions Footer Overlay */}
          <div className="w-full border-t border-slate-800/60 p-3 bg-slate-950/40 text-center relative z-10 pointer-events-none select-none">
            <p className="font-mono text-[9px] text-slate-400 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
              Interact with the high-performance WebGL asset live
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: MacBook Shell (with Tabs: Terminal, Songs, Projects, Tokens, Leaderboard) */}
        <div className="lg:col-span-7 flex flex-col border border-slate-800 rounded-2xl bg-slate-900/40 shadow-2xl overflow-hidden min-h-[460px]">
          {/* macOS Top Bar */}
          <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between select-none shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 cursor-none block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 cursor-none block" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 cursor-none block" />
            </div>

            {/* Centered Tab Selector buttons (Developer Macbook Touchbar) */}
            <div className="flex bg-slate-900 border border-slate-800 p-0.5 rounded-lg max-w-full overflow-x-auto scrollbar-none">
              {(["terminal", "songs", "projects", "tokens", "leaderboard"] as const).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => {
                      synth.playTick();
                      setActiveTab(tab);
                    }}
                    className={`px-2.5 py-1 font-mono text-[9px] font-bold rounded-md uppercase tracking-wider transition-all duration-200 cursor-none ${
                      isActive
                        ? "bg-slate-800 text-blue-400 border border-slate-700/80 shadow"
                        : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-1 font-mono text-[8.5px] text-slate-500">
              <TerminalIcon className="w-3 h-3 text-slate-400" />
              <span>anwesh-macbook-pro</span>
            </div>
          </div>

          {/* TAB CONTENTS CONTAINER (Macbook Screen) */}
          <div className="flex-1 p-4 bg-slate-950/80 overflow-y-auto relative min-h-0">
            <AnimatePresence mode="wait">
              {/* 1. TERMINAL TAB */}
              {activeTab === "terminal" && (
                <motion.div
                  key="terminal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="h-full flex flex-col justify-between"
                >
                  {/* Terminal Outputs */}
                  <div className="font-mono text-[10px] md:text-[11px] leading-relaxed space-y-2 mb-4 max-h-[320px] overflow-y-auto pr-1">
                    {terminalLogs.map((log, index) => {
                      let color = "text-slate-400";
                      if (log.type === "input") color = "text-blue-400 font-bold";
                      if (log.type === "success") color = "text-emerald-400 font-medium";
                      if (log.type === "warning") color = "text-amber-500";

                      return (
                        <div
                          key={index}
                          className="whitespace-pre-wrap select-text selection:bg-slate-800"
                        >
                          {log.text}
                        </div>
                      );
                    })}
                    <div ref={terminalBottomRef} />
                  </div>

                  {/* Commands / Click shortcuts and Input Form */}
                  <div className="mt-auto pt-3 border-t border-slate-900 shrink-0">
                    {/* Quick helper shortcuts */}
                    <div className="flex flex-wrap gap-1.5 mb-3 select-none">
                      <span className="font-mono text-[8px] text-slate-600 uppercase self-center mr-1">
                        shortcuts:
                      </span>
                      {[
                        "help",
                        "neofetch",
                        "songs",
                        "projects",
                        "tokens",
                        "leaderboard",
                        "clear",
                      ].map((sc) => (
                        <button
                          key={sc}
                          onClick={() => {
                            setTerminalInput(sc);
                            setTimeout(() => {
                              // Trigger synthetic submit
                              const mockEvent = { preventDefault: () => {} } as React.FormEvent;
                              setTerminalInput(sc);
                              const cmd = sc;
                              synth.playBeep(650, 0.05);
                              setTerminalLogs((prev) => [
                                ...prev,
                                { text: `$ ${cmd}`, type: "input" },
                              ]);

                              if (cmd === "help") {
                                writeToTerminal(
                                  "Mindset Shell v2.0 - Available commands:",
                                  "system",
                                );
                                writeToTerminal(
                                  "  neofetch       Display mind system specifications",
                                  "system",
                                );
                                writeToTerminal(
                                  "  songs          Print current playlist, toggle playback",
                                  "system",
                                );
                                writeToTerminal(
                                  "  projects       List passive and active project ideas",
                                  "system",
                                );
                                writeToTerminal(
                                  "  tokens         Print neural token generation throughput metrics",
                                  "system",
                                );
                                writeToTerminal(
                                  "  leaderboard    View benchmarks of underlying local Models",
                                  "system",
                                );
                                writeToTerminal(
                                  "  clear          Reset standard output buffer console logs",
                                  "system",
                                );
                              } else if (cmd === "neofetch") {
                                writeToTerminal(
                                  "             _             Anwesh@DSCE-Developer-Mind",
                                  "success",
                                );
                                writeToTerminal(
                                  "   _  _     | | _          --------------------------",
                                  "success",
                                );
                                writeToTerminal(
                                  "  | || |    | || |         OS: Developer Mindset v3.5 (DSCE Bengaluru)",
                                  "success",
                                );
                                writeToTerminal(
                                  "  | || |___/| || |___      Kernel: PyTorch-Core // Deep Learning Engine",
                                  "success",
                                );
                                writeToTerminal(
                                  "  | | \\____/| | \\____/     Uptime: CS Student Stage, 9 CGPA",
                                  "success",
                                );
                                writeToTerminal(
                                  "  |_|       |_|            CPU: Intel Core i9-Neural (High Intensity)",
                                  "success",
                                );
                                writeToTerminal(
                                  "                           Memory: Unlimited Coffee Loop",
                                  "success",
                                );
                                writeToTerminal(
                                  "                           GPU: RTX 4090 Mindset (Dual Hemisphere)",
                                  "success",
                                );
                              } else if (cmd === "clear") {
                                setTerminalLogs([
                                  {
                                    text: "Console cleared. Interactive shell active.",
                                    type: "system",
                                  },
                                ]);
                              } else if (cmd === "songs") {
                                setActiveTab("songs");
                                writeToTerminal(
                                  `Current audio track active: "${songsList[currentSongIndex].title}"`,
                                  "success",
                                );
                              } else if (cmd === "projects") {
                                setActiveTab("projects");
                                writeToTerminal(
                                  "Development Backlog Ideas loaded to HUD view:",
                                  "system",
                                );
                              } else if (cmd === "tokens") {
                                setActiveTab("tokens");
                                writeToTerminal(
                                  `Current rate: ${tokenRate} tokens/sec. Total: ${promptTokens + completionTokens} tokens.`,
                                  "success",
                                );
                              } else if (cmd === "leaderboard") {
                                setActiveTab("leaderboard");
                                triggerBenchmark();
                              }
                              setTerminalInput("");
                            }, 50);
                          }}
                          className="font-mono text-[8px] bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded px-1.5 py-0.5 text-slate-500 hover:text-slate-300 transition-colors cursor-none"
                        >
                          {sc}
                        </button>
                      ))}
                    </div>

                    {/* Interactive Input Line */}
                    <form
                      onSubmit={handleTerminalSubmit}
                      className="flex items-center gap-1 text-slate-300 font-mono text-[10px] bg-slate-950 p-2 border border-slate-900 rounded-lg"
                    >
                      <span className="text-blue-500 font-bold font-mono">
                        anwesh@cortex-mind:~ $
                      </span>
                      <input
                        type="text"
                        value={terminalInput}
                        onChange={(e) => setTerminalInput(e.target.value)}
                        placeholder="type 'help' or commands..."
                        className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-slate-100 font-mono text-[10px] cursor-none"
                      />
                      <button
                        type="submit"
                        className="p-1 text-slate-500 hover:text-slate-300 cursor-none"
                      >
                        <CornerDownLeft className="w-3 h-3" />
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}

              {/* 2. SONGS/MUSIC PLAYER TAB */}
              {activeTab === "songs" && (
                <motion.div
                  key="songs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Now Playing visual cards */}
                  <div className="bg-slate-900/70 border border-slate-800/80 p-5 rounded-xl flex flex-col sm:flex-row items-center gap-5">
                    {/* Retro vinyl turntable sleeve animation */}
                    <div className="w-20 h-20 bg-slate-950 border-2 border-slate-800 rounded-xl flex items-center justify-center relative shadow-xl shrink-0 group overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/20 to-orange-950/20" />
                      <Music
                        className={`w-8 h-8 text-blue-400 ${isPlaying ? "animate-bounce" : "opacity-40"}`}
                      />

                      {/* Audio visualizer bars overlay */}
                      {isPlaying && (
                        <div className="absolute bottom-1 left-2 right-2 flex justify-center items-end gap-0.5 h-4">
                          {[1, 2, 3, 4, 5, 4, 3, 5, 2].map((h, i) => (
                            <span
                              key={i}
                              className="w-0.5 bg-blue-500/80 rounded-t"
                              style={{
                                height: `${Math.floor(Math.random() * 85 + 15)}%`,
                                transition: "height 0.15s ease-in-out",
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left min-w-0">
                      <span className="font-mono text-[8px] bg-blue-500/15 border border-blue-500/20 px-2 py-0.5 text-blue-400 font-bold uppercase rounded tracking-wider select-none">
                        Currently Streaming
                      </span>
                      <h3 className="font-display font-bold text-lg text-slate-100 truncate mt-1.5">
                        {songsList[currentSongIndex].title}
                      </h3>
                      <p className="font-mono text-[10px] text-slate-500">
                        Synthesizer Pitch:{" "}
                        <span className="text-blue-400 font-bold">
                          {songsList[currentSongIndex].freq} Hz
                        </span>{" "}
                        · {songsList[currentSongIndex].artist}
                      </p>
                    </div>
                  </div>

                  {/* Player Controls & Progress bar */}
                  <div className="space-y-4">
                    {/* Time progress bar */}
                    <div className="space-y-1">
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300"
                          style={{ width: `${songProgress}%` }}
                        />
                      </div>
                      <div className="flex justify-between font-mono text-[8px] text-slate-500">
                        <span>
                          {Math.floor(songProgress / 30)}:
                          {(songProgress % 30).toString().padStart(2, "0")}
                        </span>
                        <span>{songsList[currentSongIndex].duration}</span>
                      </div>
                    </div>

                    {/* Button deck */}
                    <div className="flex items-center justify-center gap-4 py-2 border-b border-slate-900 pb-5">
                      <button
                        onClick={() => handleSongSkip(-1)}
                        className="p-2 border border-slate-800 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors cursor-none"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>

                      <button
                        onClick={togglePlayPause}
                        className="p-3.5 bg-blue-500 hover:bg-blue-600 rounded-full text-slate-950 hover:scale-105 transition-all shadow-lg hover:shadow-blue-500/10 cursor-none"
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5 fill-slate-950 text-slate-950" />
                        ) : (
                          <Play className="w-5 h-5 fill-slate-950 text-slate-950" />
                        )}
                      </button>

                      <button
                        onClick={() => handleSongSkip(1)}
                        className="p-2 border border-slate-800 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors cursor-none"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Songs Tracklist selection */}
                    <div className="space-y-1.5">
                      <h4 className="font-mono text-[9px] uppercase text-slate-500 tracking-wider">
                        Tracks Playlist Selection:
                      </h4>
                      {songsList.map((track, idx) => {
                        const isCurrent = idx === currentSongIndex;
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              setCurrentSongIndex(idx);
                              setSongProgress(0);
                              setIsPlaying(true);
                              synth.playSweep(150, track.freq, 0.22);
                              writeToTerminal(`Switched track to: "${track.title}"`, "success");
                            }}
                            className={`p-2.5 rounded-lg border transition-all flex items-center justify-between cursor-none text-[10px] ${
                              isCurrent
                                ? "bg-slate-900/60 border-blue-500/30 text-blue-400 font-semibold"
                                : "bg-transparent border-transparent hover:bg-slate-900/30 text-slate-400 hover:text-slate-300"
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate font-mono">
                              {isCurrent ? (
                                <Radio className="w-3.5 h-3.5 animate-pulse text-blue-400" />
                              ) : (
                                <span className="text-slate-600 text-[8px]">0{idx + 1}/</span>
                              )}
                              <span className="truncate">{track.title}</span>
                            </span>
                            <span className="font-mono text-[9px] text-slate-500">
                              {track.duration}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 3. PROJECTS TO BUILD TAB */}
              {activeTab === "projects" && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-md text-slate-100 flex items-center gap-2">
                      <ListTodo className="w-4 h-4 text-orange-400" />
                      Mindset Backlog (Future builds)
                    </h3>
                    <span className="font-mono text-[8px] text-slate-500 uppercase">
                      Total: {projects.length} ideas queued
                    </span>
                  </div>

                  {/* Submission builder form */}
                  <form
                    onSubmit={handleAddProject}
                    className="flex gap-2 p-1 bg-slate-900 border border-slate-800 rounded-lg"
                  >
                    <input
                      type="text"
                      value={newProjectTitle}
                      onChange={(e) => setNewProjectTitle(e.target.value)}
                      placeholder="Add an engineering project idea..."
                      className="flex-1 bg-transparent px-2 text-[10px] border-none outline-none focus:ring-0 text-slate-200 cursor-none"
                    />
                    <button
                      type="submit"
                      className="p-1.5 bg-orange-500 hover:bg-orange-600 rounded text-slate-950 font-mono text-[9px] font-bold flex items-center gap-1 hover:scale-102 transition-all cursor-none"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </form>

                  {/* Active List */}
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {projects.map((proj) => {
                      let statusStyle = "bg-slate-900 border-slate-800 text-slate-500";
                      if (proj.status === "Active")
                        statusStyle = "bg-blue-500/10 border-blue-500/20 text-blue-400";
                      if (proj.status === "Shipped")
                        statusStyle = "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";

                      return (
                        <div
                          key={proj.id}
                          className="bg-slate-950 p-3 rounded-lg border border-slate-800/60 hover:border-slate-800 flex items-center justify-between gap-4 group transition-all text-[11px]"
                        >
                          <div className="space-y-1 truncate min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-mono text-[8px] border px-1.5 py-0.5 rounded ${statusStyle} select-none`}
                              >
                                {proj.status}
                              </span>
                              <span className="font-bold text-slate-100 truncate">
                                {proj.title}
                              </span>
                            </div>
                            <p className="font-mono text-[8.5px] text-slate-500">
                              System Category: {proj.tag}
                            </p>
                          </div>

                          <button
                            onClick={() => upvoteProject(proj.id)}
                            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800/80 hover:border-slate-700 px-2.5 py-1.5 rounded-md font-mono text-[10px] text-slate-400 hover:text-orange-400 transition-colors cursor-none select-none"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span className="font-bold tabular-nums">{proj.votes}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* 4. AI TOKEN METRICS TAB */}
              {activeTab === "tokens" && (
                <motion.div
                  key="tokens"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-md text-slate-100 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-emerald-400" />
                      Live LLM Token Stream diagnostics
                    </h3>

                    <button
                      onClick={() => {
                        synth.playTick();
                        setIsStreamingTokens(!isStreamingTokens);
                      }}
                      className={`font-mono text-[8px] px-2 py-0.5 rounded border transition-colors cursor-none uppercase ${
                        isStreamingTokens
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20"
                          : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {isStreamingTokens ? "streaming" : "paused"}
                    </button>
                  </div>

                  {/* Token Rate Displays */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-slate-900/60 border border-slate-800/60 p-3 rounded-xl text-center space-y-1">
                      <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">
                        Rate
                      </span>
                      <div className="font-display font-black text-xl text-emerald-400 tabular-nums">
                        {tokenRate}
                      </div>
                      <span className="font-mono text-[7px] text-slate-500">tokens/sec</span>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800/60 p-3 rounded-xl text-center space-y-1">
                      <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">
                        Input
                      </span>
                      <div className="font-display font-black text-xl text-slate-200 tabular-nums">
                        {(promptTokens / 1000).toFixed(1)}k
                      </div>
                      <span className="font-mono text-[7px] text-slate-500">prompt tkn</span>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800/60 p-3 rounded-xl text-center space-y-1">
                      <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">
                        Output
                      </span>
                      <div className="font-display font-black text-xl text-blue-400 tabular-nums">
                        {(completionTokens / 1000).toFixed(1)}k
                      </div>
                      <span className="font-mono text-[7px] text-slate-500">completion tkn</span>
                    </div>
                  </div>

                  {/* Dynamic Stream Graph Mock */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-slate-500 font-mono text-[8px] uppercase tracking-wider">
                      <span>Token Throughput Velocity History</span>
                      <span className="text-emerald-400">Peak: 120 t/s</span>
                    </div>
                    <div className="bg-slate-950 border border-slate-900 h-24 rounded-lg p-2.5 flex items-end gap-1 overflow-hidden relative">
                      {tokenHistory.map((val, idx) => (
                        <div
                          key={idx}
                          className="flex-1 bg-gradient-to-t from-emerald-500/60 to-emerald-400 rounded-sm transition-all duration-300"
                          style={{ height: `${val}%` }}
                        />
                      ))}
                      <span className="absolute top-2 right-3 font-mono text-[8px] text-emerald-500/40 uppercase">
                        Real-time analyzer loop
                      </span>
                    </div>
                  </div>

                  {/* Costs calculator line */}
                  <div className="font-mono text-[9px] text-slate-500 bg-slate-900/30 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between select-none">
                    <span>MOCK COGNITIVE PIPELINE RUNNING COST:</span>
                    <span className="text-emerald-400 font-bold">
                      ${(promptTokens * 0.0000015 + completionTokens * 0.0000035).toFixed(3)} USD
                    </span>
                  </div>
                </motion.div>
              )}

              {/* 5. AI MODELS LEADERBOARD TAB */}
              {activeTab === "leaderboard" && (
                <motion.div
                  key="leaderboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-md text-slate-100 flex items-center gap-2">
                      <Award className="w-4 h-4 text-violet-400" />
                      LLM Cognitive Performance Benchmarks
                    </h3>

                    <button
                      onClick={triggerBenchmark}
                      disabled={isBenchmarking}
                      className="font-mono text-[9px] px-2.5 py-1 bg-violet-500/10 hover:bg-violet-500/20 disabled:opacity-40 border border-violet-500/20 rounded text-violet-400 flex items-center gap-1 hover:scale-102 transition-all cursor-none"
                    >
                      <RefreshCw className={`w-3 h-3 ${isBenchmarking ? "animate-spin" : ""}`} />
                      Benchmark All
                    </button>
                  </div>

                  {/* Interactive Benchmarking progress bar */}
                  {isBenchmarking && (
                    <div className="space-y-1.5 p-3 rounded-lg border border-slate-800 bg-slate-900/30">
                      <div className="flex items-center justify-between text-[9px] font-mono">
                        <span className="text-violet-400 flex items-center gap-1 animate-pulse">
                          Evaluating performance parameters...
                        </span>
                        <span>{benchmarkProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className="h-full bg-violet-400 transition-all duration-300"
                          style={{ width: `${benchmarkProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Leaderboard Tables */}
                  <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
                    <div className="grid grid-cols-12 px-3 font-mono text-[8px] text-slate-500 uppercase tracking-widest pb-1 border-b border-slate-900 select-none">
                      <div className="col-span-2">Rank</div>
                      <div className="col-span-5">Model</div>
                      <div className="col-span-2 text-right">Speed</div>
                      <div className="col-span-3 text-right">ELO Rating</div>
                    </div>

                    {models.map((model) => (
                      <div
                        key={model.name}
                        onClick={() => {
                          synth.playTick();
                          setModels((prev) =>
                            prev.map((m) => ({ ...m, active: m.name === model.name })),
                          );
                          writeToTerminal(
                            `Detailed telemetry for ${model.name}: Accuracy: ${model.accuracy}, speed: ${model.speed} t/s`,
                            "system",
                          );
                        }}
                        className={`grid grid-cols-12 items-center px-3 py-2.5 rounded-lg border transition-all text-[10.5px] cursor-none ${
                          model.active
                            ? "bg-slate-900/80 border-violet-500/30 text-violet-300"
                            : "bg-slate-950 border-slate-900 hover:border-slate-800/80 text-slate-300"
                        }`}
                      >
                        <div className="col-span-2 font-mono text-[9px] text-slate-500">
                          {model.rank === 1 ? "🥇 01" : `0${model.rank}`}
                        </div>
                        <div className="col-span-5 flex flex-col justify-center min-w-0">
                          <span className="font-bold truncate">{model.name}</span>
                          <span className="font-mono text-[7px] text-slate-500">
                            {model.provider}
                          </span>
                        </div>
                        <div className="col-span-2 text-right font-mono text-emerald-400 tabular-nums">
                          {model.speed} t/s
                        </div>
                        <div className="col-span-3 text-right font-mono text-violet-400 font-bold tabular-nums">
                          {model.elo}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* macOS Dock/Status representation */}
          <div className="bg-slate-950 border-t border-slate-900 p-2 text-center text-[7px] font-mono text-slate-600 select-none flex items-center justify-between px-4">
            <span>Terminal status: Online // Process active</span>
            <span>Memory: 91.4% Capacity</span>
          </div>
        </div>
      </div>
    </div>
  );
}
