"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Crosshair } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NewCampaignDialog = ({ open, onOpenChange }: Props) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border/60 max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-foreground">
            <Crosshair className="w-4 h-4 text-primary" />
            New Campaign
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Campaign Name</Label>
            <Input placeholder="e.g. Q1 Executive Phishing Test" className="bg-secondary/50 border-border/60 text-sm font-mono" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Attack Type</Label>
              <Select>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="phish" className="text-xs font-mono">Email Phishing</SelectItem>
                  <SelectItem value="smish" className="text-xs font-mono">SMS (Smishing)</SelectItem>
                  <SelectItem value="vish" className="text-xs font-mono">Voice (Vishing)</SelectItem>
                  <SelectItem value="ai-clone" className="text-xs font-mono">AI Clone</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Email Template</Label>
              <Select>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="pwd-reset" className="text-xs font-mono">IT Password Reset</SelectItem>
                  <SelectItem value="invoice" className="text-xs font-mono">Invoice Payment</SelectItem>
                  <SelectItem value="delivery" className="text-xs font-mono">Delivery Notification</SelectItem>
                  <SelectItem value="hr" className="text-xs font-mono">HR Benefits Update</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Landing Page</Label>
              <Select>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select page" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="o365" className="text-xs font-mono">Office 365 Login</SelectItem>
                  <SelectItem value="gmail" className="text-xs font-mono">Google Sign-In</SelectItem>
                  <SelectItem value="okta" className="text-xs font-mono">Okta SSO Portal</SelectItem>
                  <SelectItem value="custom" className="text-xs font-mono">Custom Page</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Target Group</Label>
              <Select>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="exec" className="text-xs font-mono">Executive Team (12)</SelectItem>
                  <SelectItem value="finance" className="text-xs font-mono">Finance Dept (87)</SelectItem>
                  <SelectItem value="eng" className="text-xs font-mono">Engineering (234)</SelectItem>
                  <SelectItem value="all" className="text-xs font-mono">All Employees (2,437)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Sending Profile</Label>
              <Select>
                <SelectTrigger className="bg-secondary/50 border-border/60 text-xs font-mono">
                  <SelectValue placeholder="Select profile" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  <SelectItem value="primary" className="text-xs font-mono">Primary SMTP</SelectItem>
                  <SelectItem value="backup" className="text-xs font-mono">Backup Server</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Launch Date</Label>
              <Input type="date" className="bg-secondary/50 border-border/60 text-xs font-mono" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
            <Button variant="outline" size="sm" className="text-xs font-mono" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button size="sm" className="text-xs font-mono uppercase tracking-wider gap-2">
              <Crosshair className="w-3.5 h-3.5" /> Launch Campaign
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NewCampaignDialog;
