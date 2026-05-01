"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Crosshair, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Opt = { id: string; name: string; extra?: string };

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

const NewCampaignDialog = ({ open, onOpenChange, onCreated }: Props) => {
  const [loadingOpts, setLoadingOpts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [templates, setTemplates] = useState<Opt[]>([]);
  const [groups, setGroups] = useState<Opt[]>([]);
  const [pages, setPages] = useState<Opt[]>([]);
  const [profiles, setProfiles] = useState<Opt[]>([]);

  const [name, setName] = useState("");
  const [attackType, setAttackType] = useState("phish");
  const [templateId, setTemplateId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [landingPageId, setLandingPageId] = useState("");
  const [sendingProfileId, setSendingProfileId] = useState("");
  const [launchDate, setLaunchDate] = useState("");
  const [status, setStatus] = useState<"draft" | "scheduled">("draft");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setLoadingOpts(true);
      try {
        const [tRes, gRes, lRes, sRes] = await Promise.all([
          fetch("/api/email-templates"),
          fetch("/api/target-groups"),
          fetch("/api/landing-pages"),
          fetch("/api/sending-profiles"),
        ]);
        if (!tRes.ok || !gRes.ok || !lRes.ok || !sRes.ok) throw new Error("Load failed");
        const [tData, gData, lData, sData] = await Promise.all([
          tRes.json(),
          gRes.json(),
          lRes.json(),
          sRes.json(),
        ]);
        if (cancelled) return;
        setTemplates(
          tData.map((x: { id: string; name: string; subject: string }) => ({
            id: x.id,
            name: x.name,
            extra: x.subject,
          }))
        );
        setGroups(
          gData.map((x: { id: string; name: string; _count: { targets: number } }) => ({
            id: x.id,
            name: x.name,
            extra: `${x._count.targets} targets`,
          }))
        );
        setPages(
          lData.map((x: { id: string; name: string; slug: string }) => ({
            id: x.id,
            name: x.name,
            extra: x.slug,
          }))
        );
        setProfiles(
          sData.map((x: { id: string; name: string; fromEmail: string }) => ({
            id: x.id,
            name: x.name,
            extra: x.fromEmail,
          }))
        );

        setTemplateId("");
        setGroupId("");
        setLandingPageId("");
        setSendingProfileId("");
      } catch {
        if (!cancelled) toast.error("Could not load campaign options");
      } finally {
        if (!cancelled) setLoadingOpts(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error("Campaign name is required");
      return;
    }
    if (!templateId || !groupId || !landingPageId || !sendingProfileId) {
      toast.error("Select template, group, landing page, and sending profile");
      return;
    }

    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        name: name.trim(),
        type: attackType,
        templateId,
        groupId,
        landingPageId,
        sendingProfileId,
        status,
      };
      if (launchDate) body.launchAt = `${launchDate}T12:00:00.000Z`;

      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Could not create campaign");
      toast.success("Campaign created");
      setName("");
      setAttackType("phish");
      setLaunchDate("");
      setStatus("draft");
      onOpenChange(false);
      onCreated?.();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Create failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border/60 max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-foreground">
            <Crosshair className="w-4 h-4 text-primary" />
            New Campaign
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {loadingOpts && (
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading options…
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Campaign Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Q1 Executive Phishing Test"
              className="bg-secondary/50 border-border/60 text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Attack Type</Label>
              <Select value={attackType} onValueChange={setAttackType}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="phish" className="text-xs font-mono">
                    Email Phishing
                  </SelectItem>
                  <SelectItem value="smish" className="text-xs font-mono">
                    SMS (Smishing)
                  </SelectItem>
                  <SelectItem value="vish" className="text-xs font-mono">
                    Voice (Vishing)
                  </SelectItem>
                  <SelectItem value="ai-clone" className="text-xs font-mono">
                    AI Clone
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Initial status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as "draft" | "scheduled")}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="draft" className="text-xs font-mono">
                    Draft
                  </SelectItem>
                  <SelectItem value="scheduled" className="text-xs font-mono">
                    Scheduled
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Email Template</Label>
              <Select value={templateId} onValueChange={setTemplateId} disabled={loadingOpts}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  {templates.map((t) => (
                    <SelectItem key={t.id} value={t.id} className="text-xs font-mono">
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Target Group</Label>
              <Select value={groupId} onValueChange={setGroupId} disabled={loadingOpts}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={g.id} className="text-xs font-mono">
                      {g.name} ({g.extra})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Landing Page</Label>
              <Select value={landingPageId} onValueChange={setLandingPageId} disabled={loadingOpts}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select page" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  {pages.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="text-xs font-mono">
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Sending Profile</Label>
              <Select value={sendingProfileId} onValueChange={setSendingProfileId} disabled={loadingOpts}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select profile" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="text-xs font-mono">
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Launch date (optional)</Label>
            <Input
              type="date"
              value={launchDate}
              onChange={(e) => setLaunchDate(e.target.value)}
              className="bg-secondary/50 border-border/60 text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
            <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="text-xs font-mono uppercase tracking-wider gap-2"
              disabled={submitting || loadingOpts}
              onClick={handleSubmit}
            >
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
              Create Campaign
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NewCampaignDialog;
