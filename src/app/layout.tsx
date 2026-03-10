import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "ScoreVault - Exam Prep",
  description: "ScoreVault - The ultimate mock test platform for UPSC, SSC, JEE and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
          </div>
          <Toaster />
        </AuthProvider>

        {/* MathJax for LaTeX Symbols */}
        <Script id="mathjax-config" strategy="beforeInteractive">
          {`
            window.MathJax = {
              tex: {
                inlineMath: [['$', '$'], ['\\\\(', '\\\\)'], ['\\\\\\\\(', '\\\\\\\\)']],
                displayMath: [['$$', '$$'], ['\\\\[', '\\\\]'], ['\\\\\\\\[', '\\\\\\\\\\]']],
                processEscapes: true
              },
              options: {
                ignoreHtmlClass: 'tex2jax_ignore',
                processHtmlClass: 'tex2jax_process'
              }
            };
          `}
        </Script>
        <Script
          src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"
          strategy="afterInteractive"
        />

        {/* Global fix for passive event listener warnings */}
        <Script id="passive-event-fix" strategy="afterInteractive">
          {`
            (function() {
              const originalAddEventListener = EventTarget.prototype.addEventListener;
              EventTarget.prototype.addEventListener = function(type, listener, options) {
                if (type === 'touchstart' || type === 'touchmove' || type === 'wheel') {
                  if (typeof options === 'boolean') {
                    options = { capture: options, passive: true };
                  } else if (typeof options === 'object') {
                    if (options.passive === undefined) {
                      options.passive = true;
                    }
                  } else {
                    options = { passive: true };
                  }
                }
                return originalAddEventListener.call(this, type, listener, options);
              };
            })();
          `}
        </Script>
      </body>
    </html>
  );
}
