import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Audit Lab — TechFinance Corp | Simulation SoD & PAM",
  description: "Simulation pédagogique d'audit des contrôles internes IT : séparation des tâches (SoD), gestion des accès à privilèges (PAM) et lien avec SOX / COSO.",
  keywords: ["audit financier", "SoD", "PAM", "SOX", "COSO", "ITGC", "contrôle interne", "TechFinance Corp"],
  authors: [{ name: "Audit Lab" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Audit Lab — TechFinance Corp",
    description: "Simulation d'audit SoD & PAM — cas pratique pédagogique",
    url: "https://chat.z.ai",
    siteName: "Audit Lab",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Audit Lab — TechFinance Corp",
    description: "Simulation d'audit SoD & PAM — cas pratique pédagogique",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
