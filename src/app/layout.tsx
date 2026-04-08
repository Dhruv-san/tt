import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DiagnosticSyncProvider } from "@/components/providers/diagnostic-sync-provider";
import { AuthProvider } from "@/components/providers/session-provider";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/layout/navbar";
import { DiagnosticModal } from "@/components/diagnostic-modal";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://scorevault.co"),
  alternates: {
    canonical: "/",
  },
  title: "SCOREVAULT - Master Your Competitive Exams with Mock Tests",
  description: "SCOREVAULT is India's premier 2026 mock test platform. We provide 1000+ authentic practice papers for UPSC, SSC, and JEE with ML-based analytics.",
  keywords: ["UPSC mock tests", "SSC practice papers", "JEE entrance prep", "competitive exams India", "PYQs", "SCOREVAULT"],
  authors: [{ name: "SCOREVAULT Team" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://scorevault.co",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-P444L3ME92"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          { `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-P444L3ME92');
          ` }
        </Script>

        {/* Educational Organization Schema */}
        <Script id="org-jsonld" type="application/ld+json" strategy="afterInteractive">
          { `
            {
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              "@id": "https://scorevault.co/#organization",
              "name": "SCOREVAULT",
              "url": "https://scorevault.co",
              "logo": {
                "@type": "ImageObject",
                "url": "https://scorevault.co/logo.png",
                "width": 512,
                "height": 512
              },
              "description": "Premium mock test platform for Indian competitive exams like UPSC, SSC, and JEE.",
              "sameAs": [
                "https://twitter.com/scorevault",
                "https://facebook.com/scorevault",
                "https://youtube.com/@DhruvFinance-m4n"
              ]
            }
          ` }
        </Script>
        {/* WebSite Schema with SearchAction */}
        <Script id="site-jsonld" type="application/ld+json" strategy="afterInteractive">
          { `
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "SCOREVAULT",
              "url": "https://scorevault.co",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://scorevault.co/tests?q={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            }
          ` }
        </Script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider><DiagnosticSyncProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <DiagnosticModal />
            <main className="flex-1 pt-20">
              {children}
            </main>
          </div>
          <Toaster position="top-center" expand={false} richColors />
          <Script id="performance-patch" strategy="beforeInteractive">
            { `
              (function() {
                var originalAddEventListener = EventTarget.prototype.addEventListener;
                EventTarget.prototype.addEventListener = function(type, listener, options) {
                  if (['touchstart', 'touchmove', 'wheel'].indexOf(type) >= 0) {
                    if (typeof options === 'undefined') {
                      options = { passive: true };
                    } else if (typeof options === 'object' && options.passive === undefined) {
                      options.passive = true;
                    }
                  }
                  return originalAddEventListener.call(this, type, listener, options);
                };
              })();
            ` }
          </Script>
        </DiagnosticSyncProvider></AuthProvider>
      </body>
    </html>
  );
}
