/** Space between two labels, in pixels. */
const GAP = 7;

interface Group {
  /** Sum of the wanted tops, corrected for the labels above each one in the group. */
  sum: number;
  height: number;
  members: number[];
}

/**
 * Finds places for a column of labels: `y` is where a label would like its middle. Labels that would
 * touch form a group, and the group sits where its points are on average. Returns the middle of each one.
 */
export function stack(labels: { y: number; height: number }[], room: number): number[] {
  const groups: Group[] = [];
  const order = labels.map((_, index) => index).sort((a, b) => labels[a].y - labels[b].y);
  for (const index of order) {
    const { y, height } = labels[index];
    let group: Group = { sum: y - height / 2, height: height + GAP, members: [index] };
    for (let above = groups.at(-1); above; above = groups.at(-1)) {
      if (above.sum / above.members.length + above.height <= group.sum / group.members.length) break;
      groups.pop();
      group = {
        sum: above.sum + group.sum - group.members.length * above.height,
        height: above.height + group.height,
        members: [...above.members, ...group.members],
      };
    }
    groups.push(group);
  }

  const tops: number[] = [];
  for (const { sum, members } of groups) {
    let top = Math.max(0, sum / members.length);
    for (const index of members) {
      tops[index] = top;
      top += labels[index].height + GAP;
    }
  }
  // Keep the last ones inside the picture.
  let limit = room;
  for (const index of order.toReversed()) {
    tops[index] = Math.min(tops[index], limit - labels[index].height);
    limit = tops[index] - GAP;
  }
  return tops.map((top, index) => top + labels[index].height / 2);
}
