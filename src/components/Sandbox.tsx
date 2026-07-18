import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Brain,
  ListTodo,
  TrendingUp,
  Award,
  Terminal as TerminalIcon,
  Sparkles,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Plus,
  RefreshCw,
  CornerDownLeft,
  Github,
  Linkedin,
  Mail,
  Phone,
  FileText,
} from "lucide-react";
import { synth } from "@/lib/synth";
import { ModelViewer3D } from "./ModelViewer3D";

interface SandboxProps {
  active: boolean;
  onClose: () => void;
}

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

interface ModelStats {
  name: string;
  elo: number;
  speed: number;
  accuracy: string;
}

export function Sandbox({ active, onClose }: SandboxProps) {
  const [hudMode, setHudMode] = useState(false); // HUD mode toggles cards/panels visibility
  const [hasDragged, setHasDragged] = useState(false); // Fades bottom center hint
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(synth.getMuted());
  }, []);

  // Refs for 3D Brain Point Cloud Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingBrain = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const rotation = useRef({ x: 0.4, y: 0.6 }); // pitch, yaw
  const velocity = useRef({ x: 0, y: 0.003 }); // yaw, pitch velocity (initial slow spin)
  const lastInteractionTime = useRef(Date.now());

  // 1,400 point cloud vertices coordinates { x, y, z, char, color, shell }
  const brainPoints = useRef<
    Array<{
      x: number;
      y: number;
      z: number;
      nx: number;
      ny: number;
      nz: number;
      char: string;
      color: string;
      shell: number;
      type?: string;
    }>
  >([]);
  const connections = useRef<[number, number][]>([]);

  // Fixed 3D anchor locations for cards (the connection points on the brain surface)
  const cardAnchors = useRef<Record<string, { x: number; y: number; z: number }>>({
    checklist: { x: -90, y: 15, z: 65 },
    tokens: { x: 90, y: 15, z: 65 },
    leaderboard: { x: -95, y: -15, z: -55 },
    music: { x: 95, y: -15, z: -55 },
    terminal: { x: 0, y: -105, z: -10 },
    links: { x: 0, y: 105, z: -20 },
  });

  // Floating 3D positions for the cards themselves, orbiting further out from the brain surface
  const cardPositions = useRef<Record<string, { x: number; y: number; z: number }>>({
    checklist: { x: -250, y: -60, z: 110 },
    tokens: { x: 250, y: -100, z: 110 },
    leaderboard: { x: -250, y: 130, z: -90 },
    music: { x: 250, y: 100, z: -90 },
    terminal: { x: 0, y: -240, z: 50 },
    links: { x: 0, y: 240, z: 50 },
  });

  // Drag offset states for glassmorphic cards (relative to their orbiting 3D position)
  const [cardOffsets, setCardOffsets] = useState<Record<string, { x: number; y: number }>>({
    checklist: { x: 0, y: 0 },
    tokens: { x: 0, y: 0 },
    leaderboard: { x: 0, y: 0 },
    music: { x: 0, y: 0 },
    terminal: { x: 0, y: 0 },
    links: { x: 0, y: 0 },
  });

  // Fixed 3D anchor locations for personal links (GitHub, LinkedIn, Resume, Email, Phone) on the brain surface
  const linkAnchors = useRef<
    Array<{
      id: string;
      x: number;
      y: number;
      z: number;
      label: string;
      url: string;
      color: string;
      icon: "Github" | "Linkedin" | "Mail" | "Phone" | "FileText";
    }>
  >([
    {
      id: "github",
      x: -65,
      y: 50,
      z: 50,
      label: "GitHub",
      url: "https://github.com/anweshkumarsv",
      color: "#22c55e",
      icon: "Github",
    },
    {
      id: "linkedin",
      x: 65,
      y: 50,
      z: 50,
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/anwesh-kumar-sv",
      color: "#6366f1",
      icon: "Linkedin",
    },
    {
      id: "resume",
      x: 0,
      y: 110,
      z: 0,
      label: "Resume",
      url: "/Resume_Anwesh_Kumar_S_V.pdf",
      color: "#ef4444",
      icon: "FileText",
    },
    {
      id: "email",
      x: -50,
      y: -50,
      z: -70,
      label: "Email",
      url: "mailto:anweshkumarsv@gmail.com",
      color: "#3b82f6",
      icon: "Mail",
    },
    {
      id: "phone",
      x: 50,
      y: -50,
      z: -70,
      label: "Phone",
      url: "tel:+918970032228",
      color: "#f59e0b",
      icon: "Phone",
    },
  ]);

  // Track dragging of cards
  const cardDragStart = useRef<{
    cardId: string | null;
    startX: number;
    startY: number;
    startOffsetX: number;
    startOffsetY: number;
  }>({ cardId: null, startX: 0, startY: 0, startOffsetX: 0, startOffsetY: 0 });

  // Generate a highly detailed 3D biological brain model featuring left/right cerebrum hemispheres, cerebellum, and brainstem
  useEffect(() => {
    if (!active) return;
    const pts: typeof brainPoints.current = [];

    // 1. CEREBRUM (Left and Right Hemispheres) - 2200 points
    const cerebrumCount = 2200;
    const rx = 62;
    const ry = 54;
    const rz = 76;

    for (let i = 0; i < cerebrumCount; i++) {
      const isLeft = i % 2 === 0;
      const shell = 2;

      // Fibonacci spiral distribution over a sphere
      const phi = Math.acos(1 - (2 * (i + 0.5)) / cerebrumCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      const cosTheta = Math.cos(theta);
      const sinTheta = Math.sin(theta);

      // Base coordinates
      let x = rx * sinPhi * sinTheta;
      let y = ry * cosPhi + 10; // offset upwards slightly to center
      let z = rz * sinPhi * cosTheta;

      // Deep sagittal longitudinal fissure: split left and right hemispheres
      const gap = 3.5;
      if (x > 0) {
        x += gap;
      } else {
        x -= gap;
      }

      // Wavy gyri & sulci convolutions (organic winding brain folds)
      const nx0 = x / rx;
      const ny0 = (y - 10) / ry;
      const nz0 = z / rz;

      const g1 = Math.sin(nx0 * 7.5 + ny0 * 4.0) * Math.cos(nz0 * 7.5 + nx0 * 3.0);
      const g2 = Math.cos(ny0 * 7.5 + nz0 * 4.0) * Math.sin(nx0 * 7.5 + ny0 * 3.0);
      const waveVal = (g1 + g2) * 0.5;

      const scale = 1.0 + 0.11 * waveVal;
      x *= scale;
      y = (y - 10) * scale + 10;
      z *= scale;

      // Recalculate normal vector
      const len = Math.hypot(x, y - 10, z);
      const nx = len > 0 ? x / len : 0;
      const ny = len > 0 ? (y - 10) / len : 0;
      const nz = len > 0 ? z / len : 1;

      const char = Math.random() > 0.5 ? "0" : "1";
      const color = isLeft ? "text-accent" : "text-accent-coral";
      const type = isLeft ? "left_cerebrum" : "right_cerebrum";

      pts.push({ x, y, z, nx, ny, nz, char, color, shell, type });
    }

    // 2. CEREBELLUM (Lower Back lobes with horizontal folia folds) - 550 points
    const cerebellumCount = 550;
    const crx = 36;
    const cry = 20;
    const crz = 24;

    for (let j = 0; j < cerebellumCount; j++) {
      const phi = Math.acos(1 - (2 * (j + 0.5)) / cerebellumCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * j;

      let x = crx * Math.sin(phi) * Math.sin(theta);
      let y = cry * Math.cos(phi) - 26; // position at lower back
      const z = crz * Math.sin(phi) * Math.cos(theta) - 35; // push to the back

      // Slight hemisphere gap for cerebellar lobes
      if (x > 0) {
        x += 2.0;
      } else {
        x -= 2.0;
      }

      // Horizontal parallel folia folds
      const fold = Math.sin(y * 0.5) * 1.5;
      y += fold;

      const len = Math.hypot(x, y + 26, z + 35);
      const nx = len > 0 ? x / len : 0;
      const ny = len > 0 ? (y + 26) / len : 0;
      const nz = len > 0 ? (z + 35) / len : -1;

      const char = ["~", "≀", "=", "-"][Math.floor(Math.random() * 4)];
      const color = "violet-400";
      const type = "cerebellum";

      pts.push({ x, y, z, nx, ny, nz, char, color, shell: 2, type });
    }

    // 3. BRAINSTEM (Downward cylinder with vertical tracts) - 350 points
    const brainstemCount = 350;
    for (let k = 0; k < brainstemCount; k++) {
      const h = k / brainstemCount;
      const y = -16 - 45 * h;
      const theta = (k * 137.5 * Math.PI) / 180; // golden angle spiral
      const r = 13 * (1.0 - 0.22 * h); // tapered tube

      const x = r * Math.sin(theta);
      const z = r * Math.cos(theta) - 15; // positioned below and slightly forward

      const len = Math.hypot(x, y + 16, z + 15);
      const nx = len > 0 ? x / len : 0;
      const ny = -1.0;
      const nz = len > 0 ? (z + 15) / len : 0;

      const char = "|";
      const color = "text-accent-moss";
      const type = "brainstem";

      pts.push({ x, y, z, nx, ny, nz, char, color, shell: 2, type });
    }

    brainPoints.current = pts;

    // Precalculate 3D connections for wireframe plexus
    const conn: [number, number][] = [];
    const threshold = 14.5; // distance threshold for nice plexus density
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const dz = pts[i].z - pts[j].z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < threshold * threshold) {
          conn.push([i, j]);
        }
      }
    }
    connections.current = conn;
    synth.playPowerUp();
  }, [active]);

  // Responsive Canvas Size handling
  useEffect(() => {
    if (!active) return;
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [active]);

  // Frame Loop (3D Projection + Inertia + SVG Tethers Direct DOM updates for buttery smooth performance)
  useEffect(() => {
    if (!active) return;
    let animId: number;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      const ctx = canvas ? canvas.getContext("2d") : null;

      // Fallback width/height if canvas is not rendered (3D WebGL mode)
      const container = containerRef.current;
      const width = canvas ? canvas.width : container?.clientWidth || window.innerWidth;
      const height = canvas ? canvas.height : container?.clientHeight || window.innerHeight;

      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }

      // Inertial/Idle Auto-Rotation system
      if (!isDraggingBrain.current) {
        const timeSinceActive = Date.now() - lastInteractionTime.current;
        if (timeSinceActive > 3000) {
          // Slow idle spin
          velocity.current.y = 0.002;
          velocity.current.x = 0.0002;
        } else {
          // Easing friction
          velocity.current.y *= 0.96;
          velocity.current.x *= 0.96;
        }
        rotation.current.y += velocity.current.y;
        rotation.current.x += velocity.current.x;
      }

      const cosY = Math.cos(rotation.current.y);
      const sinY = Math.sin(rotation.current.y);
      const cosX = Math.cos(rotation.current.x);
      const sinX = Math.sin(rotation.current.x);

      const centerX = width / 2;
      const centerY = height / 2;
      const focalLength = 320;

      // Project points with enlarged brain scale
      const brainScale = 1.85;
      const projected = brainPoints.current.map((pt) => {
        const sx = pt.x * brainScale;
        const sy = pt.y * brainScale;
        const sz = pt.z * brainScale;

        // Rotate Y
        const x1 = sx * cosY - sz * sinY;
        const z1 = sz * cosY + sx * sinY;

        // Rotate X
        const y2 = sy * cosX - z1 * sinX;
        const z2 = z1 * cosX + sy * sinX;

        // Perspective Projection scale
        const scale = focalLength / (focalLength + z2);
        const screenX = centerX + x1 * scale;
        const screenY = centerY - y2 * scale;

        // Rotate normal vector to screen/world space
        const nx = pt.nx;
        const ny = pt.ny;
        const nz = pt.nz;

        // Rotate normal around Y
        const nx1 = nx * cosY - nz * sinY;
        const nz1 = nz * cosY + nx * sinY;

        // Rotate normal around X
        const ny2 = ny * cosX - nz1 * sinX;
        const nz2 = nz1 * cosX + ny * sinX;

        // Light direction: from top-right-front (lx > 0, ly > 0, lz < 0)
        // Normalized vector: (0.4, 0.5, -0.76)
        const dot = nx1 * 0.4 + ny2 * 0.5 - nz2 * 0.76;

        // Material-specific Shading: Realistic shading based on surface normals and brain lobes
        const type = pt.type || "left_cerebrum";
        let finalColor = "#1e293b";

        if (type === "left_cerebrum") {
          // Electric Blue for Left hemisphere
          if (dot > 0.55) {
            finalColor = "#38bdf8";
          } else if (dot > 0.15) {
            finalColor = "#0ea5e9";
          } else if (dot > -0.2) {
            finalColor = "#0284c7";
          } else if (dot > -0.6) {
            finalColor = "#0369a1";
          } else {
            finalColor = "#1e3a8a";
          }
        } else if (type === "right_cerebrum") {
          // Vibrant Coral/Pink for Right hemisphere (Creative)
          if (dot > 0.55) {
            finalColor = "#fda4af";
          } else if (dot > 0.15) {
            finalColor = "#f43f5e";
          } else if (dot > -0.2) {
            finalColor = "#e11d48";
          } else if (dot > -0.6) {
            finalColor = "#be123c";
          } else {
            finalColor = "#881337";
          }
        } else if (type === "cerebellum") {
          // Creative Violet/Purple for Cerebellum
          if (dot > 0.55) {
            finalColor = "#c084fc";
          } else if (dot > 0.15) {
            finalColor = "#a855f7";
          } else if (dot > -0.2) {
            finalColor = "#8b5cf6";
          } else if (dot > -0.6) {
            finalColor = "#6d28d9";
          } else {
            finalColor = "#4c1d95";
          }
        } else if (type === "brainstem") {
          // Tech Emerald/Teal for Brainstem
          if (dot > 0.55) {
            finalColor = "#34d399";
          } else if (dot > 0.15) {
            finalColor = "#10b981";
          } else if (dot > -0.2) {
            finalColor = "#059669";
          } else if (dot > -0.6) {
            finalColor = "#047857";
          } else {
            finalColor = "#064e3b";
          }
        }

        return {
          screenX,
          screenY,
          depth: z2,
          char: pt.char,
          color: finalColor,
          shell: pt.shell,
          scale,
        };
      });

      // Keep a sorted version for Painter's Algorithm drawing of particles
      const sortedProjected = [...projected].sort((a, b) => b.depth - a.depth);

      if (ctx) {
        // Render intricate 3D-connected synapses/neural mesh (Plexus effect)
        ctx.lineWidth = 0.35;
        connections.current.forEach(([i, j]) => {
          const p1 = projected[i];
          const p2 = projected[j];
          if (!p1 || !p2) return;

          // Skip lines that are entirely in the far background
          if (p1.depth > 120 || p2.depth > 120) return;

          // Draw line with opacity scaling by screen-space distance and depth
          const dist = Math.hypot(p1.screenX - p2.screenX, p1.screenY - p2.screenY);
          const maxDist = 55; // maximum screen-space connection distance
          if (dist < maxDist) {
            const distAlpha = 1.0 - dist / maxDist;
            const depthAlpha = Math.max(0.01, 1.0 - (p1.depth + p2.depth + 100) / 320);
            const alpha = distAlpha * depthAlpha * 0.28;

            ctx.beginPath();
            ctx.moveTo(p1.screenX, p1.screenY);
            ctx.lineTo(p2.screenX, p2.screenY);

            const hexAlpha = Math.floor(alpha * 255)
              .toString(16)
              .padStart(2, "0");
            ctx.strokeStyle = `${p1.color}${hexAlpha}`;
            ctx.stroke();
          }
        });

        // Render circular glowing node particles instead of monospace text
        sortedProjected.forEach((p) => {
          // Strict backface culling to keep front-facing detail crisp
          if (p.depth > 12) return;

          const pScale = p.scale || 1.0;
          const radius = 1.15 * pScale;

          // Faint glow halo
          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, 2.5 * pScale, 0, Math.PI * 2);
          ctx.fillStyle = p.color + "16"; // ~9% opacity glow
          ctx.fill();

          // Sharp core particle
          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        });
      }

      // Find the card anchor that is closest to the front (lowest z-depth, meaning facing the viewer)
      let frontestCardId = "";
      let minAz2 = Infinity;
      Object.entries(cardAnchors.current).forEach(([id, anchor]) => {
        const ax1 = anchor.x * brainScale * cosY - anchor.z * brainScale * sinY;
        const az1 = anchor.z * brainScale * cosY + anchor.x * brainScale * sinY;
        const ay2 = anchor.y * brainScale * cosX - az1 * sinX;
        const az2 = az1 * cosX + anchor.y * brainScale * sinX;
        if (az2 < minAz2) {
          minAz2 = az2;
          frontestCardId = id;
        }
      });

      // Project anchor nodes for tethers & update Card locations directly in DOM for peak performance
      let tokensCenter = { x: 0, y: 0, opacity: 0 };
      let musicCenter = { x: 0, y: 0, opacity: 0 };

      Object.entries(cardAnchors.current).forEach(([id, anchor]) => {
        // 1. Project the brain surface connection anchor (scaled by brainScale) for optional connection lines
        const ax1 = anchor.x * brainScale * cosY - anchor.z * brainScale * sinY;
        const az1 = anchor.z * brainScale * cosY + anchor.x * brainScale * sinY;
        const ay2 = anchor.y * brainScale * cosX - az1 * sinX;
        const az2 = az1 * cosX + anchor.y * brainScale * sinX;

        const aScale = focalLength / (focalLength + az2);
        const sX = centerX + ax1 * aScale;
        const sY = centerY - ay2 * aScale;

        // [Note: Drawing of individual glowing anchor squares and halos on the brain is skipped for clean visual]

        // 2. Project the card's orbiting 3D positions using cardPositions so they float further out (framing the brain)
        const cPos = cardPositions.current[id] || { x: 0, y: 0, z: 0 };
        const cx1 = cPos.x * cosY - cPos.z * sinY;
        const cz1 = cPos.z * cosY + cPos.x * sinY;
        const cy2 = cPos.y * cosX - cz1 * sinX;
        const cz2 = cz1 * cosX + cPos.y * sinX;

        const cScale = focalLength / (focalLength + cz2);
        const cardProjX = centerX + cx1 * cScale;
        const cardProjY = centerY - cy2 * cScale;

        // Apply drag offsets
        const offset = cardOffsets[id] || { x: 0, y: 0 };
        const cardX = cardProjX + offset.x;
        const cardY = cardProjY + offset.y;

        const cardEl = document.getElementById(`sandbox-card-${id}`);

        // Highlight frontest card at 100%, near side cards are beautifully faded, far side are 0%
        const isFrontest = id === frontestCardId;
        let cardOpacity = 0.0;
        if (isFrontest) {
          cardOpacity = 1.0;
        } else {
          // Clean smooth faded visibility for cards on the front hemisphere, faded to 0 for cards on the back hemisphere
          // cz2 ranges from -250 to 250. Let's make it fade out nicely
          cardOpacity = Math.max(0.0, Math.min(0.42, 1.0 - (cz2 + 100) / 250));
        }

        // Store positions for our direct folder-to-folder line
        if (id === "tokens") {
          tokensCenter = { x: cardX, y: cardY, opacity: cardOpacity };
        } else if (id === "music") {
          musicCenter = { x: cardX, y: cardY, opacity: cardOpacity };
        }

        if (cardEl && !hudMode) {
          const widthOffset = cardEl.clientWidth / 2 || 80;
          const heightOffset = cardEl.clientHeight / 2 || 55;
          const cardLeft = cardX - widthOffset;
          const cardTop = cardY - heightOffset;

          // Stable clean HUD card styling on 3D orbiting plane
          cardEl.style.transform = `translate3d(${cardLeft}px, ${cardTop}px, 0)`;
          cardEl.style.opacity = String(cardOpacity);
          cardEl.style.pointerEvents = cardOpacity > 0.15 ? "auto" : "none";
          cardEl.style.visibility = cardOpacity > 0.05 ? "visible" : "hidden";
          cardEl.style.zIndex = cardOpacity > 0.5 ? "150" : "50";
        }
      });

      // Update the solid, bright blue folder-to-folder connection line from Automations to Ideas At 2 AM
      const folderLineEl = document.getElementById("tether-folder-connection");
      if (folderLineEl && !hudMode) {
        folderLineEl.setAttribute("x1", String(tokensCenter.x));
        folderLineEl.setAttribute("y1", String(tokensCenter.y));
        folderLineEl.setAttribute("x2", String(musicCenter.x));
        folderLineEl.setAttribute("y2", String(musicCenter.y));

        // Ensure the connection line is visible and matches the folder cards' visibility
        const connectionOpacity = Math.max(tokensCenter.opacity, musicCenter.opacity, 0.45);
        folderLineEl.style.opacity = String(connectionOpacity);
        folderLineEl.style.visibility = connectionOpacity > 0.05 ? "visible" : "hidden";
      }

      animId = requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => cancelAnimationFrame(animId);
  }, [active, cardOffsets, hudMode]);

  // Drag handlers for Brain rotation
  const handleBrainMouseDown = (e: React.MouseEvent) => {
    isDraggingBrain.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
    lastInteractionTime.current = Date.now();
    setHasDragged(true);
    synth.playTick();
  };

  const handleBrainMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingBrain.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    rotation.current.y += deltaX * 0.006;
    rotation.current.x += deltaY * 0.006;

    // Track velocities
    velocity.current.y = deltaX * 0.005;
    velocity.current.x = deltaY * 0.005;

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
    lastInteractionTime.current = Date.now();
  };

  const handleBrainMouseUp = () => {
    isDraggingBrain.current = false;
  };

  // Card dragging mouse controller
  const handleCardMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const offset = cardOffsets[id] || { x: 0, y: 0 };
    cardDragStart.current = {
      cardId: id,
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
    synth.playTick();

    const handleWindowMouseMove = (moveEvent: MouseEvent) => {
      const drag = cardDragStart.current;
      if (drag.cardId !== id) return;

      const dx = moveEvent.clientX - drag.startX;
      const dy = moveEvent.clientY - drag.startY;

      setCardOffsets((prev) => ({
        ...prev,
        [id]: {
          x: drag.startOffsetX + dx,
          y: drag.startOffsetY + dy,
        },
      }));
    };

    const handleWindowMouseUp = () => {
      cardDragStart.current = {
        cardId: null,
        startX: 0,
        startY: 0,
        startOffsetX: 0,
        startOffsetY: 0,
      };
      window.removeEventListener("mousemove", handleWindowMouseMove);
      window.removeEventListener("mouseup", handleWindowMouseUp);
    };

    window.addEventListener("mousemove", handleWindowMouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);
  };

  const toggleVolume = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    synth.setMuted(nextMuted);
    if (!nextMuted) synth.playBeep(900, 0.05);
  };

  if (!active) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-black text-slate-100 flex flex-col justify-between overflow-hidden font-sans select-none"
    >
      {/* Background Starry Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/5 via-[#000000] to-[#000000] pointer-events-none" />

      {/* Render GLB Model Behind Elements */}
      <div className="absolute inset-0 w-full h-full z-0">
        <ModelViewer3D
          modelUrl="/V2KE8b4pSMXXNP76LW-UY_model.glb"
          className="w-full h-full border-none rounded-none bg-transparent"
        />
      </div>

      {/* Tether SVG Line Overlays */}
      <AnimatePresence>
        {!hudMode && (
          <motion.svg
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          >
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            {/* Direct folder-to-folder connection line from Automations to Ideas At 2 AM */}
            <line
              id="tether-folder-connection"
              stroke="#2563eb"
              strokeWidth="2.5"
              filter="url(#glow)"
              className="transition-all"
            />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* TOP FLOATING CONTROLS (Floating left & right for maximum 3D canvas immersion) */}
      <div className="absolute top-6 left-6 z-30 pointer-events-none flex flex-col gap-2 select-none">
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-white animate-pulse" />
          <div>
            <h1 className="font-display text-sm font-extrabold uppercase tracking-widest text-white">
              anwesh_cortex_mind
            </h1>
            <p className="font-mono text-[8px] uppercase text-slate-500 tracking-wider">
              interactive 3d cognitive sandbox v3.5
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-1 pointer-events-auto">
          <button
            onClick={toggleVolume}
            className="p-1.5 border border-slate-800 rounded bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-white transition-all cursor-none"
            title={muted ? "Unmute simulation" : "Mute simulation"}
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-500" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
          </button>

          <button
            onClick={() => {
              synth.playBeep(850, 0.08);
              setHudMode((prev) => !prev);
            }}
            className={`px-2 py-1 border rounded transition-all flex items-center gap-1.5 cursor-none text-[9px] font-mono font-bold ${
              hudMode
                ? "bg-[#4fc3ff]/10 border-[#4fc3ff] text-[#4fc3ff] shadow-[0_0_12px_rgba(79,195,255,0.25)]"
                : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-white"
            }`}
          >
            {hudMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hudMode ? "HUD: FADED" : "HUD: FULL"}</span>
          </button>
        </div>
      </div>

      <div className="absolute top-6 right-6 z-30 select-none">
        <button
          onClick={() => {
            synth.playBeep(400, 0.1);
            onClose();
          }}
          className="px-4 py-2 border border-white hover:bg-white hover:text-black transition-all bg-transparent text-white font-mono text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 cursor-none"
        >
          <X className="w-3.5 h-3.5" />
          <span>CLOSE</span>
        </button>
      </div>

      {/* DRAGGABLE CARDS AREA */}
      <div className="flex-1 relative z-20 overflow-hidden pointer-events-none">
        <AnimatePresence>
          {!hudMode && (
            <>
              {/* Card 1: Project Checklist */}
              <ChecklistCard onMouseDown={(e) => handleCardMouseDown("checklist", e)} />

              {/* Card 2: Live Token Counter styled as Automations folder */}
              <FolderCard
                id="tokens"
                label="Automations"
                onMouseDown={(e) => handleCardMouseDown("tokens", e)}
              />

              {/* Card 3: Model Leaderboard */}
              <LeaderboardCard onMouseDown={(e) => handleCardMouseDown("leaderboard", e)} />

              {/* Card 4: Music Chill styled as Ideas At 2 AM folder */}
              <FolderCard
                id="music"
                label={`Ideas At\n2 AM`}
                onMouseDown={(e) => handleCardMouseDown("music", e)}
              />

              {/* Card 5: Terminal Shell Console */}
              <TerminalCard onMouseDown={(e) => handleCardMouseDown("terminal", e)} />

              {/* Card 6: Cognitive Portfolio Links */}
              <LinksCard onMouseDown={(e) => handleCardMouseDown("links", e)} />
            </>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM FLOATING BAR (Individual transparent floats for spatial sci-fi look) */}
      <footer className="p-6 md:p-8 relative z-30 flex flex-col md:flex-row items-end justify-between gap-6 select-none pointer-events-none">
        {/* Left side pipeline status */}
        <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded border border-slate-900/60 backdrop-blur-sm pointer-events-auto">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[8px] uppercase text-slate-400 tracking-widest">
            CORTEX STABLE // {canvasRef.current?.width || 0}x{canvasRef.current?.height || 0}
          </span>
        </div>

        {/* Center: Interactive Drag Rotation Helper (Exactly styled like the photo) */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-8 flex flex-col items-center gap-1 text-slate-400 pointer-events-auto">
          <div className="flex items-center gap-3.5">
            <span className="text-[10px] font-mono tracking-wider font-bold animate-pulse text-slate-500">
              ←
            </span>
            <svg
              className="w-7 h-7 text-slate-300 opacity-90 animate-pulse"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Pointing index finger hand cursor icon */}
              <path d="M10 11V5.5a1.5 1.5 0 0 1 3 0V11" />
              <path d="M10 11V9.5a1.5 1.5 0 0 1-3 0V11" />
              <path d="M10 11v1" />
              <path d="M13 11V8.5a1.5 1.5 0 0 1 3 0V11" />
              <path d="M13 11v1" />
              <path d="M16 11a1.5 1.5 0 0 1 3 0v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-4.5a1.5 1.5 0 0 1 3 0V11" />
            </svg>
            <span className="text-[10px] font-mono tracking-wider font-bold animate-pulse text-slate-500">
              →
            </span>
          </div>
          <span className="font-mono text-[9px] font-black tracking-[0.25em] text-slate-400 uppercase">
            DRAG
          </span>
        </div>

        {/* Right side: Retro Sci-Fi "IN MY BRAIN" Stats Panel */}
        <div className="bg-slate-950/95 border border-slate-800 rounded overflow-hidden w-80 pointer-events-auto shadow-[0_0_20px_rgba(37,99,235,0.12)] text-[10px] font-mono">
          <div className="bg-[#2563eb] text-white px-3 py-1.5 font-bold tracking-widest text-[11px] uppercase border-b border-slate-800 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-white animate-ping" />
            <span>IN MY BRAIN</span>
          </div>
          <div className="p-3.5 flex gap-4">
            {/* Left Hemisphere */}
            <div className="flex-1 space-y-2">
              <div className="text-[9px] font-bold text-slate-300 tracking-wider pb-1 border-b border-slate-800/80 uppercase">
                LEFT HEMISPHERE
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-[9px]">TASKS RUNNING</span>
                  <span className="text-[#3b82f6] font-black tabular-nums">36</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-[9px]">TO BE STARTED</span>
                  <span className="text-slate-300 font-bold tabular-nums">5180</span>
                </div>
              </div>
            </div>

            <div className="w-[1px] bg-slate-800/80 shrink-0" />

            {/* Right Hemisphere */}
            <div className="flex-1 space-y-2">
              <div className="text-[9px] font-bold text-slate-300 tracking-wider pb-1 border-b border-slate-800/80 uppercase">
                RIGHT HEMISPHERE
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-[9px]">TASKS RUNNING</span>
                  <span className="text-[#3b82f6] font-black tabular-nums">660</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-[9px]">TO BE STARTED</span>
                  <span className="text-slate-300 font-bold tabular-nums">1065</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ===============================================================================================
   INTERACTIVE SUB-COMPONENTS (TETHERED Draggable GLASSMORPHIC CARDS WITH DIRECT DOM ROTATIONS)
   =============================================================================================== */

// Generic glassmorphic wrapper helper for standard card layout styling
interface CardProps {
  id: string;
  title: string;
  onMouseDown: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}

function GlassCard({ id, title, onMouseDown, children }: CardProps) {
  return (
    <motion.div
      id={`sandbox-card-${id}`}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="absolute top-0 left-0 w-44 bg-zinc-950/90 border border-zinc-800/60 shadow-[0_12px_40px_rgba(0,0,0,0.7)] rounded-xl overflow-hidden pointer-events-auto backdrop-blur-md text-xs font-mono"
    >
      {/* Title Drag Handle - macOS Style */}
      <div
        onMouseDown={onMouseDown}
        className="px-2 py-1 bg-zinc-900/30 border-b border-zinc-800/30 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none group"
      >
        {/* Title */}
        <span className="text-[9px] font-black uppercase text-zinc-300 flex items-center gap-1 truncate tracking-wider">
          <span className="h-1 w-1 rounded-full bg-[#3b82f6] animate-pulse shrink-0" />
          {title}
        </span>

        {/* macOS window dots */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ff5f56]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#ffbd2e]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#27c93f]" />
        </div>
      </div>

      {/* Card Content body */}
      <div className="p-2 text-zinc-300 leading-relaxed max-h-64 overflow-y-auto selection:bg-zinc-800">
        {children}
      </div>
    </motion.div>
  );
}

/**
 * reusable glassmorphic macOS folder style card representing file folders
 */
interface FolderCardProps {
  id: string;
  label: string;
  onMouseDown: (e: React.MouseEvent) => void;
  onClick?: () => void;
}

function FolderCard({ id, label, onMouseDown, onClick }: FolderCardProps) {
  return (
    <motion.div
      id={`sandbox-card-${id}`}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
      transition={{ duration: 0.4 }}
      onMouseDown={onMouseDown}
      onClick={onClick}
      className="absolute top-0 left-0 w-36 h-28 bg-gradient-to-br from-blue-500/70 via-blue-600/65 to-indigo-700/70 border border-blue-400/25 rounded-xl shadow-[0_12px_30px_rgba(37,99,235,0.22)] flex flex-col justify-between p-3 select-none cursor-grab active:cursor-grabbing backdrop-blur-md pointer-events-auto group"
    >
      {/* Folder Tab Shape */}
      <div
        className="absolute -top-2 left-3 w-12 h-2.5 bg-blue-500/70 border-t border-l border-r border-blue-400/25 rounded-t-md"
        style={{ clipPath: "polygon(0 100%, 15% 0, 85% 0, 100 100%)" }}
      />

      {/* Shiny Reflection overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 rounded-xl pointer-events-none" />

      {/* Folder Inner Line/Flap Accent */}
      <div className="absolute bottom-0 left-0 right-0 h-10 bg-white/5 border-t border-white/10 rounded-b-xl" />

      {/* Center Label Text */}
      <div className="flex-1 flex items-center justify-center text-center">
        <span className="text-white font-sans font-extrabold text-[11px] tracking-wide leading-snug drop-shadow-sm group-hover:scale-105 transition-transform duration-300 whitespace-pre-wrap">
          {label}
        </span>
      </div>
    </motion.div>
  );
}

/**
 * 1. BUDGET SPENT CARD (styled to match the photo's budget tracker exactly)
 */
function ChecklistCard({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  return (
    <GlassCard id="checklist" title="ENS" onMouseDown={onMouseDown}>
      <div className="space-y-3">
        <div className="flex justify-end items-baseline text-[9px] font-mono">
          <span className="text-zinc-400 font-sans tracking-wide">LIMIT : $500.00</span>
        </div>

        {/* Custom blocks progress bar */}
        <div className="flex gap-[2px] justify-between text-zinc-100 select-none overflow-hidden">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              className={`text-[8px] leading-none ${i < 15 ? "text-zinc-100" : "text-zinc-800"}`}
            >
              █
            </span>
          ))}
        </div>

        <div className="flex items-center justify-end pt-1">
          <button className="px-3 py-1 bg-white hover:bg-zinc-200 text-black text-[9px] font-extrabold uppercase rounded tracking-widest transition-all cursor-none select-none shrink-0 font-sans shadow-md">
            DETAILS
          </button>
        </div>
      </div>
    </GlassCard>
  );
}

/**
 * 2. LIVE TOKEN COUNTER CARD
 */
function TokensCard({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const [promptTokens, setPromptTokens] = useState(1480451);
  const [completionTokens, setCompletionTokens] = useState(493121);
  const [speed, setSpeed] = useState(58.4);
  const [streaming, setStreaming] = useState(true);

  // Periodic random updates to simulate real-time ML computation
  useEffect(() => {
    if (!streaming) return;
    const interval = setInterval(() => {
      const pInc = Math.floor(Math.random() * 80);
      const cInc = Math.floor(Math.random() * 55);
      setPromptTokens((prev) => prev + pInc);
      setCompletionTokens((prev) => prev + cInc);
      setSpeed((prev) =>
        Math.max(10, Math.min(240, Number((prev + (Math.random() - 0.5) * 15).toFixed(1)))),
      );
    }, 500);
    return () => clearInterval(interval);
  }, [streaming]);

  const toggleStream = () => {
    synth.playBeep(speed > 50 ? 800 : 400, 0.08);
    setStreaming((prev) => !prev);
    postTerminalMessage(`Token stream generation: ${!streaming ? "RESUMED" : "PAUSED"}`, "warning");
  };

  return (
    <GlassCard id="tokens" title="LIVE TOKEN COUNTER" onMouseDown={onMouseDown}>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-zinc-900/60 pb-1.5">
          <span className="text-[10px] text-zinc-500 uppercase">STREAM STATUS</span>
          <button
            onClick={toggleStream}
            className={`px-2 py-0.5 rounded text-[8px] font-bold tracking-widest flex items-center gap-1 transition-all cursor-none ${
              streaming
                ? "bg-emerald-500/10 border border-emerald-500 text-emerald-400"
                : "bg-rose-500/10 border border-rose-500 text-rose-400"
            }`}
          >
            {streaming ? (
              <Pause className="w-2 h-2 fill-current" />
            ) : (
              <Play className="w-2 h-2 fill-current" />
            )}
            {streaming ? "RUNNING" : "PAUSED"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 py-0.5">
          <div className="bg-zinc-900/40 border border-zinc-800/40 rounded p-2 text-center">
            <div className="text-[9px] text-zinc-500 uppercase mb-0.5">Prompt_In</div>
            <div className="text-xs font-bold text-zinc-300 tabular-nums">
              {promptTokens.toLocaleString()}
            </div>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/40 rounded p-2 text-center">
            <div className="text-[9px] text-zinc-500 uppercase mb-0.5">Comp_Out</div>
            <div className="text-xs font-bold text-emerald-400 tabular-nums">
              {completionTokens.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between bg-zinc-900/50 border border-zinc-800/40 rounded p-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] text-zinc-500">THROUGHPUT:</span>
          </div>
          <div className="text-xs font-bold text-zinc-200 tabular-nums">{speed} tokens/s</div>
        </div>
      </div>
    </GlassCard>
  );
}

/**
 * 3. RANKED MODEL LEADERBOARD CARD
 */
function LeaderboardCard({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const models = [
    { rank: "#1", name: "Claude", score: "95.8", color: "text-[#27c93f]" },
    { rank: "#2", name: "Gemini", score: "92.7", color: "text-emerald-400" },
    { rank: "#3", name: "ChatGPT", score: "89.7", color: "text-emerald-500" },
    { rank: "#4", name: "Grok", score: "88.9", color: "text-zinc-400" },
    { rank: "#5", name: "DeepSeek", score: "88.3", color: "text-zinc-500" },
  ];

  return (
    <GlassCard id="leaderboard" title="AI Leaderboard" onMouseDown={onMouseDown}>
      <div className="space-y-1.5">
        {models.map((m) => (
          <div
            key={m.rank}
            className="flex items-center justify-between py-1 px-2 bg-zinc-900/40 border border-zinc-800/40 rounded-lg text-[10px]"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-zinc-500 w-4">{m.rank}</span>
              <span className="font-semibold text-zinc-200">{m.name}</span>
            </div>
            <span className={`font-bold font-mono tabular-nums ${m.color}`}>{m.score}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

/**
 * 4. NEURAL MUSIC CHILL CARD
 */
function MusicCard({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const [playing, setPlaying] = useState(true);

  const togglePlay = () => {
    synth.playBeep(440, 0.12);
    setPlaying(!playing);
    postTerminalMessage(
      `${!playing ? "Playing" : "Paused"} neural wave: "The Future Of Everything In AI"`,
      "system",
    );
  };

  return (
    <GlassCard id="music" title="Now Playing" onMouseDown={onMouseDown}>
      <style>{`
        @keyframes waveBounce {
          0% { transform: scaleY(0.35); }
          100% { transform: scaleY(1.0); }
        }
        .wave-bar-anim {
          transform-origin: bottom;
          animation: waveBounce 0.5s ease-in-out infinite alternate;
        }
      `}</style>
      <div className="flex gap-2 items-center">
        {/* Album Art Cover (matches the blue image in photo) */}
        <div
          onClick={togglePlay}
          className="relative w-[65px] h-[65px] shrink-0 select-none overflow-hidden rounded-lg bg-gradient-to-tr from-[#1e40af] via-[#3b82f6] to-[#60a5fa] p-1.5 text-white shadow-md cursor-none"
        >
          <div className="text-[6px] font-sans font-bold leading-tight uppercase tracking-wider">
            The Future Of Everything In AI
          </div>

          {/* Centered Play Button Circle */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 rounded-full bg-white/95 flex items-center justify-center shadow-md">
              {playing ? (
                <Pause className="w-2 h-2 text-[#1e40af] fill-current" />
              ) : (
                <Play className="w-2 h-2 text-[#1e40af] fill-current ml-0.5" />
              )}
            </div>
          </div>

          <div className="text-[6px] font-sans font-black tracking-widest uppercase text-white/90 absolute bottom-1 left-1.5">
            Sam Altman
          </div>
        </div>

        {/* Track Detail / Waveform */}
        <div className="flex-1 min-w-0 flex flex-col justify-between h-[65px]">
          <div>
            <div className="text-[10px] font-bold text-zinc-100 truncate leading-snug">
              The Future Of Everything In AI
            </div>
            <div className="text-[8px] text-zinc-400 truncate leading-none mt-0.5">Sam Altman</div>
          </div>

          {/* Custom Animated Waveform matching image */}
          <div className="flex items-end gap-[1px] h-4 my-1 overflow-hidden">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="wave-bar-anim w-[1.5px] bg-zinc-300 rounded-full"
                style={{
                  height: `${14 - (i % 3) * 3}px`,
                  animationDelay: `${i * 0.04}s`,
                  animationPlayState: playing ? "running" : "paused",
                }}
              />
            ))}
          </div>

          <div className="text-[7px] italic text-zinc-500 truncate leading-none">
            "the future of AI is..."
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/**
 * 5. COGNITIVE SHELL TERMINAL CARD
 */
interface TerminalLog {
  text: string;
  type: "input" | "system" | "success" | "warning";
}

function TerminalCard({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const [logs, setLogs] = useState<TerminalLog[]>([
    { text: "> Spinning up a startup idea", type: "success" },
    { text: "generating MVP scaffolding...", type: "success" },
    { text: "writing 142 files", type: "success" },
    { text: "deploying to production...", type: "success" },
    { text: "✓ launch successful - 0 humans involved", type: "success" },
    { text: "$ _", type: "success" },
    { text: "$ ./boot-agent --autonomous", type: "success" },
  ]);
  const [input, setInput] = useState("");
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  // Subscribe to external card signals to output logs
  useEffect(() => {
    const handleMessage = (e: Event) => {
      const customEvent = e as CustomEvent<{
        text: string;
        type: "input" | "system" | "success" | "warning";
      }>;
      if (customEvent.detail) {
        setLogs((prev) => [
          ...prev,
          { text: customEvent.detail.text, type: customEvent.detail.type },
        ]);
      }
    };
    window.addEventListener("terminal-log", handleMessage);
    return () => window.removeEventListener("terminal-log", handleMessage);
  }, []);

  // Auto-scroll terminal to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const executeCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;

    synth.playTick();
    const nextLogs = [...logs, { text: `$ ${input}`, type: "input" as const }];
    setLogs(nextLogs);
    setInput("");

    const parts = cmd.split(" ");
    const primary = parts[0];

    switch (primary) {
      case "help":
        setLogs([
          ...nextLogs,
          { text: "Mindset Shell Commands database loaded:", type: "system" },
          { text: "  neofetch      Display specifications of Anwesh's mind", type: "system" },
          {
            text: "  stats         Check hardware sensors and pipeline diagnostics",
            type: "system",
          },
          {
            text: "  matrix        Initiate digital code waterfall inside console",
            type: "system",
          },
          { text: "  clear         Wipe shell logs output buffer", type: "system" },
        ]);
        break;
      case "neofetch":
        setLogs([
          ...nextLogs,
          { text: "ANWESH KUMAR S V @ CS-DSCE-BENGALURU", type: "success" },
          { text: "-------------------------------------", type: "success" },
          { text: "OS: B.Tech CSE Student Intellect v3.5", type: "system" },
          { text: "CGPA: 9 / 10 (Dayananda Sagar College)", type: "system" },
          { text: "ROUTINE: Python, PyTorch, SQL, Pandas, Coffee", type: "system" },
          { text: "UPTIME: 457 hours non-stop compilation", type: "system" },
        ]);
        break;
      case "stats":
        setLogs([
          ...nextLogs,
          { text: "--- HARDWARE METRIC REPORT ---", type: "system" },
          { text: "Core Temperature: 42.1 °C (Stable)", type: "success" },
          { text: "Neural Concurrency: 8 hyperthreads active", type: "success" },
          { text: "Model compiling: MIMIC-IV vital predictions", type: "success" },
        ]);
        break;
      case "matrix":
        setLogs([
          ...nextLogs,
          { text: "10110100101101111010001010110010", type: "success" },
          { text: "01000101110101101001011010110100", type: "success" },
          { text: "11101001011001001010001011010110", type: "success" },
          { text: "MATRIX CODE DOWNFLOW DISENGAGED (tty0)", type: "warning" },
        ]);
        break;
      case "clear":
        setLogs([{ text: "Terminal buffers wiped. Shell ready.", type: "system" }]);
        break;
      default:
        setLogs([
          ...nextLogs,
          {
            text: `Command not found: '${primary}'. Type 'help' to review available commands.`,
            type: "warning",
          },
        ]);
    }
  };

  return (
    <GlassCard id="terminal" title="agent - zsh" onMouseDown={onMouseDown}>
      <div className="h-52 flex flex-col justify-between font-mono text-[10px] leading-relaxed">
        {/* Logs */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 pb-2">
          {logs.map((log, idx) => {
            let colorClass = "text-slate-400";
            if (log.type === "input") colorClass = "text-blue-400 font-bold";
            if (log.type === "success") colorClass = "text-emerald-400 font-medium";
            if (log.type === "warning") colorClass = "text-amber-500";
            return (
              <div key={idx} className={`${colorClass} whitespace-pre-wrap select-text`}>
                {log.text}
              </div>
            );
          })}
          <div ref={terminalEndRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={executeCommand}
          className="flex items-center gap-1.5 border-t border-slate-900/60 pt-2 bg-slate-950/20"
        >
          <span className="text-emerald-500 shrink-0 select-none">guest@cortex:~$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type command..."
            className="flex-1 bg-transparent border-none outline-none text-slate-200 select-text cursor-text placeholder-slate-700 text-[10px]"
          />
          <CornerDownLeft className="w-3 h-3 text-slate-600 animate-pulse shrink-0" />
        </form>
      </div>
    </GlassCard>
  );
}

// Global helper to post diagnostic messages to terminal console
function postTerminalMessage(text: string, type: "input" | "system" | "success" | "warning") {
  const event = new CustomEvent("terminal-log", { detail: { text, type } });
  window.dispatchEvent(event);
}

// Helper to render lucide icons dynamically by string name
function IconComponent({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case "Github":
      return <Github className={className} />;
    case "Linkedin":
      return <Linkedin className={className} />;
    case "Mail":
      return <Mail className={className} />;
    case "Phone":
      return <Phone className={className} />;
    case "FileText":
      return <FileText className={className} />;
    default:
      return <Brain className={className} />;
  }
}

/**
 * 6. COGNITIVE PORTFOLIO LINKS CARD
 */
function LinksCard({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const links = [
    {
      name: "GitHub",
      val: "github.com/anweshkumarsv",
      url: "https://github.com/anweshkumarsv",
      icon: "Github",
      color: "text-[#22c55e]",
    },
    {
      name: "LinkedIn",
      val: "linkedin.com/in/anwesh-kumar-sv",
      url: "https://www.linkedin.com/in/anwesh-kumar-sv",
      icon: "Linkedin",
      color: "text-[#6366f1]",
    },
    {
      name: "Resume",
      val: "View / Download PDF",
      url: "/Resume_Anwesh_Kumar_S_V.pdf",
      icon: "FileText",
      color: "text-[#ef4444]",
    },
    {
      name: "Email",
      val: "anweshkumarsv@gmail.com",
      url: "mailto:anweshkumarsv@gmail.com",
      icon: "Mail",
      color: "text-[#3b82f6]",
    },
    {
      name: "Phone",
      val: "+91 89700 32228",
      url: "tel:+918970032228",
      icon: "Phone",
      color: "text-[#f59e0b]",
    },
    {
      name: "Location",
      val: "Bengaluru, IN",
      url: "#",
      icon: "Brain",
      color: "text-[#14b8a6]",
    },
  ];

  return (
    <GlassCard id="links" title="COGNITIVE LINKS" onMouseDown={onMouseDown}>
      <div className="space-y-2.5">
        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">
          Direct neural routing endpoints:
        </p>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {links.map((link) => (
            <div
              key={link.name}
              className="flex items-center justify-between p-2 rounded bg-slate-950/40 border border-slate-900/60 hover:border-slate-800 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`${link.color} shrink-0`}>
                  <IconComponent name={link.icon} className="w-3.5 h-3.5" />
                </span>
                <span className="font-bold text-slate-400 text-[10px] uppercase shrink-0">
                  {link.name}:
                </span>
                {link.url !== "#" ? (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      synth.playBeep(800, 0.05);
                      postTerminalMessage(
                        `Routing neural pathway to ${link.name}: ${link.val}`,
                        "success",
                      );
                    }}
                    className="text-[11px] text-slate-200 hover:text-white truncate link-underline font-medium"
                    title={link.val}
                  >
                    {link.val}
                  </a>
                ) : (
                  <span
                    className="text-[11px] text-slate-300 truncate font-medium"
                    title={link.val}
                  >
                    {link.val}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}
