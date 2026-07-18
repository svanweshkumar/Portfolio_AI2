const items = [
  "UNLIMITED TOKENS",
  "ANY MODEL",
  "ANY TOOL",
  "NO HIERARCHY",
  "SHIP FAST",
  "PYTORCH OBSESSED",
  "AGENTIC LOOPS",
  "DEEP LEARNING",
  "BENGALURU BASED",
];

export function Marquee() {
  return (
    <div className="border-y hairline py-5 md:py-6 bg-canvas overflow-hidden">
      <div className="flex w-max animate-marquee gap-12 text-sm md:text-md font-mono uppercase whitespace-nowrap tracking-widest text-foreground select-none">
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <span key={i} className="flex items-center gap-12 font-bold">
            <span className="text-accent">/</span>
            <span className="text-foreground">{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
