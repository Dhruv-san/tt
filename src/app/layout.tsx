import { headers } from "next/headers";
import { WhiteLabelProvider } from "@/components/layout/white-label-provider";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/session-provider";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/layout/navbar";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Production Domain
const baseUrl = "https://tt-crju.onrender.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "SCOREVAULT - Master Your Competitive Exams with Mock Tests",
  description: "SCOREVAULT is India's premier mock test platform. We provide 1000+ authentic practice papers for UPSC, SSC, and JEE with ML-based analytics.",
  keywords: ["UPSC mock tests", "SSC practice papers", "JEE entrance prep", "competitive exams India", "PYQs", "SCOREVAULT"],
  authors: [{ name: "SCOREVAULT Team" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: baseUrl,
    siteName: "SCOREVAULT",
    title: "SCOREVAULT - Master Your Competitive Exams",
    description: "Practice with high-quality mock tests and PYQs for UPSC, SSC, JEE, and more.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SCOREVAULT Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SCOREVAULT - Mock Tests & PYQs",
    description: "The most effective way to prepare for Indian competitive exams.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const subdomain = headerList.get("x-institute-subdomain");

  return (
    <html lang="en">
      <head>
        {/* Structured Data in Head */}
        <Script id="org-jsonld" type="application/ld+json" strategy="beforeInteractive">
          {`
            {
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              "name": "SCOREVAULT",
              "url": "https://tt-crju.onrender.com",
              "logo": "https://tt-crju.onrender.com/logo.png",
              "sameAs": []
            }
          `}
        </Script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <WhiteLabelProvider subdomain={subdomain}>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
          </div>
          <Toaster position="top-center" expand={false} richColors />
        </WhiteLabelProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
