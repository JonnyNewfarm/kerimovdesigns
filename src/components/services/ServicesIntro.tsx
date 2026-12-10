"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

import { INTRO } from "./servicesData";

gsap.registerPlugin(SplitText, ScrollTrigger, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

export default function ServicesIntro() {
  const sectionRef = useRef<HTMLElement>(null);

  const splitAt = INTRO.indexOf(" Combining");

  const firstParagraph = splitAt !== -1 ? INTRO.slice(0, splitAt) : INTRO;

  const secondParagraph = splitAt !== -1 ? INTRO.slice(splitAt).trim() : "";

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

        if (!targets.length) return;

        const split = SplitText.create(targets, {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line",
          autoSplit: true,

          onSplit(self) {
            const isDesktop = context.conditions?.desktop;

            self.lines.forEach((element) => {
              const line = element as HTMLElement;
              const mask = line.parentElement;

              if (!mask) return;

              const paragraph = mask.parentElement;

              const isFirst = !mask.previousElementSibling;
              const isLast = !mask.nextElementSibling;

              const lineHeight = isDesktop ? "1.24" : "1.32";

              // LINE HEIGHT & RENDERING

              line.style.lineHeight = lineHeight;
              line.style.willChange = "transform";
              line.style.backfaceVisibility = "hidden";

              // MASK

              mask.style.lineHeight = lineHeight;
              mask.style.overflow = "hidden";

              mask.style.marginTop = isFirst ? "-0.15em" : "-0.3em";

              mask.style.marginBottom = isLast ? "-0.15em" : "0";

              // FIRST LINE INDENTATION

              mask.style.textIndent = "0";

              line.style.textIndent =
                paragraph?.hasAttribute("data-indent") && isFirst
                  ? isDesktop
                    ? "16.5%"
                    : "22%"
                  : "0";
            });

            // DOT HINGS REVEAL

            return gsap.from(self.lines, {
              force3D: true,
              yPercent: 100,
              duration: 1.25,
              stagger: 0.1,
              delay: 0,
              ease: "services-unmask",
              immediateRender: true,

              scrollTrigger: {
                trigger: targets[0],
                start: "top 80%",
                once: true,
              },
            });
          },
        });

        ScrollTrigger.refresh();

        return () => {
          split.revert();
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
      {/* FIRST PARAGRAPH */}

      <p
        data-reveal
        data-indent
        className={`
          ${textClassName}
          w-full
          indent-[22%]

          md:indent-[16.5%]
          md:tracking-[-0.03em]!
        `}
      >
        {firstParagraph}
      </p>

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
