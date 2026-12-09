/** Compare directory metadata snapshots to identify additions, removals, modifications, and unique-content renames. */
export const run = ({ before, after }) => {
  const parse = (a) => {
    if (!Array.isArray(a)) throw Error("Snapshot array required");
    const m = new Map();
    for (const f of a) {
      if (
        !f ||
        typeof f.path !== "string" ||
        m.has(f.path) ||
        !Number.isSafeInteger(f.size) ||
        f.size < 0 ||
        !/^[a-f0-9]{64}$/.test(f.sha256)
      )
        throw Error("Invalid snapshot entry");
      m.set(f.path, f);
    }
    return m;
  };
  const a = parse(before),
    b = parse(after),
    added = [...b.keys()].filter((k) => !a.has(k)).sort(),
    removed = [...a.keys()].filter((k) => !b.has(k)).sort(),
    modified = [...b.keys()]
      .filter(
        (k) =>
          a.has(k) &&
          (a.get(k).sha256 !== b.get(k).sha256 ||
            a.get(k).size !== b.get(k).size),
      )
      .sort(),
    renamed = [];
  for (const old of [...removed]) {
    const f = a.get(old),
      same = (g) => g.sha256 === f.sha256 && g.size === f.size;
    const candidates = added.filter((k) => same(b.get(k)));
    if (
      candidates.length === 1 &&
      removed.filter((k) => same(a.get(k))).length === 1
    )
      renamed.push({ from: old, to: candidates[0] });
  }
  return {
    added: added.filter((k) => !renamed.some((r) => r.to === k)),
    removed: removed.filter((k) => !renamed.some((r) => r.from === k)),
    modified,
    renamed,
  };
};
