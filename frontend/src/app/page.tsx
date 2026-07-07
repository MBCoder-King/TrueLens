import Link from "next/link";
import { ArrowRight, Play, ShieldCheck, Cpu, Eye, FileText, AudioLines, Video, CheckCircle2, Github, Twitter, Linkedin } from "lucide-react";

// ─── Data ────────────────────────────────────────────────────────────────────

const features = [
  {
    icon: Eye,
    title: "Image Forensics",
    description:
      "Detect pixel-level manipulations, GAN-generated faces, and metadata tampering using advanced convolutional models.",
    color: "from-electric-purple to-violet-600",
    glowClass: "glow-box-purple",
  },
  {
    icon: Video,
    title: "Video Deepfake",
    description:
      "Frame-by-frame temporal analysis combined with optical flow to surface face-swap and lip-sync forgeries.",
    color: "from-cyber-blue to-sky-500",
    glowClass: "glow-box-blue",
  },
  {
    icon: AudioLines,
    title: "Audio Cloning",
    description:
      "Spectrogram fingerprinting and prosody analysis to expose synthetic voice clones and spliced recordings.",
    color: "from-emerald-500 to-teal-400",
    glowClass: "",
  },
  {
    icon: FileText,
    title: "Text AI Detection",
    description:
      "Perplexity scoring, burstiness analysis, and stylometric profiling to identify LLM-generated content.",
    color: "from-amber-500 to-orange-400",
    glowClass: "",
  },
];

const stats = [
  { value: "99.3%", label: "Detection Accuracy" },
  { value: "<2s", label: "Average Analysis Time" },
  { value: "4 Modalities", label: "Image · Video · Audio · Text" },
  { value: "10M+", label: "Samples Trained On" },
];

const steps = [
  { step: "01", title: "Upload Your File", body: "Drag & drop or browse for an image, video, audio clip, or paste text into the analyzer." },
  { step: "02", title: "AI Forensic Scan", body: "Our multi-model ensemble runs 30+ detection algorithms in parallel across all modalities." },
  { step: "03", title: "Instant Verdict", body: "Receive a confidence score, heat-maps of suspect regions, and a full forensic report." },
];

const footerLinks = {
  Product: ["Analyze Now", "Pricing", "API Docs", "Changelog"],
  Company: ["About", "Blog", "Careers", "Press"],
  Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy"],
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div className="relative overflow-hidden">

      {/* ── Ambient background ── */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-electric-purple/10 via-black to-black" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-purple/20 rounded-full blur-[128px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-blue/20 rounded-full blur-[128px] animate-pulse delay-1000" />
      </div>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="min-h-screen flex items-center justify-center pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-8">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-electric-purple/40 bg-electric-purple/10 text-electric-purple text-sm font-semibold tracking-wide">
            <ShieldCheck className="w-4 h-4" />
            AI-Powered Forensic Platform
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Protect Your{" "}
            <span className="text-electric-purple glow-text-purple">Truth</span>
            <br className="hidden md:block" />
            Against Non-Humans.
          </h1>

          {/* Sub-headline */}
          <p className="max-w-2xl text-xl text-zinc-400 leading-relaxed">
            Advanced forensic analysis for{" "}
            <span className="text-white font-medium">Image</span>,{" "}
            <span className="text-white font-medium">Video</span>,{" "}
            <span className="text-white font-medium">Audio</span>, and{" "}
            <span className="text-white font-medium">Text</span>.
            Detect deepfakes and AI modifications with lab-grade precision.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-sm mx-auto">
            <Link
              href="/analyze"
              className="flex-1 flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-electric-purple to-cyber-blue text-white font-bold text-lg hover:scale-105 transition-transform glow-box-purple"
            >
              Analyze Now
              <ArrowRight className="w-5 h-5" />
            </Link>
            <button
              className="flex-1 flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-electric-purple text-white font-bold text-lg hover:bg-white/5 hover:scale-105 transition-all"
            >
              <Play className="w-5 h-5" />
              Watch Demo
            </button>
          </div>

          {/* Abstract Sphere */}
          <div className="relative w-full max-w-sm mx-auto aspect-square rounded-full border border-white/10 glass-panel flex items-center justify-center overflow-hidden mt-4">
            <div className="absolute inset-0 border-[0.5px] border-electric-purple/30 rounded-full animate-[spin_10s_linear_infinite]" />
            <div className="absolute inset-4 border-[0.5px] border-cyber-blue/30 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
            <div className="text-zinc-500 font-mono text-sm tracking-widest select-none">
              [ FORENSIC ENGINE ACTIVE ]
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          STATS STRIP
      ══════════════════════════════════════════ */}
      <section className="border-y border-white/10 bg-white/[0.02] py-10 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map(({ value, label }) => (
            <div key={label}>
              <p className="text-3xl md:text-4xl font-extrabold text-electric-purple glow-text-purple">
                {value}
              </p>
              <p className="mt-1 text-sm text-zinc-400 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════ */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">

          {/* Section header */}
          <div className="text-center mb-16 space-y-4">
            <p className="text-electric-purple text-sm font-semibold tracking-widest uppercase">
              What We Detect
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Full-Spectrum{" "}
              <span className="text-electric-purple glow-text-purple">Forensic Coverage</span>
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto text-lg leading-relaxed">
              Every modality. Every attack vector. One unified platform built for
              journalists, legal professionals, and security researchers.
            </p>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description, color, glowClass }) => (
              <div
                key={title}
                className={`glass-panel rounded-2xl p-6 flex flex-col gap-4 hover:scale-[1.03] transition-transform border border-white/10 ${glowClass}`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════ */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white/[0.02] border-y border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <p className="text-electric-purple text-sm font-semibold tracking-widest uppercase">
              How It Works
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Three Steps to{" "}
              <span className="text-electric-purple glow-text-purple">Certainty</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map(({ step, title, body }) => (
              <div key={step} className="flex flex-col gap-4 text-center items-center">
                <div className="w-16 h-16 rounded-full border border-electric-purple/50 bg-electric-purple/10 flex items-center justify-center">
                  <span className="text-electric-purple font-extrabold text-xl">{step}</span>
                </div>
                <h3 className="text-xl font-bold text-white">{title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed max-w-xs">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════ */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            No account required · Free tier available
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Start Verifying in{" "}
            <span className="text-electric-purple glow-text-purple">Seconds</span>
          </h2>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Upload any file and get a forensic-grade authenticity report instantly.
            No sign-up. No waiting. Just truth.
          </p>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 px-10 py-5 rounded-full bg-gradient-to-r from-electric-purple to-cyber-blue text-white font-bold text-lg hover:scale-105 transition-transform glow-box-purple"
          >
            <Cpu className="w-5 h-5" />
            Run Your First Analysis
          </Link>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer className="border-t border-white/10 bg-black/40 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">

          {/* Top row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div className="md:col-span-1 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-7 h-7 text-electric-purple" />
                <span className="text-xl font-extrabold tracking-tight text-white">
                  TruthGuard
                </span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed">
                Advanced AI forensics to protect authenticity in the age of synthetic media.
              </p>
              {/* Socials */}
              <div className="flex gap-4 mt-2">
                {[Twitter, Github, Linkedin].map((Icon, i) => (
                  <button
                    key={i}
                    className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-electric-purple transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(footerLinks).map(([section, links]) => (
              <div key={section}>
                <h4 className="text-white font-semibold mb-4 text-sm tracking-widest uppercase">
                  {section}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-zinc-500 hover:text-white text-sm transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom row */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-zinc-600 text-sm">
              © {new Date().getFullYear()} TruthGuard. All rights reserved.
            </p>
            <p className="text-zinc-600 text-sm font-mono">
              Built to protect human truth.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
