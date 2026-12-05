"use client";

import { SECTIONS } from "./servicesData";

const SERVICE_TITLES = [
  "Visual Identities",
  "Logo Design",
  "Art Direction",
  "Motion & Animation",
  "Editorial Design",
];

export default function ServicesMobile() {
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

            <div className="relative w-full overflow-hidden">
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
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="block h-auto w-full"
                />
              )}
            </div>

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
