import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Cursor } from "@/components/Cursor";
import { Preloader } from "@/components/Preloader";
import { TinyLaptop } from "@/components/TinyLaptop";
import { Sandbox } from "@/components/Sandbox";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Anwesh Kumar S V — ML & AI Engineer" },
      {
        name: "description",
        content:
          "Portfolio of Anwesh Kumar S V — CS student at DSCE Bengaluru building intelligent ML/DL systems, AI models, and deep data insights.",
      },
    ],
  }),
});

function Index() {
  const [loading, setLoading] = useState(process.env.NODE_ENV === "production");
  const [sandboxActive, setSandboxActive] = useState(true);

  useEffect(() => {
    if (loading || sandboxActive) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [loading, sandboxActive]);

  useEffect(() => {
    const handleOpenSandbox = () => {
      setSandboxActive(true);
    };
    window.addEventListener("open-sandbox", handleOpenSandbox);
    return () => {
      window.removeEventListener("open-sandbox", handleOpenSandbox);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background p-3 md:p-5">
      {/* Only show preloader in production build; disable in dev to avoid blocking UI while iterating */}
      {process.env.NODE_ENV === "production" ? (
        <Preloader onComplete={() => setLoading(false)} />
      ) : null}
      <Cursor />
      <main className="frame-shell relative overflow-hidden text-canvas-foreground">
        <Nav
          sandboxActive={sandboxActive}
          onToggleSandbox={() => setSandboxActive((prev) => !prev)}
        />
        <Hero />

        <Work />
        <TinyLaptop />
        <About />
        <Contact />
        <Footer />
      </main>

      {/* Render full screen interactive ASCII Brain Sandbox */}
      <Sandbox active={sandboxActive} onClose={() => setSandboxActive(false)} />
    </div>
  );
}

// Trigger standard Vercel serverless deployment pipeline
