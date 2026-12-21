import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

import { getProjects } from "@/app/actions";
import Navbar from "@/components/navbar/Navbar";
import PersistentPortfolio from "@/components/artboard/infinite-projects/PersistentPortfolio";
import type { InfiniteProject } from "@/components/artboard/InfiniteProjectsScene";
import Smoothscroll from "@/components/SmoothScroll";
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
  icons: { icon: "/favicon.ico" },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const projects = await getProjects();

  const items: InfiniteProject[] = projects
    .flatMap((project, index) => {
      if (typeof project.src !== "string" || !project.src.trim()) {
        return [];
      }

      const images = [
        project.src2,
        project.src3,
        project.src4,
        project.src5,
        project.src6,
        project.src7,
        project.src8,
        project.src9,
      ].filter(
        (src): src is string =>
          typeof src === "string" &&
          src.trim().length > 0 &&
          src !== project.src,
      );

      return [
        {
          id: String(project.id ?? index),
          title: String(project.title ?? "Untitled"),
          description:
            typeof project.description === "string" ? project.description : "",
          type: typeof project.type === "string" ? project.type : "",
          month: project.month ?? null,
          tools: typeof project.tools === "string" ? project.tools : "",
          tags: Array.isArray(project.tags) ? project.tags : [],
          src: project.src,
          images: [...new Set(images)],
          srcVideo:
            typeof project.srcVideo === "string" ? project.srcVideo.trim() : "",
        },
      ];
    })
    .sort((a, b) => {
      const yearA = Number(a.type) || Infinity;
      const yearB = Number(b.type) || Infinity;

      if (yearA !== yearB) {
        return yearA < yearB ? -1 : 1;
      }

      return (a.month ?? 13) - (b.month ?? 13);
    });

  return (
    <html lang="en" className={geist.variable}>
      <body className={geist.className}>
        <HeroIntroProvider>
          <Navbar />
          <Smoothscroll>
            <PersistentPortfolio projects={items} />
            {children}
          </Smoothscroll>
        </HeroIntroProvider>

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
              iconTheme: { primary: "#4ade80", secondary: "#1c1a17" },
            },
            error: {
              iconTheme: { primary: "#f87171", secondary: "#1c1a17" },
            },
          }}
        />
      </body>
    </html>
  );
}
