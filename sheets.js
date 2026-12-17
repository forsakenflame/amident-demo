/* =====================================================================
   AmiDent — данные из Google Таблицы
   Листы: Цены, Врачи, Вопросы, Контакты (ссылки — в data.js → sheets).
   1) Сразу берём то, что сохранили в прошлый визит (сайт не ждёт сеть).
   2) Потом тихо скачиваем свежую таблицу; если поменялось — перерисовываем.
   Если Google не ответил или лист пустой/сломан — остаются данные из data.js.
   ===================================================================== */
window.AMI_SHEETS = (() => {
  const D = window.AMI;
  const LOCAL = /[?&]local\b/.test(location.search);
  const urls = LOCAL
    ? { prices: 'data/prices.csv', doctors: 'data/doctors.csv', faq: 'data/faq.csv', contacts: 'data/contacts.csv' }
    : (D.sheets || {});

  /* ---------- CSV → строки-объекты по названиям колонок ---------- */
  const key = (h) => String(h || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-яәіңғүұқөһ0-9]+/g, ' ').trim();
  function parseCSV(text) {
    const rows = [];
    let row = [], cell = '', q = false;
    text = String(text || '').replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const clean = rows.filter((r) => r.some((x) => x.trim() !== ''));
    if (clean.length < 2) return [];
    const head = clean[0].map(key);
    return clean.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }
  // берём первую колонку, название которой начинается с одного из вариантов
  const col = (row, ...names) => {
    for (const n of names) {
      const k = Object.keys(row).find((h) => h === n || h.startsWith(n + ' '));
      if (k && row[k] !== '') return row[k];
    }
    return '';
  };
  const yes = (v) => /^(да|иә|yes|true|1|\+)$/i.test(String(v).trim());
  const shown = (v) => !/^(нет|жоқ|no|false|0)$/i.test(String(v).trim());
  const two = (row, base) => {
    const ru = col(row, base + ' рус', base);
    return { ru, kk: col(row, base + ' каз') || ru };
  };
  // «290 000», «290000 ₸», «от 18 000», «18 000 – 25 000» → первое число
  const num = (v) => {
    const m = String(v).replace(/[\s  ]/g, '').match(/\d+/);
    return m ? Number(m[0]) : NaN;
  };
  // «10:00», «9:00», «10:00:00» (так Google отдаёт время) → «10:00»
  const hhmm = (v) => { const m = String(v).match(/^(\d{1,2})[:.](\d{2})/); return m && +m[1] < 25 ? m[1].padStart(2, '0') + ':' + m[2] : ''; };
  const slug = (s) => 'p-' + String(s).toLowerCase().replace(/[^a-zа-яё0-9]+/g, '-').replace(/^-|-$/g, '');

  /* ---------- Листы ---------- */
  const normalize = {
    prices(rows) {
      const groups = [];
      rows.forEach((r) => {
        if (!shown(col(r, 'показывать'))) return;
        const name = two(r, 'услуга');
        const price = num(col(r, 'цена'));
        if (!name.ru || !(price > 0)) return;
        const g = two(r, 'раздел');
        if (!g.ru) return;
        let grp = groups.find((x) => x.group.ru === g.ru);
        if (!grp) groups.push(grp = { group: g, items: [] });
        const note = two(r, 'пояснение');
        const unitRaw = col(r, 'за что', 'единица').toLowerCase();
        const unit = /визит|келу/.test(unitRaw) ? 'visit' : /зуб|тіс/.test(unitRaw) ? 'tooth' : 'svc';
        const max = Math.max(1, Math.min(32, num(col(r, 'сколько можно выбрать', 'максимум')) || (unit === 'tooth' ? 8 : 1)));
        grp.items.push({
          id: slug(name.ru), ru: name.ru, kk: name.kk, price, unit, max,
          from: yes(col(r, 'от')),
          real: !yes(col(r, 'пример')),
          note: note.ru ? note : null,
        });
      });
      return groups;
    },
    doctors(rows) {
      return rows.filter((r) => shown(col(r, 'показывать'))).map((r) => ({
        name: two(r, 'имя'),
        photo: col(r, 'фото'),
        role: two(r, 'специальность'),
        about: two(r, 'о враче'),
        skills: two(r, 'чем занимается'),
      })).filter((d) => d.role.ru || d.name.ru);
    },
    faq(rows) {
      return rows.filter((r) => shown(col(r, 'показывать'))).map((r) => ({ q: two(r, 'вопрос'), a: two(r, 'ответ') }))
        .filter((x) => x.q.ru && x.a.ru);
    },
    // лист «Контакты»: колонка «Что» + «Значение (рус)» + «Значение (каз)»
    contacts(rows) {
      const out = {};
      rows.forEach((r) => {
        const what = key(col(r, 'что'));
        const v = two(r, 'значение');
        if (!what || !v.ru) return;
        if (what.startsWith('телефон')) {
          const d = v.ru.replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7');
          if (d.length === 11) { out.phone = '+' + d[0] + ' ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7, 9) + ' ' + d.slice(9); out.phoneHref = '+' + d; }
        } else if (what.startsWith('whatsapp') || what.startsWith('ватсап')) {
          const d = v.ru.replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7');
          if (d.length === 11) out.whatsapp = d;
        } else if (what.startsWith('адрес')) out.address = v;
        else if (what.startsWith('часы')) out.hours = v;
        else if (what.startsWith('открыва')) { const h = hhmm(v.ru); if (h) out.open = h; }
        else if (what.startsWith('закрыва')) { const h = hhmm(v.ru); if (h) out.close = h; }
        else if (what.startsWith('instagram') || what.startsWith('инстаграм')) { if (/^https?:\/\//.test(v.ru)) out.instagram = v.ru; }
        else if (what.startsWith('2гис')) {
          if (/^https?:\/\/(www\.)?2gis\./.test(v.ru)) { out.gis = v.ru.replace(/\/$/, ''); out.gisReviews = out.gis.split('/tab/')[0] + '/tab/reviews'; }
        }
      });
      return Object.keys(out).length ? out : null;
    },
  };

  function apply(k, text) {
    let v;
    try { v = normalize[k](parseCSV(text)); } catch (e) { return false; }
    if (!v || (Array.isArray(v) && !v.length)) return false; // пустой или сломанный лист не принимаем
    if (k === 'prices') D.price = v;
    else if (k === 'doctors') D.doctors = v;
    else if (k === 'faq') { D.faq = v; D.faqDraft = false; }
    else if (k === 'contacts') Object.assign(D, v);
    return true;
  }

  const store = (k) => 'ami:sheet:' + k;
  // 1) сразу — сохранённое в прошлый раз
  Object.keys(normalize).forEach((k) => {
    if (!urls[k] || LOCAL) return;
    try { const c = localStorage.getItem(store(k)); if (c) apply(k, c); } catch (e) { /* приватный режим */ }
  });

  // 2) свежие данные; onChange вызывается один раз, когда все листы ответили
  function refresh(onChange) {
    const jobs = Object.keys(normalize).filter((k) => urls[k]).map((k) => {
      const ctrl = 'AbortController' in window ? new AbortController() : null;
      const timer = setTimeout(() => ctrl && ctrl.abort(), 10000);
      return fetch(urls[k], { signal: ctrl ? ctrl.signal : undefined, cache: 'no-cache' })
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then((text) => {
          let cached = null;
          try { cached = localStorage.getItem(store(k)); } catch (e) {}
          if (!LOCAL && text === cached) return false;
          if (!apply(k, text)) return false;
          try { if (!LOCAL) localStorage.setItem(store(k), text); } catch (e) {}
          return true;
        })
        .catch(() => false) // нет сети или таблица недоступна — остаёмся на текущих данных
        .finally(() => clearTimeout(timer));
    });
    Promise.all(jobs).then((r) => { if (r.some(Boolean)) onChange(); });
  }

  // ссылка «Поделиться» из Google Диска → прямая картинка
  function photoSrc(v) {
    v = String(v || '').trim();
    if (!v || /^art-\d$/.test(v)) return '';
    const m = v.match(/(?:\/d\/|[?&]id=)([\w-]{20,})/);
    if (m) return `https://lh3.googleusercontent.com/d/${m[1]}=w640`;
    return /^https:\/\//.test(v) ? v : '';
  }

  return { refresh, photoSrc };
})();
