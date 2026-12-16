"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

import { INTRO } from "./servicesData";

gsap.registerPlugin(SplitText, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

const DESKTOP_INTRO =
  "I'm Rustam Kerimov, a graphic designer working across visual identities, typography, art direction and motion. My practice spans branding, editorial design and visual communication, creating work that is both expressive and considered across print and digital formats.";

const DESKTOP_APPROACH =
  "Driven by curiosity, experimentation and attention to detail, I explore how typography, composition and motion can work together. My approach combines thoughtful decisions with creative exploration, allowing each project to develop its own visual language.";

const APPROACH =
  "Curiosity, experimentation and attention to detail guide my work, allowing each project to develop its own visual language.";

const DESKTOP_GRID = `
  md:grid-cols-[18.5%_23%_calc(8.5%_+_6px)_calc(20.5%_-_6px)_23%_6.5%]
  lg:grid-cols-[18.5%_23%_calc(8.5%_+_10px)_calc(20.5%_-_10px)_23%_6.5%]
`;

export default function ServicesIntro() {
  const contentRef = useRef<HTMLElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const servicesRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const content = contentRef.current;
    const number = numberRef.current;
    const services = servicesRef.current;

    if (!content || !number || !services) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (!context.conditions?.motion) return;

        let leaving = false;
        let exitTimeline: gsap.core.Timeline | null = null;

        const bottomElements = context.conditions?.desktop
          ? [services, number]
          : [number];

        const elements = Array.from(
          content.querySelectorAll<HTMLElement>("[data-services-reveal]"),
        ).filter((element) => element.getClientRects().length > 0);

        const splits = elements.map((element) =>
          SplitText.create(element, {
            type: "lines",
            mask: "lines",
            linesClass: "reveal-line",
            autoSplit: true,

            onSplit(self) {
              if (leaving) {
                gsap.set(self.lines, {
                  yPercent: 110,
                });

                return;
              }

              return gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.25,
                stagger: 0.1,
                ease: "services-unmask",
                force3D: true,
              });
            },
          }),
        );

        // BOTTOM — REVEAL IN

        gsap.from(bottomElements, {
          yPercent: 110,
          duration: 1.25,
          ease: "services-unmask",
          force3D: true,
        });

        // REVERSE REVEAL

        const handleLeave = () => {
          if (leaving) return;

          leaving = true;

          const lines = splits.flatMap((split) => split.lines);

          gsap.killTweensOf(lines);
          gsap.killTweensOf(bottomElements);

          exitTimeline = gsap.timeline();

          exitTimeline
            .to(
              lines,
              {
                yPercent: 110,
                duration: 0.22,
                stagger: {
                  amount: 0.06,
                  from: "end",
                },
                ease: "power2.in",
                force3D: true,
              },
              0,
            )
            .to(
              bottomElements,
              {
                yPercent: 110,
                duration: 0.28,
                ease: "power2.in",
                force3D: true,
              },
              0,
            );
        };

        window.addEventListener("services:leave", handleLeave);

        return () => {
          window.removeEventListener("services:leave", handleLeave);

          exitTimeline?.kill();

          splits.forEach((split) => split.revert());

          gsap.set(bottomElements, {
            clearProps: "transform",
          });
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={contentRef}
      className="
        mx-auto
        flex
        min-h-svh
        w-full
        flex-col
        justify-between
        gap-16
        px-[5%]
        pt-28
        pb-4

        md:px-[1.8%]
        md:pt-[44.5svh]
        md:pb-[1vw]
      "
    >
      {/* DESKTOP — PROFILE / APPROACH */}

      <div
        className={`
          hidden
          w-full
          items-start

          md:grid

          ${DESKTOP_GRID}
        `}
      >
        {/* PROFILE TITLE */}

        <h2
          data-services-reveal
          className="
            col-start-1
            font-black
            uppercase
            text-[clamp(15px,1.4vw,30px)]
            leading-[1.15]
            tracking-[-0.025em]
          "
        >
          Profile
        </h2>

        {/* PROFILE TEXT */}

        <p
          data-services-reveal
          className="
            col-start-2
            font-medium
            text-[clamp(13px,1.2vw,24px)]
            leading-[1.2]
            tracking-[-0.025em]
          "
        >
          {DESKTOP_INTRO}
        </p>

        {/* APPROACH TITLE */}

        <h2
          data-services-reveal
          className="
            col-start-4
            font-black
            uppercase
            text-[clamp(15px,1.4vw,30px)]
            leading-[1.15]
            tracking-[-0.025em]
          "
        >
          Approach
        </h2>

        {/* APPROACH TEXT */}

        <p
          data-services-reveal
          className="
            col-start-5
            font-medium
            text-[clamp(13px,1.2vw,24px)]
            leading-[1.2]
            tracking-[-0.025em]
          "
        >
          {DESKTOP_APPROACH}
        </p>
      </div>

      {/* MOBILE — PROFILE / APPROACH */}

      <div
        className="
          flex
          w-full
          flex-col
          items-start
          gap-7

          md:hidden
        "
      >
        {/* PROFILE */}

        <div
          className="
            grid
            w-full
            grid-cols-6
            items-start
            gap-x-3
          "
        >
          <h2
            data-services-reveal
            className="
              col-span-6
              mb-2
              font-bold
              text-[clamp(20px,6vw,26px)]
              leading-none
              tracking-[-0.025em]
            "
          >
            (Profile)
          </h2>

          <p
            data-services-reveal
            className="
              col-span-6
              font-medium
              text-[clamp(16px,5.2vw,23px)]
              leading-[1.2]
              tracking-[-0.025em]
            "
          >
            {INTRO}
          </p>
        </div>

        {/* APPROACH */}

        <div
          className="
            grid
            w-full
            grid-cols-6
            items-start
            gap-x-3
          "
        >
          <h2
            data-services-reveal
            className="
              col-span-6
              mb-2
              font-bold
              text-[clamp(20px,6vw,26px)]
              leading-none
              tracking-[-0.025em]
            "
          >
            (My approach)
          </h2>

          <p
            data-services-reveal
            className="
              col-span-6
              font-medium
              text-[clamp(16px,5.2vw,23px)]
              leading-[1.2]
              tracking-[-0.025em]
            "
          >
            {APPROACH}
          </p>
        </div>
      </div>

      {/* HERO BOTTOM */}

      <div
        className={`
          grid
          w-full
          grid-cols-6
          items-baseline
          leading-none
          tracking-[-0.015em]
          text-[clamp(20px,6vw,26px)]

          md:items-end
          md:text-[clamp(18px,1.4vw,34px)]

          ${DESKTOP_GRID}
        `}
      >
        {/* SERVICES — DESKTOP ONLY */}

        <span
          className="
            hidden
            overflow-hidden
            font-medium

            md:col-start-1
            md:col-span-2
            md:block
          "
        >
          <span ref={servicesRef} className="block">
            Services
          </span>
        </span>

        {/* NUMBER */}

        <span
          className="
            col-start-1
            col-span-6
            overflow-hidden
            whitespace-nowrap
            font-black

            md:col-start-4
            md:col-span-1
            md:font-medium
          "
        >
          <span ref={numberRef} className="block">
            (01–05)
          </span>
        </span>
      </div>
    </section>
  );
}
