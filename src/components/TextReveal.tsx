"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const defaultEase = "cubic-bezier(0.22, 1, 0.36, 1)";

type TextRevealProps = {
  children: React.ReactNode;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "label" | "div";
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  once?: boolean;
  amount?: number;
  mode?: "words" | "lines" | "chars";
  y?: string | number;
  rotate?: number;
  blur?: number;
  viewport?: boolean;
  active?: boolean;
  htmlFor?: string;
};

export default function TextReveal({
  children,
  as = "p",
  className = "",
  delay = 0,
  stagger,
  duration,
  once = true,
  amount = 0.35,
  mode = "words",
  y = "115%",
  rotate,
  blur = 0,
  viewport = true,
  active = true,
  htmlFor,
}: TextRevealProps) {
  const elementRef = useRef<HTMLElement>(null);

  const reducedMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);

  const inView = useInView(elementRef, {
    once,
    amount,
  });

  useEffect(() => {
    if (viewport) return;

    let secondFrame = 0;

    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        setMounted(true);
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [viewport]);

  const visible = active && (reducedMotion || (viewport ? inView : mounted));

  const text = useMemo(() => {
    return React.Children.toArray(children)
      .map((child) => {
        if (typeof child === "string" || typeof child === "number") {
          return String(child);
        }

        return "";
      })
      .join("");
  }, [children]);

  const items = useMemo(() => {
    if (mode === "lines") {
      return text.split("\n").filter((line) => line.trim().length > 0);
    }

    if (mode === "chars") {
      return Array.from(text);
    }

    return text.split(" ");
  }, [mode, text]);

  const resolvedStagger =
    stagger ?? (mode === "lines" ? 0.11 : mode === "chars" ? 0.014 : 0.028);

  const resolvedDuration =
    duration ?? (mode === "lines" ? 1 : mode === "chars" ? 0.55 : 0.75);

  const resolvedRotate =
    rotate ?? (mode === "lines" ? 2.5 : mode === "chars" ? 0 : 1.5);

  const translateY = typeof y === "number" ? `${y}px` : y;

  return React.createElement(
    as,
    {
      ref: elementRef,
      className,
      ...(as === "label" ? { htmlFor } : {}),
    },
    items.map((item, index) => {
      const isSpaceChar = mode === "chars" && item === " ";

      const itemDelay =
        visible && !reducedMotion ? delay + index * resolvedStagger : 0;

      return (
        <span
          key={`${item}-${index}`}
          className={
            mode === "lines"
              ? "block overflow-visible"
              : "inline-block overflow-visible align-top"
          }
          style={{
            opacity: visible ? 1 : 0,

            transform:
              visible || reducedMotion
                ? "translate3d(0, 0, 0) rotate(0deg)"
                : `translate3d(0, ${translateY}, 0) rotate(${resolvedRotate}deg)`,

            transitionProperty:
              blur > 0 ? "transform, opacity, filter" : "transform, opacity",

            transitionDuration: reducedMotion ? "0s" : `${resolvedDuration}s`,

            transitionDelay: `${itemDelay}s`,

            transitionTimingFunction: defaultEase,

            ...(blur > 0
              ? {
                  filter: visible || reducedMotion ? "none" : `blur(${blur}px)`,
                }
              : {}),
          }}
        >
          {isSpaceChar ? "\u00A0" : item}

          {mode === "words" && index !== items.length - 1 ? "\u00A0" : null}
        </span>
      );
    }),
  );
}
