import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/navbar/Navbar";

import PageTransitionProvider from "@/components/ClientPageTransitionWrapper";
import { ProjectNavProvider } from "@/components/ProjectNavContext";
import { HeroIntroProvider } from "@/components/HeroIntroContext";

import { Toaster } from "react-hot-toast";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rustam Kerimov | Portfolio",
  description: "Graphic designer, Rustam Kerimov's portfolio",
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
    <html lang="en" className={geist.variable}>
      <body className={geist.className}>
        <PageTransitionProvider>
          <HeroIntroProvider>
            <ProjectNavProvider>
              <Navbar />

              {children}
            </ProjectNavProvider>
          </HeroIntroProvider>
        </PageTransitionProvider>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#ecebeb",
              color: "#1c1a17",
              border: "1px solid #ecebeb",
              fontFamily: "var(--font-geist), sans-serif",
            },

            success: {
              iconTheme: {
                primary: "#4ade80",
                secondary: "#1c1a17",
              },
            },

            error: {
              iconTheme: {
                primary: "#f87171",
                secondary: "#1c1a17",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
