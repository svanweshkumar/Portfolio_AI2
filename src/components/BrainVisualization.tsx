import { useEffect, useRef, useState } from "react";
import { synth } from "@/lib/synth";

interface Point3D {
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
}

interface ProjectedPoint {
  screenX: number;
  screenY: number;
  depth: number;
  char: string;
  color: string;
  shell: number;
  type?: string;
  scale?: number;
}

interface BrainVisualizationProps {
  className?: string;
  pointCount?: number;
  onRotate?: () => void;
}

export function BrainVisualization({
  className = "",
  pointCount = 1400,
  onRotate,
}: BrainVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const rotation = useRef({ x: 0.4, y: 0.6 }); // pitch, yaw
  const velocity = useRef({ x: 0, y: 0.003 }); // pitch, yaw velocities
  const lastInteractionTime = useRef(Date.now());
  const [isHovered, setIsHovered] = useState(false);

  // 3D coordinates points store
  const brainPoints = useRef<Point3D[]>([]);
  const connections = useRef<[number, number][]>([]);

  // Generate the 3D biological brain-shaped point cloud
  useEffect(() => {
    const pts: Point3D[] = [];
    const shell = 2; // single outer level

    // Divide pointCount proportionally across lobes
    const cerebrumCount = Math.floor(pointCount * 0.65);
    const cerebellumCount = Math.floor(pointCount * 0.2);
    const brainstemCount = pointCount - cerebrumCount - cerebellumCount;

    // 1. CEREBRUM (Left and Right Hemispheres)
    const rx = 80;
    const ry = 70;
    const rz = 100;

    for (let i = 0; i < cerebrumCount; i++) {
      const isLeft = i % 2 === 0;

      // Fibonacci spiral distribution over a sphere
      const phi = Math.acos(1 - (2 * (i + 0.5)) / cerebrumCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      const cosTheta = Math.cos(theta);
      const sinTheta = Math.sin(theta);

      // Base coordinates
      let x = rx * sinPhi * sinTheta;
      let y = ry * cosPhi + 12; // slightly shifted up
      let z = rz * sinPhi * cosTheta;

      // Deep sagittal cleft separation
      const gap = 5.0;
      if (x > 0) {
        x += gap;
      } else {
        x -= gap;
      }

      // Wavy gyri & sulci convolutions
      const nx0 = x / rx;
      const ny0 = (y - 12) / ry;
      const nz0 = z / rz;

      const g1 = Math.sin(nx0 * 7.5 + ny0 * 4.0) * Math.cos(nz0 * 7.5 + nx0 * 3.0);
      const g2 = Math.cos(ny0 * 7.5 + nz0 * 4.0) * Math.sin(nx0 * 7.5 + ny0 * 3.0);
      const waveVal = (g1 + g2) * 0.5;

      const scale = 1.0 + 0.11 * waveVal;
      x *= scale;
      y = (y - 12) * scale + 12;
      z *= scale;

      const len = Math.hypot(x, y - 12, z);
      const nx = len > 0 ? x / len : 0;
      const ny = len > 0 ? (y - 12) / len : 0;
      const nz = len > 0 ? z / len : 1;

      const char = Math.random() > 0.5 ? "1" : "0";
      const color = isLeft ? "#4fc3ff" : "#fda4af";
      const type = isLeft ? "left_cerebrum" : "right_cerebrum";

      pts.push({ x, y, z, nx, ny, nz, char, color, shell, type });
    }

    // 2. CEREBELLUM
    const crx = 48;
    const cry = 28;
    const crz = 32;

    for (let j = 0; j < cerebellumCount; j++) {
      const phi = Math.acos(1 - (2 * (j + 0.5)) / cerebellumCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * j;

      let x = crx * Math.sin(phi) * Math.sin(theta);
      let y = cry * Math.cos(phi) - 36;
      const z = crz * Math.sin(phi) * Math.cos(theta) - 48;

      if (x > 0) {
        x += 3.0;
      } else {
        x -= 3.0;
      }

      const fold = Math.sin(y * 0.25) * 2.0;
      y += fold;

      const len = Math.hypot(x, y + 36, z + 48);
      const nx = len > 0 ? x / len : 0;
      const ny = len > 0 ? (y + 36) / len : 0;
      const nz = len > 0 ? (z + 48) / len : -1;

      const char = ["~", "≀", "=", "-"][Math.floor(Math.random() * 4)];
      const color = "#c084fc";
      const type = "cerebellum";

      pts.push({ x, y, z, nx, ny, nz, char, color, shell, type });
    }

    // 3. BRAINSTEM
    for (let k = 0; k < brainstemCount; k++) {
      const h = k / brainstemCount;
      const y = -22 - 64 * h;
      const theta = (k * 137.5 * Math.PI) / 180;
      const r = 18 * (1.0 - 0.22 * h);

      const x = r * Math.sin(theta);
      const z = r * Math.cos(theta) - 20;

      const len = Math.hypot(x, y + 22, z + 20);
      const nx = len > 0 ? x / len : 0;
      const ny = -1.0;
      const nz = len > 0 ? (z + 20) / len : 0;

      const char = "|";
      const color = "#10b981";
      const type = "brainstem";

      pts.push({ x, y, z, nx, ny, nz, char, color, shell, type });
    }

    brainPoints.current = pts;

    // Precalculate 3D connections for wireframe plexus
    const conn: [number, number][] = [];
    const threshold = 16.5; // distance threshold for nice plexus density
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
  }, [pointCount]);

  // Handle Resize of canvas viewport
  useEffect(() => {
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
  }, []);

  // Frame tick loop
  useEffect(() => {
    let animId: number;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(renderFrame);
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Spin inertia physics calculations
      if (!isDragging.current) {
        const idleTime = Date.now() - lastInteractionTime.current;
        if (idleTime > 3000) {
          // Slowly rotate automatically when user is idle
          velocity.current.y = 0.0018;
          velocity.current.x = 0.00015;
        } else {
          // Ease rotation to a stop with friction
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

      // Project 3D points to 2D screen coordinate space
      const projected: ProjectedPoint[] = brainPoints.current.map((pt) => {
        // Yaw (Y axis rotation)
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.z * cosY + pt.x * sinY;

        // Pitch (X axis rotation)
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + pt.y * sinX;

        // Perspective scaling factor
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

        // Real-time custom shading based on the biological brain lobe
        const type = pt.type || "left_cerebrum";
        let shadedColor = pt.color;

        if (type === "left_cerebrum") {
          // Electric Blue for Left hemisphere (Analytical)
          if (dot > 0.55) {
            shadedColor = "#38bdf8";
          } else if (dot > 0.15) {
            shadedColor = "#0ea5e9";
          } else if (dot > -0.2) {
            shadedColor = "#0284c7";
          } else if (dot > -0.6) {
            shadedColor = "#0369a1";
          } else {
            shadedColor = "#1e3a8a";
          }
        } else if (type === "right_cerebrum") {
          // Vibrant Coral/Pink for Right hemisphere (Creative)
          if (dot > 0.55) {
            shadedColor = "#fda4af";
          } else if (dot > 0.15) {
            shadedColor = "#f43f5e";
          } else if (dot > -0.2) {
            shadedColor = "#e11d48";
          } else if (dot > -0.6) {
            shadedColor = "#be123c";
          } else {
            shadedColor = "#881337";
          }
        } else if (type === "cerebellum") {
          // Creative Violet/Purple for Cerebellum
          if (dot > 0.55) {
            shadedColor = "#c084fc";
          } else if (dot > 0.15) {
            shadedColor = "#a855f7";
          } else if (dot > -0.2) {
            shadedColor = "#8b5cf6";
          } else if (dot > -0.6) {
            shadedColor = "#6d28d9";
          } else {
            shadedColor = "#4c1d95";
          }
        } else if (type === "brainstem") {
          // Tech Emerald/Teal for Brainstem
          if (dot > 0.55) {
            shadedColor = "#34d399";
          } else if (dot > 0.15) {
            shadedColor = "#10b981";
          } else if (dot > -0.2) {
            shadedColor = "#059669";
          } else if (dot > -0.6) {
            shadedColor = "#047857";
          } else {
            shadedColor = "#064e3b";
          }
        }

        return {
          screenX,
          screenY,
          depth: z2,
          char: pt.char,
          color: shadedColor,
          shell: pt.shell,
          type: pt.type,
          scale,
        };
      });

      // Keep a sorted version for Painter's Algorithm drawing of particles
      const sortedProjected = [...projected].sort((a, b) => b.depth - a.depth);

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
        const maxDist = 55; // maximum screen-space connection distance to avoid weird long tethers
        if (dist < maxDist) {
          const distAlpha = 1.0 - dist / maxDist;
          const depthAlpha = Math.max(0.01, 1.0 - (p1.depth + p2.depth + 100) / 320);
          const alpha = distAlpha * depthAlpha * 0.28; // high-quality alpha blend

          ctx.beginPath();
          ctx.moveTo(p1.screenX, p1.screenY);
          ctx.lineTo(p2.screenX, p2.screenY);

          // Hex string blending with alpha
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

      animId = requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => cancelAnimationFrame(animId);
  }, []);

  // Drag interaction events
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
    lastInteractionTime.current = Date.now();
    synth.playTick();
    if (onRotate) onRotate();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    rotation.current.y += deltaX * 0.005;
    rotation.current.x += deltaY * 0.005;

    // Capture rotational momentum/velocities
    velocity.current.y = deltaX * 0.004;
    velocity.current.x = deltaY * 0.004;

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
    lastInteractionTime.current = Date.now();
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        handleMouseUp();
      }}
      className={`relative overflow-hidden w-full h-full select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className={`w-full h-full block cursor-grab active:cursor-grabbing transition-transform duration-300 ${
          isHovered ? "scale-[1.01]" : ""
        }`}
      />
    </div>
  );
}
