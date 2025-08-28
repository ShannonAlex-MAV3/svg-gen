import { useEffect, useRef, useState } from "react";
import { getCircleBounceTransform, getCircleFadeOpacity, useAnimation } from "./circle-animation-utils";
import { getFigures, type FigureCircle } from "./figure-utils";

// Example: Renders circles along a SVG path, but works for any SVGGeometryElement
export function FigureCircles() {
 const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [circles, setCircles] = useState<FigureCircle[]>([]);
  const animationTime = useAnimation(circles.length);

  useEffect(() => {
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!path || !svg) return;
    const result = getFigures({
      figure: path,
      svgContainer: svg,
      spacing: 12, // Example spacing
      margin: 20, // Example margin
      clipToScreen: false, // Show all circles
    });
    setCircles(result);
  }, []);

  return (
    <svg ref={svgRef} width={400} height={200} style={{ border: "1px solid #ccc" }}>
      {/* Example path: a simple curve */}
      <path
        ref={pathRef}
        d="M 40 160 Q 200 20 360 160"
        stroke="#00581B"
        strokeWidth={2}
        fill="none"
      />
      {/* Render animated circles with fade out wave */}
      {circles.map((circle) => (
        <circle
          key={circle.id}
          cx={circle.x}
          cy={circle.y}
          r={4}
          fill="#FF9800"
          style={{
            transform: getCircleBounceTransform(circle.index, animationTime, { circleCount: circles.length }),
            transformOrigin: `${circle.x}px ${circle.y}px`,
            transition: "transform 0.1s linear, opacity 0.3s linear",
            opacity: getCircleFadeOpacity(circle.index, animationTime, { circleCount: circles.length, fadeDuration: 0.6 })
          }}
        />
      ))}
    </svg>
  );
}
