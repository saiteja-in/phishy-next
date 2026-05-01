"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import {
  Crosshair,
  ArrowLeft,
  Pause,
  Play,
  Copy,
  Send,
  Eye,
  MousePointerClick,
  KeyRound,
  Flag,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const funnelStages = [
  { key: "sent", label: "Sent", icon: Send, color: "text-threat-info", bgColor: "bg-threat-info" },
  { key: "opened", label: "Opened", icon: Eye, color: "text-accent", bgColor: "bg-accent" },
  { key: "clicked", label: "Clicked", icon: MousePointerClick, color: "text-primary", bgColor: "bg-primary" },
  { key: "submitted", label: "Submitted", icon: KeyRound, color: "text-destructive", bgColor: "bg-destructive" },
  { key: "reported", label: "Reported", icon: Flag, color: "text-primary", bgColor: "bg-primary" },
];

const statusColor: Record<string, string> = {
  pending: "bg-muted/30 text-muted-foreground border-border",
  sent: "bg-threat-info/10 text-threat-info border-threat-info/20",
  failed: "bg-destructive/10 text-destructive border-destructive/20",
  opened: "bg-accent/10 text-accent border-accent/20",
  clicked: "bg-primary/10 text-primary border-primary/20",
  submitted: "bg-destructive/10 text-destructive border-destructive/20",
  reported: "bg-primary/10 text-primary border-primary/20",
};

const FILTERS = ["all", "pending", "sent", "opened", "clicked", "submitted", "reported", "failed"] as const;

type DetailPayload = {
  id: string;
  name: string;
  type: string;
  status: string;
  launchDate: string;
  aggregates: {
    targets: number;
    sent: number;
    opened: number;
    clicked: number;
    submitted: number;
    reported: number;
  };
  recipients: Array<{
    id: string;
    name: string;
    email: string;
    dept: string;
    status: string;
    timestamp: string;
  }>;
};

export default function Page() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [data, setData] = useState<DetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${id}`);
      if (!res.ok) throw new Error("Not found");
      setData(await res.json());
    } catch {
      toast.error("Could not load campaign");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function patch(body: Record<string, unknown>) {
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      toast.success("Updated");
      await load();
    } catch {
      toast.error("Update failed");
    }
  }

  const filteredTargets =
    data && filter === "all"
      ? data.recipients
      : data?.recipients.filter((t) => t.status === filter) ?? [];

  if (!id) return null;

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <Link href="/campaigns" className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Campaigns
      </Link>

      {loading && !data ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : !data ? (
        <p className="text-sm font-mono text-muted-foreground">Campaign not found.</p>
      ) : (
        <>
          <PageHeader
            icon={Crosshair}
            title={`#${data.id.slice(0, 8)} — ${data.name}`}
            subtitle={`${data.launchDate} · ${data.aggregates.targets.toLocaleString()} targets`}
            actions={
              <div className="flex gap-2">
                {data.status === "active" ? (
                  <Button variant="outline" size="sm" className="text-xs font-mono gap-2" onClick={() => patch({ status: "paused" })}>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" className="text-xs font-mono gap-2" onClick={() => patch({ status: "active" })}>
                    <Play className="w-3.5 h-3.5" /> Activate
                  </Button>
                )}
                <Button variant="outline" size="sm" className="text-xs font-mono gap-2" disabled>
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </Button>
              </div>
            }
          />

          <div className="bg-card border border-border/60 rounded-lg p-6 opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60 mb-6">Campaign Funnel</h3>
            <div className="flex items-end gap-2 justify-center h-48">
              {funnelStages.map((stage) => {
                const val = data.aggregates[stage.key as keyof typeof data.aggregates] as number;
                const maxVal = data.aggregates.sent || data.aggregates.targets || 1;
                const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
                const height = Math.max(pct, 5);
                return (
                  <div key={stage.key} className="flex flex-col items-center gap-2 flex-1 max-w-[140px]">
                    <span className="text-lg font-mono font-semibold tabular-nums text-foreground">{val.toLocaleString()}</span>
                    <span className="text-[10px] font-mono tabular-nums text-muted-foreground">{pct.toFixed(1)}%</span>
                    <div className="w-full rounded-t-md relative overflow-hidden transition-all duration-1000 ease-out" style={{ height: `${height}%`, minHeight: "12px" }}>
                      <div className={cn("absolute inset-0 rounded-t-md opacity-80", stage.bgColor)} />
                      <div className={cn("absolute inset-0 rounded-t-md opacity-20", stage.bgColor, "animate-pulse-glow")} />
                    </div>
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
            <div className="lg:col-span-2 bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "200ms" }}>
              <div className="px-5 py-3 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60">Target Status</h3>
                <div className="flex gap-1 bg-secondary/50 rounded-md p-0.5 flex-wrap">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      type="button"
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
                      <th className="text-right px-5 py-2.5 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">Updated</th>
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
                          <span
                            className={cn(
                              "text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                              statusColor[t.status] ?? statusColor.pending
                            )}
                          >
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

            <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "300ms" }}>
              <div className="px-5 py-3 border-b border-border/60 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60">Live Event Stream</h3>
              </div>
              <div className="p-8 text-center">
                <p className="text-xs font-mono text-muted-foreground/40">Tracking events will appear here after send & tracking routes ship.</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
