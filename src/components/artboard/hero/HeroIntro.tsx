"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";

type Props = {
  visible: boolean;
};

const ease = [0.16, 1, 0.3, 1] as const;

const containerVariants: Variants = {
  hidden: {
    opacity: 1,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.15,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.35,
      ease,
    },
  },
};

const lineVariants: Variants = {
  hidden: {
    y: "105%",
    opacity: 0,
  },
  visible: {
    y: "0%",
    opacity: 1,
    transition: {
      duration: 1.05,
      ease,
    },
  },
};

const reducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

export default function HeroIntro({ visible }: Props) {
  const reducedMotion = useReducedMotion() ?? false;

  const variants = reducedMotion ? reducedVariants : lineVariants;

  const titleSize = "text-[clamp(25px,3.1vw,56px)]";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="hero-intro"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={containerVariants}
          className="
            pointer-events-none
            absolute inset-0
            z-[20]
            text-color
          "
        >
          <div
            className="
              relative
              flex h-full w-full
              flex-col
              items-start
              justify-center
              px-[5%]
              text-left
              md:grid
              md:grid-cols-[minmax(0,1fr)_auto]
              md:grid-rows-[50%_50%]
              md:items-start
              md:px-[1.8%]
            "
          >
            {/* MAIN TITLE */}

            <div
              className="
                flex flex-col
                items-start
                md:col-start-1
                md:row-start-1
                md:self-end
              "
            >
              {/* CREATIVE DIRECTION */}

              <div className="overflow-hidden">
                <motion.p
                  variants={variants}
                  className="
                    font-normal
                    uppercase
                    text-[clamp(15px,1.65vw,28px)]
                    leading-[1.15]
                    tracking-normal
                    will-change-transform
                  "
                >
                  Creative Direction
                </motion.p>
              </div>

              {/* KERIMOV DESIGNS */}

              <div
                className="
                  mt-1
                  overflow-hidden
                  md:mt-[0.3vw]
                "
              >
                <motion.h1
                  variants={variants}
                  className={`
                    flex items-start
                    whitespace-nowrap
                    font-black
                    uppercase
                    ${titleSize}
                    leading-none
                    tracking-[-0.035em]
                    will-change-transform
                  `}
                >
                  <span>KERIMOV DESIGNS</span>

                  <span
                    aria-hidden="true"
                    className="
                      ml-[0.15em]
                      text-[0.52em]
                      leading-none
                      tracking-normal
                    "
                  >
                    TM
                  </span>
                </motion.h1>
              </div>
            </div>

            {/* YEAR — ABOVE PROJECT GALLERY */}

            <div
              className="
                mt-6
                overflow-hidden
                md:absolute
                md:bottom-[28%]
                md:right-[1.8%]
                md:mt-0
              "
            >
              <motion.p
                variants={variants}
                className={`
                  whitespace-nowrap
                  font-normal
                  ${titleSize}
                  md:text-[clamp(22px,2.4vw,44px)]
                  leading-none
                  tracking-[-0.035em]
                  will-change-transform
                `}
              >
                2024 - 2026
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
