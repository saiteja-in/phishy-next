"use client";

import PageHeader from "@/components/layout/PageHeader";
import { Settings as SettingsIcon, Shield, Bell, Globe, Key, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Page() {
  return (
    <div className="p-6 space-y-6 max-w-[1000px] mx-auto">
      <PageHeader icon={SettingsIcon} title="System Settings" subtitle="Manage your PhishForge Cloud configuration" />

      <Tabs defaultValue="general" className="opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <TabsList className="bg-secondary/50 border border-border/60 h-9">
          <TabsTrigger value="general" className="text-xs font-mono data-[state=active]:bg-card">General</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs font-mono data-[state=active]:bg-card">Notifications</TabsTrigger>
          <TabsTrigger value="security" className="text-xs font-mono data-[state=active]:bg-card">Security</TabsTrigger>
          <TabsTrigger value="api" className="text-xs font-mono data-[state=active]:bg-card">API Keys</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4 space-y-6">
          <div className="bg-card border border-border/60 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" /> Organization
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Organization Name</Label>
                <Input defaultValue="Acme Corporation" className="bg-secondary/50 border-border/60 text-sm font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Primary Domain</Label>
                <Input defaultValue="acmecorp.io" className="bg-secondary/50 border-border/60 text-sm font-mono" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">GoPhish API Endpoint</Label>
              <Input defaultValue="https://gophish.acmecorp.io/api" className="bg-secondary/50 border-border/60 text-sm font-mono" />
            </div>
          </div>

          <div className="bg-card border border-border/60 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Shield className="w-3.5 h-3.5" /> Campaign Defaults
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/90">Auto-redirect after credential capture</p>
                  <p className="text-[10px] font-mono text-muted-foreground/50">Redirect targets to a safe page after submission</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/90">Capture passwords</p>
                  <p className="text-[10px] font-mono text-muted-foreground/50">Store submitted passwords (hashed) for analysis</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/90">Auto-enroll failed users in training</p>
                  <p className="text-[10px] font-mono text-muted-foreground/50">Automatically assign training modules to users who click</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <div className="bg-card border border-border/60 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Bell className="w-3.5 h-3.5" /> Alert Preferences
            </h3>
            <div className="space-y-3">
              {[
                { label: "Credential submitted", desc: "Alert when a target submits credentials", on: true },
                { label: "Campaign completed", desc: "Alert when all emails have been delivered", on: true },
                { label: "Phish reported", desc: "Alert when a target reports the phish to SOC", on: false },
                { label: "High-risk click", desc: "Alert for C-suite or high-privilege account clicks", on: true },
              ].map((n) => (
                <div key={n.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-foreground/90">{n.label}</p>
                    <p className="text-[10px] font-mono text-muted-foreground/50">{n.desc}</p>
                  </div>
                  <Switch defaultChecked={n.on} />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <div className="bg-card border border-border/60 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Users className="w-3.5 h-3.5" /> Access Control
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/90">Multi-factor authentication</p>
                  <p className="text-[10px] font-mono text-muted-foreground/50">Require MFA for all operator accounts</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/90">IP allowlist</p>
                  <p className="text-[10px] font-mono text-muted-foreground/50">Restrict dashboard access to specific IPs</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground/90">Audit logging</p>
                  <p className="text-[10px] font-mono text-muted-foreground/50">Log all operator actions for compliance</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="api" className="mt-4">
          <div className="bg-card border border-border/60 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Key className="w-3.5 h-3.5" /> API Configuration
            </h3>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">GoPhish API Key</Label>
              <div className="flex gap-2">
                <Input defaultValue="••••••••••••••••••••••" type="password" className="bg-secondary/50 border-border/60 text-sm font-mono flex-1" />
                <Button variant="outline" size="sm" className="text-xs font-mono">Reveal</Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Webhook URL</Label>
              <Input defaultValue="https://hooks.phishforge.io/gophish/events" className="bg-secondary/50 border-border/60 text-sm font-mono" />
            </div>
            <Button size="sm" className="text-xs font-mono uppercase tracking-wider mt-2">Regenerate API Key</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
