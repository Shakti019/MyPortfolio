import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DynamicThemeProvider } from "@/components/DynamicThemeProvider";
import AuthProvider from "@/components/AuthProvider";
import { getThemeConfig } from "@/app/actions/portfolio";
import VisitorTelemetry from "@/components/VisitorTelemetry";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My Portfolio",
  description: "Professional portfolio showcasing my projects, skills, and achievements",
  manifest: "/manifest.json",
  keywords: ["portfolio", "developer", "projects", "skills"],
  authors: [{ name: "Your Name" }],
  creator: "Your Name",
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-icon-180x180.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Portfolio App",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://yourportfolio.com",
    siteName: "Portfolio App",
    title: "My Portfolio",
    description: "Professional portfolio showcasing my projects, skills, and achievements",
  },
  twitter: {
    card: "summary_large_image",
    title: "My Portfolio",
    description: "Professional portfolio showcasing my projects, skills, and achievements",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#000000",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getThemeConfig();

  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Portfolio" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <DynamicThemeProvider theme={theme} />
          {children}
          <VisitorTelemetry />
          <PWAInstallPrompt />
        </AuthProvider>
      </body>
    </html>
  );
}
