"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

import { INTRO } from "./servicesData";

gsap.registerPlugin(SplitText, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

const APPROACH =
  "Driven by curiosity, experimentation and attention to detail, I explore how typography, composition and motion can work together to create distinctive visual experiences. I believe that every project deserves its own visual language, shaped through a balance of thoughtful decisions, creative exploration and a willingness to challenge conventions.";

export default function ServicesIntro() {
  const contentRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const servicesRef = useRef<HTMLSpanElement>(null);
  const bottomIntroRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const content = contentRef.current;
    const number = numberRef.current;
    const services = servicesRef.current;
    const bottomIntro = bottomIntroRef.current;

    if (!content || !number || !services || !bottomIntro) return;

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
          ? [bottomIntro, services, number]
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
                gsap.set(self.lines, { yPercent: 110 });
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
        md:pt-[clamp(150px,17vw,325px)]
        md:pb-[1vw]
      "
    >
      {/* PROFILE / APPROACH */}

      <div
        ref={contentRef}
        className="
          flex
          w-full
          flex-col
          items-start
          gap-7

          md:gap-[4vw]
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

            md:grid-cols-12
            lg:gap-x-5
          "
        >
          {/* MOBILE TITLE */}

          <h2
            data-services-reveal
            className="
              col-span-6
              mb-2
              font-bold
              text-[clamp(20px,6vw,26px)]
              leading-none
              tracking-[-0.025em]

              md:hidden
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

  md:col-[7/span_4]
  md:text-[clamp(16px,1.25vw,24px)]
  md:leading-[1.15]

  lg:col-[7/span_3]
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

            md:grid-cols-12
            lg:gap-x-5
          "
        >
          {/* MOBILE TITLE */}

          <h2
            data-services-reveal
            className="
              col-span-6
              mb-2
              font-bold
              text-[clamp(20px,6vw,26px)]
              leading-none
              tracking-[-0.025em]

              md:hidden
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

  md:col-[7/span_4]
  md:text-[clamp(16px,1.25vw,24px)]
  md:leading-[1.15]

  lg:col-[7/span_3]
"
          >
            {APPROACH}
          </p>
        </div>
      </div>

      {/* HERO BOTTOM */}

      <div
        className="
          grid
          w-full
          grid-cols-6
          items-baseline
          gap-x-3
          font-black
          leading-none
          tracking-[-0.015em]
          text-[clamp(20px,6vw,26px)]

          md:grid-cols-12
          md:items-end
          md:text-[clamp(18px,1.4vw,34px)]

          lg:gap-x-5
        "
      >
        {/* BOTTOM INTRO — DESKTOP ONLY */}

        <span
          className="
            hidden
            overflow-hidden

            md:col-start-1
            md:col-span-3
            md:block
            md:font-medium
            md:text-[clamp(14px,1.1vw,20px)]
            md:leading-[1.15]
            md:tracking-[-0.025em]
          "
        >
          <span ref={bottomIntroRef} className="block">
            A closer look at my
            <br />
            creative practice.
          </span>
        </span>

        {/* SERVICES — DESKTOP ONLY */}

        <span
          className="
            hidden
            overflow-hidden

            md:col-start-7
            md:col-span-3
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

            md:col-start-10
            md:col-span-3
            md:text-right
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
