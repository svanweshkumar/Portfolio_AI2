import { PongGame } from "./PongGame";

export function Footer() {
  return (
    <footer className="border-t hairline px-8 md:px-14 py-10">
      <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10">
        {/* PONG GAME */}
        <div className="w-full md:max-w-lg">
          <h2 className="font-display text-2xl md:text-3xl mb-4">
            Let's build something together.
          </h2>
          <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground mb-4 select-none">
            <span className="text-accent">[ </span>footer.easter_egg
            <span className="text-accent"> ]</span>
          </div>
          <PongGame />
        </div>

        {/* CREDITS */}
        <div className="flex flex-col gap-3 text-[10px] uppercase tracking-[0.25em] text-foreground/40 font-mono shrink-0 self-end pb-1">
          <span>© 2026 Anwesh Kumar S V</span>
          <span>Bengaluru, IN</span>
          <a
            href="mailto:anweshkumarsv@gmail.com"
            className="hover:text-accent transition-colors duration-300 cursor-none"
          >
            anweshkumarsv@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
