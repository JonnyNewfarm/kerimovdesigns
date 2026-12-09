"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import LocalTime from "../LocalTime";
import { useSceneRevealReady } from "../sceneRevealState";

const LINKEDIN_URL = "https://www.linkedin.com/in/rustam-kerimov-75bb5a331/";
const INSTAGRAM_URL = "https://www.instagram.com/kerimov.designs/";
const EMAIL_ADDRESS = "rustam-98@hotmail.com";

const ease = [0.16, 1, 0.3, 1] as const;

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.85,
        delay,
        ease,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function BrandTitle({ isHome }: { isHome: boolean }) {
  const reducedMotion = useReducedMotion();

  const lines = ["SELECTED WORK", "(2024 — 2026)"];

  return (
    <div
      className="
        relative w-fit
        font-sans font-black
        uppercase
        leading-[0.95]
        tracking-[-0.015em]
        text-[clamp(26px,3.2vw,60px)]
      "
    >
      {/* PERMANENT BRAND TITLE */}

      <Link
        href="/"
        className="inline-flex w-fit items-start whitespace-nowrap"
      >
        <span>KERIMOV DESIGNS</span>

        <span className="ml-[0.1em] text-[0.42em] tracking-normal font-bold leading-none">
          TM
        </span>
      </Link>

      {/* SELECTED WORK */}

      <div
        aria-hidden={!isHome}
        className="
          pointer-events-none
          absolute left-0 top-full
          w-max
        "
      >
        {lines.map((line, index) => (
          <div key={line} className="overflow-hidden">
            <motion.span
              initial={false}
              animate={{
                y: isHome ? "0%" : "-110%",
              }}
              transition={{
                duration: reducedMotion ? 0 : isHome ? 0.75 : 0.5,
                delay: reducedMotion
                  ? 0
                  : isHome
                    ? index * 0.12
                    : (lines.length - 1 - index) * 0.18,
                ease: [0.76, 0, 0.24, 1],
              }}
              className="block whitespace-nowrap"
            >
              {line}
            </motion.span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();

  const isPortfolioRoute = pathname === "/" || pathname.startsWith("/project/");

  const isServicesRoute =
    pathname === "/services" || pathname.startsWith("/services/");

  const sceneReady = useSceneRevealReady();

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setCopyStatus("idle");
    }, 2200);
  };

  const baseText =
    "text-[15px] font-medium leading-[1.15] tracking-normal lg:text-[16px]";

  const linkClass =
    "w-fit whitespace-nowrap transition-opacity duration-300 hover:opacity-50";

  const navLinkClass =
    "w-fit whitespace-nowrap transition-opacity duration-300 hover:opacity-100";

  return (
    <nav
      aria-label="Main navigation"
      className="
        fixed
        inset-x-0
        top-0
        z-[100]
        w-full
        bg-transparent
        px-[5%]
        pb-4
        pt-6
        text-color
        lg:px-[1.8%]
        lg:pb-0
        lg:pt-[18px]
      "
    >
      <div
        className={`
          grid
          w-full
          grid-cols-6
          items-start
          gap-x-3
          lg:grid-cols-12
          lg:gap-x-5
          ${baseText}
        `}
      >
        {/* BRAND — DESKTOP */}

        <Reveal
          delay={0}
          className="
            hidden
            lg:col-start-1
            lg:col-span-6
            lg:block
          "
        >
          <BrandTitle isHome={isPortfolioRoute && sceneReady} />
        </Reveal>

        {/* NAME — MOBILE */}

        <Reveal delay={0} className="col-span-3 lg:hidden">
          <Link href="/" className="whitespace-nowrap">
            Rustam Kerimov
          </Link>
        </Reveal>

        {/* LOCATION */}

        <Reveal
          delay={0.08}
          className="
            hidden
            lg:col-start-7
            lg:col-span-2
            lg:block
          "
        >
          <div className="flex flex-col items-start">
            <span className="whitespace-nowrap">Oslo, Norway</span>

            <span>
              <LocalTime />
            </span>
          </div>
        </Reveal>

        {/* CONNECT */}

        <Reveal
          delay={0.16}
          className="
            hidden
            lg:col-start-9
            lg:col-span-2
            lg:justify-self-center
            lg:block
          "
        >
          <div className="flex flex-col items-start">
            <button
              type="button"
              onClick={copyEmail}
              className={`${linkClass} cursor-pointer text-left`}
              aria-label="Copy email address"
            >
              <span aria-live="polite">
                {copyStatus === "copied"
                  ? "Copied!"
                  : copyStatus === "error"
                    ? "Copy failed"
                    : "Email"}
              </span>
            </button>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Instagram
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              LinkedIn
            </a>
          </div>
        </Reveal>

        {/* NAVIGATION */}

        <Reveal
          delay={0.24}
          className="
            col-start-4
            col-span-3
            lg:col-start-12
            lg:col-span-1
            lg:justify-self-end
          "
        >
          <div
            className="
              grid
              grid-cols-3
              items-start
              gap-x-3
              lg:flex
              lg:flex-col
              lg:gap-x-0
            "
          >
            <Link
              href="/"
              aria-current={isPortfolioRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                ${isPortfolioRoute ? "opacity-100" : "opacity-40"}
              `}
            >
              Home
            </Link>

            <Link
              href="/services"
              aria-current={isServicesRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                col-start-3 justify-self-end
                ${isServicesRoute ? "opacity-100" : "opacity-40"}
              `}
            >
              Services
            </Link>
          </div>
        </Reveal>
      </div>
    </nav>
  );
}
