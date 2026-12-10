import { useEffect, useRef } from "react";
import gsap from "gsap";

const SNOWFLAKE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">
  <rect x="2" y="0" width="4" height="1" fill="#425252" />
  <rect x="1" y="1" width="1" height="1" fill="#425252" />
  <rect x="2" y="1" width="4" height="6" fill="#90B6B6" />
  <rect x="6" y="1" width="1" height="1" fill="#425252" />
  <rect x="0" y="2" width="1" height="4" fill="#425252" />
  <rect x="1" y="2" width="1" height="4" fill="#90B6B6" />
  <rect x="6" y="2" width="1" height="4" fill="#90B6B6" />
  <rect x="7" y="2" width="1" height="4" fill="#425252" />
  <rect x="1" y="6" width="1" height="1" fill="#425252" />
  <rect x="6" y="6" width="1" height="1" fill="#425252" />
  <rect x="2" y="7" width="4" height="1" fill="#425252" />
</svg>`;

const SNOWFLAKE_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(SNOWFLAKE_SVG)}`;

interface SnowOverlayProps {
  count?: number;
  stopAtRatio?: number;
  /** Clases del fondo. Por defecto el cielo celeste original. */
  className?: string;
}

export function SnowOverlay({ count = 45, stopAtRatio = 0.8, className = "bg-sky-200" }: SnowOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Accesibilidad: sin animación si el sistema pide reducir el movimiento.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: gsap.Context | null = null;

    const getDistributedX = (index: number, total: number, width: number) => {
      const safeTotal = Math.max(total, 1);
      const slotWidth = width / safeTotal;
      const centerX = (index + 0.5) * slotWidth;
      const jitter = gsap.utils.random(-slotWidth * 0.45, slotWidth * 0.45);
      return gsap.utils.clamp(8, Math.max(width - 16, 8), centerX + jitter);
    };

    const startAnimation = (width: number, height: number) => {
      ctx?.revert();

      ctx = gsap.context(() => {
        const flakes = gsap.utils.toArray<HTMLImageElement>(".snow-flake");

        const animateFlake = (flake: HTMLImageElement, index: number, isInitial = false) => {
          const currentWidth = sizeRef.current.width || width;
          const currentHeight = sizeRef.current.height || height;
          const currentEndY = currentHeight * stopAtRatio;

          const scale = gsap.utils.random(1, 2.5, 0.5);
          const startX = getDistributedX(index, flakes.length, currentWidth);
          const driftX = gsap.utils.random(-24, 24);
          const duration = gsap.utils.random(9, 18);
          const startY = isInitial ? gsap.utils.random(-16, currentEndY * 0.8) : -16;

          gsap.set(flake, {
            x: startX,
            y: startY,
            scale,
            opacity: gsap.utils.random(0.45, 0.95),
            force3D: true,
          });

          const tl = gsap.timeline({
            onComplete: () => animateFlake(flake, index, false),
          });

          tl.to(flake, {
            y: currentEndY,
            x: startX + driftX,
            duration,
            ease: "none",
          });

          tl.to(
            flake,
            {
              opacity: 0,
              duration: 1.2,
              ease: "power1.out",
            },
            `-=${Math.min(1.5, duration * 0.15)}`
          );

          if (isInitial) {
            tl.progress(gsap.utils.random(0, 0.7));
          }
        };

        flakes.forEach((flake, index) => animateFlake(flake, index, true));
      }, containerRef);
    };

    const updateSize = (newWidth: number, newHeight: number, forceRestart = false) => {
      const prevWidth = sizeRef.current.width;
      sizeRef.current = { width: newWidth, height: newHeight };

      if (!ctx || forceRestart || Math.abs(newWidth - prevWidth) > 120) {
        startAnimation(newWidth, newHeight);
      }
    };

    const rect = container.getBoundingClientRect();
    updateSize(
      rect.width || window.innerWidth,
      rect.height || window.innerHeight,
      true
    );

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          updateSize(width, height, false);
        }
      }
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, [count, stopAtRatio]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <img
          key={index}
          src={SNOWFLAKE_DATA_URL}
          alt=""
          width={8}
          height={8}
          className="snow-flake absolute top-0 left-0 opacity-0 will-change-transform motion-reduce:hidden"
          style={{ imageRendering: "pixelated" }}
        />
      ))}
    </div>
  );
}
