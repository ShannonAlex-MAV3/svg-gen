// Generic SVG figure and circle placement logic
// This utility can be used for any SVG figure, not just paths

export interface FigureCircle {
  id: number;
  x: number;
  y: number;
  index: number;
}

export interface FigurePlacementOptions {
  figure: SVGGeometryElement;
  svgContainer: SVGSVGElement;
  spacing?: number;
  margin?: number;
  clipToScreen?: boolean;
}

// Converts screen coordinates to SVG coordinates
export function screenToSvg(svgContainer: SVGSVGElement, x: number, y: number) {
  const ctm = svgContainer.getScreenCTM();
  if (!ctm) return { x, y };
  const pt = svgContainer.createSVGPoint();
  pt.x = x;
  pt.y = y;
  const r = pt.matrixTransform(ctm.inverse());
  return { x: r.x, y: r.y };
}

// Returns visible X range in SVG coordinates
export function getVisibleXRange(svgContainer: SVGSVGElement) {
  const leftSvg = screenToSvg(svgContainer, 0, 0).x;
  const rightSvg = screenToSvg(svgContainer, window.innerWidth, 0).x;
  return [Math.min(leftSvg, rightSvg), Math.max(leftSvg, rightSvg)];
}

// Places circles along any SVGGeometryElement (path, rect, etc.)
export function getFigures({
  figure,
  svgContainer,
  spacing = 8,
  margin = 14,
  clipToScreen = true,
}: FigurePlacementOptions): FigureCircle[] {
  const length = figure.getTotalLength();
  let startLen = 0, endLen = length;

  if (clipToScreen) {
    const [clipMinX, clipMaxX] = getVisibleXRange(svgContainer);
    const sampleStep = Math.max(1, Math.floor(length / 400));
    for (let l = 0; l <= length; l += sampleStep) {
      const p = figure.getPointAtLength(l);
      if (p.x >= clipMinX && p.x <= clipMaxX) {
        startLen = l;
        break;
      }
    }
    for (let l = length; l >= 0; l -= sampleStep) {
      const p = figure.getPointAtLength(l);
      if (p.x >= clipMinX && p.x <= clipMaxX) {
        endLen = l;
        break;
      }
    }
    if (endLen < startLen) [startLen, endLen] = [endLen, startLen];
    // Optionally refine with binary search (omitted for brevity)
  }

  // Safe margins
  const startLenSafe = Math.min(Math.max(startLen + margin, 0), length);
  const endLenSafe = Math.max(Math.min(endLen - margin, length), startLenSafe + 0.5);
  const usableLen = endLenSafe - startLenSafe;
  const firstPosition = startLenSafe + usableLen * 0.07;
  const endPosition = endLenSafe - usableLen * 0.07;

  // Generate circles
  const circles: FigureCircle[] = [];
  for (let len = firstPosition + (spacing - 10); len <= endPosition - (spacing - 10); len += spacing) {
    const p = figure.getPointAtLength(len);
    circles.push({ id: len, x: p.x, y: p.y, index: circles.length });
  }
  return circles;
}
