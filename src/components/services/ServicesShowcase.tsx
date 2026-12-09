"use client";

import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import * as THREE from "three";

import ServicesMorphImage from "./ServicesMorphImage";
import { SECTIONS } from "./servicesData";

const SERVICE_TITLES = [
  "Visual Identities",
  "Logo Design",
  "Art Direction",
  "Motion & Animation",
  "Editorial Design",
];

export default function ServicesShowcase() {
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef(0);
  const mediaRef = useRef<HTMLDivElement>(null);

  const shouldMountMedia = useInView(mediaRef, {
    once: true,
    margin: "0px 0px 250px 0px",
  });

  useEffect(() => {
    let frame = 0;

    const updateProgress = () => {
      frame = 0;

      const mobile = window.innerWidth < 768;
      const anchor = window.innerHeight * (mobile ? 0.7 : 0.5);

      const positions = textRefs.current.map((element) => {
        if (!element) return null;

        const rect = element.getBoundingClientRect();

        return rect.top + rect.height / 2;
      });

      if (positions.some((position) => position === null)) {
        return;
      }

      const centers = positions as number[];
      const lastIndex = centers.length - 1;

      if (anchor <= centers[0]) {
        progressRef.current = 0;
        return;
      }

      if (anchor >= centers[lastIndex]) {
        progressRef.current = lastIndex;
        return;
      }

      for (let i = 0; i < lastIndex; i++) {
        const start = centers[i];
        const end = centers[i + 1];

        if (anchor >= start && anchor <= end) {
          const t = THREE.MathUtils.clamp(
            (anchor - start) / (end - start),
            0,
            1,
          );

          progressRef.current = i + t;

          break;
        }
      }
    };

    const onScroll = () => {
      if (frame) return;

      frame = requestAnimationFrame(updateProgress);
    };

    updateProgress();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);

      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <section
      className="
        mx-auto
        grid
        w-full
        max-w-[1700px]
        grid-cols-1
        items-start
        px-[5%]
        md:grid-cols-[minmax(0,30%)_minmax(0,1fr)]
        md:gap-x-[7%]
        md:px-[1.8%]
      "
    >
      {/* STICKY IMAGE */}

      <div
        ref={mediaRef}
        className="
          sticky
          top-0
          z-10
          flex
          h-[42svh]
          min-w-0
          items-center
          justify-center
          bg-dark
          md:h-svh
          md:justify-start
        "
      >
        {shouldMountMedia && <ServicesMorphImage progressRef={progressRef} />}
      </div>

      {/* SCROLLING TEXT */}

      <div className="min-w-0 pb-[12svh] md:pb-0">
        {SECTIONS.map((section, index) => (
          <div
            key={section.src}
            ref={(element) => {
              textRefs.current[index] = element;
            }}
            className="
              flex
              min-h-[70svh]
              items-center
              py-12
              md:min-h-svh
              md:py-24
            "
          >
            <p
              className="
                w-full
                font-semibold
                normal-case
                text-[clamp(24px,6vw,36px)]
                leading-[1]
                tracking-[-0.025em]
                md:max-w-[94%]
                md:text-[clamp(26px,3.2vw,54px)]
              "
            >
              {/* INLINE SERVICE TITLE */}

              <span
                className="
                  inline-block
                  w-[24%]
                  pr-3
                  align-baseline
                  font-medium
                  uppercase
                  text-[0.34em]
                  leading-[1.15]
                  tracking-normal
                "
              >
                {"title" in section && typeof section.title === "string"
                  ? section.title
                  : SERVICE_TITLES[index]}
              </span>

              {section.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
