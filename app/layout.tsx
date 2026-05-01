import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";
import AppSidebar from "@/components/layout/AppSidebar";
import TopBar from "@/components/layout/TopBar";

export const metadata: Metadata = {
  title: "Threat Operations Center | phishynext",
  description: "Advanced phishing simulation and security awareness platform",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className="h-full w-full bg-background text-foreground">
        <Providers>
          <div className="flex h-screen w-screen overflow-hidden">
            <AppSidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <TopBar />
              <main className="flex-1 overflow-y-auto">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
