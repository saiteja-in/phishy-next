"use client";

import { cn } from "@/lib/utils";

interface Campaign {
  id: string;
  name: string;
  type: "phish" | "smish" | "vish" | "ai-clone";
  status: "active" | "scheduled" | "completed";
  targets: number;
  progress: number;
  clickRate: number;
}

const typeLabels = {
  "phish": "EMAIL",
  "smish": "SMS",
  "vish": "VOICE",
  "ai-clone": "AI CLONE",
};

const statusStyles = {
  active: "bg-primary/10 text-primary border-primary/30",
  scheduled: "bg-accent/10 text-accent border-accent/30",
  completed: "bg-muted text-muted-foreground border-border",
};

const mockCampaigns: Campaign[] = [
  { id: "1847", name: "Q1 CFO Wire Transfer", type: "ai-clone", status: "active", targets: 342, progress: 67, clickRate: 23.4 },
  { id: "1846", name: "IT Password Reset", type: "phish", status: "active", targets: 1205, progress: 41, clickRate: 18.7 },
  { id: "1845", name: "Delivery Notification", type: "smish", status: "active", targets: 890, progress: 82, clickRate: 31.2 },
  { id: "1844", name: "HR Benefits Update", type: "phish", status: "scheduled", targets: 2100, progress: 0, clickRate: 0 },
  { id: "1843", name: "Vendor Invoice Spoof", type: "vish", status: "completed", targets: 156, progress: 100, clickRate: 12.8 },
];

const CampaignPanel = () => {
  return (
    <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "300ms" }}>
      <div className="px-5 py-3 border-b border-border/60 flex items-center justify-between">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Active Operations</h3>
        <button className="text-[10px] font-mono text-primary hover:text-primary/80 transition-colors uppercase tracking-wider">
          View All →
        </button>
      </div>

      <div className="divide-y divide-border/40">
        {mockCampaigns.map((campaign) => (
          <div key={campaign.id} className="px-5 py-3.5 hover:bg-secondary/30 transition-colors group cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <span className="text-[9px] font-mono text-muted-foreground/50">#{campaign.id}</span>
                <span className="text-sm text-foreground/90 group-hover:text-foreground transition-colors">{campaign.name}</span>
              </div>
              <span className={cn(
                "text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                statusStyles[campaign.status]
              )}>
                {campaign.status}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50 bg-secondary/50 px-1.5 py-0.5 rounded">
                {typeLabels[campaign.type]}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                {campaign.targets.toLocaleString()} targets
              </span>

              {campaign.status !== "scheduled" && (
                <>
                  {/* Progress bar */}
                  <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary/60 rounded-full transition-all duration-700"
                      style={{ width: `${campaign.progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-primary tabular-nums">{campaign.clickRate}% click</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CampaignPanel;
