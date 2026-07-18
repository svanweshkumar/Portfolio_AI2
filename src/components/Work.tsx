import { motion, useScroll, useTransform, useInView } from "motion/react";
import { useRef, useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ScrambleText } from "./ScrambleText";
import githubIcon from "../assets/github.png";
import customerBehaviorPowerBI from "../assets/customer_behavior_powerbi.png";
import customerBehaviorDashboard from "../assets/customer_behavior_dashboard.png";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Code2,
  Calendar,
  Layers,
  Database,
  LineChart,
  Brain,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Flame,
  Award,
} from "lucide-react";
import { synth } from "@/lib/synth";

const accents = ["accent-coral", "accent", "accent-citrus", "accent-moss", "accent-violet"];

interface Project {
  n: string;
  title: string;
  desc: string;
  year: string;
  tag: string;
  detailedDesc: string;
  tools: string[];
  image?: string;
  images?: { label: string; src: string }[];
  github?: string;
}

const selectedProjects: Project[] = [
  {
    n: "01",
    title: "MedImputeX",
    desc: "Medical Time-Series Data Imputation",
    year: "2026",
    tag: "ML Research",
    detailedDesc:
      "Tackled the real-world problem of missing data in Electronic Health Records using the MIMIC-IV dataset from PhysioNet. Implemented and benchmarked three state-of-the-art models — BRITS (Bidirectional RNN), SAITS (Self-Attention), and GAIN (GAN-based) — each trained independently on medical time-series data. Designed a Fusion Network that learns optimal weights to combine all three models, outperforming every individual baseline on MAE and RMSE.",
    tools: [
      "Python",
      "PyTorch/TensorFlow",
      "MIMIC-IV (PhysioNet)",
      "NumPy",
      "Pandas",
      "Scikit-learn",
    ],
  },
  {
    n: "02",
    title: "Customer Shopping Behavior Analysis",
    desc: "Transactional customer analytics & interactive Power BI dashboards",
    year: "2026",
    tag: "Data Analytics",
    detailedDesc:
      "Leveraged Python & Pandas to preprocess transaction records and perform cohort and demographic segmentation. Integrated PostgreSQL with 10 business queries to extract key sales, loyalty patterns, and product trends. Developed interactive Power BI dashboards highlighting customer subscription status, shipping modes, and spending distributions to support data-driven strategy.",
    tools: ["Python", "Pandas", "PostgreSQL", "Power BI", "SQL"],
    images: [
      { label: "Power BI Overview", src: customerBehaviorPowerBI },
      { label: "Detailed Analysis", src: customerBehaviorDashboard },
    ],
    github: "https://github.com/svanweshkumar/customer_behavior_analysis",
  },
  {
    n: "03",
    title: "College Result Analysis & Visualization",
    desc: "SEE scores & attendance analytics dashboards",
    year: "2025",
    tag: "Data Viz",
    detailedDesc:
      "Analyzed semester-wise student performance by integrating SEE scores and attendance records across departments to surface actionable academic insights. Cleaned and preprocessed raw institutional data to uncover patterns like attendance–performance correlations and subject-wise failure rates. Delivered interactive dashboards to faculty stakeholders to support data-driven academic decision-making.",
    tools: ["Python", "Pandas", "Microsoft Excel", "Tableau"],
  },
  {
    n: "04",
    title: "Real Estate Price Prediction",
    desc: "Full-stack price prediction model & Flask API",
    year: "2024",
    tag: "ML / Web",
    detailedDesc:
      "Built a full-stack web application that predicts residential property prices in Bengaluru based on area, BHK configuration, bathrooms, and location. Applied feature engineering, outlier removal, and dimensionality reduction on the housing dataset, achieving strong accuracy with Linear Regression. Deployed as a Flask REST API with a live interactive frontend for real-time price predictions.",
    tools: ["Python", "Pandas", "Scikit-learn", "Flask", "HTML", "CSS", "JavaScript"],
  },
];

const sideProjects = [
  {
    n: "01",
    title: "Advanterra",
    desc: "Web presence for a Bengaluru-based construction company",
    year: "2025",
    tag: "Freelance",
    href: "https://advanterra.in",
  },
  {
    n: "02",
    title: "Dhanvith Fincare",
    desc: "Brand site for a financial advisory LLP",
    year: "2025",
    tag: "Freelance",
    href: "https://dhanvithfincare.com",
  },
];

// High-polish custom project themes with clean neutral styling and elegant accents
const projectThemes = [
  {
    border: "hover:border-rose-500/30",
    textAccent: "text-rose-400",
    bgAccent: "bg-rose-950/20",
    icon: <Brain className="w-4 h-4 text-rose-400" />,
    badgeBorder: "border-rose-500/10",
    solidTitle: "text-slate-100 group-hover:text-rose-400",
  },
  {
    border: "hover:border-emerald-500/30",
    textAccent: "text-emerald-400",
    bgAccent: "bg-emerald-950/20",
    icon: <Database className="w-4 h-4 text-emerald-400" />,
    badgeBorder: "border-emerald-500/10",
    solidTitle: "text-slate-100 group-hover:text-emerald-400",
  },
  {
    border: "hover:border-blue-500/30",
    textAccent: "text-blue-400",
    bgAccent: "bg-blue-950/20",
    icon: <LineChart className="w-4 h-4 text-blue-400" />,
    badgeBorder: "border-blue-500/10",
    solidTitle: "text-slate-100 group-hover:text-blue-400",
  },
  {
    border: "hover:border-violet-500/30",
    textAccent: "text-violet-400",
    bgAccent: "bg-violet-950/20",
    icon: <Layers className="w-4 h-4 text-violet-400" />,
    badgeBorder: "border-violet-500/10",
    solidTitle: "text-slate-100 group-hover:text-violet-400",
  },
];

export function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const sideContainerRef = useRef<HTMLDivElement>(null);
  const [activeImageIndices, setActiveImageIndices] = useState<Record<string, number>>({});

  const getActiveImageIndex = (projectId: string) => activeImageIndices[projectId] || 0;
  const setActiveImageIndex = (projectId: string, index: number) => {
    setActiveImageIndices((prev) => ({ ...prev, [projectId]: index }));
  };

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const labelX = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const labelX2 = useTransform(scrollYProgress, [0, 1], [30, -30]);

  const isMobile = useIsMobile();
  const headerX = isMobile ? 0 : labelX;
  const headerX2 = isMobile ? 0 : labelX2;

  return (
    <section
      id="work"
      ref={ref}
      className="px-6 md:px-14 py-24 md:py-32 border-t hairline overflow-hidden bg-slate-950/25 relative"
    >
      {/* Decorative background grid node */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.02),transparent_40%)] pointer-events-none" />

      {/* STAT CHIPS */}
      <StatChips />

      {/* SECTION 1: SELECTED WORK */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between select-none">
        <motion.div style={{ x: headerX }} className="flex items-center gap-4">
          <h2 className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
            <span className="text-accent-coral font-bold">[</span>
            <ScrambleText text="Selected Work" />
            <span className="text-accent-coral font-bold">]</span>
          </h2>
          <span className="text-[9px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-muted-foreground font-mono">
            FEATURED PROJECTS
          </span>
        </motion.div>

        {/* GitHub link */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <a
            href="https://github.com/anweshkumarsv"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.25em] font-display font-black text-accent hover:text-accent-coral pb-0.5 border-b border-accent/25 hover:border-accent-coral/50 transition-all duration-300 pointer-events-auto cursor-none select-none hover:scale-102 active:scale-95 group"
            title="View all projects on GitHub"
          >
            <svg
              className="w-3.5 h-3.5 text-accent group-hover:text-accent-coral transition-colors duration-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
            <span>view all</span>
          </a>
        </div>
      </div>

      {/* SELECTED WORK GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
        {selectedProjects.map((p, i) => {
          const theme = projectThemes[i % projectThemes.length];
          const projectImages = p.images || (p.image ? [{ label: "Preview", src: p.image }] : []);
          const hasImages = projectImages.length > 0;

          return (
            <motion.div
              key={p.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative flex"
            >
              <div
                className={`w-full bg-slate-900/35 hover:bg-slate-900/55 backdrop-blur-sm border border-slate-800/80 hover:border-slate-700/80 rounded-2xl p-6 md:p-8 relative overflow-hidden flex flex-col justify-between shadow-xl transition-all duration-300`}
              >
                <div>
                  {/* CARD HEADER */}
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-800/40">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono text-slate-500 font-bold">{p.n}.</span>
                      <span
                        className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${theme.badgeBorder} ${theme.bgAccent} ${theme.textAccent}`}
                      >
                        {p.tag}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[9px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-600" />
                      <span>{p.year}</span>
                    </div>
                  </div>

                  {/* TITLE & DESCRIPTION */}
                  <div className="space-y-3 mb-6">
                    <h3
                      className={`font-display text-xl md:text-2xl font-bold tracking-tight transition-colors duration-300 ${theme.solidTitle}`}
                    >
                      {p.title}
                    </h3>
                    <p className="text-slate-400 text-xs md:text-[13px] leading-relaxed text-justify">
                      {p.detailedDesc}
                    </p>
                  </div>

                  {/* DETAILED PROJECT INFO / PREVIEWS */}
                  {i === 0 && (
                    <div className="my-5 rounded-xl overflow-hidden border border-slate-900/60 bg-slate-950/40 p-4 min-h-[140px]">
                      <div className="flex items-center justify-between text-[8px] text-slate-500 uppercase font-mono tracking-wider mb-2.5">
                        <span>Model Benchmarks (MAE / RMSE)</span>
                        <span className="text-rose-400 font-bold">PhysioNet MIMIC-IV</span>
                      </div>
                      <div className="space-y-1.5 font-mono text-[9px]">
                        <div className="flex items-center justify-between bg-rose-500/5 p-1.5 rounded border border-rose-500/15">
                          <span className="text-rose-300 font-semibold flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                            Fusion Network (Ours)
                          </span>
                          <span className="text-rose-400 font-black">MAE: 0.012 | RMSE: 0.018</span>
                        </div>
                        <div className="flex items-center justify-between bg-slate-950/20 p-1.5 rounded border border-slate-900/40 text-slate-400">
                          <span>Self-Attention (SAITS)</span>
                          <span>MAE: 0.015 | RMSE: 0.021</span>
                        </div>
                        <div className="flex items-center justify-between bg-slate-950/20 p-1.5 rounded border border-slate-900/40 text-slate-400">
                          <span>Bidirectional RNN (BRITS)</span>
                          <span>MAE: 0.017 | RMSE: 0.024</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PROJECT IMAGE PREVIEW (CUSTOMER ANALYSIS) */}
                  {i === 1 && hasImages && (
                    <div className="my-5 rounded-xl overflow-hidden border border-slate-900/60 bg-slate-950/40 p-2 relative group/image">
                      <div className="flex items-center justify-between mb-2 px-1 font-mono text-[8px] text-slate-500">
                        <span className="uppercase text-emerald-400 flex items-center gap-1 font-bold">
                          <Database className="w-3 h-3" /> Dashboard Visualization
                        </span>
                        <span className="text-slate-400">
                          {projectImages[getActiveImageIndex(p.n)].label}
                        </span>
                      </div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          const nextIdx = (getActiveImageIndex(p.n) + 1) % projectImages.length;
                          setActiveImageIndex(p.n, nextIdx);
                          synth.playTick();
                        }}
                        className="relative overflow-hidden rounded-lg bg-slate-950 flex items-center justify-center min-h-[140px] md:min-h-[180px] cursor-none border border-slate-900"
                      >
                        <img
                          src={projectImages[getActiveImageIndex(p.n)].src}
                          alt={projectImages[getActiveImageIndex(p.n)].label}
                          className="max-h-[130px] md:max-h-[170px] w-full object-contain transition-transform duration-500 group-hover/image:scale-[1.02]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 to-transparent pointer-events-none" />
                        <span className="absolute bottom-1.5 right-2 font-mono text-[7px] text-slate-500 uppercase tracking-wider bg-slate-950/60 px-1.5 py-0.5 rounded border border-slate-900 select-none">
                          Click to swap view
                        </span>
                      </div>
                    </div>
                  )}

                  {i === 2 && (
                    <div className="my-5 rounded-xl overflow-hidden border border-slate-900/60 bg-slate-950/40 p-4 min-h-[140px]">
                      <div className="flex items-center justify-between text-[8px] text-slate-500 uppercase font-mono tracking-wider mb-2.5">
                        <span>Attendance-Performance Correlations</span>
                        <span className="text-blue-400 font-bold font-mono">Tableau Analytics</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 font-mono text-[8.5px] mt-2">
                        <div className="bg-slate-950/30 p-2.5 rounded border border-slate-900 text-center space-y-1">
                          <div className="text-slate-500 text-[8px] uppercase">
                            Tier 1 (&gt;85%)
                          </div>
                          <div className="text-emerald-400 font-bold">96% Pass</div>
                        </div>
                        <div className="bg-slate-950/30 p-2.5 rounded border border-slate-900 text-center space-y-1">
                          <div className="text-slate-500 text-[8px] uppercase">Tier 2 (75-85%)</div>
                          <div className="text-blue-400 font-bold">82% Pass</div>
                        </div>
                        <div className="bg-slate-950/30 p-2.5 rounded border border-slate-900 text-center space-y-1">
                          <div className="text-slate-500 text-[8px] uppercase">
                            Tier 3 (&lt;75%)
                          </div>
                          <div className="text-rose-400 font-bold">48% Pass</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {i === 3 && (
                    <div className="my-5 rounded-xl overflow-hidden border border-slate-900/60 bg-slate-950/40 p-4 min-h-[140px]">
                      <div className="flex items-center justify-between text-[8px] text-slate-500 uppercase font-mono tracking-wider mb-2.5">
                        <span>Regression Price Readouts (3 BHK)</span>
                        <span className="text-violet-400 font-bold font-mono">
                          Linear Model API
                        </span>
                      </div>
                      <div className="space-y-1.5 font-mono text-[9px]">
                        <div className="flex items-center justify-between bg-violet-500/5 p-1.5 rounded border border-violet-500/15">
                          <span className="text-violet-300 font-semibold">
                            Indiranagar (Premium Zone)
                          </span>
                          <span className="text-violet-400 font-black">₹2.88 Cr</span>
                        </div>
                        <div className="flex items-center justify-between bg-slate-950/20 p-1.5 rounded border border-slate-900/40 text-slate-400">
                          <span>Whitefield (IT Hub)</span>
                          <span>₹1.28 Cr</span>
                        </div>
                        <div className="flex items-center justify-between bg-slate-950/20 p-1.5 rounded border border-slate-900/40 text-slate-400">
                          <span>Electronic City (Tech Zone)</span>
                          <span>₹0.76 Cr</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* TOOLS & CODEBASE LINK FOOTER */}
                <div className="mt-6 pt-5 border-t border-slate-900/40 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                  {/* Tool Tags */}
                  <div className="flex flex-wrap gap-1.5 max-w-full sm:max-w-[70%]">
                    {p.tools.map((tool) => (
                      <span
                        key={tool}
                        className="font-mono text-[9px] px-2 py-0.5 rounded border border-slate-850/60 bg-slate-950/50 text-slate-400 hover:text-slate-200 transition-colors duration-200 select-none"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>

                  {/* Codebase exploration */}
                  {p.github ? (
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider font-bold shrink-0 ${theme.textAccent} hover:underline pointer-events-auto cursor-none`}
                      title="Explore github repository"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>explore code</span>
                    </a>
                  ) : (
                    <span className="text-[9px] font-mono text-slate-600 italic shrink-0">
                      proprietary code
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* SECTION 2: SIDE PROJECTS */}
      <div className="mt-28 mb-10">
        <motion.div style={{ x: headerX2 }} className="flex items-center gap-4">
          <h2 className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="text-accent font-bold">[</span>
            <ScrambleText text="Side Projects" />
            <span className="text-accent font-bold">]</span>
          </h2>
          <span className="text-[9px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-muted-foreground font-mono">
            {String(sideProjects.length).padStart(2, "0")} COMMERCE PROJECTS
          </span>
        </motion.div>
      </div>

      {/* Side Projects Grid */}
      <div ref={sideContainerRef} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sideProjects.map((p, i) => (
          <motion.div
            key={p.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="group relative"
          >
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-slate-900/35 hover:bg-slate-900/55 backdrop-blur-sm border border-slate-800/85 hover:border-indigo-500/20 rounded-2xl p-6 transition-all duration-300 relative overflow-hidden pointer-events-auto cursor-none shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.01)]"
            >
              <div className="flex items-center justify-between mb-3 font-mono text-[9px] text-slate-500">
                <span className="text-indigo-400 font-bold uppercase tracking-wider">{p.tag}</span>
                <span>{p.year}</span>
              </div>

              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-200 group-hover:text-indigo-400 transition-colors duration-300">
                    {p.title}
                  </h4>
                  <p className="text-slate-400 text-xs mt-1 text-justify leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-850 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 group-hover:border-indigo-500/20 transition-all duration-300 shrink-0">
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
            </a>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function StatChips() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });

  const stats = [
    { label: "Projects Shipped", target: 4, prefix: "", suffix: "" },
    { label: "Certifications", target: 7, prefix: "", suffix: "+" },
    { label: "Best Social Project", target: 1, prefix: "#", suffix: "" },
  ];

  return (
    <div ref={ref} className="flex flex-wrap gap-3 mb-16">
      {stats.map((s, i) => (
        <CountUpChip key={s.label} {...s} delay={i * 0.15} active={isInView} />
      ))}
    </div>
  );
}

function CountUpChip({
  label,
  target,
  prefix,
  suffix,
  delay,
  active,
}: {
  label: string;
  target: number;
  prefix: string;
  suffix: string;
  delay: number;
  active: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    let start = 0;
    const step = 16;
    const increment = (target / 1200) * step;
    const timeout = setTimeout(() => {
      const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
          setCount(target);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, step);
      return () => clearInterval(timer);
    }, delay * 1000);
    return () => clearTimeout(timeout);
  }, [active, target, delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 bg-ghost font-mono text-xs text-muted-foreground hover:border-accent hover:text-accent transition-colors duration-300 cursor-none select-none"
    >
      <span className="text-accent font-bold tabular-nums">
        {prefix}
        {count}
        {suffix}
      </span>
      {label}
    </motion.div>
  );
}
