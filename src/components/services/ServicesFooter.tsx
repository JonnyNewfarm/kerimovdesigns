"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EMAIL } from "./servicesData";

const LINKEDIN_URL = "https://www.linkedin.com/in/rustam-kerimov-75bb5a331/";

const INSTAGRAM_URL = "https://www.instagram.com/kerimov.designs/";

function CreditLink({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://www.jonasnygaard.com"
      target="_blank"
      rel="noopener noreferrer"
      className={`
        inline-flex
        w-fit
        items-center
        gap-1.5
        whitespace-nowrap
        transition-opacity
        duration-300
        hover:opacity-50
        ${className}
      `}
    >
      Web design &amp; dev
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M5 19L19 5M5 5H19V19" />
      </svg>
    </a>
  );
}

export default function ServicesFooter() {
  const [copied, setCopied] = useState(false);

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
      setCopied(true);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const linkClass = "w-fit transition-opacity duration-300 hover:opacity-50";

  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-dark text-color">
      <div
        className="
          mx-auto
          grid
          w-full
          grid-cols-2
          items-start
          gap-x-3
          px-4
          pt-16
          pb-5
          font-medium
          text-[clamp(19px,5.6vw,24px)]
          leading-[1.2]
          tracking-[-0.025em]

          lg:grid-cols-5
          lg:items-end
          lg:gap-8
          lg:px-[1.8%]
          lg:pb-5
          lg:pt-12
          lg:text-[22px]
          lg:font-medium
          lg:leading-[1.2]
        "
      >
        {/* SOCIALS */}

        <div
          className="
            order-1
            flex
            min-w-0
            flex-col
            items-start
            gap-2

            lg:order-2
            lg:gap-0
          "
        >
          <button
            type="button"
            onClick={copyEmail}
            className={`${linkClass} cursor-pointer text-left`}
          >
            <span aria-live="polite">{copied ? "Copied!" : "Copy email"}</span>
          </button>

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            LinkedIn
          </a>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Instagram
          </a>
        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Footer navigation"
          className="
            order-2
            flex
            min-w-0
            flex-col
            items-start
            gap-2

            lg:order-3
            lg:gap-0
          "
        >
          <Link href="/" className={linkClass}>
            Index
          </Link>

          <Link href="/services" className={linkClass}>
            Services
          </Link>
        </nav>

        {/* BOTTOM FOOTER — MOBILE */}

        <div
          className="
            order-3
            col-span-2
            mt-[clamp(120px,40vw,180px)]
            flex
            flex-col
            items-start
            gap-4

            lg:hidden
          "
        >
          <CreditLink />

          <p>© {year} Rustam Kerimov</p>
        </div>

        {/* COPYRIGHT — DESKTOP */}

        <div
          className="
            hidden
            min-w-0
            self-end

            lg:order-1
            lg:block
          "
        >
          <p>© {year} Rustam Kerimov</p>
        </div>

        {/* LOCATION — DESKTOP */}

        <div
          className="
            hidden
            min-w-0
            self-end

            lg:order-4
            lg:block
          "
        >
          <p>Oslo, Norway</p>
        </div>

        {/* CREDITS — DESKTOP */}

        <div
          className="
            hidden
            min-w-0
            self-end
            text-right

            lg:order-5
            lg:block
            lg:justify-self-end
          "
        >
          <CreditLink />
        </div>
      </div>
    </footer>
  );
}
