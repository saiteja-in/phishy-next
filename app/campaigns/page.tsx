"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import { Crosshair, Plus, Search, Filter, MoreHorizontal, Play, Pause, Archive, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NewCampaignDialog from "@/components/campaigns/NewCampaignDialog";

interface Campaign {
  id: string;
  name: string;
  type: "phish" | "smish" | "vish" | "ai-clone";
  status: "active" | "scheduled" | "completed" | "draft";
  targets: number;
  sent: number;
  opened: number;
  clicked: number;
  submitted: number;
  reported: number;
  createdAt: string;
  launchDate: string;
}

const typeLabels: Record<string, string> = {
  phish: "EMAIL", smish: "SMS", vish: "VOICE", "ai-clone": "AI CLONE",
};
const typeStyles: Record<string, string> = {
  phish: "bg-threat-info/10 text-threat-info border-threat-info/20",
  smish: "bg-accent/10 text-accent border-accent/20",
  vish: "bg-primary/10 text-primary border-primary/20",
  "ai-clone": "bg-destructive/10 text-destructive border-destructive/20",
};
const statusStyles: Record<string, string> = {
  active: "bg-primary/10 text-primary border-primary/30",
  scheduled: "bg-accent/10 text-accent border-accent/30",
  completed: "bg-muted text-muted-foreground border-border",
  draft: "bg-secondary text-muted-foreground border-border",
};

const mockCampaigns: Campaign[] = [
  { id: "1847", name: "Q1 CFO Wire Transfer", type: "ai-clone", status: "active", targets: 342, sent: 342, opened: 234, clicked: 80, submitted: 23, reported: 12, createdAt: "2026-03-15", launchDate: "2026-03-18" },
  { id: "1846", name: "IT Password Reset", type: "phish", status: "active", targets: 1205, sent: 1205, opened: 867, clicked: 225, submitted: 89, reported: 45, createdAt: "2026-03-12", launchDate: "2026-03-14" },
  { id: "1845", name: "Delivery Notification", type: "smish", status: "active", targets: 890, sent: 890, opened: 612, clicked: 278, submitted: 67, reported: 8, createdAt: "2026-03-10", launchDate: "2026-03-11" },
  { id: "1844", name: "HR Benefits Enrollment", type: "phish", status: "scheduled", targets: 2100, sent: 0, opened: 0, clicked: 0, submitted: 0, reported: 0, createdAt: "2026-03-18", launchDate: "2026-03-22" },
  { id: "1843", name: "Vendor Invoice Spoof", type: "vish", status: "completed", targets: 156, sent: 156, opened: 134, clicked: 20, submitted: 5, reported: 18, createdAt: "2026-03-01", launchDate: "2026-03-03" },
  { id: "1842", name: "Board Meeting Calendar Invite", type: "ai-clone", status: "draft", targets: 12, sent: 0, opened: 0, clicked: 0, submitted: 0, reported: 0, createdAt: "2026-03-19", launchDate: "" },
  { id: "1841", name: "Slack Integration Alert", type: "phish", status: "completed", targets: 430, sent: 430, opened: 312, clicked: 98, submitted: 34, reported: 56, createdAt: "2026-02-20", launchDate: "2026-02-22" },
  { id: "1840", name: "Shipping Confirmation SMS", type: "smish", status: "completed", targets: 670, sent: 670, opened: 445, clicked: 189, submitted: 42, reported: 11, createdAt: "2026-02-15", launchDate: "2026-02-17" },
];

export default function Page() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  const filtered = filter === "all" ? mockCampaigns : mockCampaigns.filter(c => c.status === filter);

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Crosshair}
        title="Campaign Operations"
        subtitle={`${mockCampaigns.length} total campaigns · ${mockCampaigns.filter(c => c.status === "active").length} active`}
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider" onClick={() => setDialogOpen(true)}>
            <Plus className="w-3.5 h-3.5" /> New Campaign
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-3 opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <div className="flex items-center gap-2 bg-secondary/50 rounded-md px-3 py-1.5 flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-muted-foreground" />
          <input type="text" placeholder="Search campaigns…" className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 outline-none w-full font-mono" />
        </div>
        <div className="flex items-center gap-1 bg-card border border-border/60 rounded-md p-0.5">
          {["all", "active", "scheduled", "completed", "draft"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition-colors",
                filter === f ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Campaign table */}
      <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "200ms" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/60">
                <th className="text-left px-5 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Campaign</th>
                <th className="text-left px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Type</th>
                <th className="text-left px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Status</th>
                <th className="text-right px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Targets</th>
                <th className="text-right px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Opened</th>
                <th className="text-right px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Clicked</th>
                <th className="text-right px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Submitted</th>
                <th className="text-right px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Reported</th>
                <th className="text-left px-3 py-3 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">Launch</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map((c) => {
                const clickRate = c.sent > 0 ? ((c.clicked / c.sent) * 100).toFixed(1) : "—";
                return (
                  <tr key={c.id} className="hover:bg-secondary/30 transition-colors cursor-pointer group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono text-muted-foreground/40">#{c.id}</span>
                        <span className="text-sm text-foreground/90 group-hover:text-foreground transition-colors">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={cn("text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border", typeStyles[c.type])}>
                        {typeLabels[c.type]}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={cn("text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border", statusStyles[c.status])}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-muted-foreground">{c.targets.toLocaleString()}</td>
                    <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-muted-foreground">{c.sent > 0 ? c.opened.toLocaleString() : "—"}</td>
                    <td className="px-3 py-3.5 text-right">
                      <span className="text-xs font-mono tabular-nums text-primary">{clickRate}{clickRate !== "—" && "%"}</span>
                    </td>
                    <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-destructive">{c.sent > 0 ? c.submitted : "—"}</td>
                    <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-accent">{c.sent > 0 ? c.reported : "—"}</td>
                    <td className="px-3 py-3.5 text-xs font-mono text-muted-foreground/60">{c.launchDate || "—"}</td>
                    <td className="px-3 py-3.5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 rounded hover:bg-secondary transition-colors opacity-0 group-hover:opacity-100">
                            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-card border-border/60">
                          <DropdownMenuItem className="text-xs font-mono gap-2"><Play className="w-3 h-3" /> Launch</DropdownMenuItem>
                          <DropdownMenuItem className="text-xs font-mono gap-2"><Pause className="w-3 h-3" /> Pause</DropdownMenuItem>
                          <DropdownMenuItem className="text-xs font-mono gap-2"><Copy className="w-3 h-3" /> Duplicate</DropdownMenuItem>
                          <DropdownMenuItem className="text-xs font-mono gap-2 text-destructive"><Archive className="w-3 h-3" /> Archive</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <NewCampaignDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
