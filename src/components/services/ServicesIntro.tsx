"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

import { INTRO } from "./servicesData";

gsap.registerPlugin(SplitText, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

export default function ServicesIntro() {
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const text = textRef.current;

    if (!text) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split = SplitText.create(text, {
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
          });
        },
      });

      return () => split.revert();
    });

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
        md:pt-[clamp(110px,11vw,200px)]
        md:pb-[1.8vw]
      "
    >
      {/* INTRO */}

      <p
        ref={textRef}
        className="
          w-full
          font-medium
          text-[clamp(16px,5.2vw,23px)]
          leading-[1.2]
          tracking-[-0.025em]

          md:w-[34%]
          md:text-[clamp(16px,1.55vw,28px)]
          md:leading-[1.05]
        "
      >
        {INTRO}
      </p>

      {/* HERO BOTTOM LINE */}

      <div
        className="
    grid
    w-full
    grid-cols-6
    items-baseline
    gap-x-3
    font-black
    uppercase
    leading-[0.95]
    tracking-[-0.015em]
    text-[clamp(26px,3.2vw,60px)]

    md:grid-cols-12
    lg:gap-x-5
  "
      >
        <h2 className="col-start-1 col-span-4 md:col-span-6">SERVICES</h2>

        <span
          className="
      col-start-5
      col-span-2
      text-[0.45em]
      tracking-normal

      md:col-start-9
      ml-3
      lg:justify-self-center
    "
        >
          (01-05)
        </span>
      </div>
    </section>
  );
}
