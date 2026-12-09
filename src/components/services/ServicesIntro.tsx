"use client";

import { motion, useReducedMotion } from "framer-motion";
import { INTRO } from "./servicesData";

const ease = [0.16, 1, 0.3, 1] as const;

function RevealText({
  text,
  offset = 0,
  reducedMotion,
}: {
  text: string;
  offset?: number;
  reducedMotion: boolean;
}) {
  const words = text.split(/\s+/);

  return (
    <>
      {words.map((word, index) => (
        <span key={index}>
          <span
            className="
              inline-block
              align-top
              indent-0
              pb-[0.15em]
              -mb-[0.15em]
            "
            style={{
              clipPath: "inset(0 -0.15em)",
            }}
          >
            <motion.span
              className="inline-block"
              initial={reducedMotion ? false : { y: "115%" }}
              animate={{ y: "0%" }}
              transition={{
                duration: reducedMotion ? 0 : 0.65,
                delay: reducedMotion ? 0 : 0.15 + (offset + index) * 0.018,
                ease,
              }}
            >
              {word}
            </motion.span>
          </span>

          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

export default function ServicesIntro() {
  const reducedMotion = useReducedMotion() === true;

  const splitAt = INTRO.indexOf(" Combining");

  const firstParagraph = splitAt !== -1 ? INTRO.slice(0, splitAt) : INTRO;

  const secondParagraph = splitAt !== -1 ? INTRO.slice(splitAt).trim() : "";

  const words = firstParagraph.split(/\s+/);

  const firstLine = words.slice(0, 5).join(" ");
  const remainingText = words.slice(5).join(" ");

  const textClassName = `
    font-bold
    text-[clamp(16px,5.2vw,23px)]
    leading-[1.02]
    tracking-[-0.015em]
    md:text-[clamp(32px,3.6vw,64px)]
    md:leading-[0.94]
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

      <p
        className={`
          ${textClassName}
          w-full
          indent-[22%]
          md:hidden
        `}
      >
        <RevealText text={firstParagraph} reducedMotion={reducedMotion} />
      </p>

      {/* FIRST PARAGRAPH — DESKTOP */}

      <div className="hidden md:block">
        <p
          className={`
            ${textClassName}
            ml-[24%]
            whitespace-nowrap
          `}
        >
          <RevealText text={firstLine} reducedMotion={reducedMotion} />
        </p>

        <p
          className={`
            ${textClassName}
            w-full
            text-wrap
            md:tracking-[-0.03em]!
          `}
        >
          <RevealText
            text={remainingText}
            offset={5}
            reducedMotion={reducedMotion}
          />
        </p>
      </div>

      {/* SECOND PARAGRAPH */}

      {secondParagraph && (
        <p
          className={`
            ${textClassName}
            mt-3
            w-full
            md:mt-[2vw]
            md:w-[82%]
          `}
        >
          <RevealText
            text={secondParagraph}
            offset={words.length}
            reducedMotion={reducedMotion}
          />
        </p>
      )}
    </section>
  );
}
