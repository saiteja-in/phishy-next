"use client";

import { cn } from "@/lib/utils";

const departments = [
  { name: "C-Suite", risk: 82, users: 12, clicked: 4 },
  { name: "Sales", risk: 71, users: 89, clicked: 29 },
  { name: "Marketing", risk: 65, users: 43, clicked: 18 },
  { name: "Finance", risk: 58, users: 67, clicked: 15 },
  { name: "HR", risk: 44, users: 31, clicked: 8 },
  { name: "Support", risk: 38, users: 112, clicked: 19 },
  { name: "Engineering", risk: 18, users: 156, clicked: 7 },
  { name: "IT/Security", risk: 12, users: 34, clicked: 2 },
];

const getRiskColor = (risk: number) => {
  if (risk >= 70) return "bg-destructive/80 border-destructive/40 shadow-[0_0_12px_hsl(var(--threat-critical)/0.3)]";
  if (risk >= 50) return "bg-accent/60 border-accent/40 shadow-[0_0_12px_hsl(var(--glow-accent)/0.2)]";
  if (risk >= 30) return "bg-accent/30 border-accent/20";
  return "bg-primary/20 border-primary/20";
};

const getRiskLabel = (risk: number) => {
  if (risk >= 70) return { text: "CRITICAL", class: "text-destructive" };
  if (risk >= 50) return { text: "HIGH", class: "text-accent" };
  if (risk >= 30) return { text: "MODERATE", class: "text-muted-foreground" };
  return { text: "LOW", class: "text-primary" };
};

const ThreatMap = () => {
  return (
    <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "350ms" }}>
      <div className="px-5 py-3 border-b border-border/60 flex items-center justify-between">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Department Threat Map</h3>
        <span className="text-[9px] font-mono text-muted-foreground/40">RISK INDEX</span>
      </div>

      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {departments.map((dept) => {
          const riskInfo = getRiskLabel(dept.risk);
          return (
            <div
              key={dept.name}
              className={cn(
                "rounded-md border p-3 transition-all duration-300 hover:scale-[1.03] cursor-pointer group relative overflow-hidden",
                getRiskColor(dept.risk)
              )}
            >
              {/* Scanline effect on high-risk */}
              {dept.risk >= 70 && (
                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
                  background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)"
                }} />
              )}
              <p className="text-[10px] font-mono text-foreground/80 font-medium">{dept.name}</p>
              <p className="text-lg font-mono font-bold tabular-nums text-foreground mt-0.5">{dept.risk}</p>
              <p className={cn("text-[8px] font-mono uppercase tracking-widest mt-0.5", riskInfo.class)}>
                {riskInfo.text}
              </p>
              <p className="text-[9px] font-mono text-foreground/40 mt-1">
                {dept.clicked}/{dept.users} clicked
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ThreatMap;
