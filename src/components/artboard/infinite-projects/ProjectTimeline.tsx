"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import type { InfiniteProject, PlaneLayout } from "./types";

const HEIGHT = 65;
const BOTTOM_GAP = 24;
const TICK_SPACING = 13;

const TICK_BASELINE = 42;
const TICK_HEIGHT = 12;
const ACTIVE_HEIGHT = 40;
const FOCUS_RADIUS = 1.55;

export type TimelineDraw = (
  offset: number,
  totalWidth: number,
  planes: PlaneLayout[],
  width: number,
) => void;

type Props = {
  projects: InfiniteProject[];
  drawRef: MutableRefObject<TimelineDraw | null>;
  visible: boolean;
};

export default function ProjectTimeline({ projects, drawRef, visible }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    const root = document.documentElement;

    const readForeground = () =>
      getComputedStyle(root).getPropertyValue("--foreground").trim() ||
      "#f8f8f8";

    let foreground = readForeground();
    let isCobalt = root.dataset.theme === "cobalt";

    let lastOffset = NaN;
    let lastWidth = 0;
    let lastTotalWidth = 0;
    let lastDpr = 0;
    let lastPlanes: PlaneLayout[] | null = null;

    const draw: TimelineDraw = (offset, totalWidth, planes, width) => {
      if (width <= 0 || totalWidth <= 0 || !planes.length) {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const geometryChanged =
        planes !== lastPlanes ||
        width !== lastWidth ||
        totalWidth !== lastTotalWidth ||
        dpr !== lastDpr;

      if (!geometryChanged && Math.abs(offset - lastOffset) < 0.1) {
        return;
      }

      if (geometryChanged) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(HEIGHT * dpr);

        lastPlanes = planes;
        lastWidth = width;
        lastTotalWidth = totalWidth;
        lastDpr = dpr;
      }

      lastOffset = offset;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, HEIGHT);
      ctx.lineWidth = 1;

      // Both text and ticks use the current text theme.
      ctx.strokeStyle = foreground;
      ctx.fillStyle = foreground;

      const center = width / 2;

      const count = Math.max(1, Math.round(totalWidth / TICK_SPACING));

      const step = totalWidth / count;

      const phase = (((center - offset) % step) + step) % step;

      const radius = step * FOCUS_RADIUS;

      // All small ticks are drawn together.
      ctx.globalAlpha = isCobalt ? 0.5 : 0.28;
      ctx.beginPath();

      for (let x = phase; x <= width; x += step) {
        if (Math.abs(x - center) < radius) continue;

        ctx.moveTo(x, TICK_BASELINE - TICK_HEIGHT);
        ctx.lineTo(x, TICK_BASELINE);
      }

      ctx.stroke();

      // Draw the ticks around the center individually.
      for (let x = phase; x <= width; x += step) {
        const distance = Math.abs(x - center);

        if (distance >= radius) continue;

        const focus = 1 - distance / radius;
        const emphasis = Math.pow(focus, 1.65);

        const height = TICK_HEIGHT + (ACTIVE_HEIGHT - TICK_HEIGHT) * emphasis;

        const opacity = isCobalt
          ? 0.58 + 0.46 * emphasis
          : 0.36 + 0.68 * emphasis;

        ctx.globalAlpha = Math.min(1, opacity);

        ctx.beginPath();
        ctx.moveTo(x, TICK_BASELINE - height);
        ctx.lineTo(x, TICK_BASELINE);
        ctx.stroke();
      }

      ctx.font = "16px Arial,  sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";

      for (const plane of planes) {
        const project = projects[plane.index];

        if (!project?.type) continue;

        const previous = projects[plane.index - 1];

        const isNewYear = !previous || previous.type !== project.type;

        const isNewMonth =
          isNewYear ||
          (project.month != null && project.month !== previous?.month);

        if (!isNewYear && !isNewMonth) continue;
        const markerPosition =
          plane.x - plane.width / 2 + plane.copy * totalWidth;

        const alignedPosition = Math.round(markerPosition / step) * step;

        const x = center + alignedPosition - offset;

        if (x < -45 || x > width + 45) continue;

        ctx.globalAlpha = isCobalt
          ? isNewYear
            ? 0.7
            : 0.58
          : isNewYear
            ? 0.48
            : 0.36;

        ctx.beginPath();

        ctx.moveTo(x, TICK_BASELINE - (isNewYear ? 23 : 16));
        ctx.lineTo(x, TICK_BASELINE);
        ctx.stroke();

        if (isNewYear) {
          ctx.globalAlpha = isCobalt ? 1 : 0.72;
          ctx.fillText(project.type, x + 4, TICK_BASELINE + 6);
        }
      }

      ctx.globalAlpha = 1;
    };

    // Redraw on theme changes, even if the gallery is stationary.
    // No computed-style reads inside the scroll/render loop.
    const observer = new MutationObserver(() => {
      const nextForeground = readForeground();
      const nextIsCobalt = root.dataset.theme === "cobalt";

      if (nextForeground === foreground && nextIsCobalt === isCobalt) return;

      foreground = nextForeground;
      isCobalt = nextIsCobalt;

      if (lastPlanes && Number.isFinite(lastOffset)) {
        const offset = lastOffset;
        lastOffset = NaN;
        draw(offset, lastTotalWidth, lastPlanes, lastWidth);
      }
    });

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    drawRef.current = draw;

    return () => {
      observer.disconnect();

      if (drawRef.current === draw) {
        drawRef.current = null;
      }
    };
  }, [drawRef, projects, visible]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Project timeline"
      aria-hidden={!visible}
      className="
      pointer-events-none
      absolute
      left-0
      z-[5]
      w-full
      transition-opacity
      duration-500
      ease-in-out

      [--timeline-mask:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]

      md:[--timeline-mask:linear-gradient(to_right,transparent_12.5%,black_18%,black_82%,transparent_87.5%)]
    "
      style={{
        height: HEIGHT,
        bottom: BOTTOM_GAP,
        opacity: visible ? 1 : 0,
        transitionDelay: visible ? "200ms" : "0ms",
        maskImage: "var(--timeline-mask)",
        WebkitMaskImage: "var(--timeline-mask)",
      }}
    />
  );
}
