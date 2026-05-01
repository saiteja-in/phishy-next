"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import {
  Crosshair, ArrowLeft, Pause, Play, Copy,
  Send, Eye, MousePointerClick, KeyRound, Flag,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Funnel stages
const funnelStages = [
  { key: "sent", label: "Sent", icon: Send, color: "text-threat-info", bgColor: "bg-threat-info" },
  { key: "opened", label: "Opened", icon: Eye, color: "text-accent", bgColor: "bg-accent" },
  { key: "clicked", label: "Clicked", icon: MousePointerClick, color: "text-primary", bgColor: "bg-primary" },
  { key: "submitted", label: "Submitted", icon: KeyRound, color: "text-destructive", bgColor: "bg-destructive" },
  { key: "reported", label: "Reported", icon: Flag, color: "text-primary", bgColor: "bg-primary" },
];

const campaignData = {
  id: "1846",
  name: "IT Password Reset",
  type: "phish",
  status: "active",
  launchDate: "2026-03-14 09:00 UTC",
  targets: 1205,
  sent: 1205,
  opened: 867,
  clicked: 225,
  submitted: 89,
  reported: 45,
};

interface TargetEntry {
  id: string;
  name: string;
  email: string;
  dept: string;
  status: "sent" | "opened" | "clicked" | "submitted" | "reported";
  timestamp: string;
}

const mockTargets: TargetEntry[] = [
  { id: "t1", name: "Sarah Chen", email: "s.chen@acme.com", dept: "Finance", status: "submitted", timestamp: "14:32:08" },
  { id: "t2", name: "Mike Ross", email: "m.ross@acme.com", dept: "Sales", status: "clicked", timestamp: "14:28:41" },
  { id: "t3", name: "Emily Davis", email: "e.davis@acme.com", dept: "Engineering", status: "reported", timestamp: "14:25:12" },
  { id: "t4", name: "James Wilson", email: "j.wilson@acme.com", dept: "C-Suite", status: "submitted", timestamp: "14:22:07" },
  { id: "t5", name: "Lisa Park", email: "l.park@acme.com", dept: "Marketing", status: "opened", timestamp: "14:18:55" },
  { id: "t6", name: "Tom Baker", email: "t.baker@acme.com", dept: "HR", status: "clicked", timestamp: "14:15:30" },
  { id: "t7", name: "Ana Gomez", email: "a.gomez@acme.com", dept: "Support", status: "opened", timestamp: "14:12:44" },
  { id: "t8", name: "David Kim", email: "d.kim@acme.com", dept: "Engineering", status: "reported", timestamp: "14:09:18" },
  { id: "t9", name: "Rachel Green", email: "r.green@acme.com", dept: "Finance", status: "submitted", timestamp: "14:05:02" },
  { id: "t10", name: "Chris Lee", email: "c.lee@acme.com", dept: "Sales", status: "sent", timestamp: "14:01:33" },
];

interface LiveEvent {
  id: number;
  type: "opened" | "clicked" | "submitted" | "reported";
  target: string;
  time: string;
}

const statusColor: Record<string, string> = {
  sent: "bg-threat-info/10 text-threat-info border-threat-info/20",
  opened: "bg-accent/10 text-accent border-accent/20",
  clicked: "bg-primary/10 text-primary border-primary/20",
  submitted: "bg-destructive/10 text-destructive border-destructive/20",
  reported: "bg-primary/10 text-primary border-primary/20",
};

export default function Page({ params }: { params: { id: string } }) {
  const { id } = params;
  const c = campaignData;
  const funnelValues: Record<string, number> = {
    sent: c.sent, opened: c.opened, clicked: c.clicked, submitted: c.submitted, reported: c.reported,
  };

  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);
  const [filter, setFilter] = useState<string>("all");

  // Simulate live events
  useEffect(() => {
    const names = ["J. Wilson", "S. Chen", "M. Ross", "L. Park", "T. Baker", "A. Gomez", "R. Green"];
    const types: LiveEvent["type"][] = ["opened", "clicked", "submitted", "reported"];
    let counter = 0;

    const interval = setInterval(() => {
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
      const newEvent: LiveEvent = {
        id: counter++,
        type: types[Math.floor(Math.random() * types.length)],
        target: names[Math.floor(Math.random() * names.length)],
        time,
      };
      setLiveEvents((prev) => [newEvent, ...prev].slice(0, 20));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const filteredTargets = filter === "all" ? mockTargets : mockTargets.filter(t => t.status === filter);

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      {/* Back nav */}
      <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Campaigns
      </button>

      <PageHeader
        icon={Crosshair}
        title={`#${c.id} — ${c.name}`}
        subtitle={`Launched ${c.launchDate} · ${c.targets.toLocaleString()} targets`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="text-xs font-mono gap-2">
              <Pause className="w-3.5 h-3.5" /> Pause
            </Button>
            <Button variant="outline" size="sm" className="text-xs font-mono gap-2">
              <Copy className="w-3.5 h-3.5" /> Duplicate
            </Button>
          </div>
        }
      />

      {/* Funnel visualization */}
      <div className="bg-card border border-border/60 rounded-lg p-6 opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60 mb-6">Campaign Funnel</h3>
        <div className="flex items-end gap-2 justify-center h-48">
          {funnelStages.map((stage, i) => {
            const val = funnelValues[stage.key];
            const maxVal = funnelValues.sent || 1;
            const pct = (val / maxVal) * 100;
            const height = Math.max(pct, 5);
            return (
              <div key={stage.key} className="flex flex-col items-center gap-2 flex-1 max-w-[140px]">
                <span className="text-lg font-mono font-semibold tabular-nums text-foreground">
                  {val.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono tabular-nums text-muted-foreground">
                  {pct.toFixed(1)}%
                </span>
                <div className="w-full rounded-t-md relative overflow-hidden transition-all duration-1000 ease-out"
                  style={{
                    height: `${height}%`,
                    minHeight: "12px",
                  }}
                >
                  <div className={cn("absolute inset-0 rounded-t-md opacity-80", stage.bgColor)} />
                  <div className={cn("absolute inset-0 rounded-t-md opacity-20", stage.bgColor, "animate-pulse-glow")} />
                </div>
                {i < funnelStages.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-muted-foreground/20 absolute" style={{ display: "none" }} />
                )}
                <div className="flex items-center gap-1.5 mt-1">
                  <stage.icon className={cn("w-3 h-3", stage.color)} />
                  <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground/60">{stage.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Target table */}
        <div className="lg:col-span-2 bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "200ms" }}>
          <div className="px-5 py-3 border-b border-border/60 flex items-center justify-between">
            <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60">Target Status</h3>
            <div className="flex gap-1 bg-secondary/50 rounded-md p-0.5">
              {["all", "sent", "opened", "clicked", "submitted", "reported"].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider transition-colors",
                    filter === f ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left px-5 py-2.5 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">Target</th>
                  <th className="text-left px-3 py-2.5 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">Department</th>
                  <th className="text-left px-3 py-2.5 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">Status</th>
                  <th className="text-right px-5 py-2.5 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filteredTargets.map((t) => (
                  <tr key={t.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-2.5">
                      <div>
                        <p className="text-xs text-foreground/90">{t.name}</p>
                        <p className="text-[10px] font-mono text-muted-foreground/40">{t.email}</p>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground">{t.dept}</td>
                    <td className="px-3 py-2.5">
                      <span className={cn("text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border", statusColor[t.status])}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-right text-[10px] font-mono tabular-nums text-muted-foreground/50">{t.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live event stream */}
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "300ms" }}>
          <div className="px-5 py-3 border-b border-border/60 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-glow" />
            <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60">Live Event Stream</h3>
          </div>
          <div className="divide-y divide-border/30 max-h-[420px] overflow-y-auto">
            {liveEvents.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-xs font-mono text-muted-foreground/40">Waiting for events…</p>
              </div>
            )}
            {liveEvents.map((evt) => (
              <div
                key={evt.id}
                className={cn(
                  "px-4 py-2.5 flex items-center gap-3 opacity-0 animate-slide-in-feed",
                  evt.type === "submitted" && "animate-flash-red",
                  evt.type === "reported" && "animate-flash-green"
                )}
              >
                <span className="text-[9px] font-mono tabular-nums text-muted-foreground/40">{evt.time}</span>
                <span className={cn(
                  "text-[8px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                  statusColor[evt.type]
                )}>
                  {evt.type}
                </span>
                <span className="text-xs font-mono text-foreground/80 truncate">{evt.target}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
