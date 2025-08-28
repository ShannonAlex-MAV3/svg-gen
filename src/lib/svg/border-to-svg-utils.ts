// Utility to create SVG path data from an element's border radii

export interface BorderRadii {
  topLeft: [number, number];
  topRight: [number, number];
  bottomRight: [number, number];
  bottomLeft: [number, number];
}

export function parseCornerRadius(
  str: string,
  w: number,
  h: number
): [number, number] {
  const parts = str.trim().split(/\s+/);
  function toPx(val: string, axis: "x" | "y"): number {
    if (val.endsWith("%")) {
      const pct = parseFloat(val) / 100;
      return axis === "x" ? pct * w : pct * h;
    }
    return parseFloat(val) || 0;
  }
  if (parts.length === 1) {
    return [toPx(parts[0], "x"), toPx(parts[0], "y")];
  } else {
    return [toPx(parts[0], "x"), toPx(parts[1], "y")];
  }
}

export function normalizeRadii(
  w: number,
  h: number,
  radii: BorderRadii
): BorderRadii {
  const { topLeft, topRight, bottomRight, bottomLeft } = radii;
  const [tlrx, tlry] = topLeft;
  const [trrx, trry] = topRight;
  const [brrx, brry] = bottomRight;
  const [blrx, blry] = bottomLeft;
  // Horizontal check
  const sumX = tlrx + trrx;
  const sumX2 = blrx + brrx;
  const scaleX = Math.min(1, w / Math.max(sumX, sumX2));
  // Vertical check
  const sumY = tlry + blry;
  const sumY2 = trry + brry;
  const scaleY = Math.min(1, h / Math.max(sumY, sumY2));
  const k = Math.min(scaleX, scaleY);
  return {
    topLeft: [tlrx * k, tlry * k],
    topRight: [trrx * k, trry * k],
    bottomRight: [brrx * k, brry * k],
    bottomLeft: [blrx * k, blry * k],
  };
}

// Generates SVG path for a rectangle with border radii
export function buildRectPath(
  w: number,
  h: number,
  radii: BorderRadii
): string {
  const [tlrx, tlry] = radii.topLeft;
  const [trrx, trry] = radii.topRight;
  const [brrx, brry] = radii.bottomRight;
  const [blrx, blry] = radii.bottomLeft;
  return [
    `M ${tlrx},0`,
    `H ${w - trrx}`,
    `A ${trrx} ${trry} 0 0 1 ${w},${trry}`,
    `V ${h - brry}`,
    `A ${brrx} ${brry} 0 0 1 ${w - brrx},${h}`,
    `H ${blrx}`,
    `A ${blrx} ${blry} 0 0 1 0,${h - blry}`,
    `V ${tlry}`,
    `A ${tlrx} ${tlry} 0 0 1 ${tlrx},0`,
    "Z",
  ].join(" ");
}

export function buildTopEdgePath(
  w: number,
  tl: [number, number],
  tr: [number, number],
  verticalOffset: number = 0
): string {
  const [tlrx, tlry] = tl;
  const [trrx, trry] = tr;

  // Offset all y values by verticalOffset
  return [
    `M 0,${tlry + verticalOffset}`,
    `A ${tlrx} ${tlry} 0 0 1 ${tlrx},${verticalOffset}`,
    `H ${w - trrx}`,
    `A ${trrx} ${trry} 0 0 1 ${w},${trry + verticalOffset}`,
  ].join(" ");
}

// Main function: get SVG path from element
export function getSvgPathFromElement(el: HTMLElement): string {
  const w = el.clientWidth;
  const h = el.clientHeight;
  const st = getComputedStyle(el);
  const radii: BorderRadii = {
    topLeft: parseCornerRadius(st.borderTopLeftRadius, w, h),
    topRight: parseCornerRadius(st.borderTopRightRadius, w, h),
    bottomRight: parseCornerRadius(st.borderBottomRightRadius, w, h),
    bottomLeft: parseCornerRadius(st.borderBottomLeftRadius, w, h),
  };
  const normRadii = normalizeRadii(w, h, radii);
  return buildTopEdgePath(w, normRadii.topLeft, normRadii.topRight, h * 0.12);
}
