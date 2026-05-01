import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";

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
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
