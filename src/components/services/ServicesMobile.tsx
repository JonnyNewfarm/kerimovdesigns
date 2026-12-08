"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { SECTIONS } from "./servicesData";

const SERVICE_TITLES = [
  "Visual Identities",
  "Logo Design",
  "Art Direction",
  "Motion & Animation",
  "Editorial Design",
];

export default function ServicesMobile() {
  const reducedMotion = useReducedMotion();
  const [firstImageLoaded, setFirstImageLoaded] = useState(false);

  return (
    <section
      className="
        flex w-full flex-col
        gap-20
        px-[5%]
      "
    >
      {SECTIONS.map((section, index) => {
        const title =
          "title" in section && typeof section.title === "string"
            ? section.title
            : SERVICE_TITLES[index];

        const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(section.src);
        const isFirst = index === 0;

        return (
          <article key={section.src} className="w-full">
            {/* SERVICE TITLE */}

            <h2
              className="
                mb-3
                font-bold uppercase
                text-[16px]
                leading-none
                tracking-normal
              "
            >
              {title}
            </h2>

            {/* MEDIA */}

            <motion.div
              initial={
                isFirst && !isVideo && !reducedMotion ? { opacity: 0 } : false
              }
              animate={{
                opacity:
                  isFirst && !isVideo && !firstImageLoaded && !reducedMotion
                    ? 0
                    : 1,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.85,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative w-full overflow-hidden"
            >
              {isVideo ? (
                <video
                  src={section.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="block h-auto w-full"
                />
              ) : (
                <img
                  src={section.src}
                  alt={title}
                  loading={isFirst ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  onLoad={isFirst ? () => setFirstImageLoaded(true) : undefined}
                  ref={
                    isFirst
                      ? (image) => {
                          if (image?.complete && image.naturalWidth > 0) {
                            setFirstImageLoaded(true);
                          }
                        }
                      : undefined
                  }
                  className="block h-auto w-full"
                />
              )}
            </motion.div>

            {/* DESCRIPTION */}

            <p
              className="
                mt-4
                w-full
                font-medium
                text-[clamp(19px,5.2vw,25px)]
                leading-[1.1]
                tracking-[-0.015em]
              "
            >
              {section.description}
            </p>
          </article>
        );
      })}
    </section>
  );
}
