"use client";

import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";

interface ActivityItem {
  id: string;
  time: string;
  event: string;
  type: "click" | "cred" | "report" | "open" | "system";
  target?: string;
}

const typeStyles = {
  click: "bg-accent/10 text-accent border-accent/20",
  cred: "bg-destructive/10 text-destructive border-destructive/20",
  report: "bg-primary/10 text-primary border-primary/20",
  open: "bg-threat-info/10 text-threat-info border-threat-info/20",
  system: "bg-muted text-muted-foreground border-border",
};

const rowFlash: Record<string, string> = {
  cred: "animate-flash-red",
  report: "animate-flash-green",
  click: "",
  open: "",
  system: "",
};

const typeLabels = {
  click: "CLICK",
  cred: "CRED",
  report: "REPORT",
  open: "OPEN",
  system: "SYS",
};

const allEvents: ActivityItem[] = [
  { id: "1", time: "00:04", event: "j.martinez@acmecorp.io clicked payload link", type: "click", target: "Campaign #1847" },
  { id: "2", time: "00:12", event: "Credential harvested — r.chen@globex.net", type: "cred", target: "Campaign #1845" },
  { id: "3", time: "00:18", event: "s.patel@initech.com reported phish to SOC", type: "report", target: "Campaign #1847" },
  { id: "4", time: "00:31", event: "Email opened by d.williams@acmecorp.io", type: "open", target: "Campaign #1847" },
  { id: "5", time: "00:45", event: "Campaign #1843 auto-completed — 96% delivery", type: "system" },
  { id: "6", time: "01:02", event: "k.nakamura@wayne-ent.com submitted credentials", type: "cred", target: "Campaign #1846" },
  { id: "7", time: "01:15", event: "a.johnson@globex.net opened email", type: "open", target: "Campaign #1845" },
  { id: "8", time: "01:28", event: "m.okonkwo@initech.com reported phish", type: "report", target: "Campaign #1847" },
  { id: "9", time: "01:41", event: "t.rodriguez@acmecorp.io clicked link in SMS", type: "click", target: "Campaign #1845" },
  { id: "10", time: "01:55", event: "b.kim@wayne-ent.com opened email", type: "open", target: "Campaign #1846" },
];

const ActivityFeed = () => {
  const [events, setEvents] = useState<ActivityItem[]>(allEvents.slice(0, 5));
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const indexRef = useRef(5);

  // Simulate streaming events
  useEffect(() => {
    const interval = setInterval(() => {
      if (indexRef.current < allEvents.length) {
        const newEvent = allEvents[indexRef.current];
        setNewIds(new Set([newEvent.id]));
        setEvents((prev) => [newEvent, ...prev].slice(0, 10));
        indexRef.current++;
        // Clear "new" state after animation
        setTimeout(() => setNewIds(new Set()), 800);
      } else {
        // Loop back
        indexRef.current = 0;
      }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "400ms" }}>
      <div className="px-5 py-3 border-b border-border/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-glow" />
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Live Feed</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-primary/60 animate-pulse" />
          <span className="text-[10px] font-mono text-muted-foreground/60">STREAMING</span>
        </div>
      </div>

      <div className="divide-y divide-border/40 max-h-[340px] overflow-y-auto">
        {events.map((item) => {
          const isNew = newIds.has(item.id);
          return (
            <div
              key={item.id + item.time}
              className={cn(
                "px-5 py-3 flex items-start gap-3 hover:bg-secondary/30 transition-all duration-300",
                isNew && "animate-slide-in-feed bg-secondary/20",
                isNew && rowFlash[item.type]
              )}
            >
              <span className="text-[10px] font-mono text-muted-foreground/60 mt-0.5 shrink-0 w-10 tabular-nums">
                {item.time}
              </span>
              <span className={cn(
                "text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 mt-0.5",
                typeStyles[item.type]
              )}>
                {typeLabels[item.type]}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-foreground/90 leading-relaxed">{item.event}</p>
                {item.target && (
                  <p className="text-[10px] font-mono text-muted-foreground/50 mt-0.5">{item.target}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityFeed;
