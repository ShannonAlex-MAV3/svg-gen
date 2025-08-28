import { useEffect, useRef, useState } from "react";
import { getSvgPathFromElement } from "./border-to-svg-utils";
import { getCircleBounceTransform, useAnimation } from "./circle-animation-utils";
import { getFigures, type FigureCircle } from "./figure-utils";

// Example: Renders an SVG path based on a div's border radii, with animated circles
export function ExampleBorderToSVG() {
  const divRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const [pathData, setPathData] = useState<string>("");
  const [circles, setCircles] = useState<FigureCircle[]>([]);
  const animationTime = useAnimation(circles.length);

  useEffect(() => {
    if (!divRef.current) return;
    const updatePath = () => {
      const data = getSvgPathFromElement(divRef.current!);
      setPathData(data);
    };
    updatePath();
    const ro = new ResizeObserver(updatePath);
    ro.observe(divRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || !pathRef.current || !pathData) return;
    const result = getFigures({
      figure: pathRef.current,
      svgContainer: svgRef.current,
      spacing: 16,
      margin: 20,
      clipToScreen: false,
    });
    setCircles(result);
  }, [pathData]);

  return (
    <div>
      {/* The source element whose border radii are used */}
      <div
        ref={divRef}
        style={{
          width: 320,
          height: 120,
          borderTopLeftRadius: "100% 200px",
          borderTopRightRadius: "100% 200px",
          background: "#e0f7fa",
          marginBottom: 24,
        }}
      />
      <svg ref={svgRef} width={320} height={120} style={{ border: "1px solid #ccc" }}>
        <path
          ref={pathRef}
          d={pathData}
          stroke="#00581B"
          strokeWidth={2}
          fill="none"
        />
        {/* Animated circles along the border path */}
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
              transition: "transform 0.1s linear"
            }}
          />
        ))}
      </svg>
    </div>
  );
}
