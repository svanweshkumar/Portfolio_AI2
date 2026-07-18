import { useEffect, useRef, useState } from "react";

const PADDLE_H = 60;
const PADDLE_W = 8;
const BALL_SIZE = 8;
const CANVAS_W = 500;
const CANVAS_H = 200;
const PADDLE_SPEED = 4;
const BALL_INIT_SPEED = 3;

interface GameState {
  ball: { x: number; y: number; vx: number; vy: number };
  p1: { y: number };
  p2: { y: number };
  score: [number, number];
  running: boolean;
}

function initGame(): GameState {
  return {
    ball: {
      x: CANVAS_W / 2,
      y: CANVAS_H / 2,
      vx: BALL_INIT_SPEED * (Math.random() > 0.5 ? 1 : -1),
      vy: BALL_INIT_SPEED * (Math.random() > 0.5 ? 0.8 : -0.8),
    },
    p1: { y: CANVAS_H / 2 - PADDLE_H / 2 },
    p2: { y: CANVAS_H / 2 - PADDLE_H / 2 },
    score: [0, 0],
    running: false,
  };
}

export function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(initGame());
  const keysRef = useRef<Set<string>>(new Set());
  const animRef = useRef<number>(0);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [started, setStarted] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keysRef.current.add(e.key);
    const offKey = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", offKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", offKey);
    };
  }, []);

  const resetBall = (state: GameState, scorer: 0 | 1) => {
    state.score[scorer]++;
    if (state.score[scorer] >= 5) {
      state.running = false;
      setWinner(scorer === 0 ? "YOU WIN!" : "AI WINS!");
    }
    state.ball = {
      x: CANVAS_W / 2,
      y: CANVAS_H / 2,
      vx: BALL_INIT_SPEED * (scorer === 0 ? 1 : -1),
      vy: BALL_INIT_SPEED * (Math.random() > 0.5 ? 0.8 : -0.8),
    };
    setScore([...state.score] as [number, number]);
  };

  const startGame = () => {
    const fresh = initGame();
    fresh.running = true;
    stateRef.current = fresh;
    setScore([0, 0]);
    setWinner(null);
    setStarted(true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const loop = () => {
      const s = stateRef.current;
      if (!s.running) return;

      // Player 1 controls (W/S or ArrowUp/ArrowDown)
      if (keysRef.current.has("w") || keysRef.current.has("W") || keysRef.current.has("ArrowUp")) {
        s.p1.y = Math.max(0, s.p1.y - PADDLE_SPEED);
      }
      if (
        keysRef.current.has("s") ||
        keysRef.current.has("S") ||
        keysRef.current.has("ArrowDown")
      ) {
        s.p1.y = Math.min(CANVAS_H - PADDLE_H, s.p1.y + PADDLE_SPEED);
      }

      // Simple AI for player 2
      const aiCenter = s.p2.y + PADDLE_H / 2;
      if (aiCenter < s.ball.y - 5)
        s.p2.y = Math.min(CANVAS_H - PADDLE_H, s.p2.y + PADDLE_SPEED * 0.85);
      if (aiCenter > s.ball.y + 5) s.p2.y = Math.max(0, s.p2.y - PADDLE_SPEED * 0.85);

      // Move ball
      s.ball.x += s.ball.vx;
      s.ball.y += s.ball.vy;

      // Top/bottom bounce
      if (s.ball.y <= 0 || s.ball.y >= CANVAS_H - BALL_SIZE) s.ball.vy *= -1;

      // Left paddle collision
      if (
        s.ball.x <= PADDLE_W + 6 &&
        s.ball.y + BALL_SIZE >= s.p1.y &&
        s.ball.y <= s.p1.y + PADDLE_H
      ) {
        s.ball.vx = Math.abs(s.ball.vx) * 1.05;
        const hitPos = (s.ball.y + BALL_SIZE / 2 - s.p1.y) / PADDLE_H - 0.5;
        s.ball.vy = hitPos * 6;
      }

      // Right paddle collision
      if (
        s.ball.x >= CANVAS_W - PADDLE_W - 6 - BALL_SIZE &&
        s.ball.y + BALL_SIZE >= s.p2.y &&
        s.ball.y <= s.p2.y + PADDLE_H
      ) {
        s.ball.vx = -Math.abs(s.ball.vx) * 1.05;
        const hitPos = (s.ball.y + BALL_SIZE / 2 - s.p2.y) / PADDLE_H - 0.5;
        s.ball.vy = hitPos * 6;
      }

      // Clamp ball speed
      const speed = Math.sqrt(s.ball.vx ** 2 + s.ball.vy ** 2);
      if (speed > 10) {
        s.ball.vx = (s.ball.vx / speed) * 10;
        s.ball.vy = (s.ball.vy / speed) * 10;
      }

      // Score
      if (s.ball.x < 0) resetBall(s, 1);
      if (s.ball.x > CANVAS_W) resetBall(s, 0);

      // Draw
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Dashed center line
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2, 0);
      ctx.lineTo(CANVAS_W / 2, CANVAS_H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Paddles
      ctx.fillStyle = "#2563eb";
      ctx.shadowColor = "#2563eb";
      ctx.shadowBlur = 6;
      ctx.fillRect(6, s.p1.y, PADDLE_W, PADDLE_H);
      ctx.fillRect(CANVAS_W - PADDLE_W - 6, s.p2.y, PADDLE_W, PADDLE_H);

      // Ball
      ctx.fillStyle = "#0f172a";
      ctx.shadowColor = "#2563eb";
      ctx.shadowBlur = 10;
      ctx.fillRect(s.ball.x, s.ball.y, BALL_SIZE, BALL_SIZE);
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(loop);
    };

    cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  // Draw idle state
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || started) return;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W / 2, 0);
    ctx.lineTo(CANVAS_W / 2, CANVAS_H);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(37, 99, 235, 0.18)";
    ctx.fillRect(6, CANVAS_H / 2 - PADDLE_H / 2, PADDLE_W, PADDLE_H);
    ctx.fillRect(CANVAS_W - PADDLE_W - 6, CANVAS_H / 2 - PADDLE_H / 2, PADDLE_W, PADDLE_H);
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.fillRect(CANVAS_W / 2 - BALL_SIZE / 2, CANVAS_H / 2 - BALL_SIZE / 2, BALL_SIZE, BALL_SIZE);
  }, [started]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-4">
        <span>
          YOU <span className="text-accent tabular-nums font-bold">{score[0]}</span>
        </span>
        <span className="text-border">—</span>
        <span>
          <span className="text-accent tabular-nums font-bold">{score[1]}</span> AI
        </span>
        <span className="text-border">·</span>
        <span className="text-muted-foreground/50">first to 5</span>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="rounded border border-border/40 block"
          style={{ maxWidth: "100%", aspectRatio: `${CANVAS_W}/${CANVAS_H}` }}
        />
        {(!started || winner) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 rounded backdrop-blur-sm">
            {winner && (
              <span className="font-mono text-lg font-bold text-accent tracking-widest">
                {winner}
              </span>
            )}
            <button
              onClick={startGame}
              className="px-5 py-2 rounded-full bg-accent text-accent-foreground font-mono text-xs uppercase tracking-widest font-bold hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              {winner ? "Play Again" : "Start Game"}
            </button>
            {!winner && (
              <span className="text-[10px] font-mono text-muted-foreground/60 tracking-wider">
                W/S or ↑↓ to move · First to 5 wins
              </span>
            )}
          </div>
        )}
      </div>

      <p className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-wider">
        W / S or ↑ ↓ to control · vs AI
      </p>
    </div>
  );
}
