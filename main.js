/* BAR ON — статическая концепция. Всё вводимое остаётся в этом документе. */
(() => {
  'use strict';
  function init() {
    const byId = id => document.getElementById(id);
    const all = sel => Array.from(document.querySelectorAll(sel));
    const on = (el, event, fn) => el && el.addEventListener(event, fn);
    const put = (el, text) => { if (el) el.textContent = text; };
    const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
    const rub = n => number.format(n) + ' ₽';
    const guests = byId('guest-count'), price = byId('per-person'), weekday = byId('weekday');
    const format = byId('event-format'), visit = byId('visit-date'), draft = byId('draft');
    const total = byId('estimate-total'), caption = byId('estimate-caption'), copyStatus = byId('copy-status');
    const decorControls = all('[data-decor]'), stepControls = all('[data-guests]');
    let decor = decorControls.find(el => el.getAttribute('aria-pressed') === 'true')?.dataset.decor || '';
    const plans = {weekday: '2200', other: ''};
    let currentDay = weekday?.value || 'other';
    let estimateChosen = false;
    if (price && weekday && !price.value) price.value = plans[currentDay] || '';
    function readNumber(el, integer = false) {
      if (!el || !el.value.trim() || (el.validity && !el.validity.valid)) return null;
      const n = Number(el.value.replace(',', '.'));
      return Number.isFinite(n) && n > 0 && n <= Number.MAX_SAFE_INTEGER && (!integer || Number.isSafeInteger(n)) ? n : null;
    }
    function displayDate() {
      if (!visit?.value || !/^\d{4}-\d{2}-\d{2}$/.test(visit.value) || !visit.validity.valid) return '';
      return visit.value.split('-').reverse().join('.');
    }
    function render() {
      const n = readNumber(guests, true), p = readNumber(price), v = displayDate();
      const sum = n !== null && p !== null && Number.isSafeInteger(Math.round(n*p*100)) ? n*p : null;
      const working = weekday?.value === 'weekday';
      put(total, sum !== null ? rub(sum) : '—');
      put(byId('seating-label'), n !== null ? number.format(n) + ' чел.' : 'Гости');
      const explain = [];
      if (sum !== null) explain.push(number.format(n) + ' × ' + rub(p) + ' на гостя.');
      else if (n === null) explain.push('Укажите целое число гостей больше нуля.');
      else if (!price?.value) explain.push('Укажите свой бюджет на гостя для расчёта.');
      else explain.push('Проверьте введённую сумму.');
      if (!working) explain.push('Стоимость на пятницу, субботу и воскресенье уточняется. Введённая сумма — ваш план, не цена зала.');
      else if (p !== null && p < 2200) explain.push('Ваш план ниже указанного минимума: по будням, с понедельника по четверг, от 2 200 ₽ на гостя.');
      else if (p !== null && p >= 2500) explain.push('При заказе от 2 500 ₽ на гостя: оформление зала и чайного или фуршетного стола. Подтвердите условия у менеджера.');
      else explain.push('Пн–чт: от 2 200 ₽ на гостя. Итог зависит от согласованного меню.');
      explain.push('Уточнить: +7 908 796-86-99.');
      put(caption, explain.join(' '));
      if (draft) {
        const lines = ['Здравствуйте! Хочу посмотреть банкетный зал BAR ON.'];
        if (format?.value) lines.push('Формат: ' + (format.selectedOptions?.[0]?.textContent.trim() || format.value) + '.');
        if (estimateChosen && n !== null) lines.push('Количество гостей: ' + number.format(n) + '.');
        if (estimateChosen && weekday) lines.push('День банкета: ' + (working ? 'понедельник–четверг' : 'пятница–воскресенье') + '.');
        if (estimateChosen && p !== null) lines.push('План по меню: ' + rub(p) + ' на гостя' + (sum !== null ? ' (около ' + rub(sum) + ' на всех)' : '') + '.');
        if (decor) lines.push('Интересует оформление: ' + decor + '.');
        if (v) lines.push('Желаемая дата просмотра: ' + v + '.');
        lines.push('Подскажите, когда можно приехать на просмотр и какие условия действуют?');
        draft.value = lines.join('\n');
      }
      put(copyStatus, '');
      put(byId('decor-choice'), decor || 'Не выбрано');
      stepControls.forEach(b => {
        const d = Number(b.dataset.guests);
        if (!guests || !d) return;
        const lo = Number(guests.min) || 1, hi = guests.max ? Number(guests.max) : Infinity;
        b.disabled = n === null ? d < 0 : d < 0 ? n <= lo : n >= hi;
      });
    }
    [guests,price].forEach(el=>{on(el,'input',()=>{estimateChosen=true;render()});on(el,'change',()=>{estimateChosen=true;render()})});
    [format,visit].forEach(el=>{on(el,'input',render);on(el,'change',render)});
    on(document.querySelector('.calc-output .primary'),'click',()=>{estimateChosen=true;render()});
    on(weekday, 'change', () => {
      estimateChosen = true;
      if (price) {
        plans[currentDay] = price.value;
        currentDay = weekday.value;
        price.value = plans[currentDay] ?? '';
      }
      render();
    });
    stepControls.forEach(b => on(b, 'click', e => {
      e.preventDefault();
      if (!guests) return;
      const lo = Number(guests.min) || 1, hi = guests.max ? Number(guests.max) : Number.MAX_SAFE_INTEGER;
      const n = readNumber(guests, true), d = Number(b.dataset.guests);
      if (!Number.isSafeInteger(d)) return;
      guests.value = String(Math.max(lo, Math.min(hi, n === null ? lo : n + d)));
      guests.dispatchEvent(new Event('input',{bubbles:true}));
    }));
    decorControls.forEach(el => {
      const sync = () => {
        const active = el.dataset.decor === decor;
        el.setAttribute('aria-pressed',String(active)); el.classList.toggle('is-selected', active);
      };
      sync();
      on(el,'click', e => {
        e.preventDefault();
        decor = el.dataset.decor === decor ? '' : el.dataset.decor;
        decorControls.forEach(b => {
          const yes = b.dataset.decor === decor;
          b.setAttribute('aria-pressed',String(yes)); b.classList.toggle('is-selected',yes);
        });
        render();
      });
    });
    for (const form of new Set([guests,price,format,visit,draft].map(el => el?.closest('form')).filter(Boolean))) {
      on(form,'submit',e => e.preventDefault());
    }
    render();
    on(byId('copy-draft'),'click',async e => {
      e.preventDefault();
      if (!draft) return;
      let copied = false;
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(draft.value); copied = true; } catch (_) { /* manual fallback */ }
      }
      if (!copied) {
        draft.focus(); draft.select();
        try { copied = Boolean(document.execCommand?.('copy')); } catch (_) { /* leave selected */ }
      }
      put(copyStatus, copied ? 'Скопировано. Вставьте черновик в сообщение BAR ON.' : 'Текст выделен. Выберите «Копировать» и вставьте его в сообщение BAR ON.');
      if (copied) byId('copy-draft')?.focus({preventScroll:true});
    });
    const filters = all('[data-menu-filter]'), items = all('[data-menu-item]');
    function filterMenu(value) {
      filters.forEach(el => {
        const active = el.dataset.menuFilter === value;
        el.setAttribute('aria-pressed',String(active)); el.classList.toggle('is-active',active);
      });
      items.forEach(el => { el.hidden = value !== 'all' && !el.dataset.menuItem.split(/[\s,]+/).includes(value); });
    }
    filters.forEach(el => on(el,'click', e => { e.preventDefault(); filterMenu(el.dataset.menuFilter); }));
    if (filters.length) filterMenu(filters.find(el => el.getAttribute('aria-pressed') === 'true')?.dataset.menuFilter || filters.find(el=>el.dataset.menuFilter==='all')?.dataset.menuFilter || filters[0].dataset.menuFilter);
    const nav = byId('main-nav'), toggle = byId('menu-toggle');
    const menuOpen = () => toggle?.getAttribute('aria-expanded') === 'true';
    function setMenu(open) {
      if (!toggle || !nav) return;
      toggle.setAttribute('aria-expanded',String(open)); toggle.setAttribute('aria-label',open ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('is-open',open); toggle.classList.toggle('is-open',open);
    }
    setMenu(false);
    on(toggle, 'click', () => setMenu(!menuOpen()));
    on(nav,'click',e=>{ if(e.target.closest('a')) setMenu(false); });
    on(document,'click',e=>{ if(menuOpen() && !nav?.contains(e.target) && !toggle?.contains(e.target)) setMenu(false); });
    on(window,'resize',() => { if (menuOpen() && toggle.getClientRects().length === 0) setMenu(false); });
    const photos = all('[data-photo]'), dialog = byId('gallery-dialog'), img = byId('gallery-image');
    let index = 0, trigger;
    function drawPhoto(i) {
      if (!photos.length || !img) return;
      index = (i + photos.length) % photos.length;
      const el = photos[index];
      img.src = el.dataset.photo;
      img.alt = el.querySelector('img')?.alt || el.dataset.caption || '';
      put(byId('gallery-caption'),el.dataset.caption || '');
      put(byId('gallery-counter'), String(index+1).padStart(2,'0') + ' / ' + String(photos.length).padStart(2,'0'));
    }
    function onClose() {
      dialog?.classList.remove('is-open'); document.documentElement.classList.remove('gallery-open');
      trigger?.focus({preventScroll:true});
    }
    function closePhoto() {
      if (!dialog?.hasAttribute('open')) return;
      if (typeof dialog.close === 'function') dialog.close();
      else { dialog.removeAttribute('open'); onClose(); }
    }
    photos.forEach((el,i) => on(el,'click',e=>{
      if (!dialog || !img) return;
      e.preventDefault(); setMenu(false); trigger=el; drawPhoto(i);
      if (!dialog.hasAttribute('open')) {
        if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open','');
      }
      dialog.classList.add('is-open'); document.documentElement.classList.add('gallery-open');
      byId('gallery-close')?.focus();
    }));
    on(byId('gallery-close'),'click',closePhoto);
    on(dialog,'close',onClose);
    on(byId('gallery-prev'),'click',()=>drawPhoto(index-1));
    on(byId('gallery-next'),'click',()=>drawPhoto(index+1));
    on(dialog,'click',e=>{if(e.target === dialog) closePhoto();});
    on(document,'keydown', e => {
      if (dialog?.hasAttribute('open')) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); drawPhoto(index-1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); drawPhoto(index+1); }
        if (e.key === 'Escape') { e.preventDefault(); closePhoto(); }
      } else if (e.key === 'Escape' && menuOpen()) { e.preventDefault(); setMenu(false); toggle.focus(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
