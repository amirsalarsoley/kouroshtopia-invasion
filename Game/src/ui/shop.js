'use strict';
/** One purchase path for quick slots, expanded cards and the resale strip. All prices and mutations belong to Siege. */
function createShop(app) {
  const { state, opt, scene, $ } = app;
  const { tr, names, roles } = app.text;
  const { boosts, tiers, prices } = Rules;
  const { gold, cyan, violet, troopX } = CanvasKit;
  // One target table powers both the purchase animation and the category labels.
  const targets = ['army', 'army', 'army', 'hp', 'q', 'e', 'w', 'r', 'army', 'wr', 'q'];
  const tags = {
    army: [gold, 'Army', 'ارتش'],
    hp: ['#ff8f95', 'HP', 'جان'],
    q: ['#81c0ff', 'Q', 'Q'],
    e: [cyan, 'E', 'E'],
    w: ['#ff9952', 'W', 'W'],
    r: [violet, 'R', 'R'],
    wr: ['#f7a5ea', 'W + R', 'W + R'],
  };
  const glyphs = [
    'M4 18V6l4 4 4-6 4 6 4-4v12H4M4 15h16',
    'M6 22V3l13 2-2 5 2 4-13-2',
    'M3 5l7 7-7 7m10-14 7 7-7 7',
    'M12 21 4 13C-3 4 8 0 12 7c4-7 15-3 8 6Z',
    'M10 5 3 12l7 7M18 5l-7 7 7 7',
    'M3 8q9-10 18 0-3 10-9 14Q6 18 3 8ZM7 9l4-2',
    'M2 12h4l3-8 4 16 4-12 2 4h3',
    'M5 10 18 3l-3 5 7-3-8 14a6 6 0 1 1-9-9Z',
    'M12 2v20M2 12h20M5 5l14 14M5 19 19 5',
    'M4 8v8m5-13v18m6-14v10m5-12v14',
    'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
  ];
  /** Pulse the exact affected controls and follow each active soldier during a buff. */
  function splash(id) {
    const type = targets[id],
      color = tags[type][0];
    const flash = (el) => {
      if (!opt.low)
        el.animate(
          [{ filter: `brightness(2.4) drop-shadow(0 0 1.4cqw ${color})` }, { filter: 'none' }],
          { duration: 950 },
        );
    };
    const light = (x, y, t) => {
      scene.effect('boost', 0.8, { x, y, t, color });
      scene.burst(x, y, color, 18);
    };
    if (type === 'army') {
      flash($('recruits'));
      for (const t of state.game.troops) light(troopX(t, state.game.b), (t.y || 590) - 60, t);
      if (!state.game.troops.length) light(681, 586);
    } else if (type === 'hp') {
      flash(document.querySelector('.life'));
      light(224, 371);
    } else {
      for (const key of type) flash(document.querySelector(`.skill[data-key="${key}"]`));
      if (type === 'e') light(388, 314);
    }
  }
  const beats = (n) => tr(`${n} beats`, `${n} ضرب`);
  const percent = (factor) => `${Math.round(factor * 10000) / 100}%`;
  // Draw base values in the drawer and only active modifiers in combat.
  let roadLeft = 0;
  let lastStats = '';
  function updateRoad() {
    const g = state.game;
    if (roadLeft !== Math.max(0, Math.ceil(g.road - g.b))) paintStats();
  }
  function paintStats() {
    const g = state.game;
    roadLeft = Math.max(0, Math.ceil(g.road - g.b));
    const stat = (id, label, value, active = g.owned.has(id)) => {
      if (!state.menuOpen && !active) return '';
      const color = active ? tags[targets[id]][0] : '#dfd4ca';
      return `<span style="color:${color}" data-stat="${id}">${label} <b dir="ltr">${value}</b></span>`;
    };
    const army =
      stat(0, tr('Wall DMG', 'آسیب دیوار'), percent(g.armyMultiplier(false)), g.owned.has(0) || roadLeft) +
      stat(1, tr('Guard DMG', 'آسیب نگهبان'), percent(g.armyMultiplier(true)), g.owned.has(1) || roadLeft) +
      stat(2, tr('March', 'حرکت'), beats(g.marchBeats));
    const skills =
      stat(4, 'Q', `${g.deflectPercent}%`, g.owned.has(4) || g.encore) +
      stat(6, 'W', beats(g.rageBeats)) +
      stat(5, 'E', `+${g.value}${g.owned.has(5) ? ` · ${g.extra % 4}/4` : ''}`) +
      stat(7, 'R', `×${g.meteorCount}`) +
      (roadLeft ? stat(8, '♪', roadLeft, true) : '');
    const html = `<div>${army}</div><div>${skills}</div>`;
    if (lastStats !== html) {
      lastStats = html;
      $('playerStats').innerHTML = html;
    }
  }
  /** Receipts survive dialogue, hints, HUD refreshes and the shop closing. */
  function receipt(title, amount, detail, color = gold) {
    const el = $('receipt');
    el.hidden = false;
    el.style.setProperty('--tone', color);
    $('tradeTitle').textContent = title;
    $('tradePrice').textContent = amount ? `${amount > 0 ? '+' : '−'}${Math.abs(amount)}` : '';
    $('tradeDetail').textContent = detail;
    state.receiptUntil = state.game.b + 4;
    if (!opt.low) {
      el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], 500);
      if (amount) $('wallet').animate([{ scale: 1.12 }, { scale: 1 }], 450);
    }
  }
  function recruitReceipt(unit, action, refund) {
    const name = `${tr(...names[unit.type])} ${tiers[unit.tier]}`;
    const count = state.game.cells.filter(Boolean).length;
    const row = 1 + Math.floor(state.game.cells.indexOf(unit) / 4);
    const detail = refund == null
      ? `${tr(`Row ${row}`, `ردیف ${row}`)} · ${tr(...roles[unit.type])}`
      : `${tr('Barracks', 'سربازخانه')} · ${count}/16`;
    receipt(`${action} · ${name}`, refund ?? -prices[state.tier], detail, Troops.colors[unit.type]);
  }
  // Sample before and after the transaction, so capped heals, stacked
  // modifiers and partially elapsed cooldowns show their real values.
  function effectValue(id) {
    const g = state.game;
    const cd = (key) => Math.max(0, Math.ceil(g.ready[key] - g.b));
    switch (id) {
      case 0:
      case 1:
        return percent(g.armyMultiplier(id === 1));
      case 2: return beats(g.marchBeats);
      case 3: return `${g.hp} HP`;
      case 4:
      case 10: return `${g.deflectPercent}%`;
      case 5: return g.owned.has(5) ? '+3' : '+0';
      case 6: return beats(g.rageBeats);
      case 7: return `×${g.meteorCount}`;
      case 8: return beats(Math.max(0, Math.ceil(g.road - g.b)));
      case 9: return `W ${cd('w')} / R ${cd('r')}`;
    }
  }
  function effectLabel(id) {
    return [
      tr('Wall damage', 'آسیب دیوار'), tr('Guard damage', 'آسیب نگهبان'),
      tr('Next march', 'حرکت بعدی'), tr('Health', 'سلامتی'), tr('Next Q', 'دفع بعدی'),
      tr('Every 4th catch', 'هر چهار شکار'), tr('Next W', 'خشم بعدی'), tr('Next R', 'شهاب بعدی'),
      tr('+15% damage', '۱۵٪ آسیب بیشتر'), tr('Cooldown beats', 'ضرب تا شارژ'), tr('Next Q', 'دفع بعدی'),
    ][id];
  }
  function offerButton(id, small = false, stash = false) {
    const [price, en, desc, fa, descFa] = boosts[id],
      owned = state.game.owned.has(id);
    const [color, label, local] = tags[targets[id]],
      used = state.game.sold.has(id) && !owned;
    const cost = used ? '✓' : owned ? '+' + Math.floor(price / 2) : price;
    const title = `${tr(en, fa)} · ${tr(desc, descFa)}`;
    return `<button class="item ${state.game.canBuy(id) ? 'available' : owned ? 'equipped' : 'expensive'}"
    style="--tone:${color}" data-offer="${id}" aria-label="${title}" ${used ? 'disabled' : ''}>
    <svg viewBox="0 0 24 24"><path d="${glyphs[id]}"/></svg>
    <em dir="ltr">${cost}</em><span>${owned ? tr('Sell', 'فروش') : used ? tr('Used', 'مصرف شد') : tr(label, local)}</span>
    ${small ? '' : `<b>${tr(en, fa)}</b><small>${tr(desc, descFa)}</small>`}
    ${stash ? `<b>${tr(en, fa)}</b>` : ''}</button>`;
  }
  /** Both mouse and touch activate the action shown on the card immediately. */
  function trade(id) {
    lastPick = null;
    const g = state.game;
    const [price, en, , fa] = boosts[id];
    const selling = g.owned.has(id);
    const before = effectValue(id);
    const balance = g.souls;
    if (selling ? g.sell(id) : g.buy(id)) {
      const action = selling ? tr('Sold', 'فروخته شد') : tr('Bought', 'خرید شد');
      const values = `\u2066${before} → ${effectValue(id)}\u2069`;
      receipt(`${action} · ${tr(en, fa)}`, g.souls - balance, `${effectLabel(id)}  ${values}`, tags[targets[id]][0]);
    } else {
      let reason = tr('Offer expired', 'پیشنهاد منقضی شد');
      if (g.souls < price) reason = tr(`Need ${price - g.souls} more souls`, `${price - g.souls} روح دیگر نیاز داری`);
      else if (id === 3) reason = tr('Health is full', 'جان کامل است');
      else if (id === 9) reason = tr('W and R are ready', 'هر دو توانایی آماده‌اند');
      else if (id === 10) reason = tr('Encore already active', 'اجرای دوباره فعال است');
      receipt(tr(en, fa), 0, reason, '#ffad9a');
    }
    $('tooltip').hidden = true;
    app.hud.refresh();
  }
  // The HUD rebuilds its buttons every beat. Match the actual soldier rather
  // than a DOM node so double-clicks survive a repaint but never sell a merge.
  let lastPick = null;
  function selectCell(slot, time, pointer) {
    const unit = state.game.cells[slot];
    const repeat =
      unit &&
      state.selected === slot &&
      lastPick?.unit === unit &&
      lastPick.pointer === pointer &&
      time - lastPick.time <= 400;
    if (repeat) {
      state.game.dismiss(slot);
      state.selected = -1;
    } else {
      state.selected = !unit && state.selected === slot ? -1 : slot;
    }
    lastPick = unit && !repeat ? { unit, time, pointer } : null;
    app.hud.refresh();
  }
  function paintShop() {
    const ready = state.game.shop.some((id) => state.game.canBuy(id));
    $('drawerBtn').classList.toggle('available', ready);
    const key =
      state.game.shop
        .map((id) => `${id}:${state.game.canBuy(id)}:${state.game.sold.has(id)}`)
        .join('/') + opt.fa;
    if ($('quickShop').dataset.state !== key) {
      $('quickShop').dataset.state = key;
      $('quickShop').innerHTML = state.game.shop.map((id) => offerButton(id, true)).join('');
      $('tooltip').hidden = true;
    }
  }
  function drawerContents() {
    $('occupancy').textContent = state.game.cells.filter(Boolean).length + ' / 16';
    $('grid').innerHTML = state.game.cells
      .map(
        (u, i) =>
          `<button data-slot="${i}" class="cell ${i === state.selected ? 'picked' : ''}" aria-label="${u ? tr(...names[u.type]) + ' ' + tiers[u.tier] : tr('Empty', 'خالی')} ${i + 1}">${u ? `<img src="art/unit${u.type}.png?v=hd" alt="">${Troops.icon(u.type)}<b>${tiers[u.tier]}</b>` : '+'}</button>`,
      )
      .join('');
    const touch = matchMedia('(pointer:coarse)').matches;
    $('slotInfo').textContent = touch
      ? tr('Tap to buy', 'برای خرید لمس کن')
      : tr('Left-click to buy', 'چپ‌کلیک برای خرید');
    $('offers').innerHTML = state.game.shop.map((id) => offerButton(id)).join('');
    $('inventory').innerHTML = [...state.game.owned].map((id) => offerButton(id, true, true)).join('');
    const u = state.game.cells[state.selected];
    const sellHint = touch
      ? tr('Double-tap a soldier to sell', 'برای فروش سرباز دو بار لمس کن')
      : tr('Double-click a soldier to sell', 'برای فروش سرباز دوبار کلیک کن');
    $('selection').innerHTML = u
      ? `<span>${tr(...names[u.type])} ${tiers[u.tier]} · ${tr(...roles[u.type])}<br>${sellHint} <strong>+${state.game.refund(state.selected)}</strong></span>`
      : state.selected >= 0
        ? tr(
            `Cell ${state.selected + 1} selected · pick a recruit below`,
            `خانه ${state.selected + 1} · از پایین سرباز بخر`,
          )
        : `${sellHint} · ${tr('Triples merge', 'سه سرباز یکسان ترکیب می‌شوند')}`;
  }

  return {
    splash, paintShop, paintStats, updateRoad, drawerContents, trade, selectCell, recruitReceipt,
  };
}
