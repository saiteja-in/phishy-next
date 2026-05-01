"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/layout/PageHeader";
import { Users, Plus, ChevronRight, Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type ApiGroup = {
  id: string;
  name: string;
  department: string | null;
  _count: { targets: number };
};

export default function Page() {
  const [groups, setGroups] = useState<ApiGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/target-groups");
      if (!res.ok) throw new Error("Failed to load groups");
      setGroups(await res.json());
    } catch {
      toast.error("Could not load target groups");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate() {
    setSaving(true);
    try {
      const res = await fetch("/api/target-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          department: department.trim() || null,
        }),
      });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Failed to create group");
      toast.success("Group created");
      setDialogOpen(false);
      setName("");
      setDepartment("");
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Create failed");
    } finally {
      setSaving(false);
    }
  }

  const totalTargets = groups.reduce((a, g) => a + g._count.targets, 0);

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        icon={Users}
        title="Target Groups"
        subtitle={
          loading
            ? "Loading…"
            : `${groups.length} groups · ${totalTargets.toLocaleString()} total targets`
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-xs font-mono"
              disabled
              title="Coming soon"
            >
              Import CSV
            </Button>
            <Button
              size="sm"
              className="gap-2 text-xs font-mono uppercase tracking-wider"
              onClick={() => setDialogOpen(true)}
            >
              <Plus className="w-3.5 h-3.5" /> New Group
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group, i) => (
            <Link key={group.id} href={`/groups/${group.id}`}>
              <div
                className="bg-card border border-border/60 rounded-lg p-5 hover:border-primary/30 transition-all cursor-pointer group opacity-0 animate-fade-up h-full"
                style={{ animationDelay: `${100 + i * 60}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-secondary/50 border border-border/60 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-foreground/90">{group.name}</h3>
                      <p className="text-[10px] font-mono text-muted-foreground/50">
                        {group.department ?? "—"}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
                </div>

                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-muted-foreground/50" />
                  <div>
                    <p className="text-xs font-mono tabular-nums text-foreground/80">
                      {group._count.targets.toLocaleString()}
                    </p>
                    <p className="text-[9px] font-mono text-muted-foreground/40 uppercase">Targets</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/60 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-mono uppercase tracking-wider text-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              New Group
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
                placeholder="e.g. Engineering"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Department / label
              </Label>
              <Input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="bg-secondary/50 border-border/60 text-xs font-mono"
                placeholder="Optional"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" className="text-xs font-mono" disabled={saving || !name.trim()} onClick={handleCreate}>
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
