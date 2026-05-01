"use client";

import { useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Globe, Plus, Pencil, Trash2, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

type ApiLanding = {
  id: string;
  name: string;
  slug: string;
  redirectUrl: string | null;
  htmlContent: string | null;
  capturesCredentials: boolean;
  updatedAt: string;
  _count: { campaigns: number };
};

export default function Page() {
  const [items, setItems] = useState<ApiLanding[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ApiLanding | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [capturesCredentials, setCapturesCredentials] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/landing-pages");
      if (!res.ok) throw new Error("Failed to load");
      setItems(await res.json());
    } catch {
      toast.error("Could not load landing pages");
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
    setSlug("");
    setRedirectUrl("");
    setHtmlContent("");
    setCapturesCredentials(false);
    setDialogOpen(true);
  }

  function openEdit(p: ApiLanding) {
    setEditing(p);
    setName(p.name);
    setSlug(p.slug);
    setRedirectUrl(p.redirectUrl ?? "");
    setHtmlContent(p.htmlContent ?? "");
    setCapturesCredentials(p.capturesCredentials);
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = editing
        ? {
            name,
            slug: slug.trim() || undefined,
            redirectUrl: redirectUrl.trim() || null,
            htmlContent: htmlContent.trim() || null,
            capturesCredentials,
          }
        : {
            name,
            slug: slug.trim() || undefined,
            redirectUrl: redirectUrl.trim() || null,
            htmlContent: htmlContent.trim() || null,
            capturesCredentials,
          };

      const url = editing ? `/api/landing-pages/${editing.id}` : "/api/landing-pages";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Save failed");
      toast.success(editing ? "Landing page updated" : "Landing page created");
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
      const res = await fetch(`/api/landing-pages/${deleteId}`, { method: "DELETE" });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Delete failed");
      toast.success("Landing page deleted");
      setDeleteId(null);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Globe}
        title="Landing Pages"
        subtitle={
          loading
            ? "Loading…"
            : `${items.length} pages · ${items.filter((p) => p.capturesCredentials).length} with credential capture`
        }
        actions={
          <Button size="sm" className="gap-2 text-xs font-mono uppercase tracking-wider" onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" /> New Landing Page
          </Button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : (
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "100ms" }}>
          <div className="divide-y divide-border/40">
            {items.map((page) => (
              <div key={page.id} className="px-5 py-4 flex items-center justify-between hover:bg-secondary/30 transition-colors group">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-secondary/50 border border-border/60 flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <h3 className="text-sm text-foreground/90">{page.name}</h3>
                      {page.capturesCredentials && (
                        <span className="flex items-center gap-1 text-[9px] font-mono uppercase text-destructive/80 bg-destructive/10 px-1.5 py-0.5 rounded border border-destructive/20">
                          <Lock className="w-2.5 h-2.5" /> Capture
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground/50">
                      /l/{page.slug}
                      {page.redirectUrl ? ` · → ${page.redirectUrl}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-mono text-muted-foreground/60 tabular-nums">
                      {page._count.campaigns} campaigns
                    </p>
                    <p className="text-[10px] font-mono text-muted-foreground/40">
                      {new Date(page.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button type="button" className="p-1.5 rounded hover:bg-secondary" onClick={() => openEdit(page)}>
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button type="button" className="p-1.5 rounded hover:bg-secondary" onClick={() => setDeleteId(page.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-destructive/70" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/60 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm font-mono uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              {editing ? "Edit Landing Page" : "New Landing Page"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-secondary/50 border-border/60 text-sm font-mono" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">Slug (optional)</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="bg-secondary/50 border-border/60 text-xs font-mono"
                placeholder="auto from name"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">Redirect URL</Label>
              <Input
                value={redirectUrl}
                onChange={(e) => setRedirectUrl(e.target.value)}
                className="bg-secondary/50 border-border/60 text-xs font-mono"
                placeholder="https://…"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground">HTML content (optional hosted page)</Label>
              <Textarea
                value={htmlContent}
                onChange={(e) => setHtmlContent(e.target.value)}
                rows={6}
                className="bg-secondary/50 border-border/60 text-xs font-mono"
              />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border/60 px-3 py-2">
              <Label className="text-[10px] font-mono uppercase text-muted-foreground cursor-pointer" htmlFor="cap-creds">
                Credential capture
              </Label>
              <Switch id="cap-creds" checked={capturesCredentials} onCheckedChange={setCapturesCredentials} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" className="text-xs font-mono" disabled={saving || !name.trim()} onClick={handleSave}>
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-mono uppercase tracking-wider">Delete landing page?</AlertDialogTitle>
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
