"use client";

import { Bell, Terminal, Wifi, Search } from "lucide-react";
import CommandPalette from "@/components/dashboard/CommandPalette";

const TopBar = () => {
  return (
    <>
      <CommandPalette />
      <header className="h-14 border-b border-border/60 bg-card/80 backdrop-blur-sm flex items-center justify-between px-6 shrink-0">
        {/* Search trigger */}
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
          className="flex items-center gap-2 bg-secondary/50 rounded-md px-3 py-1.5 w-72 hover:bg-secondary/70 transition-colors group"
        >
          <Search className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground/50 font-mono flex-1 text-left">Search campaigns, targets, templates…</span>
          <kbd className="text-[9px] font-mono text-muted-foreground/40 border border-border/60 rounded px-1 py-0.5 group-hover:text-muted-foreground/60 transition-colors">⌘K</kbd>
        </button>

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

          <button className="relative p-2 rounded-md hover:bg-secondary transition-colors active:scale-95">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          </button>

          <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center hover:border-primary/60 transition-colors cursor-pointer">
            <span className="text-xs font-mono text-primary">AD</span>
          </div>
        </div>
      </header>
    </>
  );
};

export default TopBar;
