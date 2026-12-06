"use client";

import TextReveal from "../TextReveal";
import { INTRO } from "./servicesData";

export default function ServicesIntro() {
  const splitAt = INTRO.indexOf(" Combining");

  const firstParagraph = splitAt !== -1 ? INTRO.slice(0, splitAt) : INTRO;

  const secondParagraph = splitAt !== -1 ? INTRO.slice(splitAt).trim() : "";

  const words = firstParagraph.split(/\s+/);

  const firstLine = words.slice(0, 5).join(" ");
  const remainingText = words.slice(5).join(" ");

  const textClassName = `
    font-bold
    uppercase
    text-[clamp(16px,5.2vw,23px)]
    leading-[1.08]
    tracking-[-0.015em]
    md:text-[clamp(32px,3.6vw,64px)]
    md:leading-[0.97]
    md:tracking-[-0.015em]
    text-balance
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
      {/* FIRST PARAGRAPH — MOBILE */}

      <TextReveal
        as="p"
        mode="words"
        stagger={0.008}
        duration={0.75}
        delay={0.1}
        className={`
          ${textClassName}
          w-full
          indent-[22%]
          md:hidden
        `}
      >
        {firstParagraph}
      </TextReveal>

      {/* FIRST PARAGRAPH — DESKTOP */}

      <div className="hidden md:block">
        {/* FIRST LINE */}

        <TextReveal
          as="p"
          mode="words"
          stagger={0.008}
          duration={0.75}
          delay={0.1}
          className={`
            ${textClassName}
            ml-[24%]
            whitespace-nowrap
          `}
        >
          {firstLine}
        </TextReveal>

        {/* REMAINING TEXT */}

        <TextReveal
          as="p"
          mode="words"
          stagger={0.008}
          duration={0.75}
          delay={0.148}
          className={`
  ${textClassName}
  w-full
  text-wrap
  md:tracking-[-0.03em]!
`}
        >
          {remainingText}
        </TextReveal>
      </div>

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
