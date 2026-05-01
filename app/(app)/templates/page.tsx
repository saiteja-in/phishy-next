"use client";

import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import { FileText, Plus, Eye, Copy, Pencil, Trash2, Mail, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Template {
  id: string;
  name: string;
  subject: string;
  category: "credential" | "malware" | "social" | "executive";
  usedIn: number;
  clickRate: number;
  lastModified: string;
  hasAttachment: boolean;
}

const categoryStyles: Record<string, string> = {
  credential: "bg-destructive/10 text-destructive border-destructive/20",
  malware: "bg-threat-high/10 text-threat-high border-threat-high/20",
  social: "bg-accent/10 text-accent border-accent/20",
  executive: "bg-primary/10 text-primary border-primary/20",
};

const mockTemplates: Template[] = [
  { id: "1", name: "IT Password Reset", subject: "Action Required: Your password expires in 24 hours", category: "credential", usedIn: 14, clickRate: 18.7, lastModified: "2026-03-18", hasAttachment: false },
  { id: "2", name: "Invoice Payment Due", subject: "Invoice #INV-2847 — Payment Overdue", category: "social", usedIn: 8, clickRate: 31.2, lastModified: "2026-03-15", hasAttachment: true },
  { id: "3", name: "CEO Wire Transfer", subject: "Urgent: Wire transfer needed today", category: "executive", usedIn: 3, clickRate: 23.4, lastModified: "2026-03-12", hasAttachment: false },
  { id: "4", name: "Delivery Notification", subject: "Your package is ready for pickup", category: "social", usedIn: 11, clickRate: 28.9, lastModified: "2026-03-10", hasAttachment: false },
  { id: "5", name: "Shared Document", subject: "Document shared with you: Q1_Budget.xlsx", category: "malware", usedIn: 6, clickRate: 22.1, lastModified: "2026-03-08", hasAttachment: true },
  { id: "6", name: "HR Benefits Open Enrollment", subject: "Open Enrollment starts Monday — update your selections", category: "credential", usedIn: 4, clickRate: 15.3, lastModified: "2026-03-05", hasAttachment: false },
  { id: "7", name: "Okta SSO Session Expired", subject: "Your Okta session has expired — re-authenticate now", category: "credential", usedIn: 9, clickRate: 34.7, lastModified: "2026-03-02", hasAttachment: false },
  { id: "8", name: "Slack Workspace Invite", subject: "You've been invited to join a Slack workspace", category: "social", usedIn: 5, clickRate: 19.6, lastModified: "2026-02-28", hasAttachment: false },
];

export default function Page() {
  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={FileText}
        title="Email Templates"
        subtitle={`${mockTemplates.length} templates · Avg click rate ${(mockTemplates.reduce((a, t) => a + t.clickRate, 0) / mockTemplates.length).toFixed(1)}%`}
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider">
            <Plus className="w-3.5 h-3.5" /> New Template
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {mockTemplates.map((template, i) => (
          <div
            key={template.id}
            className="bg-card border border-border/60 rounded-lg p-5 hover:border-primary/30 transition-all group cursor-pointer opacity-0 animate-fade-up"
            style={{ animationDelay: `${100 + i * 60}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className={cn("text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border", categoryStyles[template.category])}>
                  {template.category}
                </span>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1 rounded hover:bg-secondary"><Eye className="w-3.5 h-3.5 text-muted-foreground" /></button>
                <button className="p-1 rounded hover:bg-secondary"><Copy className="w-3.5 h-3.5 text-muted-foreground" /></button>
                <button className="p-1 rounded hover:bg-secondary"><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></button>
                <button className="p-1 rounded hover:bg-secondary"><Trash2 className="w-3.5 h-3.5 text-destructive/70" /></button>
              </div>
            </div>

            <h3 className="text-sm font-medium text-foreground/90 mb-1">{template.name}</h3>
            <p className="text-[11px] text-muted-foreground/70 font-mono mb-4 line-clamp-1">{template.subject}</p>

            <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground/60">
              <div className="flex items-center gap-3">
                <span className="tabular-nums">Used in {template.usedIn} campaigns</span>
                {template.hasAttachment && (
                  <span className="flex items-center gap-1 text-accent">
                    <AlertTriangle className="w-3 h-3" /> Attachment
                  </span>
                )}
              </div>
              <span className="text-primary tabular-nums">{template.clickRate}% click</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
