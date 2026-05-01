"use client";

import PageHeader from "@/components/layout/PageHeader";
import { Mail, Plus, CheckCircle, XCircle, Server, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SendingProfile {
  id: string;
  name: string;
  host: string;
  fromAddress: string;
  username: string;
  status: "verified" | "failed" | "pending";
  usedIn: number;
  lastUsed: string;
}

const mockProfiles: SendingProfile[] = [
  { id: "1", name: "Primary SMTP", host: "smtp.phishforge.io:587", fromAddress: "notifications@acmecorp.io", username: "phishforge", status: "verified", usedIn: 32, lastUsed: "2026-03-18" },
  { id: "2", name: "Backup Server", host: "smtp2.phishforge.io:587", fromAddress: "alerts@internal-it.com", username: "backup-relay", status: "verified", usedIn: 8, lastUsed: "2026-03-12" },
  { id: "3", name: "SMS Gateway", host: "sms-gw.phishforge.io:443", fromAddress: "+1 (555) 012-3456", username: "sms-relay", status: "verified", usedIn: 11, lastUsed: "2026-03-15" },
  { id: "4", name: "Dev Environment", host: "dev-smtp.local:2525", fromAddress: "test@dev.phishforge.io", username: "dev-test", status: "failed", usedIn: 0, lastUsed: "—" },
];

const statusConfig = {
  verified: { icon: CheckCircle, label: "Verified", style: "text-primary" },
  failed: { icon: XCircle, label: "Failed", style: "text-destructive" },
  pending: { icon: Server, label: "Pending", style: "text-accent" },
};

export default function Page() {
  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Mail}
        title="Sending Profiles"
        subtitle={`${mockProfiles.length} profiles · ${mockProfiles.filter(p => p.status === "verified").length} verified`}
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider">
            <Plus className="w-3.5 h-3.5" /> New Profile
          </Button>
        }
      />

      <div className="space-y-3">
        {mockProfiles.map((profile, i) => {
          const Status = statusConfig[profile.status];
          return (
            <div
              key={profile.id}
              className="bg-card border border-border/60 rounded-lg p-5 hover:border-primary/30 transition-all group opacity-0 animate-fade-up"
              style={{ animationDelay: `${100 + i * 60}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-md bg-secondary/50 border border-border/60 flex items-center justify-center">
                    <Server className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-sm font-medium text-foreground/90">{profile.name}</h3>
                      <Status.icon className={cn("w-3.5 h-3.5", Status.style)} />
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground/50">
                      <span>{profile.host}</span>
                      <span>From: {profile.fromAddress}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right text-[10px] font-mono text-muted-foreground/50">
                    <p className="tabular-nums">{profile.usedIn} campaigns</p>
                    <p>Last used {profile.lastUsed}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="outline" size="sm" className="text-[10px] font-mono h-7">Test</Button>
                    <button className="p-1.5 rounded hover:bg-secondary"><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></button>
                    <button className="p-1.5 rounded hover:bg-secondary"><Trash2 className="w-3.5 h-3.5 text-destructive/70" /></button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
