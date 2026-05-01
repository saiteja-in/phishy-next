"use client";

import { useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Mail, Plus, CheckCircle, XCircle, AlertCircle, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

type ApiProfile = {
  id: string;
  name: string;
  fromName: string;
  fromEmail: string;
  replyTo: string | null;
  verified: boolean;
  updatedAt: string;
  _count: { campaigns: number };
};

export default function Page() {
  const [items, setItems] = useState<ApiProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ApiProfile | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [fromName, setFromName] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [verified, setVerified] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sending-profiles");
      if (!res.ok) throw new Error("Failed to load");
      setItems(await res.json());
    } catch {
      toast.error("Could not load sending profiles");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setName("");
    setFromName("");
    setFromEmail("");
    setReplyTo("");
    setVerified(false);
    setDialogOpen(true);
  }

  function openEdit(p: ApiProfile) {
    setEditing(p);
    setName(p.name);
    setFromName(p.fromName);
    setFromEmail(p.fromEmail);
    setReplyTo(p.replyTo ?? "");
    setVerified(p.verified);
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        fromName: fromName.trim(),
        fromEmail: fromEmail.trim(),
        replyTo: replyTo.trim() || null,
        verified,
      };
      const url = editing ? `/api/sending-profiles/${editing.id}` : "/api/sending-profiles";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Save failed");
      toast.success(editing ? "Profile updated" : "Profile created");
      setDialogOpen(false);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/sending-profiles/${deleteId}`, { method: "DELETE" });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Delete failed");
      toast.success("Profile deleted");
      setDeleteId(null);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  const statusConfig = {
    verified: { icon: CheckCircle, label: "Verified", style: "text-primary" },
    failed: { icon: XCircle, label: "Failed", style: "text-destructive" },
    pending: { icon: AlertCircle, label: "Pending", style: "text-accent" },
  };

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Mail}
        title="Sending Profiles"
        subtitle={
          loading
            ? "Loading…"
            : `${items.length} profiles · ${items.filter((p) => p.verified).length} marked verified`
        }
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider" onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" /> New Profile
          </Button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((profile, i) => {
            const statusKey = profile.verified ? "verified" : "pending";
            const Status = statusConfig[statusKey];
            return (
              <div
                key={profile.id}
                className="bg-card border border-border/60 rounded-lg p-5 hover:border-primary/30 transition-all group opacity-0 animate-fade-up"
                style={{ animationDelay: `${100 + i * 60}ms` }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-secondary/50 border border-border/60 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h3 className="text-sm font-medium text-foreground/90">{profile.name}</h3>
                        <Status.icon className={cn("w-3.5 h-3.5 shrink-0", Status.style)} />
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-[10px] font-mono text-muted-foreground/50">
                        <span className="truncate">
                          {profile.fromName} &lt;{profile.fromEmail}&gt;
                        </span>
                        <span className="text-muted-foreground/40">Resend sender</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right text-[10px] font-mono text-muted-foreground/50 hidden sm:block">
                      <p className="tabular-nums">{profile._count.campaigns} campaigns</p>
                      <p>Updated {new Date(profile.updatedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button type="button" className="p-1.5 rounded hover:bg-secondary" onClick={() => openEdit(profile)}>
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      <button type="button" className="p-1.5 rounded hover:bg-secondary" onClick={() => setDeleteId(profile.id)}>
                        <Trash2 className="w-3.5 h-3.5 text-destructive/70" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/60 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-mono uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              {editing ? "Edit Profile" : "New Sending Profile"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">Label</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-secondary/50 border-border/60 text-sm font-mono" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">From name</Label>
              <Input value={fromName} onChange={(e) => setFromName(e.target.value)} className="bg-secondary/50 border-border/60 text-xs font-mono" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">From email</Label>
              <Input value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} className="bg-secondary/50 border-border/60 text-xs font-mono" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">Reply-To (optional)</Label>
              <Input value={replyTo} onChange={(e) => setReplyTo(e.target.value)} className="bg-secondary/50 border-border/60 text-xs font-mono" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border/60 px-3 py-2">
              <Label htmlFor="verified" className="text-[10px] font-mono uppercase text-muted-foreground cursor-pointer">
                Mark verified (DNS/domain ready)
              </Label>
              <Switch id="verified" checked={verified} onCheckedChange={setVerified} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="text-xs font-mono"
              disabled={saving || !name.trim() || !fromName.trim() || !fromEmail.includes("@")}
              onClick={handleSave}
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-mono uppercase tracking-wider">Delete profile?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-mono text-muted-foreground">
              Cannot delete while referenced by a campaign.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs font-mono">Cancel</AlertDialogCancel>
            <AlertDialogAction className="text-xs font-mono bg-destructive text-destructive-foreground" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
