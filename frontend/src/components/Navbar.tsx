"use client";

import Link from 'next/link';

export function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 glass-panel border-b border-white/5 h-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">

        {/* Logo */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-electric-purple animate-pulse glow-box-purple flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-white"></div>
          </div>
          <Link href="/" className="text-2xl font-bold tracking-tight text-white glow-text-purple">
            TrueLens
          </Link>
        </div>

        {/* Nav Links */}
        <div className="flex space-x-8 items-center">
          <Link href="/" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
            Home
          </Link>
          <Link href="/analyze" className="text-sm font-medium text-zinc-300 hover:text-cyan-400 transition-colors">
            Analyze Media
          </Link>
          <Link href="/dashboard" className="text-sm font-medium text-zinc-300 hover:text-cyan-400 transition-colors">
            Results Dashboard
          </Link>
        </div>

      </div>
    </nav>
  );
}
