"use client";

import Link from "next/link";
import { Bell, Terminal, Wifi, Search, LogOut, User as UserIcon } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import CommandPalette from "@/components/dashboard/CommandPalette";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

function getInitials(name?: string | null): string {
  if (!name) return "--";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "--";
}

const TopBar = () => {
  const { data: session } = useSession();
  const user = session?.user;
  const initials = getInitials(user?.name);

  return (
    <>
      <CommandPalette />
      <header className="h-14 border-b border-border/60 bg-card/80 backdrop-blur-sm flex items-center justify-between px-6 shrink-0">
        {/* Search trigger */}
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
          className="flex items-center gap-2 bg-secondary/50 rounded-md px-3 py-1.5 w-72 hover:bg-secondary/70 transition-colors group"
        >
          <Search className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground/50 font-mono flex-1 text-left">Search campaigns, targets, templates…</span>
          <kbd className="text-[9px] font-mono text-muted-foreground/40 border border-border/60 rounded px-1 py-0.5 group-hover:text-muted-foreground/60 transition-colors">⌘K</kbd>
        </button>

        {/* Status indicators */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Wifi className="w-3 h-3 text-primary animate-pulse-glow" />
            <span>LIVE</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Terminal className="w-3 h-3" />
            <span>SYS:NOMINAL</span>
          </div>

          <button className="relative p-2 rounded-md hover:bg-secondary transition-colors active:scale-95">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center hover:border-primary/60 transition-colors cursor-pointer overflow-hidden">
                {user?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name ?? "User"} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-mono text-primary">{initials}</span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-card border-border/60">
              <div className="px-2 py-2 flex flex-col leading-tight">
                <span className="text-xs font-mono text-foreground truncate">{user?.name ?? "Operator"}</span>
                <span className="text-[9px] font-mono text-muted-foreground/50 truncate">{user?.email ?? "—"}</span>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="text-xs font-mono gap-2 cursor-pointer">
                <Link href="/settings">
                  <UserIcon className="w-3 h-3" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => signOut({ redirectTo: "/login" })}
                className="text-xs font-mono gap-2 cursor-pointer text-destructive focus:text-destructive"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
};

export default TopBar;
