"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

import { INTRO } from "./servicesData";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

const DURATION = 1.3;
const STAGGER = 0.045;
const DELAY = 0.05;
const EASE = "power3.out";

export default function ServicesIntro() {
  const sectionRef = useRef<HTMLElement>(null);

  const splitAt = INTRO.indexOf(" Combining");

  const firstParagraph = splitAt !== -1 ? INTRO.slice(0, splitAt) : INTRO;

  const secondParagraph = splitAt !== -1 ? INTRO.slice(splitAt).trim() : "";

  const words = firstParagraph.split(/\s+/);

  const firstLine = words.slice(0, 6).join(" ");
  const remainingText = words.slice(6).join(" ");

  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px)",
        reducedMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        if (context.conditions?.reducedMotion) return;

        const targets = Array.from(
          section.querySelectorAll<HTMLElement>("[data-reveal]"),
        ).filter((element) => element.getClientRects().length > 0);

        const splits: SplitText[] = [];

        let lineOffset = 0;

        targets.forEach((element) => {
          const delay = lineOffset * STAGGER;

          const split = SplitText.create(element, {
            type: "lines",
            mask: "lines",
            linesClass: "reveal-line",
            autoSplit: true,

            onSplit(self) {
              if (element.hasAttribute("data-indent")) {
                self.lines.forEach((line, index) => {
                  (line as HTMLElement).style.textIndent =
                    index === 0 ? "22%" : "0";
                });
              }

              return gsap.fromTo(
                self.lines,
                {
                  yPercent: 110,
                },
                {
                  yPercent: 0,
                  duration: DURATION,
                  stagger: STAGGER,
                  delay: DELAY + delay,
                  ease: EASE,
                  immediateRender: true,

                  onComplete: () => {
                    gsap.set(self.masks, {
                      overflow: "visible",
                    });
                  },

                  scrollTrigger: {
                    trigger: targets[0],
                    start: "top 95%",
                    once: true,
                  },
                },
              );
            },
          });

          splits.push(split);
          lineOffset += split.lines.length;
        });

        ScrollTrigger.refresh();

        return () => {
          splits.forEach((split) => split.revert());
        };
      },
    );

    return () => mm.revert();
  }, []);

  const textClassName = `
    font-semibold
    text-[clamp(16px,5.2vw,23px)]
    leading-[1.02]
    tracking-[-0.015em]

    md:text-[clamp(32px,3.6vw,64px)]
    md:leading-[0.94]
    md:tracking-[-0.015em]

  `;

  return (
    <section
      ref={sectionRef}
      className="
        mx-auto
        w-full
        max-w-[1700px]
        px-[5%]
        pt-28
        pb-24

        md:px-[1.8%]
        md:pt-[12vw]
        md:pb-[17vw]
      "
    >
      {/* FIRST PARAGRAPH — MOBILE */}

      <p
        data-reveal
        data-indent
        className={`
          ${textClassName}
          w-full
          indent-[22%]
          md:hidden
        `}
      >
        {firstParagraph}
      </p>

      {/* FIRST PARAGRAPH — DESKTOP */}

      <div className="hidden md:block">
        <p
          data-reveal
          className={`
            ${textClassName}
            ml-[16.5%]
            whitespace-nowrap
          `}
        >
          {firstLine}
        </p>

        <p
          data-reveal
          className={`
            ${textClassName}
            w-full
            text-wrap
            md:tracking-[-0.03em]!
          `}
        >
          {remainingText}
        </p>
      </div>

      {/* SECOND PARAGRAPH */}

      {secondParagraph && (
        <p
          data-reveal
          className={`
            ${textClassName}
            mt-3
            w-full
            md:mt-[2vw]
            md:w-[82%]
          `}
        >
          {secondParagraph}
        </p>
      )}
    </section>
  );
}
