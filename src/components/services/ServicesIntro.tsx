"use client";

import TextReveal from "../TextReveal";
import { INTRO } from "./servicesData";

export default function ServicesIntro() {
  const splitAt = INTRO.indexOf(" Combining");

  const firstParagraph = splitAt !== -1 ? INTRO.slice(0, splitAt) : INTRO;

  const secondParagraph = splitAt !== -1 ? INTRO.slice(splitAt).trim() : "";

  const textClassName = `
    font-bold
    uppercase
    text-[clamp(16px,4.8vw,23px)]
    leading-[1]
    tracking-[-0.015em]

    md:text-[clamp(36px,4.1vw,72px)]
    md:leading-[0.95]
    md:tracking-[-0.025em]

    [&_span]:indent-0
  `;

  return (
    <section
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

      <TextReveal
        as="p"
        mode="words"
        stagger={0.008}
        duration={0.75}
        delay={0.1}
        className={`
          ${textClassName}
          w-full
indent-[22%]          md:w-[96%]
          md:indent-[26%]
        `}
      >
        {firstParagraph}
      </TextReveal>

      {/* SECOND PARAGRAPH */}

      {secondParagraph && (
        <TextReveal
          as="p"
          mode="words"
          stagger={0.008}
          duration={0.75}
          delay={0.2}
          className={`
            ${textClassName}
            mt-3
            w-full
            md:mt-[2vw]
            md:w-[82%]
          `}
        >
          {secondParagraph}
        </TextReveal>
      )}
    </section>
  );
}
