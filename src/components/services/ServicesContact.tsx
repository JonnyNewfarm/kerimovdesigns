"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL } from "./servicesData";

export default function ServicesContact() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setStatus("copied");
    } catch {
      setStatus("error");
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setStatus("idle");
    }, 2000);
  };

  const label =
    status === "copied"
      ? "Copied!"
      : status === "error"
        ? "Unable to copy"
        : "Copy email";

  return (
    <section
      className="
        mx-auto
        w-full
        max-w-[1700px]
        px-[5%]
        pt-24
        pb-32
        md:px-[1.8%]
        md:pt-[16vw]
        md:pb-[20vw]
      "
    >
      {/* CONTACT TEXT */}

      <p
        className="
          w-full
          font-bold
          uppercase
          text-[clamp(24px,6vw,36px)]
          leading-[1.05]
          tracking-[-0.025em]
          md:w-[58%]
          md:text-[clamp(30px,3.3vw,60px)]
        "
      >
        Open for collaborations and new projects. Let's create something
        together.
      </p>

      {/* COPY EMAIL */}

      <button
        type="button"
        onClick={copyEmail}
        aria-label={`Copy email address ${EMAIL}`}
        className="
          group
          mt-6
          inline-flex
          w-fit
          cursor-pointer
          items-center
          gap-2
          text-left
          font-bold
          uppercase
          text-[15px]
          leading-none
          tracking-normal
          transition-opacity
          duration-300
          hover:opacity-50
          md:mt-[3vw]
          md:text-[clamp(16px,1.9vw,32px)]
        "
      >
        <span aria-live="polite">{label}</span>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-[0.85em] w-[0.85em] shrink-0"
        >
          <rect
            x="8"
            y="8"
            width="12"
            height="12"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.8"
          />

          <path
            d="M16 8V4H4V16H8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </section>
  );
}
