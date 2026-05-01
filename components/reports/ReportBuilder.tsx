"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { FileText, Download, Calendar, CheckCircle2, BarChart3, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const reportSections = [
  { id: "summary", label: "Executive Summary", icon: Shield, description: "Risk score, key metrics, trend overview" },
  { id: "campaigns", label: "Campaign Results", icon: BarChart3, description: "Per-campaign breakdown with funnel data" },
  { id: "departments", label: "Department Risk", icon: Users, description: "Click rates and credentials by department" },
  { id: "targets", label: "High-Risk Users", icon: Users, description: "Users who submitted credentials" },
  { id: "trends", label: "Trend Analysis", icon: BarChart3, description: "6-month click rate and report rate trends" },
];

const ReportBuilder = ({ open, onOpenChange }: Props) => {
  const [selected, setSelected] = useState<string[]>(["summary", "campaigns", "departments"]);
  const [generated, setGenerated] = useState(false);

  const toggleSection = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border/60 max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-foreground">
            <FileText className="w-4 h-4 text-primary" />
            Generate Executive Report
          </DialogTitle>
        </DialogHeader>

        {!generated ? (
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Report Title</Label>
              <Input
                defaultValue="Q1 2026 Phishing Simulation Report"
                className="bg-secondary/50 border-border/60 text-sm font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Date Range</Label>
                <Input type="date" defaultValue="2026-01-01" className="bg-secondary/50 border-border/60 text-xs font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">To</Label>
                <Input type="date" defaultValue="2026-03-22" className="bg-secondary/50 border-border/60 text-xs font-mono" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Include Sections</Label>
              {reportSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => toggleSection(section.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-md border transition-all text-left",
                    selected.includes(section.id)
                      ? "bg-primary/5 border-primary/30"
                      : "bg-secondary/30 border-border/40 opacity-60 hover:opacity-80"
                  )}
                >
                  <section.icon className={cn("w-3.5 h-3.5 shrink-0", selected.includes(section.id) ? "text-primary" : "text-muted-foreground")} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-foreground/90">{section.label}</p>
                    <p className="text-[10px] text-muted-foreground/50 truncate">{section.description}</p>
                  </div>
                  {selected.includes(section.id) && <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
              <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="text-xs font-mono uppercase tracking-wider gap-2"
                onClick={() => setGenerated(true)}
              >
                <FileText className="w-3.5 h-3.5" /> Generate Report
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 mt-2 opacity-0 animate-fade-up" style={{ animationDuration: "0.4s" }}>
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-sm font-mono font-medium text-foreground mb-1">Report Generated</h3>
              <p className="text-xs text-muted-foreground/60 font-mono">Q1 2026 Phishing Simulation Report</p>
              <p className="text-[10px] text-muted-foreground/40 font-mono mt-1">{selected.length} sections · 12 pages · PDF format</p>
            </div>

            <div className="bg-card border border-border/40 rounded-md p-4 space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/50">Report Preview</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-muted-foreground">Org Risk Score</span>
                  <span className="text-accent tabular-nums">37/100</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-muted-foreground">Avg Click Rate</span>
                  <span className="text-destructive tabular-nums">24.1%</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-muted-foreground">Campaigns Analyzed</span>
                  <span className="text-foreground tabular-nums">47</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-muted-foreground">Highest Risk Dept</span>
                  <span className="text-destructive">C-Suite (33.3%)</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
              <Button variant="outline" size="sm" className="text-xs font-mono gap-2">
                <Calendar className="w-3 h-3" /> Schedule Weekly
              </Button>
              <Button size="sm" className="text-xs font-mono uppercase tracking-wider gap-2">
                <Download className="w-3.5 h-3.5" /> Download PDF
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ReportBuilder;
