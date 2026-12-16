'use strict';
/** Renders the modal screens. Buttons expose data-action values; input routing stays outside the markup. */
function createPanels(app) {
  const { state, opt, $ } = app;
  const { T, tr, lines, forts, abilityNames } = app.text;
  const { tiers } = Rules;
  function action(name, primary = false) {
    return `<button data-action="${name}" class="${primary ? 'primary' : 'textBtn'}">${T(name)}</button>`;
  }
  function panel(kind) {
    state.modal = kind;
    $('overlay').hidden = !kind;
    const node = $('panel');
    node.dir = opt.fa ? 'rtl' : 'ltr';
    if (!kind) {
      node.innerHTML = '';
      return;
    }
    const heading = (id) => `<h2>${T(id)}</h2>`;
    if (kind === 'guide') {
      const help = {
        e: tr(
          'Tap as each runner meets the guitar ring. Spend souls on recruits below.',
          'وقتی روح به حلقه گیتار رسید بزن. با روح‌ها سرباز بخر.',
        ),
        q: tr(
          'When Mia attacks, wait for the cyan prompt in slow motion. Press Q once to deflect.',
          'وقتی میا حمله کرد، در صحنه آهسته منتظر علامت فیروزه‌ای بمان و یک بار Q بزن.',
        ),
        w: tr('36 souls · Double attack speed for 8 seconds.', '۳۶ روح · ۸ ثانیه سرعت دوبرابر'),
        r: tr(
          '96 souls · Rain meteors on the gate and guards.',
          '۹۶ روح · بارش شهاب روی دروازه و نگهبان‌ها',
        ),
      };
      node.innerHTML =
        heading('guide') +
        `<p>${tr('Break all 10 defenses in one song. Stay alive for 3:36 or win early.', 'در یک آهنگ ۳:۳۶ دقیقه‌ای زنده بمان و هر ۱۰ دفاع را بشکن.')}</p><hr>` +
        Object.keys(help)
          .map(
            (k) =>
              `<div class="line"><img src="art/${k}.png?v=hd" alt=""><span><b>${T(abilityNames[k])}</b> · ${help[k]}</span></div>`,
          )
          .join('') +
        `<hr><p>${tr('Recruit with 1–5. Each row sends a fresh wave every 8 seconds. Troops attack guards first, then the wall. Three matching recruits merge.', 'با ۱ تا ۵ سرباز بخر. هر ردیف هر ۸ ثانیه نیرو می‌فرستد. اول به نگهبان‌ها و بعد به دیوار حمله می‌کنند. سه سرباز یکسان ترکیب می‌شوند.')}</p>` +
        `<p>${tr('B opens the shop. Click or tap to buy. Double-click or double-tap a barracks soldier to sell. V switches view. Esc pauses.', 'با B فروشگاه را باز کن. برای خرید کلیک کن یا لمس کن. برای فروش روی سرباز در سربازخانه دوبار کلیک کن یا دو بار لمس کن. V تغییر دوربین و Esc توقف.')}</p>` +
        action('back', true);
    } else if (kind === 'settings') {
      const slider = (k, en, fa, min = 0, max = 100) =>
        `<label class="line"><span>${tr(en, fa)}</span><input type="range" data-setting="${k}" min="${min}" max="${max}" value="${opt[k]}"><output>${opt[k]}</output></label>`;
      const check = (k, en, fa) =>
        `<label class="line"><span>${tr(en, fa)}</span><input type="checkbox" data-setting="${k}" ${opt[k] ? 'checked' : ''}></label>`;
      node.innerHTML =
        heading('settings') +
        slider('music', 'Music', 'موسیقی') +
        slider('sfx', 'Effects', 'افکت‌ها') +
        slider('voice', 'Persian voices', 'صدای فارسی') +
        slider('offset', 'Input delay (ms)', 'تأخیر ورودی', -180, 300) +
        check('assist', 'Wider catch window · ±220 ms', 'فرصت بیشتر برای شکار') +
        check('low', 'Reduce motion and flashes', 'لرزش و نور کمتر') +
        check('mute', 'Mute all', 'بی‌صدا') +
        check('fa', 'فارسی', 'زبان فارسی') +
        '<hr>' +
        action('back', true);
    } else if (kind === 'pause') {
      node.innerHTML =
        heading('pause') +
        `<p>${tr(...forts[state.game.layer - 1])} · ${$('clock').textContent}</p><hr>` +
        action('resume', true) +
        `<div class="actions">${action('guide')}${action('settings')}</div><div class="actions">${action('restart')}${action('home')}</div>`;
    } else if (kind === 'end') {
      const stats = [
        [tr('Defense', 'لایه'), state.game.layer + ' / 10'],
        [tr('Accuracy', 'دقت'), state.game.accuracy + '%'],
        [tr('Perfect', 'عالی'), state.game.perfect],
        [tr('Rhythm score', 'امتیاز ضرب'), 100 * state.game.perfect + 70 * state.game.good],
        [tr('Top tier', 'بالاترین سطح'), tiers[state.game.maxTier - 1] || '—'],
        [tr('Souls left', 'روح مانده'), state.game.souls],
      ];
      node.innerHTML =
        heading(state.game.outcome) +
        `<p>${tr(...lines[state.game.outcome === 'win' ? 11 : 15])}</p><div class="stats">${stats.map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('')}</div><hr>` +
        action('retry', true) +
        `<div>${action('home')}</div>`;
    } else if (kind === 'error') {
      node.innerHTML =
        `<p>${tr('Could not play music. Check the game files and retry.', 'موسیقی پخش نشد. فایل‌ها را بررسی کن.')}</p>` +
        action('retry', true) +
        action('home');
    }
  }

  return { panel };
}
