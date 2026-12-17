"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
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

const BRAND_SWITCH_DELAY = 390;

const ease = [0.16, 1, 0.3, 1] as const;
const brandEase = [0.65, 0, 0.35, 1] as const;

type NavigationEvent = {
  preventDefault: () => void;
};

type NumberCharacter = {
  key: string;
  char: string;
  fromBelow?: boolean;
};

type NumberPositions = {
  home: Record<string, number>;
  services: Record<string, number>;
};

const HOME_NUMBER: NumberCharacter[] = [
  {
    key: "parenthesis-left",
    char: "(",
  },
  {
    key: "home-2-first",
    char: "2",
  },
  {
    key: "shared-zero-first",
    char: "0",
  },
  {
    key: "home-2-second",
    char: "2",
  },
  {
    key: "home-4",
    char: "4",
  },
  {
    key: "home-space-first",
    char: " ",
  },
  {
    key: "home-dash",
    char: "—",
  },
  {
    key: "home-space-second",
    char: " ",
  },
  {
    key: "home-2-third",
    char: "2",
  },
  {
    key: "shared-zero-second",
    char: "0",
  },
  {
    key: "home-2-fourth",
    char: "2",
  },
  {
    key: "shared-six",
    char: "6",
  },
  {
    key: "parenthesis-right",
    char: ")",
  },
];

const SERVICES_NUMBER: NumberCharacter[] = [
  {
    key: "parenthesis-left",
    char: "(",
  },
  {
    key: "shared-zero-first",
    char: "0",
  },
  {
    key: "services-one",
    char: "1",
    fromBelow: true,
  },
  {
    key: "services-dash",
    char: "-",
    fromBelow: true,
  },
  {
    key: "shared-zero-second",
    char: "0",
  },
  {
    key: "shared-six",
    char: "6",
  },
  {
    key: "parenthesis-right",
    char: ")",
  },
];

function characterVariants(
  index: number,
  reducedMotion: boolean | null,
  fromBelow = false,
): Variants {
  const seed = ((index * 17) % 23) / 23;

  return {
    hidden: {
      y: reducedMotion ? "0%" : fromBelow ? "110%" : "-110%",
    },

    visible: {
      y: "0%",
      transition: {
        duration: reducedMotion ? 0 : 0.5,
        delay: reducedMotion ? 0 : seed * 0.18,
        ease: brandEase,
      },
    },

    exit: {
      y: reducedMotion ? "0%" : "-110%",
      transition: {
        duration: reducedMotion ? 0 : 0.28,
        delay: reducedMotion ? 0 : seed * 0.1,
        ease: brandEase,
      },
    },
  };
}

// MASKED CHARACTER REVEAL

function renderCharacters(
  text: string,
  reducedMotion: boolean | null,
  visible: boolean,
  initialReveal = true,
) {
  return Array.from(text).map((char, index) => (
    <span
      key={index}
      className="
        inline-block
        h-[0.95em]
        overflow-hidden
        align-top
        whitespace-pre
      "
    >
      <motion.span
        initial={initialReveal && !reducedMotion ? "hidden" : false}
        animate={visible ? "visible" : "exit"}
        variants={characterVariants(index, reducedMotion)}
        className="block whitespace-pre"
      >
        {char}
      </motion.span>
    </span>
  ));
}

// MEASURE FINAL CHARACTER POSITIONS

function measureNumberRow(row: HTMLDivElement): Record<string, number> {
  const rowLeft = row.getBoundingClientRect().left;

  const positions: Record<string, number> = {};

  row
    .querySelectorAll<HTMLSpanElement>("[data-number-character]")
    .forEach((element) => {
      const key = element.dataset.numberCharacter;

      if (!key) return;

      positions[key] = element.getBoundingClientRect().left - rowLeft;
    });

  return positions;
}

function positionsEqual(
  previous: Record<string, number>,
  next: Record<string, number>,
) {
  const keys = Object.keys(next);

  if (Object.keys(previous).length !== keys.length) {
    return false;
  }

  return keys.every((key) => Math.abs(previous[key] - next[key]) < 0.02);
}

// NUMBER — EXPLICIT CHARACTER POSITIONS

function AnimatedNumber({ isServices }: { isServices: boolean }) {
  const reducedMotion = useReducedMotion();

  const homeMeasureRef = useRef<HTMLDivElement>(null);
  const servicesMeasureRef = useRef<HTMLDivElement>(null);

  const [positions, setPositions] = useState<NumberPositions | null>(null);

  const [previousServices, setPreviousServices] = useState(isServices);

  // MEASURE BOTH COMPLETE NUMBER LAYOUTS

  useLayoutEffect(() => {
    const homeRow = homeMeasureRef.current;
    const servicesRow = servicesMeasureRef.current;

    if (!homeRow || !servicesRow) return;

    let active = true;

    const measure = () => {
      if (!active) return;

      if (
        homeRow.getBoundingClientRect().width === 0 ||
        servicesRow.getBoundingClientRect().width === 0
      ) {
        return;
      }

      const next: NumberPositions = {
        home: measureNumberRow(homeRow),
        services: measureNumberRow(servicesRow),
      };

      setPositions((previous) => {
        if (
          previous &&
          positionsEqual(previous.home, next.home) &&
          positionsEqual(previous.services, next.services)
        ) {
          return previous;
        }

        return next;
      });
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(homeRow);
    observer.observe(servicesRow);

    document.fonts.ready.then(measure);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  // KEEP OUTGOING CHARACTERS UNTIL EXIT IS COMPLETE

  useEffect(() => {
    if (previousServices === isServices) return;

    if (reducedMotion) {
      setPreviousServices(isServices);
      return;
    }

    const timeout = setTimeout(() => {
      setPreviousServices(isServices);
    }, BRAND_SWITCH_DELAY);

    return () => clearTimeout(timeout);
  }, [previousServices, isServices, reducedMotion]);

  const targetCharacters = isServices ? SERVICES_NUMBER : HOME_NUMBER;

  const previousCharacters = previousServices ? SERVICES_NUMBER : HOME_NUMBER;

  const targetKeys = new Set(targetCharacters.map((item) => item.key));

  const outgoingCharacters =
    previousServices !== isServices
      ? previousCharacters.filter((item) => !targetKeys.has(item.key))
      : [];

  const targetPositions = positions
    ? isServices
      ? positions.services
      : positions.home
    : null;

  const previousPositions = positions
    ? previousServices
      ? positions.services
      : positions.home
    : null;

  const renderedCharacters = [
    ...outgoingCharacters.map((item) => ({
      ...item,
      visible: false,
      x: previousPositions?.[item.key] ?? 0,
      index: previousCharacters.findIndex(
        (character) => character.key === item.key,
      ),
    })),

    ...targetCharacters.map((item, index) => ({
      ...item,
      visible: true,
      x: targetPositions?.[item.key] ?? 0,
      index,
    })),
  ];

  return (
    <div
      className="
        relative
        h-[0.95em]
        w-max
        whitespace-nowrap
      "
    >
      {/* INVISIBLE HOME MEASUREMENT */}

      <div
        ref={homeMeasureRef}
        aria-hidden="true"
        className={`
          invisible
          pointer-events-none
          h-[0.95em]
          w-max
          whitespace-nowrap

          ${isServices ? "absolute left-0 top-0" : "relative"}
        `}
      >
        {HOME_NUMBER.map((item) => (
          <span
            key={item.key}
            data-number-character={item.key}
            className="
              inline-block
              h-[0.95em]
              align-top
              whitespace-pre
            "
          >
            {item.char}
          </span>
        ))}
      </div>

      {/* INVISIBLE SERVICES MEASUREMENT */}

      <div
        ref={servicesMeasureRef}
        aria-hidden="true"
        className={`
          invisible
          pointer-events-none
          h-[0.95em]
          w-max
          whitespace-nowrap

          ${isServices ? "relative" : "absolute left-0 top-0"}
        `}
      >
        {SERVICES_NUMBER.map((item) => (
          <span
            key={item.key}
            data-number-character={item.key}
            className="
              inline-block
              h-[0.95em]
              align-top
              whitespace-pre
            "
          >
            {item.char}
          </span>
        ))}
      </div>

      {/* ACTUAL ANIMATED CHARACTERS */}

      {positions &&
        renderedCharacters.map((item) => (
          <motion.span
            key={item.key}
            initial={{
              x: item.x,
            }}
            animate={{
              x: item.x,
            }}
            transition={{
              x: {
                duration: reducedMotion ? 0 : 0.5,
                ease: brandEase,
              },
            }}
            className="
              absolute
              left-0
              top-0
              block
              h-[0.95em]
              w-max
              overflow-hidden
              whitespace-pre
            "
          >
            <motion.span
              initial="hidden"
              animate={item.visible ? "visible" : "exit"}
              variants={characterVariants(
                item.index,
                reducedMotion,
                item.fromBelow,
              )}
              className="
                block
                whitespace-pre
              "
            >
              {item.char}
            </motion.span>
          </motion.span>
        ))}
    </div>
  );
}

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
  homeReady,
  isServices,
  onHomeClick,
}: {
  isHome: boolean;
  homeReady: boolean;
  isServices: boolean;
  onHomeClick: (event: NavigationEvent) => void;
}) {
  const reducedMotion = useReducedMotion();

  const [hasShownHomeDetails, setHasShownHomeDetails] = useState(false);

  const [displayServices, setDisplayServices] = useState(isServices);

  const [hasSwitchedBrand, setHasSwitchedBrand] = useState(false);

  const showHomeDetails =
    !isServices && isHome && (homeReady || hasShownHomeDetails);

  const [keepGallery, setKeepGallery] = useState(showHomeDetails);

  const showNumber = isServices || showHomeDetails;

  const brandVisible = displayServices === isServices;

  useEffect(() => {
    if (isHome && homeReady && !isServices) {
      setHasShownHomeDetails(true);
    }
  }, [isHome, homeReady, isServices]);

  // BRAND — EXIT FIRST, THEN SWITCH CONTENT

  useEffect(() => {
    if (displayServices === isServices) return;

    if (reducedMotion) {
      setDisplayServices(isServices);
      setHasSwitchedBrand(true);
      return;
    }

    const timeout = setTimeout(() => {
      setDisplayServices(isServices);
      setHasSwitchedBrand(true);
    }, BRAND_SWITCH_DELAY);

    return () => clearTimeout(timeout);
  }, [displayServices, isServices, reducedMotion]);

  // KEEP GALLERY MOUNTED DURING EXIT

  useEffect(() => {
    if (showHomeDetails) {
      setKeepGallery(true);
      return;
    }

    if (!keepGallery) return;

    if (reducedMotion) {
      setKeepGallery(false);
      return;
    }

    const timeout = setTimeout(() => {
      setKeepGallery(false);
    }, BRAND_SWITCH_DELAY);

    return () => clearTimeout(timeout);
  }, [showHomeDetails, keepGallery, reducedMotion]);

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
          relative
          block
          w-max
          whitespace-nowrap
        "
      >
        {/* BRAND */}

        <div
          className="
            relative
            h-[0.95em]
            w-max
            whitespace-nowrap
          "
        >
          <div
            key={displayServices ? "services" : "home"}
            className="
              flex
              w-max
              items-start
              whitespace-nowrap
            "
          >
            {renderCharacters(
              displayServices ? "SERVICES" : "KERIMOV DESIGNS",
              reducedMotion,
              brandVisible,
              hasSwitchedBrand,
            )}

            {!displayServices && (
              <span
                className="
                  ml-[0.2em]
                  mt-[0.18em]
                  overflow-hidden
                  text-[0.42em]
                  font-bold
                  leading-none
                  tracking-normal
                "
              >
                <motion.span
                  initial={
                    hasSwitchedBrand && !reducedMotion ? "hidden" : false
                  }
                  animate={brandVisible ? "visible" : "exit"}
                  variants={characterVariants(16, reducedMotion)}
                  className="block"
                >
                  TM
                </motion.span>
              </span>
            )}
          </div>
        </div>

        <AnimatePresence initial={false} mode="popLayout">
          {/* GALLERY OF WORK */}

          {(showHomeDetails || keepGallery) && (
            <motion.div
              key="gallery-line"
              className={`
                h-[0.95em]
                w-max
                whitespace-nowrap

                ${showHomeDetails ? "relative" : "absolute left-0 top-[0.95em]"}
              `}
            >
              {renderCharacters(
                "GALLERY OF WORK",
                reducedMotion,
                showHomeDetails,
              )}
            </motion.div>
          )}

          {/* NUMBER — VERTICAL MOVEMENT ONLY */}

          {showNumber && (
            <motion.div
              key="number-line"
              layout="position"
              transition={{
                layout: {
                  duration: reducedMotion ? 0 : 0.5,
                  ease: brandEase,
                },
              }}
              className="
                relative
                h-[0.95em]
                w-max
                whitespace-nowrap
              "
            >
              <AnimatedNumber isServices={isServices} />
            </motion.div>
          )}
        </AnimatePresence>
      </Link>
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
        {/* BRAND */}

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
            isHome={isPortfolioRoute || isLeavingServices}
            homeReady={sceneReady || isLeavingServices}
            isServices={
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
