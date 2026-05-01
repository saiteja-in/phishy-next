"use client";

const RiskGauge = () => {
  const riskScore = 37;
  const riskLabel = riskScore < 30 ? "LOW" : riskScore < 60 ? "MODERATE" : riskScore < 80 ? "HIGH" : "CRITICAL";
  const circumference = 2 * Math.PI * 58;
  const offset = circumference - (riskScore / 100) * circumference;

  return (
    <div className="bg-card border border-border/60 rounded-lg p-5 opacity-0 animate-fade-up flex flex-col items-center" style={{ animationDelay: "500ms" }}>
      <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4 self-start">Org Risk Score</h3>

      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          {/* Track */}
          <circle cx="64" cy="64" r="58" fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
          {/* Value */}
          <circle
            cx="64" cy="64" r="58" fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
            style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary) / 0.4))" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-mono font-bold tabular-nums text-foreground">{riskScore}</span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-primary mt-0.5">{riskLabel}</span>
        </div>
      </div>

      <div className="mt-5 w-full space-y-2">
        {[
          { label: "Phishing Susceptibility", value: "23%", color: "bg-primary" },
          { label: "Training Compliance", value: "84%", color: "bg-threat-info" },
          { label: "Report Rate", value: "41%", color: "bg-accent" },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
              <span className="text-muted-foreground">{item.label}</span>
            </div>
            <span className="font-mono tabular-nums text-foreground/80">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RiskGauge;
