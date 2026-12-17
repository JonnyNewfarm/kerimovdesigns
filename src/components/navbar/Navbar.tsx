"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

import {
  setSceneRevealLeaving,
  useSceneRevealReady,
} from "../sceneRevealState";

const LINKEDIN_URL = "https://www.linkedin.com/in/rustam-kerimov-75bb5a331/";

const INSTAGRAM_URL = "https://www.instagram.com/kerimov.designs/";

const EMAIL_ADDRESS = "rustam-98@hotmail.com";

const NAVIGATION_DELAY = 300;
const HOME_EXIT_DELAY = 650;
const SERVICES_EXIT_DELAY = 385;

const ease = [0.16, 1, 0.3, 1] as const;
const brandEase = [0.65, 0, 0.35, 1] as const;

type NavigationEvent = {
  preventDefault: () => void;
};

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
  isServices,
  shortBrand,
  onHomeClick,
}: {
  isHome: boolean;
  isServices: boolean;
  shortBrand: boolean;
  onHomeClick: (event: NavigationEvent) => void;
}) {
  const reducedMotion = useReducedMotion();

  type BrandPage = "home" | "services" | null;

  const target: BrandPage = isServices ? "services" : isHome ? "home" : null;

  const [current, setCurrent] = useState<BrandPage>(target);
  const [visible, setVisible] = useState(target !== null);

  useEffect(() => {
    if (current === null) {
      if (target !== null) {
        setCurrent(target);
        setVisible(true);
      }

      return;
    }

    setVisible(current === target);
  }, [target, current]);

  const lines =
    current === "services"
      ? ["SERVICES"]
      : current === "home"
        ? ["GALLERY OF WORK", "(2024 — 2026)"]
        : [];

  const lastLetter = lines
    .flatMap((line, lineIndex) =>
      Array.from(line).map((_, charIndex) => ({
        lineIndex,
        charIndex,
        seed: (charIndex * 17 + lineIndex * 13) % 23,
      })),
    )
    .reduce((last, letter) => (letter.seed > last.seed ? letter : last), {
      lineIndex: -1,
      charIndex: -1,
      seed: -1,
    });

  return (
    <div
      className="
        relative
        w-fit
        font-sans
        font-black
        uppercase
        leading-[0.95]
        tracking-[-0.015em]
        text-[clamp(26px,3.2vw,60px)]
      "
    >
      <Link
        href="/"
        onNavigate={onHomeClick}
        aria-label="Kerimov Designs — Index"
        className="
          inline-flex
          w-fit
          items-start
          whitespace-nowrap
        "
      >
        {/* KERIMOV */}

        <span>KERIMOV</span>

        {/* DESIGNS */}

        <motion.span
          initial={false}
          animate={{
            width: shortBrand ? 0 : "auto",
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.5,
            ease: brandEase,
          }}
          className="
            block
            shrink-0
            overflow-hidden
          "
        >
          <motion.span
            initial={false}
            animate={{
              y: shortBrand ? "-110%" : "0%",
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.5,
              ease: brandEase,
            }}
            className="
              block
              w-max
              whitespace-pre
            "
          >
            {" DESIGNS"}
          </motion.span>
        </motion.span>

        {/* TM */}

        <span
          className="
            ml-[0.2em]
            mt-[0.18em]
            text-[0.42em]
            tracking-normal
            font-bold
            leading-none
          "
        >
          TM
        </span>
      </Link>

      {/* PAGE TITLE */}

      <div
        className="
          pointer-events-none
          absolute
          left-0
          top-full
          w-max
        "
      >
        {lines.map((line, lineIndex) => (
          <div
            key={`${current}-${line}`}
            className="
              h-[0.95em]
              overflow-hidden
              whitespace-nowrap
            "
          >
            {Array.from(line).map((char, charIndex) => {
              const delay =
                (((charIndex * 17 + lineIndex * 13) % 23) / 23) * 0.18;

              const isLastLetter =
                lineIndex === lastLetter.lineIndex &&
                charIndex === lastLetter.charIndex;

              return (
                <motion.span
                  key={charIndex}
                  initial={{
                    y: "-110%",
                  }}
                  animate={{
                    y: visible ? "0%" : "-110%",
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.5,
                    delay: reducedMotion ? 0 : delay,
                    ease: brandEase,
                  }}
                  onAnimationComplete={() => {
                    if (visible || !isLastLetter) return;

                    setCurrent(target);
                    setVisible(target !== null);
                  }}
                  className="inline-block whitespace-pre"
                >
                  {char}
                </motion.span>
              );
            })}
          </div>
        ))}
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

  const [isLeavingServices, setIsLeavingServices] = useState(false);

  const navigationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // RESET ON ROUTE CHANGE

  useEffect(() => {
    setIsLeavingHome(false);
    setIsLeavingServices(false);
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

  // CANCEL PENDING NAVIGATION

  const cancelNavigation = () => {
    if (navigationTimeoutRef.current !== null) {
      clearTimeout(navigationTimeoutRef.current);
      navigationTimeoutRef.current = null;

      setIsLeavingHome(false);
      setIsLeavingServices(false);
      setSceneRevealLeaving(false);
    }
  };

  // HOME → SERVICES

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

  // SERVICES → HOME

  const navigateToHome = (event: NavigationEvent) => {
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;

    if (!isServicesRoute || !isDesktop || reducedMotion) {
      cancelNavigation();
      return;
    }

    event.preventDefault();

    if (isLeavingServices) return;

    setIsLeavingServices(true);

    window.dispatchEvent(new Event("services:leave"));

    navigationTimeoutRef.current = setTimeout(() => {
      navigationTimeoutRef.current = null;

      router.push("/");
    }, SERVICES_EXIT_DELAY);
  };

  // COPY EMAIL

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
      className={`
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

        md:px-[1.8%]
        md:pb-0
        md:pt-[18px]

        ${isServicesRoute ? "md:absolute" : ""}
      `}
    >
      <div
        className={`
          grid
          w-full
          grid-cols-6
          items-start
          gap-x-3

          md:grid-cols-12

          lg:grid-cols-[45%_19%_minmax(0,1fr)_auto]
          lg:gap-x-0

          ${baseText}
        `}
      >
        {/* BRAND — DESKTOP & TABLET */}

        <Reveal
          delay={0}
          className="
            hidden

            md:col-start-1
            md:col-span-9
            md:block

            lg:col-start-1
            lg:col-span-1
          "
        >
          <BrandTitle
            isHome={isPortfolioRoute && sceneReady && !isLeavingHome}
            isServices={isServicesRoute && !isLeavingServices}
            shortBrand={
              isLeavingHome || (isServicesRoute && !isLeavingServices)
            }
            onHomeClick={navigateToHome}
          />
        </Reveal>

        {/* LOCATION */}

        <Reveal
          delay={0.08}
          className="
            hidden

            lg:col-start-2
            lg:col-span-1
            lg:block
          "
        >
          <span className="whitespace-nowrap">Oslo, Norway</span>
        </Reveal>

        {/* CONNECT */}

        <Reveal
          delay={0.16}
          className="
            hidden

            lg:col-start-3
            lg:col-span-1
            lg:block
          "
        >
          <div
            className="
              flex
              w-fit
              items-baseline
              gap-x-[0.25em]
              whitespace-nowrap
            "
          >
            {/* LINKEDIN */}

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              LinkedIn<span aria-hidden="true">,</span>
            </a>

            {/* INSTAGRAM */}

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Instagram<span aria-hidden="true">,</span>
            </a>

            {/* EMAIL */}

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
          </div>
        </Reveal>

        {/* NAVIGATION */}

        <Reveal
          delay={0.24}
          className="
            col-start-1
            col-span-6

            md:col-start-10
            md:col-span-3
            md:justify-self-end

            lg:col-start-4
            lg:col-span-1
          "
        >
          <div
            className="
              flex
              w-full
              flex-row
              items-baseline
              justify-start
              gap-x-[0.25em]

              md:w-auto
              md:justify-end
            "
          >
            {/* INDEX */}

            <Link
              href="/"
              onNavigate={navigateToHome}
              aria-current={isPortfolioRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                ${
                  (isPortfolioRoute && !isLeavingHome) || isLeavingServices
                    ? "opacity-100"
                    : "opacity-40"
                }
              `}
            >
              Index<span aria-hidden="true">,</span>
            </Link>

            {/* SERVICES */}

            <Link
              href="/services"
              onNavigate={(event) => {
                const isDesktop =
                  window.matchMedia("(min-width: 768px)").matches;

                if (isServicesRoute) {
                  cancelNavigation();
                  return;
                }

                if (!isPortfolioRoute || !isDesktop || reducedMotion) {
                  return;
                }

                event.preventDefault();

                navigateToServices();
              }}
              aria-current={isServicesRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                ${
                  (isServicesRoute && !isLeavingServices) || isLeavingHome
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
