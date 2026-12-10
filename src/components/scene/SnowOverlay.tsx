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
  stopAtRatio?: number; // Ej: 0.75 para detenerse al 75% del alto
}

export function SnowOverlay({ count = 45, stopAtRatio = 0.8 }: SnowOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      const flakes = gsap.utils.toArray<HTMLImageElement>(".snow-flake");
      const height = container.clientHeight || window.innerHeight;
      const width = container.clientWidth || window.innerWidth;
      const endY = height * stopAtRatio;

      const animateFlake = (flake: HTMLImageElement, isInitial = false) => {
        const scale = gsap.utils.random(1, 2.5, 0.5); // Múltiplos enteros o escalas suaves
        const startX = gsap.utils.random(-20, width + 20);
        const driftX = gsap.utils.random(-35, 35);
        const duration = gsap.utils.random(9, 18); // Caída lenta
        const startY = isInitial ? gsap.utils.random(-20, endY * 0.8) : -16;

        gsap.set(flake, {
          x: startX,
          y: startY,
          scale,
          opacity: gsap.utils.random(0.45, 0.95),
          force3D: true,
        });

        const tl = gsap.timeline({
          onComplete: () => animateFlake(flake, false),
        });

        // Caída principal hasta cerca del punto de corte
        tl.to(flake, {
          y: endY,
          x: startX + driftX,
          duration,
          ease: "none",
        });

        // Desvanecimiento suave justo antes de llegar al límite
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

      flakes.forEach((flake) => animateFlake(flake, true));
    }, containerRef);

    return () => ctx.revert();
  }, [count, stopAtRatio]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 overflow-hidden bg-sky-200"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <img
          key={index}
          src={SNOWFLAKE_DATA_URL}
          alt=""
          width={8}
          height={8}
          className="snow-flake absolute top-0 left-0 will-change-transform"
          style={{ imageRendering: "pixelated" }}
        />
      ))}
    </div>
  );
}
