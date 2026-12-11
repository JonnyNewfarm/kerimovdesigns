"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import type { InfiniteProject } from "../infinite-projects/types";
import MobilePortfolio from "../mobile/MobilePortfolio";

type Props = {
  projects: InfiniteProject[];
  active?: boolean;
};

function LoadingCover() {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-[9999] bg-[#0b0c09]" />
  );
}

const DesktopPortfolio = dynamic(() => import("../InfiniteProjectsScene"), {
  ssr: false,
  loading: () => <LoadingCover />,
});

export default function ResponsivePortfolio({
  projects,
  active = true,
}: Props) {
  const [mobile, setMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setMobile(media.matches);
    };

    update();
    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  if (mobile === null) {
    return active ? <LoadingCover /> : null;
  }

  if (mobile) {
    return active ? <MobilePortfolio projects={projects} /> : null;
  }

  return <DesktopPortfolio projects={projects} />;
}
