function scaleEdge(edge, width, depth, offset) {
  const scale = ({ x, y }) => ({ x: x * width / edge.width, y: offset + y * depth / edge.height });
  return {
    start: scale({ x: 0, y: edge.startY }),
    curves: edge.curves.map(({ control1, control2, end }) => ({
      control1: scale(control1),
      control2: scale(control2),
      end: scale(end),
    })),
  };
}

function curvePath({ control1, control2, end }) {
  const point = ({ x, y }) => `${x} ${y}`;
  return `C${point(control1)} ${point(control2)} ${point(end)}`;
}

function cornerControl(point, neighbor, reach) {
  const dx = point.x - neighbor.x;
  const dy = point.y - neighbor.y;
  // Follow the wave tangent with a short handle at the panel's outer edge.
  const scale = Math.min(reach / Math.hypot(dx, dy), 3 / Math.abs(dx));
  return { x: point.x + dx * scale, y: point.y + dy * scale };
}

function sidePath(start, end, startNeighbor, endNeighbor, inward, [upper, lower, bend]) {
  const span = end.y - start.y;
  const crest = start.y + span * bend;
  const middle = { x: start.x + inward * upper, y: crest };
  return [
    {
      control1: cornerControl(start, startNeighbor, Math.abs(span) * 0.18),
      control2: { x: middle.x, y: crest - span * 0.14 },
      end: middle,
    },
    {
      control1: { x: middle.x, y: crest + span * 0.14 },
      control2: { x: end.x + inward * lower, y: end.y - span * 0.3 },
      end: { x: end.x + inward * lower, y: end.y - span * 0.2 },
    },
    {
      control1: { x: end.x + inward * lower, y: end.y - span * 0.1 },
      control2: cornerControl(end, endNeighbor, Math.abs(span) * 0.07),
      end,
    },
  ].map(curvePath).join('');
}

export function organicPanelPaths({ top, bottom, leftSide, rightSide }, { width, height, depth }) {
  const upper = scaleEdge(top, width, depth, 0);
  const lower = scaleEdge(bottom, width, depth, height - depth);
  const { end: topRight, control2: upperRightNeighbor } = upper.curves.at(-1);
  const { end: bottomRight, control2: lowerRightNeighbor } = lower.curves.at(-1);
  const lowerPath = lower.curves.map(({ control1, control2 }, index) => curvePath({
    control1: control2,
    control2: control1,
    end: index === 0 ? lower.start : lower.curves[index - 1].end,
  })).reverse().join('');

  return {
    outline: `M0 ${upper.start.y}${upper.curves.map(curvePath).join('')}`
      + sidePath(topRight, bottomRight, upperRightNeighbor, lowerRightNeighbor, -1, rightSide) + lowerPath
      + sidePath(lower.start, upper.start, lower.curves[0].control1, upper.curves[0].control1, 1, leftSide) + 'Z',
    separator: `M${bottomRight.x} ${bottomRight.y}${lowerPath}`,
  };
}
