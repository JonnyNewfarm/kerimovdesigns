"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

import { INTRO } from "./servicesData";

gsap.registerPlugin(SplitText, CustomEase);

CustomEase.create("services-unmask", "M0,0 C0.16,1 0.3,1 1,1");

const TITLE_LINES = ["Graphic", "Designer"];

// Same timings and curves as the landing page's SceneImageReveal.
const IMAGE_DURATION = 1.15;
const IMAGE_STAGGER = 0.075;
const IMAGE_RISE_DISTANCE = 0.38;
const IMAGE_EXIT_DURATION = 0.5;
const IMAGE_EXIT_STAGGER_WINDOW = 0.1;
const IMAGE_OVERSHOOT = 1.0;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const imageLanding = (t: number) =>
  1 +
  (IMAGE_OVERSHOOT + 1) * Math.pow(t - 1, 3) +
  IMAGE_OVERSHOOT * Math.pow(t - 1, 2);

const imageOpacity = (t: number) => {
  const x = clamp01(t / 0.55);
  return x * x * (3 - 2 * x);
};

const APPROACH =
  "Curiosity, experimentation and attention to detail guide my work, allowing each project to develop its own visual language.";

export default function ServicesIntro() {
  const contentRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLSpanElement>(null);
  const profileRef = useRef<HTMLSpanElement>(null);
  const locationRef = useRef<HTMLSpanElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  // REVEAL ANIMATIONS

  useLayoutEffect(() => {
    const content = contentRef.current;
    const title = titleRef.current;
    const scroll = scrollRef.current;
    const profile = profileRef.current;
    const number = numberRef.current;
    const location = locationRef.current;

    if (!content || !title || !scroll || !profile || !number || !location)
      return;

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

        const bottomElements = isDesktop
          ? [location, profile, scroll]
          : [number];
        const images = isDesktop
          ? Array.from(
              content.querySelectorAll<HTMLElement>("[data-services-image]"),
            )
          : [];

        // INITIAL POSITIONS

        gsap.set([...titleLines, ...bottomElements], {
          yPercent: 110,
          force3D: true,
        });

        // Drive both transform and opacity with the same normalized
        // progress as SceneImageReveal (including its overshoot).
        const imageItems = images.map((image) => {
          const progress = { t: 0 };

          const render = () => {
            const t = clamp01(progress.t);

            // Return to normal browser rasterization at rest instead of
            // keeping the photo in a transformed compositing layer.
            if (t === 1) {
              image.style.removeProperty("transform");
              image.style.removeProperty("opacity");
              return;
            }

            const landing = imageLanding(t);
            const y = window.innerHeight * IMAGE_RISE_DISTANCE * (1 - landing);

            image.style.transform = `translate3d(0, ${y}px, 0)`;
            image.style.opacity = String(imageOpacity(t));
          };

          render();
          return { progress, render };
        });

        const enterTimeline = gsap.timeline();

        // Same image entrance timing as the landing gallery.
        imageItems.forEach(({ progress, render }, index) => {
          enterTimeline.to(
            progress,
            {
              t: 1,
              duration: IMAGE_DURATION,
              ease: "none",
              onUpdate: render,
            },
            index * IMAGE_STAGGER,
          );
        });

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

        // PROFILE / APPROACH TEXT REVEAL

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

          // PROFILE / APPROACH TEXT — REVEAL OUT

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

          // Reverse the actual progress and curves, just like SceneImageReveal.
          // This also handles navigation before the entrance has finished.
          const reverseImages = [...imageItems].reverse();
          const imageExitStagger =
            IMAGE_EXIT_STAGGER_WINDOW / Math.max(1, reverseImages.length - 1);

          reverseImages.forEach(({ progress, render }, index) => {
            exitTimeline!.to(
              progress,
              {
                t: 0,
                duration: IMAGE_EXIT_DURATION,
                ease: "none",
                onUpdate: render,
              },
              index * imageExitStagger,
            );
          });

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
          images.forEach((image) => {
            image.style.removeProperty("opacity");
            image.style.removeProperty("transform");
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

      {/* DESKTOP — CENTERED PORTRAIT */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          hidden
          place-items-center

          md:grid
        "
      >
        <div data-services-image className="relative w-[min(20vw,40svh)]">
          <img
            src="/ker-new-3.jpg"
            alt="Rustam Kerimov viewed from the side"
            className="block h-auto w-full"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>

      {/* DESKTOP — GRAPHIC / DESIGNER */}

      <h2
        ref={titleRef}
        aria-label="Graphic designer"
        className="
          pointer-events-none
          absolute
          inset-x-[1.8%]
          top-1/2
          hidden
          -translate-y-1/2
          items-center
          justify-between
          font-medium
          text-[clamp(24px,2.4vw,48px)]
          leading-none
          tracking-[-0.025em]

          md:flex
        "
      >
        {TITLE_LINES.map((line) => (
          <span
            key={line}
            aria-hidden="true"
            className="block w-max overflow-hidden whitespace-nowrap -my-[0.08em] py-[0.08em]"
          >
            <span data-title-line className="block">
              {line}
            </span>
          </span>
        ))}
      </h2>

      {/* DESKTOP — BOTTOM ROW */}

      <div
        className="
          relative
          hidden
          w-full
          grid-cols-12
          items-end
          gap-x-3
          whitespace-nowrap
          font-medium
          text-[15px]
          leading-[1.15]

          md:grid

          lg:grid-cols-[19%_26%_19%_minmax(0,1fr)_auto]
          lg:gap-x-0
          lg:text-[16px]
        "
      >
        <span
          className="
            col-start-1
            col-span-3
            overflow-hidden

            lg:col-span-1
          "
        >
          <span ref={locationRef} className="block">
            Oslo, Norway
          </span>
        </span>

        <span
          className="
            col-start-4
            col-span-6
            overflow-hidden

            lg:col-start-2
            lg:col-span-1
          "
        >
          <span ref={profileRef} className="block">
            My profile and approach
          </span>
        </span>

        <span
          className="
            col-start-10
            col-span-3
            justify-self-end
            overflow-hidden

            lg:col-start-5
            lg:col-span-1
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
