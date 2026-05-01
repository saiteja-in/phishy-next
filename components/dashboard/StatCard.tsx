"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";

interface StatCardProps {
  label: string;
  value: string;
  change?: string;
  changeType?: "up" | "down" | "neutral";
  icon: LucideIcon;
  accentColor?: "primary" | "accent" | "destructive" | "info";
  delay?: number;
}

const accentMap = {
  primary: {
    border: "border-primary/20",
    iconBg: "bg-primary/10",
    iconText: "text-primary",
    glow: "glow-primary",
  },
  accent: {
    border: "border-accent/20",
    iconBg: "bg-accent/10",
    iconText: "text-accent",
    glow: "glow-accent",
  },
  destructive: {
    border: "border-destructive/20",
    iconBg: "bg-destructive/10",
    iconText: "text-destructive",
    glow: "",
  },
  info: {
    border: "border-threat-info/20",
    iconBg: "bg-threat-info/10",
    iconText: "text-threat-info",
    glow: "",
  },
};

const StatCard = ({ label, value, change, changeType = "neutral", icon: Icon, accentColor = "primary", delay = 0 }: StatCardProps) => {
  const colors = accentMap[accentColor];

  // Extract numeric part for animation
  const numericMatch = value.match(/^([\d,]+)/);
  const numericValue = numericMatch ? parseInt(numericMatch[1].replace(/,/g, ""), 10) : 0;
  const suffix = numericMatch ? value.slice(numericMatch[1].length) : value;
  const animatedValue = useAnimatedCounter(numericValue, 1200, delay + 200);

  const displayValue = numericMatch
    ? animatedValue.toLocaleString() + suffix
    : value;

  return (
    <div
      className={cn(
        "bg-card border rounded-lg p-5 relative overflow-hidden opacity-0 animate-fade-up group hover:border-primary/30 transition-all duration-300",
        colors.border
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Sweep highlight */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-foreground/[0.02] to-transparent animate-sweep" />
      </div>

      {/* Hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-primary/[0.03] to-transparent" />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
          <p className="text-2xl font-mono font-semibold tracking-tight tabular-nums">{displayValue}</p>
          {change && (
            <p className={cn(
              "text-xs font-mono mt-1.5",
              changeType === "up" && "text-primary",
              changeType === "down" && "text-destructive",
              changeType === "neutral" && "text-muted-foreground",
            )}>
              {change}
            </p>
          )}
        </div>
        <div className={cn("w-9 h-9 rounded-md flex items-center justify-center transition-transform duration-300 group-hover:scale-110", colors.iconBg, colors.glow)}>
          <Icon className={cn("w-4 h-4", colors.iconText)} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
