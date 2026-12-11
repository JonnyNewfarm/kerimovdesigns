"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSmoothScroller } from "@/components/SmoothScroll";
import ResponsivePortfolio from "../infinite-projects/ResponsivePortfolio";
import type { InfiniteProject } from "../infinite-projects/types";

type Props = { projects: InfiniteProject[] };

export default function PersistentPortfolio({ projects }: Props) {
  const pathname = usePathname();
  const active = pathname === "/" || pathname.startsWith("/project/");
  const [visited, setVisited] = useState(active);
  const previousActive = useRef(active);
  const scroller = useSmoothScroller();

  useEffect(() => {
    if (active) setVisited(true);
  }, [active]);

  useLayoutEffect(() => {
    if (previousActive.current === active) return;
    previousActive.current = active;

    if (scroller) {
      scroller.resize();
      scroller.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [active, scroller]);

  if ((!active && !visited) || projects.length === 0) return null;

  return (
    <main
      inert={!active}
      aria-hidden={!active}
      className={`w-full bg-dark text-color ${
        active
          ? "relative min-h-screen"
          : "fixed inset-x-0 top-0 h-svh invisible opacity-0 pointer-events-none overflow-hidden"
      }`}
    >
      <ResponsivePortfolio projects={projects} active={active} />
    </main>
  );
}
