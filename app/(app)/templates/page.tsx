"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import { FileText, Plus, Pencil, Trash2, Mail, Loader2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

type ApiTemplate = {
  id: string;
  name: string;
  subject: string;
  category: string | null;
  htmlBody: string;
  description: string | null;
  updatedAt: string;
  _count: { campaigns: number };
};

const categoryStyles: Record<string, string> = {
  credential: "bg-destructive/10 text-destructive border-destructive/20",
  malware: "bg-threat-high/10 text-threat-high border-threat-high/20",
  social: "bg-accent/10 text-accent border-accent/20",
  executive: "bg-primary/10 text-primary border-primary/20",
};

function displayCategory(cat: string | null): keyof typeof categoryStyles {
  const c = (cat ?? "credential").toLowerCase();
  if (c in categoryStyles) return c as keyof typeof categoryStyles;
  return "social";
}

export default function Page() {
  const [items, setItems] = useState<ApiTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ApiTemplate | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<string>("credential");
  const [description, setDescription] = useState("");
  const [htmlBody, setHtmlBody] = useState("<p>Hello {{firstName}},</p>\n");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/email-templates");
      if (!res.ok) throw new Error("Failed to load templates");
      const data = await res.json();
      setItems(data);
    } catch {
      toast.error("Could not load templates");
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
    setSubject("");
    setCategory("credential");
    setDescription("");
    setHtmlBody("<p>Hello {{firstName}},</p>\n");
    setDialogOpen(true);
  }

  function openEdit(t: ApiTemplate) {
    setEditing(t);
    setName(t.name);
    setSubject(t.subject);
    setCategory(displayCategory(t.category));
    setDescription(t.description ?? "");
    setHtmlBody(t.htmlBody);
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = {
        name,
        subject,
        htmlBody,
        category: category || null,
        description: description.trim() || null,
      };
      const url = editing ? `/api/email-templates/${editing.id}` : "/api/email-templates";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Save failed");
      toast.success(editing ? "Template updated" : "Template created");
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
      const res = await fetch(`/api/email-templates/${deleteId}`, { method: "DELETE" });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Delete failed");
      toast.success("Template deleted");
      setDeleteId(null);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={FileText}
        title="Email Templates"
        subtitle={
          loading
            ? "Loading…"
            : `${items.length} template${items.length === 1 ? "" : "s"} · Used in campaigns shown per card`
        }
        actions={
          <Button
            size="sm"
            className="gap-2 text-xs font-mono uppercase tracking-wider"
            onClick={openCreate}
          >
            <Plus className="w-3.5 h-3.5" /> New Template
          </Button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((template, i) => {
            const cat = displayCategory(template.category);
            return (
              <div
                key={template.id}
                className="bg-card border border-border/60 rounded-lg p-5 hover:border-primary/30 transition-all group opacity-0 animate-fade-up"
                style={{ animationDelay: `${100 + i * 60}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span
                      className={cn(
                        "text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                        categoryStyles[cat]
                      )}
                    >
                      {cat}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      className="p-1 rounded hover:bg-secondary"
                      onClick={() => openEdit(template)}
                      aria-label="Edit template"
                    >
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button
                      type="button"
                      className="p-1 rounded hover:bg-secondary"
                      onClick={() => setDeleteId(template.id)}
                      aria-label="Delete template"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive/70" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-medium text-foreground/90 mb-1">{template.name}</h3>
                <p className="text-[11px] text-muted-foreground/70 font-mono mb-4 line-clamp-2">
                  {template.subject}
                </p>

                <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground/60">
                  <span className="tabular-nums">
                    Used in {template._count.campaigns} campaign
                    {template._count.campaigns === 1 ? "" : "s"}
                  </span>
                  <span className="text-primary tabular-nums">
                    {new Date(template.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/60 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-foreground">
              <FileText className="w-4 h-4 text-primary" />
              {editing ? "Edit Template" : "New Template"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-secondary/50 border-border/60 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Subject
              </Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-secondary/50 border-border/60 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Category (label)
              </Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="credential" className="text-xs font-mono">
                    Credential
                  </SelectItem>
                  <SelectItem value="malware" className="text-xs font-mono">
                    Malware
                  </SelectItem>
                  <SelectItem value="social" className="text-xs font-mono">
                    Social
                  </SelectItem>
                  <SelectItem value="executive" className="text-xs font-mono">
                    Executive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Description
              </Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-secondary/50 border-border/60 text-xs font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                HTML body
              </Label>
              <Textarea
                value={htmlBody}
                onChange={(e) => setHtmlBody(e.target.value)}
                rows={10}
                className="bg-secondary/50 border-border/60 text-xs font-mono"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" className="text-xs font-mono uppercase tracking-wider" disabled={saving} onClick={handleSave}>
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-mono uppercase tracking-wider">Delete template?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-mono text-muted-foreground">
              You cannot delete a template that is still referenced by a campaign.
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
