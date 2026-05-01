"use client";

import { useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { BarChart3, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import ReportBuilder from "@/components/reports/ReportBuilder";

const clickRateOverTime = [
  { month: "Oct", rate: 32.1, reported: 8.2 },
  { month: "Nov", rate: 28.4, reported: 12.5 },
  { month: "Dec", rate: 25.7, reported: 15.1 },
  { month: "Jan", rate: 27.3, reported: 18.9 },
  { month: "Feb", rate: 22.8, reported: 22.4 },
  { month: "Mar", rate: 24.1, reported: 24.7 },
];

const departmentRisk = [
  { dept: "Sales", clickRate: 33.4, submitted: 12.1 },
  { dept: "Finance", clickRate: 26.4, submitted: 8.7 },
  { dept: "Marketing", clickRate: 31.3, submitted: 11.2 },
  { dept: "Engineering", clickRate: 15.7, submitted: 3.2 },
  { dept: "HR", clickRate: 23.5, submitted: 7.1 },
  { dept: "C-Suite", clickRate: 33.3, submitted: 16.7 },
  { dept: "Support", clickRate: 24.4, submitted: 6.8 },
];

const attackTypeBreakdown = [
  { name: "Email", value: 58, color: "hsl(200, 70%, 50%)" },
  { name: "SMS", value: 22, color: "hsl(38, 88%, 55%)" },
  { name: "Voice", value: 12, color: "hsl(152, 72%, 42%)" },
  { name: "AI Clone", value: 8, color: "hsl(0, 72%, 51%)" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border/60 rounded-md px-3 py-2 shadow-lg">
      <p className="text-[10px] font-mono text-muted-foreground mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-xs font-mono tabular-nums" style={{ color: p.color }}>
          {p.name}: {p.value}%
        </p>
      ))}
    </div>
  );
};

export default function Page() {
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={BarChart3}
        title="Security Analytics"
        subtitle="Organization-wide phishing resilience metrics"
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider" onClick={() => setReportOpen(true)}>
            <FileText className="w-3.5 h-3.5" /> Generate Report
          </Button>
        }
      />

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
        {[
          { label: "Total Campaigns", value: "47", sub: "Last 6 months" },
          { label: "Avg Click Rate", value: "24.1%", sub: "↓ 8% from Q3" },
          { label: "Users Trained", value: "1,847", sub: "Post-failure modules" },
          { label: "Org Risk Score", value: "37/100", sub: "Moderate risk" },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border/60 rounded-lg p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/60 mb-1">{s.label}</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-foreground">{s.value}</p>
            <p className="text-[10px] font-mono text-muted-foreground/40 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Click rate trend */}
        <div className="lg:col-span-2 bg-card border border-border/60 rounded-lg p-5 opacity-0 animate-fade-up" style={{ animationDelay: "200ms" }}>
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">Click Rate vs Report Rate Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={clickRateOverTime}>
              <defs>
                <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="reportGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(152, 72%, 42%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(152, 72%, 42%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 15%, 16%)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: "JetBrains Mono", fill: "hsl(220, 10%, 48%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fontFamily: "JetBrains Mono", fill: "hsl(220, 10%, 48%)" }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="rate" name="Click Rate" stroke="hsl(0, 72%, 51%)" fill="url(#clickGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="reported" name="Report Rate" stroke="hsl(152, 72%, 42%)" fill="url(#reportGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Attack type pie */}
        <div className="bg-card border border-border/60 rounded-lg p-5 opacity-0 animate-fade-up" style={{ animationDelay: "300ms" }}>
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">Attack Vector Mix</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={attackTypeBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" stroke="none">
                {attackTypeBreakdown.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {attackTypeBreakdown.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                <span>{item.name}</span>
                <span className="ml-auto tabular-nums text-foreground/80">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department risk */}
      <div className="bg-card border border-border/60 rounded-lg p-5 opacity-0 animate-fade-up" style={{ animationDelay: "400ms" }}>
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4">Department Risk Comparison</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={departmentRisk} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 15%, 16%)" />
            <XAxis dataKey="dept" tick={{ fontSize: 10, fontFamily: "JetBrains Mono", fill: "hsl(220, 10%, 48%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fontFamily: "JetBrains Mono", fill: "hsl(220, 10%, 48%)" }} axisLine={false} tickLine={false} unit="%" />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="clickRate" name="Click Rate" fill="hsl(38, 88%, 55%)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="submitted" name="Credentials" fill="hsl(0, 72%, 51%)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ReportBuilder open={reportOpen} onOpenChange={setReportOpen} />
    </div>
  );
}
