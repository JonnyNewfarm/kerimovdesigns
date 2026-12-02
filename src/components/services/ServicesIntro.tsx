"use client";

import TextReveal from "../TextReveal";
import { INTRO } from "./servicesData";

export default function ServicesIntro() {
  const splitAt = INTRO.indexOf(" Combining");

  const firstParagraph = splitAt !== -1 ? INTRO.slice(0, splitAt) : INTRO;

  const secondParagraph = splitAt !== -1 ? INTRO.slice(splitAt).trim() : "";

  const textClassName = `
    max-w-[1220px]
    text-2xl
    md:text-[clamp(30px,3.1vw,54px)]
    font-normal
    leading-[1.16]
    tracking-normal
  `;

  return (
    <section
      className="
        mx-auto
        flex
        min-h-svh
        w-full
        max-w-[1700px]
        items-center
        px-5
        py-28
        md:px-8
        lg:px-10
      "
    >
      {/* MOBILE */}
      <div className="w-full space-y-6 md:hidden">
        <TextReveal
          as="p"
          mode="words"
          stagger={0.008}
          duration={0.75}
          delay={0.1}
          className={textClassName}
        >
          {firstParagraph}
        </TextReveal>

        {secondParagraph && (
          <TextReveal
            as="p"
            mode="words"
            stagger={0.008}
            duration={0.75}
            delay={0.35}
            className={textClassName}
          >
            {secondParagraph}
          </TextReveal>
        )}
      </div>

      {/* DESKTOP */}
      <div className="hidden w-full md:block">
        <TextReveal
          as="p"
          mode="words"
          stagger={0.008}
          duration={0.75}
          delay={0.1}
          className={textClassName}
        >
          {INTRO}
        </TextReveal>
      </div>
    </section>
  );
}
