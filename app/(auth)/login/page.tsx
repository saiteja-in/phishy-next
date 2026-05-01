"use client";

import { signIn } from "next-auth/react";
import { Shield } from "lucide-react";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.46-1.12 2.7-2.4 3.53v2.93h3.86c2.27-2.09 3.59-5.17 3.59-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.93l-3.86-2.93c-1.07.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.05C3.26 21.31 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.34c-.25-.72-.38-1.49-.38-2.34s.14-1.62.38-2.34V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.98-3.05z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.61l3.98 3.05C6.22 6.81 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-screen bg-background text-foreground grid place-items-center grid-pattern relative">
      <div className="w-full max-w-sm rounded-lg border border-border/60 bg-card/80 backdrop-blur-sm p-8 opacity-0 animate-fade-up">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="bg-primary/10 border border-primary/30 rounded-md p-2">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-foreground">PHISHYNEXT</span>
            <span className="text-[10px] font-mono tracking-widest uppercase text-primary/70">
              Threat Ops // Access
            </span>
          </div>
        </div>

        <p className="text-xs font-mono text-muted-foreground/70 mb-5">
          Authenticate to continue.
        </p>

        <button
          onClick={() => signIn("google", { redirectTo: "/" })}
          className="w-full flex items-center justify-center gap-2.5 bg-secondary/50 hover:bg-secondary/70 border border-border/40 rounded-md px-3 py-2.5 text-xs font-medium text-foreground transition-colors"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        <p className="mt-6 text-[9px] font-mono tracking-wider uppercase text-muted-foreground/40 text-center">
          Authorized personnel only.
        </p>
      </div>
    </div>
  );
}
