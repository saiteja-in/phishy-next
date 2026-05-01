"use client";

import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import { Globe, Plus, Eye, Copy, Pencil, Trash2, Lock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LandingPage {
  id: string;
  name: string;
  url: string;
  captureCredentials: boolean;
  capturePasswords: boolean;
  redirectUrl: string;
  usedIn: number;
  lastModified: string;
}

const mockPages: LandingPage[] = [
  { id: "1", name: "Office 365 Login", url: "/login/o365", captureCredentials: true, capturePasswords: true, redirectUrl: "https://office.com", usedIn: 12, lastModified: "2026-03-17" },
  { id: "2", name: "Google Sign-In", url: "/login/google", captureCredentials: true, capturePasswords: true, redirectUrl: "https://google.com", usedIn: 8, lastModified: "2026-03-14" },
  { id: "3", name: "Okta SSO Portal", url: "/login/okta", captureCredentials: true, capturePasswords: false, redirectUrl: "https://okta.com", usedIn: 9, lastModified: "2026-03-12" },
  { id: "4", name: "DocuSign Agreement", url: "/sign/doc", captureCredentials: true, capturePasswords: false, redirectUrl: "https://docusign.com", usedIn: 4, lastModified: "2026-03-08" },
  { id: "5", name: "Security Training Redirect", url: "/training", captureCredentials: false, capturePasswords: false, redirectUrl: "/training/module-1", usedIn: 6, lastModified: "2026-03-05" },
  { id: "6", name: "Slack Workspace Join", url: "/join/slack", captureCredentials: true, capturePasswords: true, redirectUrl: "https://slack.com", usedIn: 5, lastModified: "2026-03-01" },
];

export default function Page() {
  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Globe}
        title="Landing Pages"
        subtitle={`${mockPages.length} pages · ${mockPages.filter(p => p.captureCredentials).length} with credential capture`}
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider">
            <Plus className="w-3.5 h-3.5" /> New Landing Page
          </Button>
        }
      />

      <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <div className="divide-y divide-border/40">
          {mockPages.map((page) => (
            <div key={page.id} className="px-5 py-4 flex items-center justify-between hover:bg-secondary/30 transition-colors group cursor-pointer">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-9 h-9 rounded-md bg-secondary/50 border border-border/60 flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm text-foreground/90">{page.name}</h3>
                    {page.captureCredentials && (
                      <span className="flex items-center gap-1 text-[9px] font-mono uppercase text-destructive/80 bg-destructive/10 px-1.5 py-0.5 rounded border border-destructive/20">
                        <Lock className="w-2.5 h-2.5" /> Capture
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-mono text-muted-foreground/50">{page.url}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] font-mono text-muted-foreground/60 tabular-nums">{page.usedIn} campaigns</p>
                  <p className="text-[10px] font-mono text-muted-foreground/40">{page.lastModified}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 rounded hover:bg-secondary"><Eye className="w-3.5 h-3.5 text-muted-foreground" /></button>
                  <button className="p-1.5 rounded hover:bg-secondary"><ExternalLink className="w-3.5 h-3.5 text-muted-foreground" /></button>
                  <button className="p-1.5 rounded hover:bg-secondary"><Copy className="w-3.5 h-3.5 text-muted-foreground" /></button>
                  <button className="p-1.5 rounded hover:bg-secondary"><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></button>
                  <button className="p-1.5 rounded hover:bg-secondary"><Trash2 className="w-3.5 h-3.5 text-destructive/70" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
