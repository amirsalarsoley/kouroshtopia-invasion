'use strict';

/** Pure shop and formation planning. Only Siege commits a purchase or changes the wallet. */
const Market = (() => {
  /**
   * Pick two distinct offers per pool. The repeatable heal stays in the army
   * pool, so that pool needs only one fallback when all passives are owned.
   */
  function offers(owned, random = Math.random) {
    function pair(pool, fallback) {
      const left = pool.filter((id) => !owned.has(id));
      const result = [];
      while (result.length < 2) {
        result.push(
          left.length ? left.splice(Math.floor(random() * left.length), 1)[0] : fallback.shift(),
        );
      }
      return result;
    }
    return [...pair([0, 1, 2, 3], [8]), ...pair([4, 5, 6, 7], [9, 10])];
  }

  /**
   * Calculate the complete three-of-a-kind cascade before checking capacity.
   * The oldest contributor keeps its position, even if it was already merged
   * earlier in this transaction. `paid` preserves the actual resale basis.
   * @returns {{cells: Array, unit: object, slot: number}|null} null = no room.
   */
  function recruit(board, type, tier, order, slot) {
    const cells = board.slice();
    if (slot < 0 || slot >= cells.length || cells[slot]) slot = cells.indexOf(null);
    let unit = { type, tier, paid: Rules.prices[tier], order };
    while (unit.tier < Rules.tiers.length - 1) {
      const matches = cells.filter((u) => u && u.type === type && u.tier === unit.tier);
      if (matches.length < 2) break;
      const triple = [...matches, unit].sort((a, b) => a.order - b.order);
      if (triple[0] !== unit) slot = cells.indexOf(triple[0]);
      for (const u of matches) cells[cells.indexOf(u)] = null;
      unit = {
        type,
        tier: unit.tier + 1,
        paid: triple.reduce((n, u) => n + u.paid, 0),
        order: triple[0].order,
      };
    }
    if (slot === -1) return null;
    cells[slot] = unit;
    return { cells, unit, slot };
  }
  return { offers, recruit };
})();
