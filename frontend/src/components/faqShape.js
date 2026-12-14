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
    const y = (value) => (top ? 1 - value : value).toFixed(4);
    const points = [
      [0.045, vary(0.70, 0.10)],
      [vary(0.23, 0.06), vary(0.83, 0.10)],
      [vary(0.5, 0.08), vary(0.61, 0.15)],
      [vary(0.76, 0.06), vary(0.82, 0.12)],
      [0.955, vary(0.72, 0.12)],
    ];
    const [[left, leftY]] = points;
    let path = `M0 ${y(0)}C0 ${y(0.4)} ${left / 2} ${y(leftY)} ${left} ${y(leftY)}`;

    for (let index = 1; index < points.length; index += 1) {
      const [fromX, fromY] = points[index - 1];
      const [toX, toY] = points[index];
      const controlOffset = (toX - fromX) / 3;
      path += `C${(fromX + controlOffset).toFixed(4)} ${y(fromY)} ${(toX - controlOffset).toFixed(4)} ${y(toY)} ${toX.toFixed(4)} ${y(toY)}`;
    }

    const [right, rightY] = points.at(-1);
    return path + `C${(right + 1) / 2} ${y(rightY)} 1 ${y(0.4)} 1 ${y(0)}`;
  }

  const top = edge(true);
  const bottom = edge(false);
  return { top: top + 'Z', bottom: bottom + 'Z', separator: bottom };
}
