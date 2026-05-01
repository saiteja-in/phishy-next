"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import {
  Crosshair,
  Plus,
  Search,
  MoreHorizontal,
  Play,
  Pause,
  Copy,
  Loader2,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NewCampaignDialog from "@/components/campaigns/NewCampaignDialog";
import { toast } from "sonner";

type CampaignRow = {
  id: string;
  name: string;
  type: string;
  status: string;
  targets: number;
  sent: number;
  opened: number;
  clicked: number;
  submitted: number;
  reported: number;
  createdAt: string;
  launchDate: string;
  clickRate: number | null;
};

const typeLabels: Record<string, string> = {
  phish: "EMAIL",
  smish: "SMS",
  vish: "VOICE",
  "ai-clone": "AI CLONE",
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
  paused: "bg-accent/10 text-accent border-accent/30",
};

const FILTERS = ["all", "active", "scheduled", "paused", "completed", "draft"] as const;

export default function Page() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/campaigns");
      if (!res.ok) throw new Error("Failed to load campaigns");
      setCampaigns(await res.json());
    } catch {
      toast.error("Could not load campaigns");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = campaigns.filter((c) => {
    if (filter !== "all" && c.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
    }
    return true;
  });

  async function patchCampaign(id: string, body: Record<string, unknown>) {
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Update failed");
      toast.success("Campaign updated");
      await load();
    } catch {
      toast.error("Could not update campaign");
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Crosshair}
        title="Campaign Operations"
        subtitle={
          loading
            ? "Loading…"
            : `${campaigns.length} total campaigns · ${campaigns.filter((c) => c.status === "active").length} active`
        }
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider" onClick={() => setDialogOpen(true)}>
            <Plus className="w-3.5 h-3.5" /> New Campaign
          </Button>
        }
      />

      <div className="flex items-center gap-3 opacity-0 animate-fade-up flex-wrap" style={{ animationDelay: "100ms" }}>
        <div className="flex items-center gap-2 bg-secondary/50 rounded-md px-3 py-1.5 flex-1 max-w-sm min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search campaigns…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 outline-none w-full font-mono"
          />
        </div>
        <div className="flex items-center gap-1 bg-card border border-border/60 rounded-md p-0.5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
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

      <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "200ms" }}>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-16 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : (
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
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filtered.map((c) => {
                  const clickRate = c.clickRate != null ? c.clickRate.toFixed(1) : "—";
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-secondary/30 transition-colors cursor-pointer group"
                      onClick={() => router.push(`/campaigns/${c.id}`)}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono text-muted-foreground/40">#{c.id.slice(0, 8)}</span>
                          <span className="text-sm text-foreground/90 group-hover:text-foreground transition-colors">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                            typeStyles[c.type] ?? typeStyles.phish
                          )}
                        >
                          {typeLabels[c.type] ?? c.type}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                            statusStyles[c.status] ?? statusStyles.draft
                          )}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-muted-foreground">
                        {c.targets.toLocaleString()}
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-muted-foreground">
                        {c.sent > 0 ? c.opened.toLocaleString() : "—"}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <span className="text-xs font-mono tabular-nums text-primary">
                          {clickRate}
                          {clickRate !== "—" && "%"}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-destructive">
                        {c.sent > 0 ? c.submitted : "—"}
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs font-mono tabular-nums text-accent">
                        {c.sent > 0 ? c.reported : "—"}
                      </td>
                      <td className="px-3 py-3.5 text-xs font-mono text-muted-foreground/60">{c.launchDate || "—"}</td>
                      <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button type="button" className="p-1 rounded hover:bg-secondary transition-colors opacity-0 group-hover:opacity-100">
                              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border/60">
                            <DropdownMenuItem className="text-xs font-mono gap-2" onClick={() => patchCampaign(c.id, { status: "active" })}>
                              <Play className="w-3 h-3" /> Activate
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs font-mono gap-2" onClick={() => patchCampaign(c.id, { status: "paused" })}>
                              <Pause className="w-3 h-3" /> Pause
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs font-mono gap-2" disabled>
                              <Copy className="w-3 h-3" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-xs font-mono gap-2 text-destructive"
                              onClick={async () => {
                                if (!confirm("Delete this campaign and all recipient rows?")) return;
                                try {
                                  const res = await fetch(`/api/campaigns/${c.id}`, { method: "DELETE" });
                                  if (!res.ok) throw new Error();
                                  toast.success("Campaign deleted");
                                  await load();
                                } catch {
                                  toast.error("Could not delete");
                                }
                              }}
                            >
                              <Archive className="w-3 h-3" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <NewCampaignDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreated={load} />
    </div>
  );
}
