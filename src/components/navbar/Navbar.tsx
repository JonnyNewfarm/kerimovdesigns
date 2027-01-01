"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import TextColorToggle from "../TextColorToggle";

import { setSceneRevealLeaving } from "../sceneRevealState";

const LINKEDIN_URL = "https://www.linkedin.com/in/rustam-kerimov-75bb5a331/";

const INSTAGRAM_URL = "https://www.instagram.com/kerimov.designs/";

const EMAIL_ADDRESS = "rustam-98@hotmail.com";

const NAVIGATION_DELAY = 300;
const HOME_EXIT_DELAY = 650;
const SERVICES_EXIT_DELAY = 650;

const ease = [0.16, 1, 0.3, 1] as const;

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

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const isPortfolioRoute = pathname === "/" || pathname.startsWith("/project/");

  const isServicesRoute =
    pathname === "/services" || pathname.startsWith("/services/");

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
    "text-[clamp(11px,3.65vw,15px)] font-medium leading-[1.15] tracking-normal md:text-[15px] lg:text-[16px]";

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
          grid-cols-[minmax(0,1fr)_auto]
          items-start
          gap-x-2

          md:grid-cols-12
          md:gap-x-3

          lg:grid-cols-[19%_26%_19%_minmax(0,1fr)_auto]
          lg:gap-x-0

          ${baseText}
        `}
      >
        {/* NAME */}

        <Reveal
          delay={0}
          className="
            hidden
            whitespace-nowrap

            md:block
            md:col-start-1
            md:col-span-3

            lg:col-start-1
            lg:col-span-1
          "
        >
          <span>Rustam Kerimov</span>
        </Reveal>

        {/* GALLERY */}

        <Reveal
          delay={0.04}
          className="
            hidden
            whitespace-nowrap

            md:col-start-4
            md:col-span-4
            md:block

            lg:col-start-2
            lg:col-span-1
          "
        >
          <span>Gallery of work (2024 — 2026)</span>
        </Reveal>

        {/* TEXT COLOR */}

        <Reveal
          delay={0.08}
          className="
            col-start-1
            col-span-1
            justify-self-start
            whitespace-nowrap

            md:col-start-8
            md:col-span-2

            lg:col-start-3
            lg:col-span-1
          "
        >
          <TextColorToggle />
        </Reveal>

        {/* CONNECT */}

        <Reveal
          delay={0.16}
          className="
            hidden

            lg:col-start-4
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
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              LinkedIn<span aria-hidden="true">,</span>
            </a>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Instagram<span aria-hidden="true">,</span>
            </a>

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
            col-start-2
            col-span-1
            justify-self-end

            md:col-start-10
            md:col-span-3
            md:justify-self-end

            lg:col-start-5
            lg:col-span-1
          "
        >
          <div
            className="
              flex
              w-full
              flex-row
              items-baseline
              justify-end
              gap-x-[0.25em]

              md:w-auto
            "
          >
            <Link
              href="/"
              onNavigate={navigateToHome}
              aria-current={isPortfolioRoute ? "page" : undefined}
              className={`
                ${navLinkClass}
                ${
                  (isPortfolioRoute && !isLeavingHome) || isLeavingServices
                    ? "opacity-100"
                    : "opacity-60"
                }
              `}
            >
              Index<span aria-hidden="true">,</span>
            </Link>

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
                    : "opacity-60"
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
