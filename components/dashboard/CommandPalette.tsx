"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  LayoutDashboard, Crosshair, FileText, Globe, Users, Mail, BarChart3, Settings, Plus, Search,
} from "lucide-react";

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = (path: string) => {
    router.push(path);
    setOpen(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search commands, pages, campaigns…" className="font-mono text-xs" />
      <CommandList>
        <CommandEmpty className="text-xs font-mono text-muted-foreground py-6 text-center">
          No results found.
        </CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => go("/")} className="gap-2 text-xs font-mono">
            <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
          </CommandItem>
          <CommandItem onSelect={() => go("/campaigns")} className="gap-2 text-xs font-mono">
            <Crosshair className="w-3.5 h-3.5" /> Campaigns
          </CommandItem>
          <CommandItem onSelect={() => go("/analytics")} className="gap-2 text-xs font-mono">
            <BarChart3 className="w-3.5 h-3.5" /> Analytics
          </CommandItem>
          <CommandItem onSelect={() => go("/templates")} className="gap-2 text-xs font-mono">
            <FileText className="w-3.5 h-3.5" /> Templates
          </CommandItem>
          <CommandItem onSelect={() => go("/landing-pages")} className="gap-2 text-xs font-mono">
            <Globe className="w-3.5 h-3.5" /> Landing Pages
          </CommandItem>
          <CommandItem onSelect={() => go("/groups")} className="gap-2 text-xs font-mono">
            <Users className="w-3.5 h-3.5" /> Target Groups
          </CommandItem>
          <CommandItem onSelect={() => go("/sending-profiles")} className="gap-2 text-xs font-mono">
            <Mail className="w-3.5 h-3.5" /> Sending Profiles
          </CommandItem>
          <CommandItem onSelect={() => go("/settings")} className="gap-2 text-xs font-mono">
            <Settings className="w-3.5 h-3.5" /> Settings
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Quick Actions">
          <CommandItem className="gap-2 text-xs font-mono">
            <Plus className="w-3.5 h-3.5" /> New Campaign
          </CommandItem>
          <CommandItem className="gap-2 text-xs font-mono">
            <Search className="w-3.5 h-3.5" /> Search Targets
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;
