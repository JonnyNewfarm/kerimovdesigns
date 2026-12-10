"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import LocalTime from "../LocalTime";
import {
  setSceneRevealLeaving,
  useSceneRevealReady,
} from "../sceneRevealState";

const LINKEDIN_URL = "https://www.linkedin.com/in/rustam-kerimov-75bb5a331/";
const INSTAGRAM_URL = "https://www.instagram.com/kerimov.designs/";
const EMAIL_ADDRESS = "rustam-98@hotmail.com";

const NAVIGATION_DELAY = 300;
const HOME_EXIT_DELAY = 650;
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

function BrandTitle({
  isHome,
  onHomeClick,
}: {
  isHome: boolean;
  onHomeClick: () => void;
}) {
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
      <Link
        href="/"
        onClick={onHomeClick}
        className="inline-flex w-fit items-start whitespace-nowrap"
      >
        <span>KERIMOV DESIGNS</span>

        <span className="ml-[0.1em] text-[0.42em] tracking-normal font-bold leading-none">
          TM
        </span>
      </Link>

      <div
        aria-hidden={!isHome}
        className="
          pointer-events-none
          absolute left-0 top-full
          w-max
        "
      >
        {lines.map((line, index) => {
          const transition = {
            duration: reducedMotion ? 0 : 0.5,
            delay: reducedMotion
              ? 0
              : isHome
                ? index * 0.1
                : (lines.length - 1 - index) * 0.1,
            ease: [0.65, 0, 0.35, 1] as const,
          };

          return (
            <motion.div
              key={line}
              initial={false}
              animate={{
                height: isHome ? "0.95em" : "0em",
              }}
              transition={transition}
              className="overflow-hidden"
            >
              <motion.span
                initial={false}
                animate={{
                  y: isHome ? "0%" : "-100%",
                }}
                transition={transition}
                className="block whitespace-nowrap"
              >
                {line}
              </motion.span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const isPortfolioRoute = pathname === "/" || pathname.startsWith("/project/");

  const isServicesRoute =
    pathname === "/services" || pathname.startsWith("/services/");

  const sceneReady = useSceneRevealReady();

  const [isLeavingHome, setIsLeavingHome] = useState(false);

  const navigationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsLeavingHome(false);
    setSceneRevealLeaving(false);

    return () => {
      setSceneRevealLeaving(false);

      if (navigationTimeoutRef.current !== null) {
        clearTimeout(navigationTimeoutRef.current);
        navigationTimeoutRef.current = null;
      }
    };
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const cancelNavigation = () => {
    if (navigationTimeoutRef.current !== null) {
      clearTimeout(navigationTimeoutRef.current);
      navigationTimeoutRef.current = null;

      setIsLeavingHome(false);
      setSceneRevealLeaving(false);
    }
  };

  const navigateToServices = () => {
    if (isLeavingHome) return;

    const leavingHome = pathname === "/";

    setIsLeavingHome(true);

    if (leavingHome) {
      setSceneRevealLeaving(true);
    }

    navigationTimeoutRef.current = setTimeout(
      () => {
        navigationTimeoutRef.current = null;

        router.push("/services");
      },
      leavingHome ? HOME_EXIT_DELAY : NAVIGATION_DELAY,
    );
  };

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
          <BrandTitle
            isHome={isPortfolioRoute && sceneReady && !isLeavingHome}
            onHomeClick={cancelNavigation}
          />
        </Reveal>

        {/* NAME — MOBILE */}

        <Reveal delay={0} className="col-span-3 lg:hidden">
          <Link
            href="/"
            onClick={cancelNavigation}
            className="whitespace-nowrap"
          >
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
              onClick={cancelNavigation}
              aria-current={isPortfolioRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                ${
                  isPortfolioRoute && !isLeavingHome
                    ? "opacity-100"
                    : "opacity-40"
                }
              `}
            >
              Home
            </Link>

            <Link
              href="/services"
              onNavigate={(event) => {
                const isDesktop = window.matchMedia(
                  "(min-width: 1024px)",
                ).matches;

                if (!isPortfolioRoute || !isDesktop || reducedMotion) {
                  return;
                }

                event.preventDefault();
                navigateToServices();
              }}
              aria-current={isServicesRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                col-start-3 justify-self-end
                ${
                  isServicesRoute || isLeavingHome
                    ? "opacity-100"
                    : "opacity-40"
                }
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
