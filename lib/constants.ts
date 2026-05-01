import { Organization } from "@/types";
import { Shield, Settings, BarChart3, Brain, AlertCircle } from "lucide-react";

// Navigation Items
export const NAV_SECTIONS = [
  {
    title: "Operations",
    items: [
      { label: "Dashboard", href: "/", icon: "Activity" },
      { label: "Campaigns", href: "/campaigns", icon: "Crosshair" },
      { label: "Templates", href: "/templates", icon: "Mail" },
      { label: "Landing Pages", href: "/landing-pages", icon: "Globe" },
    ],
  },
  {
    title: "Assets",
    items: [
      { label: "Groups", href: "/groups", icon: "Users" },
      { label: "Sending Profiles", href: "/sending-profiles", icon: "Zap" },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { label: "Analytics", href: "/analytics", icon: "BarChart3" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", href: "/settings", icon: "Settings" },
    ],
  },
];

// Risk Colors
export const RISK_COLORS = {
  critical: "#e5324b",
  high: "#ff8c00",
  medium: "#ffd700",
  low: "#21c55d",
  info: "#3b82f6",
} as const;

// Attack Types
export const ATTACK_TYPES = [
  { value: "phish", label: "Email Phishing", color: "bg-red-500/20 text-red-500" },
  { value: "smish", label: "SMS Phishing", color: "bg-orange-500/20 text-orange-500" },
  { value: "vish", label: "Voice Phishing", color: "bg-yellow-500/20 text-yellow-500" },
  { value: "ai-clone", label: "AI Clone", color: "bg-purple-500/20 text-purple-500" },
] as const;

// Mock Organizations
export const MOCK_ORGANIZATIONS: Organization[] = [
  { id: "1", name: "ACME Corp", riskLevel: 45, color: "#ff6b6b" },
  { id: "2", name: "TechStart Inc", riskLevel: 28, color: "#4ecdc4" },
  { id: "3", name: "FinServe Ltd", riskLevel: 67, color: "#ffe66d" },
  { id: "4", name: "Healthcare+", riskLevel: 82, color: "#a29bfe" },
];

// Status Badge Styles
export const STATUS_STYLES = {
  active: "bg-primary/20 text-primary",
  scheduled: "bg-accent/20 text-accent",
  completed: "bg-muted/20 text-muted-foreground",
  success: "bg-green-500/20 text-green-500",
  pending: "bg-yellow-500/20 text-yellow-500",
  failed: "bg-destructive/20 text-destructive",
} as const;

// Campaign Type Badges
export const CAMPAIGN_TYPE_BADGES = {
  phish: { label: "PHISHING", color: "bg-red-500/20 text-red-400" },
  smish: { label: "SMISHING", color: "bg-orange-500/20 text-orange-400" },
  vish: { label: "VISHING", color: "bg-yellow-500/20 text-yellow-400" },
  "ai-clone": { label: "AI CLONE", color: "bg-purple-500/20 text-purple-400" },
} as const;
