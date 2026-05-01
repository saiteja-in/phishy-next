"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import { Users, ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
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

type ApiGroup = {
  id: string;
  name: string;
  department: string | null;
  _count: { targets: number };
};

type ApiTarget = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  department: string | null;
};

export default function GroupDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [group, setGroup] = useState<ApiGroup | null>(null);
  const [targets, setTargets] = useState<ApiTarget[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [department, setDepartment] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [gRes, tRes] = await Promise.all([
        fetch(`/api/target-groups/${id}`),
        fetch(`/api/target-groups/${id}/targets`),
      ]);
      if (!gRes.ok) throw new Error("Group not found");
      if (!tRes.ok) throw new Error("Failed to load targets");
      setGroup(await gRes.json());
      setTargets(await tRes.json());
    } catch {
      toast.error("Could not load group");
      setGroup(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd() {
    setAdding(true);
    try {
      const res = await fetch(`/api/target-groups/${id}/targets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          firstName: firstName.trim() || null,
          lastName: lastName.trim() || null,
          department: department.trim() || null,
        }),
      });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Failed to add target");
      toast.success("Target added");
      setEmail("");
      setFirstName("");
      setLastName("");
      setDepartment("");
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Add failed");
    } finally {
      setAdding(false);
    }
  }

  async function confirmDeleteTarget() {
    if (!deleteTargetId) return;
    try {
      const res = await fetch(`/api/targets/${deleteTargetId}`, { method: "DELETE" });
      const errJson = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errJson.error ?? "Delete failed");
      toast.success("Target removed");
      setDeleteTargetId(null);
      await load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  if (!id) return null;

  return (
    <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
      <Link
        href="/groups"
        className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Groups
      </Link>

      {loading && !group ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : !group ? (
        <p className="text-sm font-mono text-muted-foreground">Group not found.</p>
      ) : (
        <>
          <PageHeader
            icon={Users}
            title={group.name}
            subtitle={`${group._count.targets} targets · ${group.department ?? "No department label"}`}
          />

          <div className="bg-card border border-border/60 rounded-lg p-5 space-y-4 opacity-0 animate-fade-up" style={{ animationDelay: "80ms" }}>
            <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60">
              Add target
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-[10px] font-mono uppercase text-muted-foreground">Email</Label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/50 border-border/60 text-xs font-mono"
                  placeholder="user@company.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-mono uppercase text-muted-foreground">First name</Label>
                <Input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="bg-secondary/50 border-border/60 text-xs font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-mono uppercase text-muted-foreground">Last name</Label>
                <Input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="bg-secondary/50 border-border/60 text-xs font-mono"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-[10px] font-mono uppercase text-muted-foreground">Department</Label>
                <Input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="bg-secondary/50 border-border/60 text-xs font-mono"
                />
              </div>
            </div>
            <Button
              size="sm"
              className="gap-2 text-xs font-mono uppercase tracking-wider"
              disabled={adding || !email.includes("@")}
              onClick={handleAdd}
            >
              {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Add target
            </Button>
          </div>

          <div className="bg-card border border-border/60 rounded-lg overflow-hidden opacity-0 animate-fade-up" style={{ animationDelay: "140ms" }}>
            <div className="px-5 py-3 border-b border-border/60">
              <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/60">Targets</h3>
            </div>
            <div className="divide-y divide-border/40 max-h-[480px] overflow-y-auto">
              {targets.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-muted-foreground">No targets yet.</div>
              ) : (
                targets.map((t) => (
                  <div key={t.id} className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-secondary/30">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-foreground truncate">{t.email}</p>
                      <p className="text-[10px] font-mono text-muted-foreground/60 truncate">
                        {[t.firstName, t.lastName].filter(Boolean).join(" ") || "—"}
                        {t.department ? ` · ${t.department}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="p-1.5 rounded hover:bg-secondary shrink-0"
                      onClick={() => setDeleteTargetId(t.id)}
                      aria-label="Remove target"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive/70" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      <AlertDialog open={!!deleteTargetId} onOpenChange={(o) => !o && setDeleteTargetId(null)}>
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-mono uppercase tracking-wider">Remove target?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-mono text-muted-foreground">
              Targets referenced by a campaign cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs font-mono">Cancel</AlertDialogCancel>
            <AlertDialogAction className="text-xs font-mono bg-destructive text-destructive-foreground" onClick={confirmDeleteTarget}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
