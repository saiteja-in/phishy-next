"use client";

import { Shield, Bell, Terminal, Wifi } from "lucide-react";

const TopNav = () => {
  return (
    <header className="h-14 border-b border-border/60 bg-card/80 backdrop-blur-sm flex items-center justify-between px-6">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center glow-primary">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight text-foreground">PhishForge</span>
          <span className="text-[10px] font-mono tracking-widest uppercase text-primary/70">Cloud</span>
        </div>
      </div>

      {/* Status indicators */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Wifi className="w-3 h-3 text-primary animate-pulse-glow" />
          <span>LIVE</span>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Terminal className="w-3 h-3" />
          <span>SYS:NOMINAL</span>
        </div>

        <button className="relative p-2 rounded-md hover:bg-secondary transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent" />
        </button>

        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
          <span className="text-xs font-mono text-primary">AD</span>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
