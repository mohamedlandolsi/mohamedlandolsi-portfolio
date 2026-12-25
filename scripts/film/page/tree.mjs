// A tree of boxes around many small things, so that a ray only has to look at the few in its way.

const BINS = 12;
const empty = () => ({ low: [1e30, 1e30, 1e30], high: [-1e30, -1e30, -1e30] });

function area({ low, high }) {
  const [x, y, z] = [high[0] - low[0], high[1] - low[1], high[2] - low[2]];
  return x < 0 ? 0 : x * y + y * z + z * x;
}

/**
 * `bounds` holds six numbers for each of the `count` things: its lowest and its highest corner. A node has
 * `count` things from `first` on in `order`, or no things and two nodes from `first` on.
 */
export function buildTree(bounds, count, leafSize) {
  const order = Uint32Array.from({ length: count }, (_, at) => at);
  const middles = Float32Array.from({ length: count * 3 }, (_, at) => {
    const from = Math.floor(at / 3) * 6 + (at % 3);
    return (bounds[from] + bounds[from + 3]) / 2;
  });
  const include = (box, thing) => {
    for (let axis = 0; axis < 3; axis++) {
      box.low[axis] = Math.min(box.low[axis], bounds[thing * 6 + axis]);
      box.high[axis] = Math.max(box.high[axis], bounds[thing * 6 + 3 + axis]);
    }
  };
  const merge = (box, other) => {
    for (let axis = 0; axis < 3; axis++) {
      box.low[axis] = Math.min(box.low[axis], other.low[axis]);
      box.high[axis] = Math.max(box.high[axis], other.high[axis]);
    }
  };

  /** The cheapest cut through these things: along which axis, and where. Its cost is area times things on both sides. */
  const bestCut = (start, end, spread) => {
    let best = { cost: 1e30, axis: -1, at: 0 };
    for (let axis = 0; axis < 3; axis++) {
      const from = spread.low[axis];
      const width = spread.high[axis] - from;
      if (width < 1e-9) continue;
      const bins = Array.from({ length: BINS }, () => ({ box: empty(), count: 0 }));
      for (let at = start; at < end; at++) {
        const bin = bins[Math.min(BINS - 1, Math.floor(((middles[order[at] * 3 + axis] - from) / width) * BINS))];
        bin.count++;
        include(bin.box, order[at]);
      }
      const left = [];
      let box = empty();
      let things = 0;
      for (const bin of bins) {
        merge(box, bin.box);
        things += bin.count;
        left.push({ area: area(box), things });
      }
      box = empty();
      things = 0;
      for (let cut = BINS - 1; cut > 0; cut--) {
        merge(box, bins[cut].box);
        things += bins[cut].count;
        const before = left[cut - 1];
        const cost = before.area * before.things + area(box) * things;
        if (before.things && things && cost < best.cost) best = { cost, axis, at: from + (width * cut) / BINS };
      }
    }
    return best;
  };

  const nodes = [{ ...empty(), first: 0, count: 0 }];
  const open = [[0, 0, count]];
  while (open.length > 0) {
    const [id, start, end] = open.pop();
    const node = nodes[id];
    const spread = empty();
    for (let at = start; at < end; at++) {
      include(node, order[at]);
      for (let axis = 0; axis < 3; axis++) {
        const middle = middles[order[at] * 3 + axis];
        spread.low[axis] = Math.min(spread.low[axis], middle);
        spread.high[axis] = Math.max(spread.high[axis], middle);
      }
    }
    if (end - start <= leafSize) {
      node.first = start;
      node.count = end - start;
      continue;
    }
    const cut = bestCut(start, end, spread);
    let half = start;
    if (cut.axis >= 0) {
      let last = end - 1;
      while (half <= last) {
        if (middles[order[half] * 3 + cut.axis] < cut.at) half++;
        else {
          [order[half], order[last]] = [order[last], order[half]];
          last--;
        }
      }
    }
    if (half === start || half === end) half = (start + end) >> 1;
    node.first = nodes.length;
    nodes.push({ ...empty(), first: 0, count: 0 }, { ...empty(), first: 0, count: 0 });
    open.push([node.first, start, half], [node.first + 1, half, end]);
  }
  return { nodes, order };
}
