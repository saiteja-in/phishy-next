"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Shield,
  LayoutDashboard,
  Crosshair,
  FileText,
  Globe,
  Users,
  BarChart3,
  Settings,
  Mail,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
} from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Org {
  id: string;
  name: string;
  risk: number;
  riskLevel: "low" | "medium" | "high" | "critical";
}

const orgs: Org[] = [
  { id: "1", name: "Acme Corp", risk: 37, riskLevel: "medium" },
  { id: "2", name: "TechStart Inc", risk: 62, riskLevel: "high" },
  { id: "3", name: "MedSecure LLC", risk: 18, riskLevel: "low" },
  { id: "4", name: "FinanceFirst", risk: 78, riskLevel: "critical" },
];

const riskColors: Record<string, string> = {
  low: "bg-primary text-primary",
  medium: "bg-accent text-accent",
  high: "bg-threat-high text-threat-high",
  critical: "bg-destructive text-destructive",
};

const navSections = [
  {
    label: "Operations",
    items: [
      { href: "/", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/campaigns", icon: Crosshair, label: "Campaigns" },
    ],
  },
  {
    label: "Assets",
    items: [
      { href: "/templates", icon: FileText, label: "Email Templates" },
      { href: "/landing-pages", icon: Globe, label: "Landing Pages" },
      { href: "/groups", icon: Users, label: "Target Groups" },
      { href: "/sending-profiles", icon: Mail, label: "Sending Profiles" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/analytics", icon: BarChart3, label: "Analytics" },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/settings", icon: Settings, label: "Settings" },
    ],
  },
];

const AppSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeOrg, setActiveOrg] = useState<Org>(orgs[0]);
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 border-r border-border/60 bg-sidebar flex flex-col transition-[width] duration-300 ease-out shrink-0",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Logo */}
      <div className="h-14 border-b border-border/60 flex items-center px-4 gap-3">
        <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center glow-primary shrink-0">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        {!collapsed && (
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-semibold tracking-tight text-foreground whitespace-nowrap">PhishForge</span>
            <span className="text-[10px] font-mono tracking-widest uppercase text-primary/70">Cloud</span>
          </div>
        )}
      </div>

      {/* MSSP Org Switcher */}
      {!collapsed && (
        <div className="px-3 py-3 border-b border-border/60">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md bg-secondary/50 hover:bg-secondary/70 border border-border/40 transition-colors group">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{activeOrg.name}</p>
                  <p className="text-[9px] font-mono text-muted-foreground/50">Risk: {activeOrg.risk}/100</p>
                </div>
                <div className={cn("w-2 h-2 rounded-full shrink-0", riskColors[activeOrg.riskLevel].split(" ")[0])} />
                <ChevronDown className="w-3 h-3 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52 bg-card border-border/60">
              <p className="px-2 py-1.5 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/40">Switch Organization</p>
              {orgs.map((org) => (
                <DropdownMenuItem
                  key={org.id}
                  onClick={() => setActiveOrg(org)}
                  className={cn("text-xs font-mono gap-2 cursor-pointer", org.id === activeOrg.id && "bg-primary/5")}
                >
                  <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", riskColors[org.riskLevel].split(" ")[0])} />
                  <span className="flex-1 truncate">{org.name}</span>
                  <span className="text-[9px] tabular-nums text-muted-foreground/50">{org.risk}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {collapsed && (
        <div className="px-3 py-3 border-b border-border/60 flex justify-center">
          <div className={cn("w-2.5 h-2.5 rounded-full", riskColors[activeOrg.riskLevel].split(" ")[0])} title={activeOrg.name} />
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-6">
        {navSections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-4 mb-2 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5 px-2">
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors group relative",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    )}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-primary rounded-r" />
                    )}
                    <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                    {!collapsed && (
                      <span className="whitespace-nowrap text-xs font-medium">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="h-10 border-t border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
};

export default AppSidebar;
