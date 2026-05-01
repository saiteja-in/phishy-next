"use client";

import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import { Users, Plus, Upload, ChevronRight, Building2, UserCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Group {
  id: string;
  name: string;
  department: string;
  members: number;
  tested: number;
  failed: number;
  lastTested: string;
}

const mockGroups: Group[] = [
  { id: "1", name: "Executive Team", department: "C-Suite", members: 12, tested: 12, failed: 4, lastTested: "2026-03-18" },
  { id: "2", name: "Finance Department", department: "Finance", members: 87, tested: 87, failed: 23, lastTested: "2026-03-15" },
  { id: "3", name: "Engineering", department: "Product", members: 234, tested: 198, failed: 31, lastTested: "2026-03-12" },
  { id: "4", name: "Sales Team", department: "Revenue", members: 156, tested: 145, failed: 52, lastTested: "2026-03-10" },
  { id: "5", name: "Customer Support", department: "Operations", members: 89, tested: 78, failed: 19, lastTested: "2026-03-07" },
  { id: "6", name: "HR & People Ops", department: "People", members: 34, tested: 34, failed: 8, lastTested: "2026-03-03" },
  { id: "7", name: "Marketing", department: "Revenue", members: 67, tested: 56, failed: 21, lastTested: "2026-02-28" },
  { id: "8", name: "All Employees", department: "Organization", members: 2437, tested: 1890, failed: 412, lastTested: "2026-03-18" },
];

export default function Page() {
  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Users}
        title="Target Groups"
        subtitle={`${mockGroups.length} groups · ${mockGroups.reduce((a, g) => a + g.members, 0).toLocaleString()} total targets`}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-2 text-xs font-mono">
              <Upload className="w-3.5 h-3.5" /> Import CSV
            </Button>
            <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider">
              <Plus className="w-3.5 h-3.5" /> New Group
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockGroups.map((group, i) => {
          const failRate = group.tested > 0 ? ((group.failed / group.tested) * 100).toFixed(1) : "0";
          const failNum = parseFloat(failRate);
          const riskColor = failNum > 30 ? "text-destructive" : failNum > 20 ? "text-accent" : "text-primary";

          return (
            <div
              key={group.id}
              className="bg-card border border-border/60 rounded-lg p-5 hover:border-primary/30 transition-all cursor-pointer group opacity-0 animate-fade-up"
              style={{ animationDelay: `${100 + i * 60}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-secondary/50 border border-border/60 flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground/90">{group.name}</h3>
                    <p className="text-[10px] font-mono text-muted-foreground/50">{group.department}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-muted-foreground/50" />
                  <div>
                    <p className="text-xs font-mono tabular-nums text-foreground/80">{group.members.toLocaleString()}</p>
                    <p className="text-[9px] font-mono text-muted-foreground/40 uppercase">Members</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-primary/60" />
                  <div>
                    <p className="text-xs font-mono tabular-nums text-foreground/80">{group.tested.toLocaleString()}</p>
                    <p className="text-[9px] font-mono text-muted-foreground/40 uppercase">Tested</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <UserX className="w-3.5 h-3.5 text-destructive/60" />
                  <div>
                    <p className={cn("text-xs font-mono tabular-nums", riskColor)}>{failRate}%</p>
                    <p className="text-[9px] font-mono text-muted-foreground/40 uppercase">Fail Rate</p>
                  </div>
                </div>
              </div>

              {/* Risk bar */}
              <div className="mt-3 h-1 bg-secondary rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", failNum > 30 ? "bg-destructive/60" : failNum > 20 ? "bg-accent/60" : "bg-primary/60")}
                  style={{ width: `${Math.min(failNum * 2, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
