/* =====================================================================
   AmiDent — поведение страницы
   1. Рисунок импланта (3 части)  2. Сборка и разбор
   3. Калькулятор                 4. Форма → WhatsApp
   5. Языки                       6. Меню, карта, нижняя панель
   ===================================================================== */
(() => {
  const D = window.AMI;
  const I = window.AMI_I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'ru';
  const t = (k) => (I.dyn[lang] && I.dyn[lang][k]) ?? I.dyn.ru[k] ?? k;
  const money = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';

  /* ---------- 1–2. Имплант: сборка на первом экране и разбор при прокрутке ---------- */
  const ART = window.AMI_ART;
  $$('[data-implant]').forEach((el) => {
    el.innerHTML = ART.implantSVG(el.classList.contains('implant--big') ? '0 -100 300 600' : '0 0 300 400');
  });
  const clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  const outCubic = (x) => 1 - Math.pow(1 - x, 3);
  const outBack = (x, s = 1.25) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  const inOut = (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  // сборка: винт вкручивается → абатмент садится → коронка встаёт сверху → блик
  const heroSvg = $('.implant--hero svg');
  const hS = $('.pt--screw', heroSvg), hA = $('.pt--abut', heroSvg), hC = $('.pt--crown', heroSvg), hShine = $('.shine', heroSvg);
  const ST = window.AMI_STATE || (window.AMI_STATE = { heroMs: 0, ex: 0 });
  function heroFrame(ms) {
    ST.heroMs = ms;
    // винт ввинчивается: ~4 оборота, к концу замедляется, как под ключом
    const k1 = clamp01(ms / 2000);
    ART.setScrew(heroSvg, -60 * Math.pow(1 - k1, 2.2));
    hS.style.opacity = clamp01(ms / 260);
    const k2 = clamp01((ms - 1650) / 700);
    hA.setAttribute('transform', `translate(0 ${(-56 * (1 - outCubic(k2))).toFixed(2)})`);
    hA.style.opacity = clamp01((ms - 1650) / 240);
    const k3 = clamp01((ms - 2150) / 1000);
    const y3 = -120 * (1 - outBack(k3));
    const r3 = -9 * (1 - outCubic(k3));
    hC.setAttribute('transform', `translate(0 ${y3.toFixed(2)}) rotate(${r3.toFixed(2)} 150 100)`);
    hC.style.opacity = clamp01((ms - 2150) / 300);
    const k4 = clamp01((ms - 3050) / 900);
    hShine.setAttribute('transform', `translate(${(-200 + 420 * inOut(k4)).toFixed(1)} 0) rotate(18 150 100)`);
    hShine.setAttribute('opacity', k4 > 0 && k4 < 1 ? '1' : '0');
    return ms < 4000;
  }
  function playHero() {
    if (reduce) { heroFrame(99999); return; }
    const t0 = performance.now();
    const loop = (now) => { if (heroFrame(now - t0)) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  heroFrame(0);
  // сборка ждёт 3D-модель (tooth3d.js), но не дольше 2,5 с — иначе играет рисунок
  const ready3d = new Promise((r) => { window.AMI_3D_DONE = r; setTimeout(r, 2500); });
  Promise.all([ready3d, Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 400))])])
    .then(() => { document.body.classList.add('is-ready'); playHero(); });

  const track = $('.explode__track');
  const big = $('.implant--big');
  const bigSvg = $('svg', big);
  const parts = $$('.part');
  const pc = $('.pt--crown', bigSvg), pa = $('.pt--abut', bigSvg);
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  let lastActive = null;

  function setActive(name) {
    if (name === lastActive) return;
    lastActive = name;
    parts.forEach((p) => p.classList.toggle('is-on', p.dataset.part === name));
    if (name) big.dataset.active = name; else delete big.dataset.active;
  }
  // разбор по очереди: коронка снимается с лёгким наклоном → абатмент
  // поднимается → винт выкручивается вниз (резьба вращается)
  function explodeAt(e) {
    ST.ex = e;
    const kc = ease(e / 0.55), ka = ease((e - 0.22) / 0.5), ks = ease((e - 0.36) / 0.64);
    const tilt = -6 * Math.sin(Math.PI * kc);
    pc.setAttribute('transform', `translate(0 ${(-96 * kc).toFixed(2)}) rotate(${tilt.toFixed(2)} 150 170)`);
    pa.setAttribute('transform', `translate(0 ${(-28 * ka).toFixed(2)})`);
    ART.setScrew(bigSvg, 66 * ks);
  }
  function explodeFrame() {
    const r = track.getBoundingClientRect();
    const span = r.height - innerHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    setExplode(r.top < innerHeight * 0.15 ? 1 : 0);
    setActive(p < 0.42 ? 'crown' : p < 0.71 ? 'abut' : 'screw');
  }
  // разбор/сборка идут по времени (~1,1 с), а не растягиваются на прокрутку:
  // раздел встал на место — зуб разбирается сам; уехали выше — собирается
  let exCur = 0, exFrom = 0, exTo = 0, exT0 = 0, exRun = false;
  const EX_MS = 550;
  function exStep(now) {
    const k = clamp01((now - exT0) / EX_MS);
    exCur = exFrom + (exTo - exFrom) * k;
    explodeAt(exCur);
    if (k < 1) requestAnimationFrame(exStep); else exRun = false;
  }
  function setExplode(to) {
    if (to === exTo) return;
    exFrom = exCur; exTo = to;
    big.classList.toggle('is-apart', to === 1);
    // если повернули на полпути — едем назад за оставшееся время
    exT0 = performance.now() - (1 - Math.abs(exTo - exFrom)) * EX_MS;
    exFrom = exTo === 1 ? 0 : 1;
    if (!exRun) { exRun = true; requestAnimationFrame(exStep); }
  }
  let ticking = false;
  const onScrollExplode = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; explodeFrame(); });
  };
  if (reduce) {
    explodeAt(1);
    parts.forEach((p) => p.classList.add('is-on'));
  } else {
    addEventListener('scroll', onScrollExplode, { passive: true });
    addEventListener('resize', onScrollExplode);
    explodeFrame();
  }
  // клик по названию части — прокрутить к ней
  const STOPS = { crown: 0.3, abut: 0.57, screw: 0.86 };
  parts.forEach((p) => $('.part__name', p).addEventListener('click', () => {
    if (reduce) return;
    const r = track.getBoundingClientRect();
    const y = scrollY + r.top + (r.height - innerHeight) * STOPS[p.dataset.part];
    smoothTo(y, 0.9);
  }));

  /* ---------- плавная прокрутка (своя, по времени, а не по кадрам) ---------- */
  function smoothTo(y, sec) {
    const from = scrollY, dist = y - from;
    if (reduce || Math.abs(dist) < 2) { scrollTo(0, y); return; }
    const dur = (sec ?? Math.min(1.6, Math.max(0.9, Math.abs(dist) / 2600))) * 1000;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scrollTo(0, from + dist * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (ev) => {
    const id = a.getAttribute('href').slice(1);
    const el = id === 'hero' ? document.body : document.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    closeSheet();
    const y = id === 'hero' ? 0 : el.getBoundingClientRect().top + scrollY - ($('.top').offsetHeight - 1);
    smoothTo(y);
  }));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  scrollTo(0, 0);

  /* ---------- 3. Калькулятор: вкладки-направления + карточки услуг ---------- */
  const qty = {};
  let items = [], byId = {};
  function indexPrices() {
    items = D.price.flatMap((g) => g.items);
    byId = Object.fromEntries(items.map((i) => [i.id, i]));
    Object.keys(qty).forEach((k) => { if (!byId[k]) delete qty[k]; else qty[k] = Math.min(qty[k], byId[k].max); });
    if (tab >= D.price.length) tab = 0;
  }
  const list = $('#calcList');
  const tabs = $('#calcTabs');
  let tab = 0;
  indexPrices();
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function renderTabs() {
    tabs.innerHTML = D.price.map((g, k) => {
      const n = g.items.reduce((s, i) => s + (qty[i.id] ? 1 : 0), 0);
      return `<button type="button" role="tab" id="tab${k}" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}" data-tab="${k}">
        ${g.group[lang]}${n ? `<span class="tabs__n" aria-label="${n} ${t('inPlan')}">${n}</span>` : ''}</button>`;
    }).join('');
    list.setAttribute('aria-labelledby', 'tab' + tab);
  }
  // значок по названию услуги (новые услуги из таблицы получают подходящий)
  function iconOf(i) {
    const n = i.ru.toLowerCase();
    if (/под ключ/.test(n)) return 'kit';
    if (/имплант/.test(n) && /корон/.test(n)) return 'crimp';
    if (/имплант/.test(n)) return 'imp';
    if (/металл/.test(n)) return 'crm';
    if (/корон|винир|мост|протез/.test(n)) return 'crz';
    if (/канал|пульп/.test(n)) return 'can';
    if (/чистк|гигиен|камн|отбел/.test(n)) return 'hyg';
    return 'car';
  }
  function card(i) {
    const n = qty[i.id] || 0;
    const name = i[lang];
    return `<article class="svc${n ? ' is-on' : ''}" data-id="${i.id}">
      <span class="svc__ico">${ART.icon(iconOf(i))}</span>
      <div class="svc__txt">
        <h3 class="svc__name">${name}</h3>
        ${i.note ? `<p class="svc__note">${i.note[lang]}</p>` : ''}
        <p class="svc__price"><b>${i.from ? (lang === 'kk' ? money(i.price) + '-ден бастап' : t('from') + ' ' + money(i.price)) : money(i.price)}</b> ${i.unit === 'svc' ? '' : t(i.unit)}${i.real ? '' : ` <span class="ex">${t('example')}</span>`}</p>
      </div>
      <button type="button" class="svc__add" aria-pressed="${n > 0}" aria-label="${n ? t('remove') : t('add')}: ${name}">${n ? CHECK : PLUS}</button>
      ${n && i.max > 1 ? `<div class="svc__qty">
        <span>${t('teeth')}</span>
        <div class="step-ctl">
          <button type="button" data-d="-1" aria-label="${t('less')}: ${name}">−</button>
          <output>${n}</output>
          <button type="button" data-d="1" aria-label="${t('more')}: ${name}"${n >= i.max ? ' disabled' : ''}>+</button>
        </div>
      </div>` : ''}
    </article>`;
  }
  function renderList() {
    list.innerHTML = D.price[tab].items.map(card).join('');
  }
  function renderCalc(focusSel) {
    renderTabs();
    renderList();
    renderPlan();
    if (focusSel) { const f = $(focusSel); if (f) f.focus({ preventScroll: true }); }
  }
  /* Сумма «бежит» от старого значения к новому (с 0 — при первой услуге) */
  let justAdded = null;
  function countTo(el, to) {
    const from = Number(el.dataset.v || 0);
    el.dataset.v = to;
    cancelAnimationFrame(el._raf);
    if (reduce || from === to) { el.textContent = money(to); return; }
    const t0 = performance.now(), dur = Math.min(650, 320 + Math.abs(to - from) / 2500);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 4);
      el.textContent = money(Math.round((from + (to - from) * e) / 100) * 100);
      if (k < 1) el._raf = requestAnimationFrame(step);
      else { el.textContent = money(to); el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick'); }
    };
    el._raf = requestAnimationFrame(step);
  }
  function renderPlan() {
    const chosen = items.filter((i) => qty[i.id]);
    const total = chosen.reduce((s, i) => s + i.price * qty[i.id], 0);
    $('#planRows').innerHTML = chosen.map((i) =>
      `<li><span>${i[lang]}${qty[i.id] > 1 ? ' × ' + qty[i.id] : ''}</span><b>${money(i.price * qty[i.id])}</b>
        <button type="button" class="plan__x" data-rm="${i.id}" aria-label="${t('remove')}: ${i[lang]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></li>`).join('');
    $('#planEmpty').hidden = chosen.length > 0;
    countTo($('#planTotal'), total);
    countTo($('#sumTotal'), total);
    if (justAdded) {
      const b = $(`#planRows [data-rm="${justAdded}"]`)?.previousElementSibling;
      if (b && !reduce) { b.dataset.v = 0; b.textContent = money(0); countTo(b, byId[justAdded].price * qty[justAdded]); }
      justAdded = null;
    }
    $('#planMonth').innerHTML = total
      ? `${t('month').replace('{x}', money(Math.ceil(total / D.months / 100) * 100)).replace('{m}', D.months)} <span class="ex ex--dark">${t('monthEx')}</span>` : '';
    $('#planSend').disabled = !chosen.length;
    $('#planReset').hidden = !chosen.length;
    hasTotal = total > 0;
    syncBars();
  }
  let hasTotal = false, listIn = false, planIn = false, contactsIn = false, explodeIn = false;
  function syncBars() {
    const sum = hasTotal && listIn && !planIn;
    $('#sumbar').classList.toggle('is-on', sum);
    $('.dock').classList.toggle('is-hidden', sum || contactsIn || explodeIn);
  }

  tabs.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tab]');
    if (!b) return;
    tab = Number(b.dataset.tab);
    renderTabs();
    renderList();
    list.classList.remove('is-swap'); void list.offsetWidth; list.classList.add('is-swap');
    const b2 = $(`#tab${tab}`);
    b2.focus({ preventScroll: true });
    tabs.scrollTo({ left: b2.offsetLeft - 8, behavior: reduce ? 'auto' : 'smooth' });
  });
  tabs.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    const n = D.price.length;
    tab = (tab + (ev.key === 'ArrowRight' ? 1 : n - 1)) % n;
    renderTabs(); renderList();
    $(`#tab${tab}`).focus();
  });
  list.addEventListener('click', (ev) => {
    const el = ev.target.closest('.svc');
    if (!el) return;
    const id = el.dataset.id;
    const step = ev.target.closest('button[data-d]');
    if (step) {
      if (step.disabled) return;
      qty[id] = Math.min(byId[id].max, Math.max(0, (qty[id] || 0) + Number(step.dataset.d)));
      if (!qty[id]) delete qty[id];
      renderCalc(qty[id] ? `.svc[data-id="${id}"] [data-d="${step.dataset.d}"]:not(:disabled)` : `.svc[data-id="${id}"] .svc__add`);
      return;
    }
    if (ev.target.closest('.svc__qty')) return;
    if (qty[id]) delete qty[id]; else { qty[id] = 1; justAdded = id; }
    renderCalc(`.svc[data-id="${id}"] .svc__add`);
    if (qty[id]) { const c = $(`.svc[data-id="${id}"]`); c.classList.add('is-pop'); }
  });
  $('#planRows').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-rm]');
    if (!b) return;
    delete qty[b.dataset.rm];
    renderCalc('#planRows .plan__x') ;
  });
  $('#planReset').addEventListener('click', () => {
    Object.keys(qty).forEach((k) => delete qty[k]);
    renderCalc();
  });
  $('#planSend').addEventListener('click', () => {
    const chosen = items.filter((i) => qty[i.id]);
    if (!chosen.length) return;
    const total = chosen.reduce((s, i) => s + i.price * qty[i.id], 0);
    const lines = chosen.map((i) => `• ${i[lang]}${qty[i.id] > 1 ? ' × ' + qty[i.id] : ''} — ${money(i.price * qty[i.id])}`);
    openWA([t('waPlan'), ...lines, `${t('waTotal')}: ${money(total)}`, '', t('waPlanEnd')].join('\n'));
  });

  function openWA(text) {
    const url = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text)}`;
    // без 'noopener' в параметрах: с ним браузер всегда возвращает null,
    // и сайт по ошибке уходил в WhatsApp ещё и в текущей вкладке
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* ничего */ } }
    else location.href = url;   // окно заблокировали — открываем здесь
  }

  /* ---------- 4. Форма записи ---------- */
  const form = $('#form');
  const phone = form.elements.phone;
  const digits = (v) => {
    let d = v.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    return d.slice(0, 11);
  };
  phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 '; });
  phone.addEventListener('input', () => {
    const d = digits(phone.value).slice(1);
    const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean);
    phone.value = '+7 ' + parts.join(' ');
    phone.closest('.field').classList.remove('is-bad');
  });
  form.elements.name.addEventListener('input', (e) => e.target.closest('.field').classList.remove('is-bad'));
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = form.elements.name.value.trim();
    const d = digits(phone.value);
    const badName = name.length < 2;
    const badPhone = d.length !== 11;
    form.elements.name.closest('.field').classList.toggle('is-bad', badName);
    phone.closest('.field').classList.toggle('is-bad', badPhone);
    if (badName) return form.elements.name.focus();
    if (badPhone) return phone.focus();
    const what = form.querySelector('input[name="what"]:checked');
    const whatText = what.nextElementSibling.textContent;
    openWA([t('waHello'), `${t('waName')}: ${name}`, `${t('waPhone')}: +${d}`, `${t('waWhat')}: ${whatText}`, ...(formDoc >= 0 ? [`${t('waDoc')}: ${docLabel(D.doctors[formDoc])}`] : [])].join('\n'));
    $('#formOk').hidden = false;
  });

  /* ---------- Врачи: данные в D.doctors (или из таблицы); art-1…4 — рисованные заглушки ---------- */
  const ARTS = [
    { style: 'swoop', skin: '#f1c9a5', skinShade: '#dca783', hair: '#3a2418', hairShade: '#5e3a26',
      coat: '#2f4a7a', coatShade: '#233a63', trim: '#f4efe6', bg: '#b9cde3', bgLight: '#e2ecf6', badge: true },
    { style: 'short', skin: '#e2b48d', skinShade: '#c99671', hair: '#1f1712', hairShade: '#3f3027',
      coat: '#f4efe6', coatShade: '#d9d1c2', trim: '#2f4a7a', bg: '#c9d9c4', bgLight: '#eaf1e6', glasses: true, stache: true },
    { style: 'bob', skin: '#f3cfae', skinShade: '#ddb08b', hair: '#6b3a22', hairShade: '#8d5232',
      coat: '#3c6f86', coatShade: '#2e5a6e', trim: '#f4efe6', bg: '#e8cfc6', bgLight: '#f6e8e2', lashes: true, lips: true },
    { style: 'bun', skin: '#e6bb94', skinShade: '#cc9c76', hair: '#2a1a12', hairShade: '#4b3122',
      coat: '#f4efe6', coatShade: '#d9d1c2', trim: '#3c6f86', bg: '#e6d8b8', bgLight: '#f4ecd9', lashes: true, lips: true, badge: true },
  ];
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const artOf = (d, i) => { const m = String(d.photo || '').match(/^art-(\d)$/); return ARTS[(m ? m[1] - 1 : i) % ARTS.length]; };
  const docName = (d) => d.name[lang] || t('docName');
  function docPic(d, i, id) {
    const src = window.AMI_SHEETS.photoSrc(d.photo);
    if (src) return `<img src="${esc(src)}" alt="${esc(docName(d))}" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'doc__init',textContent:this.alt.split(' ').map(w=>w[0]).slice(0,2).join('')}))">`;
    return ART.docSVG(artOf(d, i), id);
  }
  const isArt = (d) => !window.AMI_SHEETS.photoSrc(d.photo);
  function renderDocs() {
    $('#docs').innerHTML = D.doctors.map((d, i) => `
      <li class="doc">
        <button type="button" class="doc__btn" data-doc="${i}" aria-haspopup="dialog">
          <span class="doc__pic">${docPic(d, i, i)}${isArt(d) ? `<span class="ex">${t('example')}</span>` : ''}</span>
          <span class="doc__name">${esc(docName(d))}</span>
          <span class="doc__role">${esc(d.role[lang])}</span>
          <span class="doc__more">${t('more2')}</span>
        </button>
      </li>`).join('');
  }

  /* ---------- Анкета врача (окно) и запись к нему ---------- */
  const dlg = $('#docDlg');
  let dlgDoc = -1, formDoc = -1, lastBtn = null;
  function fillDlg() {
    if (dlgDoc < 0 || dlgDoc >= D.doctors.length) return;
    const d = D.doctors[dlgDoc];
    if (!d) return;
    $('#ddPic').innerHTML = docPic(d, dlgDoc, 'dlg');
    $('#ddPic').style.background = isArt(d) ? artOf(d, dlgDoc).bg : '';
    $('#ddPic').classList.toggle('is-photo', !isArt(d));
    $('.dd__body > .ex').hidden = !isArt(d);
    $('#ddName').textContent = docName(d);
    $('#ddRole').textContent = d.role[lang];
    $('#ddAbout').textContent = d.about[lang];
    $('#ddAbout').hidden = !d.about[lang];
    $('#ddList').innerHTML = d.skills[lang].split(/[;|\n]/).map((x) => x.trim()).filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('');
  }
  function openDlg(i, btn) {
    dlgDoc = i; lastBtn = btn;
    fillDlg();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(() => dlg.classList.add('is-open'));
  }
  function closeDlg() {
    if (!dlg.open) return;
    dlg.classList.remove('is-open');
    document.documentElement.classList.remove('is-locked');
    setTimeout(() => { dlg.close(); if (lastBtn) lastBtn.focus({ preventScroll: true }); }, reduce ? 0 : 260);
  }
  $('#docs').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-doc]');
    if (b) openDlg(Number(b.dataset.doc), b);
  });
  $('#ddClose').addEventListener('click', closeDlg);
  dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); closeDlg(); });
  dlg.addEventListener('click', (ev) => { if (ev.target === dlg) closeDlg(); });
  const docLabel = (d) => d.name[lang] ? `${d.name[lang]} (${d.role[lang]})` : d.role[lang];
  function fillFormDoc() {
    if (formDoc >= D.doctors.length) formDoc = -1;
    $('#formDoc').hidden = formDoc < 0;
    if (formDoc >= 0) $('#formDocName').textContent = docLabel(D.doctors[formDoc]);
  }
  $('#ddBook').addEventListener('click', () => {
    formDoc = dlgDoc;
    fillFormDoc();
    lastBtn = null;
    closeDlg();
    setTimeout(() => {
      const f = $('#contacts');
      smoothTo(f.getBoundingClientRect().top + scrollY - ($('.top').offsetHeight - 1));
      setTimeout(() => $('#form').elements.name.focus({ preventScroll: true }), reduce ? 0 : 1100);
    }, reduce ? 0 : 280);
  });
  $('#formDocX').addEventListener('click', () => { formDoc = -1; fillFormDoc(); });

  /* ---------- Открыто ли сейчас (время Астаны, UTC+5) ---------- */
  function renderStatus() {
    const now = new Date(Date.now() + 5 * 3600 * 1000);
    const m = now.getUTCHours() * 60 + now.getUTCMinutes();
    const hm = (v) => { const [h, mm] = String(v).split(':').map(Number); return h * 60 + mm; };
    const o = hm(D.open || '10:00'), c = hm(D.close || '20:00');
    const open = m >= o && m < c;
    const txt = (open ? t('stOpen') : m < o ? t('stToday') : t('stTomorrow'))
      .replace('{o}', D.open || '10:00').replace('{c}', D.close || '20:00');
    $$('.js-status').forEach((el) => { el.classList.toggle('is-open', open); $('.status__t', el).textContent = txt; });
  }
  setInterval(renderStatus, 60 * 1000);

  /* ---------- Вопросы: раскрываются по одному ---------- */
  let faqOpen = -1;
  function renderFaq() {
    $('#faqDraft').hidden = !D.faqDraft;
    $('.acc').innerHTML = D.faq.map((x, i) => `
        <div class="acc__item${i === faqOpen ? ' is-open' : ''}">
          <h3><button type="button" class="acc__q" id="q${i}" data-q="${i}" aria-expanded="${i === faqOpen}" aria-controls="q${i}a"><span>${esc(x.q[lang])}</span><i aria-hidden="true"></i></button></h3>
          <div class="acc__a" id="q${i}a" role="region" aria-labelledby="q${i}"><div><p>${esc(x.a[lang])}</p></div></div>
        </div>`).join('');
  }
  $('.acc').addEventListener('click', (ev) => {
    const q = ev.target.closest('.acc__q');
    if (!q) return;
    const i = Number(q.dataset.q);
    faqOpen = faqOpen === i ? -1 : i;
    $$('.acc__q').forEach((x) => {
      const on = Number(x.dataset.q) === faqOpen;
      x.setAttribute('aria-expanded', String(on));
      x.closest('.acc__item').classList.toggle('is-open', on);
    });
  });

  /* ---------- Маскоты и лента сроков ---------- */
  $$('[data-mascot]').forEach((el) => { el.innerHTML = ART.familySVG(el.dataset.mascot); });
  const tl = $('.tl');
  const tlEnd = () => { const l = tl.lastElementChild; tl.style.setProperty('--tl-end', (l.offsetHeight - 18) + 'px'); };
  tlEnd(); addEventListener('resize', tlEnd); document.fonts && document.fonts.ready.then(tlEnd);
  if (reduce || !('IntersectionObserver' in window)) tl.classList.add('is-in');
  else {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { tl.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(tl);
  }

  /* ---------- 5. Языки ---------- */
  const ruText = new Map();
  $$('[data-i18n]').forEach((el) => ruText.set(el, el.innerHTML));
  const ruAria = new Map();
  $$('[data-i18n-aria]').forEach((el) => ruAria.set(el, el.getAttribute('aria-label')));

  function applyLang(l) {
    lang = l === 'kk' ? 'kk' : 'ru';
    document.documentElement.lang = lang === 'kk' ? 'kk' : 'ru';
    $$('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      el.innerHTML = lang === 'kk' && I.kk[k] ? I.kk[k] : ruText.get(el);
    });
    $$('[data-i18n-aria]').forEach((el) => {
      const k = el.dataset.i18nAria;
      el.setAttribute('aria-label', lang === 'kk' && I.kk[k] ? I.kk[k] : ruAria.get(el));
    });
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.title = t('title');
    $('#iAddr').textContent = D.address[lang];
    $('#iHours').textContent = D.hours[lang];
    $('#rateSrc').textContent = t('rateSrc').replace('{n}', D.rating.count).replace('{d}', D.rating.date[lang]);
    $('#map').title = t('mapTitle');
    renderCalc();
    renderDocs();
    renderFaq();
    fillContacts();
    renderStatus();
    fillFormDoc();
    if (typeof tlEnd === 'function') tlEnd();
    fillDlg();
    $('#urgentBtn').href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t('waUrgent'))}`;
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => {
    applyLang(b.dataset.lang);
    try { localStorage.setItem('ami:lang', lang); } catch (e) { /* приватный режим */ }
  }));

  /* ---------- 6. Меню, контакты, карта, нижняя панель ---------- */
  const burger = $('.burger'), sheet = $('#sheet');
  function closeSheet() { sheet.hidden = true; burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', () => {
    const open = sheet.hidden;
    sheet.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  function fillContacts() {
    $('#iPhone').textContent = D.phone;
    $('#iPhone').href = 'tel:' + D.phoneHref;
    $('#dockCall').href = 'tel:' + D.phoneHref;
    $('#dockWa').href = `https://wa.me/${D.whatsapp}`;
    $('#gisReviews').href = D.gisReviews;
    $('#mapOpen').href = D.gis;
    $('#footInsta').href = D.instagram;
  }
  $('#rateValue').textContent = D.rating.value;
  const [lat, lon] = D.coords;
  $('#map').src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.0075},${lat - 0.0032},${lon + 0.0075},${lat + 0.0032}&layer=mapnik`;

  const top = $('.top');
  const onScrollTop = () => top.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScrollTop, { passive: true });
  onScrollTop();

  const dock = $('.dock');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { contactsIn = e.isIntersecting; syncBars(); }, { threshold: 0.15 }).observe($('#contacts'));
    new IntersectionObserver(([e]) => { explodeIn = e.isIntersecting; syncBars(); }, { rootMargin: '-40% 0px -40% 0px' }).observe(track);
    new IntersectionObserver(([e]) => { listIn = e.isIntersecting; syncBars(); }).observe($('#calcList'));
    new IntersectionObserver(([e]) => { planIn = e.isIntersecting; syncBars(); }, { threshold: 0.35 }).observe($('#plan'));
  }

  let saved = 'ru';
  try { saved = localStorage.getItem('ami:lang') || 'ru'; } catch (e) { /* ничего */ }
  applyLang(saved);

  // свежие данные из Google Таблицы: если что-то поменялось — перерисовать
  window.AMI_SHEETS.refresh(() => { indexPrices(); applyLang(lang); });
})();
