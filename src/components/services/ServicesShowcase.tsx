"use client";

import { useLayoutEffect, useRef } from "react";

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

import { SECTIONS } from "./servicesData";

gsap.registerPlugin(SplitText, ScrollTrigger, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

const SERVICE_TITLES = [
  "Visual identity",
  "Logo design",
  "Art direction",
  "Animations",
  "Editorial design",
];

const PROFILE =
  "I'm Rustam Kerimov, an independent graphic designer based in Oslo, working across identity, typography and motion.";

const SHOWCASE_ROWS = [
  {
    key: "profile",
    title: "Profile",
    description: PROFILE,
    isProfile: true,
  },
  ...SECTIONS.map((section, index) => ({
    key: section.src,
    title: SERVICE_TITLES[index],
    description: section.description,
    isProfile: false,
  })),
];

export default function ServicesShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (!context.conditions?.motion) return;

        const descriptions = Array.from(
          section.querySelectorAll<HTMLElement>("[data-description]"),
        ).filter((description) => description.getClientRects().length > 0);

        const splits = descriptions.map((description) =>
          SplitText.create(description, {
            type: "lines",
            mask: "lines",
            linesClass: "reveal-line",
            autoSplit: true,

            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.25,
                stagger: 0.1,
                ease: "services-unmask",
                force3D: true,

                scrollTrigger: {
                  trigger: description,
                  start: "top 90%",
                  once: true,
                },
              });
            },
          }),
        );

        return () => {
          splits.forEach((split) => split.revert());
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="
        mx-auto
        w-full
        px-[5%]
        pt-12
        pb-24

        md:px-[1.8%]
        md:pt-[5vw]
        md:pb-[10vw]
      "
    >
      <div
        className="
          flex
          flex-col
          gap-12

          md:gap-[2vw]
        "
      >
        {SHOWCASE_ROWS.map((row, index) => (
          <article
            key={row.key}
            className={`
              ${row.isProfile ? "hidden md:grid" : "grid"}
              grid-cols-6
              items-baseline
              gap-x-3
              gap-y-3

              md:grid-cols-12
              md:items-start
              md:min-h-[7.5vw]

              lg:grid-cols-[17%_47%_minmax(0,1fr)]
              lg:gap-x-0
            `}
          >
            {/* NUMBER */}

            <span
              className="
                col-start-1
                col-span-1
                font-medium
                text-[28px]
                leading-none
                tracking-[-0.025em]

                md:col-span-2
                md:text-[clamp(26px,3.2vw,60px)]

                lg:col-start-1
                lg:col-span-1
              "
            >
              <span className="hidden md:inline">{index + 1}.</span>
              {!row.isProfile && <span className="md:hidden">{index}.</span>}
            </span>

            {/* TITLE */}

            <h3
              className="
                col-start-2
                col-span-5
                font-black
                text-[28px]
                leading-none
                tracking-[-0.025em]

                md:col-start-3
                md:col-span-6
                md:text-[clamp(26px,3.2vw,60px)]

                lg:col-start-2
                lg:col-span-1
              "
            >
              {row.title}
            </h3>

            {/* DESCRIPTION */}

            <p
              data-description
              className="
                col-start-2
                col-span-5
                font-medium
                text-[16px]
                leading-[1.25]
                tracking-[-0.015em]

                md:col-start-9
                md:col-span-4
                md:max-w-[90%]
                md:text-[clamp(15px,1.45vw,26px)]

                lg:col-start-3
                lg:col-span-1
                lg:max-w-[83.333%]
              "
            >
              {row.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
