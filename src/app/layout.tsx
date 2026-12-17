import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#031662',
};

export const metadata: Metadata = {
  title: "NEWSphere - শিরোনামের বাইরে, সীমানার ঊর্ধ্বে।",
  description: "শিরোনামের বাইরে, সীমানার ঊর্ধ্বে। দেশ ও আন্তর্জাতিক সর্বশেষ সংবাদ নিয়ে NEWSphere।",
  openGraph: {
    title: "NEWSphere - শিরোনামের বাইরে, সীমানার ঊর্ধ্বে।",
    description: "শিরোনামের বাইরে, সীমানার ঊর্ধ্বে। দেশ ও আন্তর্জাতিক সর্বশেষ সংবাদ নিয়ে NEWSphere।",
    siteName: "NEWSphere",
  },
  twitter: {
    title: "NEWSphere - শিরোনামের বাইরে, সীমানার ঊর্ধ্বে।",
    description: "শিরোনামের বাইরে, সীমানার ঊর্ধ্বে। দেশ ও আন্তর্জাতিক সর্বশেষ সংবাদ নিয়ে NEWSphere।",
  },
  icons: {
    icon: [
      { url: '/favicon.png?v=2', type: 'image/png', sizes: '192x192' },
      { url: '/favicon-96x96.png?v=2', type: 'image/png', sizes: '96x96' },
      { url: '/favicon.ico?v=2', sizes: 'any' },
    ],
    shortcut: '/favicon.png?v=2',
    apple: '/apple-touch-icon.png?v=2',
  },
  manifest: '/site.webmanifest'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <head>
        <link rel="icon" type="image/png" sizes="192x192" href="/favicon.png?v=2" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png?v=2" />
        <link rel="shortcut icon" href="/favicon.ico?v=2" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" />
      </head>
      <body className="font-sans bg-gray-50 text-gray-900 antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
