"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

import { INTRO } from "./servicesData";

gsap.registerPlugin(SplitText, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

const TITLE_LINES = ["MY CREATIVE", "DESIGN PRACTICE"];

// Same entrance curve as SceneImageReveal.
const PORTRAIT_DURATION = 1.15;
const PORTRAIT_RISE_DISTANCE = 0.38;
const PORTRAIT_OVERSHOOT = 1.0;

const portraitLanding = (t: number) =>
  1 +
  (PORTRAIT_OVERSHOOT + 1) * Math.pow(t - 1, 3) +
  PORTRAIT_OVERSHOOT * Math.pow(t - 1, 2);

const portraitFade = (t: number) => t * t * (3 - 2 * t);

const APPROACH =
  "Curiosity, experimentation and attention to detail guide my work, allowing each project to develop its own visual language.";

export default function ServicesIntro() {
  const contentRef = useRef<HTMLElement>(null);
  const titleWrapperRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleMeasureRef = useRef<HTMLSpanElement>(null);
  const scrollRef = useRef<HTMLSpanElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const portraitWrapperRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  // Align the portrait with the actual LinkedIn link in the navbar.
  useLayoutEffect(() => {
    const section = contentRef.current;
    const portrait = portraitWrapperRef.current;

    if (!section || !portrait) return;

    let active = true;

    const findLinkedIn = () =>
      Array.from(
        document.querySelectorAll<HTMLAnchorElement>('a[href*="linkedin.com"]'),
      ).find(
        (link) => !link.closest("footer") && link.getClientRects().length > 0,
      );

    const alignPortrait = () => {
      if (!active || !window.matchMedia("(min-width: 768px)").matches) {
        return;
      }

      const link = findLinkedIn();
      if (!link) return;

      const left =
        link.getBoundingClientRect().left -
        section.getBoundingClientRect().left;

      portrait.style.left = `${left}px`;
    };

    alignPortrait();

    const observer = new ResizeObserver(alignPortrait);
    observer.observe(section);

    const link = findLinkedIn();
    const navbar = link?.closest("header, nav") ?? link?.parentElement;
    if (navbar) observer.observe(navbar);
    if (link) observer.observe(link);

    const frame = window.requestAnimationFrame(alignPortrait);
    window.addEventListener("resize", alignPortrait);
    document.fonts.ready.then(alignPortrait);

    return () => {
      active = false;
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", alignPortrait);
      portrait.style.removeProperty("left");
    };
  }, []);

  // FIT DESKTOP TITLE

  useLayoutEffect(() => {
    const wrapper = titleWrapperRef.current;
    const title = titleRef.current;
    const measure = titleMeasureRef.current;

    if (!wrapper || !title || !measure) return;

    let active = true;

    const fitTitle = () => {
      if (!active || wrapper.clientWidth === 0) return;

      const availableWidth = wrapper.clientWidth;

      const referenceWidth = measure.getBoundingClientRect().width;

      const referenceSize = parseFloat(
        window.getComputedStyle(measure).fontSize,
      );

      if (!referenceWidth || !referenceSize) return;

      const nextSize =
        Math.floor(referenceSize * (availableWidth / referenceWidth) * 100) /
        100;

      title.style.fontSize = `${nextSize}px`;
    };

    fitTitle();

    const observer = new ResizeObserver(fitTitle);

    observer.observe(wrapper);
    observer.observe(measure);

    document.fonts.ready.then(fitTitle);

    return () => {
      active = false;
      observer.disconnect();
      title.style.removeProperty("font-size");
    };
  }, []);

  // REVEAL ANIMATIONS

  useLayoutEffect(() => {
    const content = contentRef.current;
    const title = titleRef.current;
    const scroll = scrollRef.current;
    const number = numberRef.current;
    const portrait = portraitRef.current;

    if (!content || !title || !scroll || !number) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (!context.conditions?.motion) return;

        const isDesktop = context.conditions.desktop;

        let leaving = false;
        let exitTimeline: gsap.core.Timeline | null = null;

        const titleLines = isDesktop
          ? Array.from(title.querySelectorAll<HTMLElement>("[data-title-line]"))
          : [];

        const bottomElements = isDesktop ? [scroll] : [number];
        const desktopPortrait = isDesktop ? portrait : null;

        // INITIAL POSITIONS

        gsap.set([...titleLines, ...bottomElements], {
          yPercent: 110,
          force3D: true,
        });

        const enterTimeline = gsap.timeline();

        // DESKTOP PORTRAIT — SAME FADE-UP AND OVERSHOOT AS THE GALLERY
        if (desktopPortrait) {
          gsap.set(desktopPortrait, {
            y: window.innerHeight * PORTRAIT_RISE_DISTANCE,
            opacity: 0,
            force3D: true,
          });

          enterTimeline.to(
            desktopPortrait,
            {
              y: 0,
              duration: PORTRAIT_DURATION,
              ease: portraitLanding,
              force3D: true,
            },
            0,
          );

          enterTimeline.to(
            desktopPortrait,
            {
              opacity: 1,
              duration: PORTRAIT_DURATION * 0.55,
              ease: portraitFade,
            },
            0,
          );
        }

        // DESKTOP TITLE — REVEAL IN

        if (titleLines.length) {
          enterTimeline.to(
            titleLines,
            {
              yPercent: 0,
              duration: 1.25,
              stagger: 0.12,
              ease: "services-unmask",
              force3D: true,
            },
            0,
          );
        }

        // MOBILE TEXT REVEAL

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
              gsap.set(self.lines, {
                yPercent: 110,
                force3D: true,
              });

              if (leaving) return;

              return gsap.to(self.lines, {
                yPercent: 0,
                duration: 1.25,
                stagger: 0.1,
                ease: "services-unmask",
                force3D: true,
              });
            },
          }),
        );

        // SCROLL / NUMBER — REVEAL IN

        enterTimeline.to(
          bottomElements,
          {
            yPercent: 0,
            duration: 1.25,
            ease: "services-unmask",
            force3D: true,
          },
          0,
        );

        // REVERSE REVEAL

        const handleLeave = () => {
          if (leaving) return;

          leaving = true;

          // Stop entrance without resetting current transforms.

          enterTimeline.kill();

          const lines = splits.flatMap((split) => split.lines);

          gsap.killTweensOf(lines);

          exitTimeline = gsap.timeline();

          // DESKTOP TITLE — LINE REVEAL OUT

          if (titleLines.length) {
            exitTimeline.to(
              titleLines,
              {
                yPercent: 110,
                duration: 0.25,
                stagger: {
                  each: 0.06,
                  from: "end",
                },
                ease: "power2.in",
                force3D: true,
              },
              0,
            );
          }

          // MOBILE TEXT — REVEAL OUT

          if (lines.length) {
            exitTimeline.to(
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
            );
          }

          // Keep the existing exit timing, without an entrance-mask reset.
          if (desktopPortrait) {
            exitTimeline.to(
              desktopPortrait,
              {
                y: window.innerHeight * PORTRAIT_RISE_DISTANCE,
                opacity: 0,
                duration: 0.28,
                ease: "power2.in",
                force3D: true,
              },
              0,
            );
          }

          // SCROLL / NUMBER — REVEAL OUT

          exitTimeline.to(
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

          enterTimeline.kill();
          exitTimeline?.kill();

          splits.forEach((split) => split.revert());

          gsap.set([...titleLines, ...bottomElements], {
            clearProps: "transform",
          });

          if (desktopPortrait) {
            gsap.set(desktopPortrait, {
              clearProps: "transform,opacity",
            });
          }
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

        md:relative
        md:justify-end
        md:gap-0
        md:px-[1.8%]
        md:pt-[clamp(115px,12vw,230px)]
        md:pb-[1vw]
      "
    >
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

      {/* MOBILE — NUMBER */}

      <div
        className="
          overflow-hidden
          whitespace-nowrap
          font-black
          text-[clamp(20px,6vw,26px)]
          leading-none
          tracking-[-0.015em]

          md:hidden
        "
      >
        <span ref={numberRef} className="block">
          (01–06)
        </span>
      </div>

      {/* DESKTOP — PORTRAIT */}

      <div
        ref={portraitWrapperRef}
        className="
          pointer-events-none
          absolute
          left-[63.6%]
          top-[51%]
          hidden
          -translate-y-1/2
          aspect-[1/1.06]
          w-[clamp(140px,14vw,290px)]
          overflow-visible
          md:block
        "
      >
        <div ref={portraitRef} className="relative h-full w-full">
          <Image
            src="/rk-portrait-2.jpg"
            alt="Portrait of Rustam Kerimov"
            fill
            unoptimized
            className="object-cover"
            draggable={false}
          />
        </div>
      </div>

      {/* DESKTOP — TITLE */}

      <div
        ref={titleWrapperRef}
        className="
          relative
          hidden
          w-full
          [container-type:inline-size]

          md:block
        "
      >
        {/* INVISIBLE FONT SIZE REFERENCE */}

        <span
          ref={titleMeasureRef}
          aria-hidden="true"
          className="
            pointer-events-none
            invisible
            absolute
            left-0
            top-0
            block
            w-max
            font-sans
            font-black
            uppercase
            whitespace-nowrap
            text-[6.8cqw]
            leading-[0.85]
            tracking-[-0.015em]
          "
        >
          DESIGN PRACTICE TODAY
        </span>

        {/* VISIBLE TITLE */}

        <h2
          ref={titleRef}
          aria-label="My creative design practice"
          className="
            flex
            w-max
            max-w-none
            flex-col
            font-sans
            font-black
            uppercase
            whitespace-nowrap
            text-[6.8cqw]
            leading-[0.85]
            tracking-[-0.0em]
          "
        >
          {TITLE_LINES.map((line) => (
            <span
              key={line}
              aria-hidden="true"
              className="
                block
                w-max
                overflow-hidden
                whitespace-nowrap
                -my-[0.08em]
                py-[0.08em]
              "
            >
              <span data-title-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h2>

        {/* SCROLL */}

        <span
          className="
            absolute
            right-0
            bottom-[0.35vw]
            overflow-hidden
            whitespace-nowrap
            font-medium
            text-[15px]
            leading-[1.15]

            lg:text-[16px]
          "
        >
          <span ref={scrollRef} className="block">
            Scroll
          </span>
        </span>
      </div>
    </section>
  );
}
