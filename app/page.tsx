"use client";

import StatCard from "@/components/dashboard/StatCard";
import CampaignPanel from "@/components/dashboard/CampaignPanel";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import RiskGauge from "@/components/dashboard/RiskGauge";
import ThreatMap from "@/components/dashboard/ThreatMap";
import PageHeader from "@/components/layout/PageHeader";
import { Crosshair, Users, MousePointerClick, ShieldAlert, Activity } from "lucide-react";

export default function Page() {
  return (
    <div className="p-6 space-y-6 grid-pattern relative max-w-[1440px] mx-auto">
      <PageHeader
        icon={Activity}
        title="Threat Operations Center"
        subtitle="2026.03.20 — 14:32:08 UTC"
      />

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Campaigns" value="3" change="2 launching tomorrow" changeType="neutral" icon={Crosshair} accentColor="primary" delay={100} />
        <StatCard label="Targets in Scope" value="2,437" change="+312 this week" changeType="up" icon={Users} accentColor="info" delay={150} />
        <StatCard label="Click Rate" value="24.1%" change="↓ 3.2% from last quarter" changeType="down" icon={MousePointerClick} accentColor="accent" delay={200} />
        <StatCard label="Credentials Harvested" value="89" change="12 high-privilege accounts" changeType="neutral" icon={ShieldAlert} accentColor="destructive" delay={250} />
      </div>

      {/* Threat Map — risk-first, see risk instantly */}
      <ThreatMap />

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <CampaignPanel />
          <ActivityFeed />
        </div>
        <div>
          <RiskGauge />
        </div>
      </div>
    </div>
  );
}
