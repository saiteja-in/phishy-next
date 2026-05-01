// Campaign Types
export interface Campaign {
  id: string;
  name: string;
  type: "phish" | "smish" | "vish" | "ai-clone";
  status: "active" | "scheduled" | "completed";
  targets: number;
  progress: number;
  clickRate: number;
  startDate: string;
  endDate?: string;
}

// Template Types
export interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  preview?: string;
}

// Group Types
export interface Group {
  id: string;
  name: string;
  department: string;
  memberCount: number;
  failRate: number;
}

// Sending Profile Types
export interface SendingProfile {
  id: string;
  name: string;
  type: "smtp" | "sms";
  host?: string;
  port?: number;
  verified: boolean;
  status: "active" | "inactive";
}

// Landing Page Types
export interface LandingPage {
  id: string;
  name: string;
  url: string;
  capturesCredentials: boolean;
  template?: string;
}

// Activity/Event Types
export interface Activity {
  id: string;
  type: "click" | "open" | "submit" | "fail";
  target: string;
  timestamp: string;
  details?: string;
}

// Metric Types
export interface StatMetric {
  label: string;
  value: string | number;
  change?: string;
  changeType?: "up" | "down" | "neutral";
}

// Organization Types
export interface Organization {
  id: string;
  name: string;
  riskLevel: number;
  color: string;
}
