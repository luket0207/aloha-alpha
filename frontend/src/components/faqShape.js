export function faqShapeForId(id) {
  let seed = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    seed = Math.imul(seed ^ id.charCodeAt(index), 16777619);
  }

  const vary = (center, range) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return center + range * (2 * seed / 4294967296 - 1);
  };

  function edge(top) {
    const round = (value) => Number(value.toFixed(4));
    const point = (x, y) => ({ x: round(x), y: round(top ? 1 - y : y) });
    const points = [
      [0.045, vary(0.70, 0.10)],
      [vary(0.23, 0.06), vary(0.83, 0.10)],
      [vary(0.5, 0.08), vary(0.61, 0.15)],
      [vary(0.76, 0.06), vary(0.82, 0.12)],
      [0.955, vary(0.72, 0.12)],
    ];
    const [[left, leftY]] = points;
    const curves = [{ control1: point(0, 0.4), control2: point(left / 2, leftY), end: point(left, leftY) }];

    for (let index = 1; index < points.length; index += 1) {
      const [fromX, fromY] = points[index - 1];
      const [toX, toY] = points[index];
      const controlOffset = (toX - fromX) / 3;
      curves.push({
        control1: point(fromX + controlOffset, fromY),
        control2: point(toX - controlOffset, toY),
        end: point(toX, toY),
      });
    }

    const [right, rightY] = points.at(-1);
    curves.push({ control1: point((right + 1) / 2, rightY), control2: point(1, 0.4), end: point(1, 0) });
    return { width: 1, height: 1, startY: top ? 1 : 0, curves };
  }

  const top = edge(true);
  const bottom = edge(false);
  const side = () => [vary(6, 2), vary(2.5, 1.5), vary(0.41, 0.07)];
  return { top, bottom, leftSide: side(), rightSide: side() };
}
