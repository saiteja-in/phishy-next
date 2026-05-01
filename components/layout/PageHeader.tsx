import { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const PageHeader = ({ icon: Icon, title, subtitle, actions }: PageHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-6 opacity-0 animate-fade-up">
      <div className="flex items-center gap-3">
        <Icon className="w-4 h-4 text-primary" />
        <div>
          <h1 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">{title}</h1>
          {subtitle && <p className="text-[10px] font-mono text-muted-foreground/50 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex-1 h-px bg-border/40 ml-4 min-w-[60px]" />
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
};

export default PageHeader;
