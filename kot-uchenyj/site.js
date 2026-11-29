/* «Кот Учёный» — демо детского центра: садик, кружки, специалисты. Данные вымышленные. */
(function () {
  const TG = 'https://t.me/';
  const TEL = 'tel:+79000000000';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c); };

  // ---------- данные ----------
  const AGES = [
    { l: '1,5 года', v: 1.5 }, { l: '2 года', v: 2 }, { l: '3 года', v: 3 }, { l: '4 года', v: 4 }, { l: '5 лет', v: 5 },
    { l: '6 лет', v: 6 }, { l: '7 лет', v: 7 }, { l: '8 лет', v: 8 }, { l: '9 лет', v: 9 }, { l: '10 лет', v: 10 }, { l: '11–12', v: 11.5 }
  ];
  const PROGRAMS = [
    { n: 'Ясельная группа', t: 'Садик', a: [1.5, 2.99], p: '1 200 ₽ / день', w: 'пн–пт 8:00–13:00', d: 'Мягкая адаптация, сон и прогулка, до 8 малышей' },
    { n: 'Садик полного дня', t: 'Садик', a: [3, 6.99], p: '19 000 ₽ / мес', w: 'пн–пт 7:30–19:00', d: 'Питание 4 раза, прогулки, кружки внутри дня' },
    { n: 'Мама + Малыш', t: 'Кружок', a: [1.5, 2.99], p: '600 ₽', w: 'вт, чт 10:00', d: 'Пальчиковые игры, песни, первые слова' },
    { n: 'Английский', t: 'Кружок', a: [3, 12], p: '650 ₽', w: 'пн, ср 16:00', d: 'Песни и игры у малышей, разговор и грамматика у школьников' },
    { n: 'Рисование', t: 'Кружок', a: [3, 12], p: '600 ₽', w: 'вт, чт 16:30', d: 'Гуашь, пастель, глина. Работы забираете домой' },
    { n: 'Танцы', t: 'Кружок', a: [3, 10], p: '550 ₽', w: 'пн, ср 17:00', d: 'Ритмика у малышей, современная хореография у старших' },
    { n: 'Лего-конструирование', t: 'Кружок', a: [4, 7.99], p: '650 ₽', w: 'вт 17:00, сб 11:00', d: 'Собираем по схемам и придумываем свои модели' },
    { n: 'Шахматы', t: 'Кружок', a: [5, 12], p: '600 ₽', w: 'ср, пт 17:30', d: 'Логика, усидчивость и турниры раз в месяц' },
    { n: 'Робототехника', t: 'Кружок', a: [7, 12], p: '800 ₽', w: 'сб 12:00', d: 'Собираем и программируем роботов' },
    { n: 'Подготовка к школе', t: 'Школа', a: [5, 6.99], p: '700 ₽', w: 'пн, ср, пт 17:00', d: 'Чтение, счёт, рука к письму' },
    { n: 'Продлёнка', t: 'Школа', a: [7, 10.99], p: '8 000 ₽ / мес', w: 'пн–пт 12:30–18:30', d: 'Заберём из школы, обед, уроки с педагогом' },
    { n: 'Логопед', t: 'Специалист', a: [3, 12], p: '1 300 ₽', w: 'по записи', d: 'Звуки, словарь, связная речь' },
    { n: 'Детский психолог', t: 'Специалист', a: [3, 12], p: '1 500 ₽', w: 'по записи', d: 'Адаптация, страхи, отношения со сверстниками' },
    { n: 'Нейропсихолог', t: 'Специалист', a: [4, 12], p: '1 500 ₽', w: 'по записи', d: 'Внимание, память, усидчивость' }
  ];
  const PROBLEMS = [
    { id: 'garden', l: 'Первый раз в садик', who: ['Ясельная группа', 'Психолог'],
      text: a => a < 3 ? 'Начинаем с коротких дней по 2–3 часа, мама может побыть рядом первые дни. Психолог подскажет, как пережить расставание без слёз.' : 'Первую неделю забираете после обеда, дальше на целый день. Воспитатель каждый вечер рассказывает, как прошёл день.' },
    { id: 'speech', l: 'Говорит непонятно', who: ['Логопед'],
      text: a => a < 4 ? 'До 4 лет многие звуки ещё не появились. Логопед посмотрит, всё ли идёт по возрасту, и даст игры для дома.' : 'Логопед ставит звуки, а занятия можно поставить прямо в день садика, без лишних поездок.' },
    { id: 'focus', l: 'Не может усидеть', who: ['Нейропсихолог', 'Шахматы'],
      text: () => 'Нейропсихолог развивает внимание и самоконтроль, а шахматы закрепляют привычку думать, прежде чем делать ход.' },
    { id: 'shy', l: 'Стесняется, мало друзей', who: ['Психолог', 'Танцы'],
      text: () => 'Психолог помогает освоиться, а в танцах и театре ребёнок привыкает быть в центре внимания среди своих.' },
    { id: 'school', l: 'Скоро в школу', who: ['Подготовка к школе'],
      text: a => a >= 7 ? 'Уже школьник? Продлёнка заберёт из школы, накормит и сделает уроки вместе с педагогом.' : 'Подготовка к школе: чтение, счёт и рука к письму. В конце года проверим готовность с психологом.' },
    { id: 'energy', l: 'Много энергии', who: ['Танцы', 'Лего'],
      text: () => 'Энергию — в танцы, а сосредоточенность — в лего и конструирование. Чередуем, чтобы было интересно.' },
    { id: 'work', l: 'Работаем допоздна', who: ['Садик полного дня', 'Продлёнка'],
      text: a => a >= 7 ? 'Продлёнка до 18:30: из школы заберём сами, ребёнок сделает уроки и успеет на кружок.' : 'Садик работает до 19:00, а кружки проходят внутри дня. Вечером забираете ребёнка уже после занятий.' }
  ];
  const DAY = [
    ['07:30', 'Приём детей', 'Встречаем, зарядка под музыку'], ['08:30', 'Завтрак', 'Каша, бутерброды, фрукты'],
    ['09:15', 'Занятия', 'Речь, счёт, мир вокруг по программе'], ['10:30', 'Прогулка', 'Во дворе центра, в любую погоду кроме ливня'],
    ['12:00', 'Обед', 'Суп, второе, компот'], ['12:45', 'Тихий час', 'Своя кровать у каждого'],
    ['15:15', 'Полдник', 'Запеканка, выпечка, кефир'], ['15:45', 'Кружки', 'Английский, рисование, танцы — прямо в садике'],
    ['17:30', 'Игры и прогулка', 'Свободная игра, настолки'], ['19:00', 'Домой', 'Воспитатель расскажет, как прошёл день']
  ];

  // ---------- котята ----------
  const heroK = $('#heroKitten') && mountKitten($('#heroKitten'));
  const pickK = $('#pickKitten') && mountKitten($('#pickKitten'));
  const buddyEl = $('#buddy');
  const buddy = buddyEl && mountKitten(buddyEl);

  let mouse = null;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; });

  if (heroK) {
    heroK.pose('wave');
    setTimeout(() => heroK.say('Мяу! Я Кот Учёный', 2600), 500);
    setTimeout(() => heroK.pose(''), 2300);
    heroK.el.addEventListener('click', () => {
      const tricks = [['happy', 'Мур-р! Давай дружить'], ['read', 'Люблю читать'], ['think', 'Сколько будет 2 + 2?']];
      const t = tricks[Math.floor(Math.random() * tricks.length)];
      heroK.pose(t[0]); heroK.say(t[1], 1900);
      setTimeout(() => heroK.pose(''), 1900);
    });
  }

  let idleT = 0;
  function idleLook(k) {
    const r = k.el.getBoundingClientRect();
    const pts = [[-220, 30], [240, -120], [260, 140], [0, 240], [-240, -80]];
    const q = pts[(idleT++) % pts.length];
    k.lookAt(r.left + r.width / 2 + q[0], r.top + r.height / 3 + q[1]);
  }
  setInterval(() => { if (mouse) return; if (heroK) idleLook(heroK); if (buddy) idleLook(buddy); }, 1800);

  let sliderFollow = false;
  (function frame() {
    if (mouse) {
      if (heroK) heroK.lookAt(mouse.x, mouse.y);
      if (buddy) buddy.lookAt(mouse.x, mouse.y);
      if (pickK && !sliderFollow) pickK.lookAt(mouse.x, mouse.y);
    }
    requestAnimationFrame(frame);
  })();

  // ---------- день в садике: что сейчас происходит ----------
  const dayList = $('#dayList');
  if (dayList) {
    const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);
    dayList.innerHTML = DAY.map(([t, n, d], i) => `<li style="--i:${i}"><time>${t}</time><b>${n}</b><span>${d}</span></li>`).join('');
    const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), wd = now.getDay();
    let idx = -1;
    DAY.forEach((s, i) => { if (m >= toMin(s[0])) idx = i; });
    const live = $('#dayNow');
    if (wd >= 1 && wd <= 5 && idx >= 0 && idx < DAY.length - 1) {
      dayList.children[idx].classList.add('now');
      live.innerHTML = `Сейчас ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}, у ребят: <b>${DAY[idx][1].toLowerCase()}</b>`;
    } else {
      live.textContent = wd === 0 || wd === 6 ? 'Сегодня выходной, садик отдыхает. Кружки в субботу работают.' : 'Садик сейчас закрыт, ждём ребят с 7:30.';
    }
  }

  // ---------- подбор по возрасту ----------
  const range = $('#ageRange'), ageOut = $('#ageOut'), results = $('#ageResults');
  function thumbPoint() {
    const r = range.getBoundingClientRect(), k = (range.value - range.min) / (range.max - range.min);
    return { x: r.left + 15 + k * (r.width - 30), y: r.top + r.height / 2 };
  }
  function renderAge() {
    const a = AGES[range.value];
    ageOut.textContent = a.l;
    range.style.setProperty('--fill', (range.value / (AGES.length - 1) * 100) + '%');
    const list = PROGRAMS.filter(p => a.v >= p.a[0] && a.v <= p.a[1]);
    results.innerHTML = list.map((p, i) => `
      <article class="prog" data-t="${p.t}" style="--i:${i}">
        <span class="prog-tag">${p.t}</span>
        <h4>${p.n}</h4>
        <p>${p.d}</p>
        <div class="prog-meta"><b>${p.p}</b><span>${p.w}</span></div>
      </article>`).join('');
    if (pickK) { const n = list.length; pickK.say((n % 10 === 1 && n % 100 !== 11 ? 'Подходит ' : 'Подходят ') + n + ' ' + plural(n, 'занятие', 'занятия', 'занятий'), 2200); }
  }
  if (range) {
    range.max = AGES.length - 1;
    range.addEventListener('input', () => { renderAge(); if (pickK) { sliderFollow = true; const t = thumbPoint(); pickK.lookAt(t.x, t.y); pickK.pose('point'); } });
    const stop = () => { sliderFollow = false; if (pickK) setTimeout(() => pickK.pose(''), 600); };
    range.addEventListener('change', stop); range.addEventListener('pointerup', stop);
    renderAge();
  }

  // ---------- подбор по задаче ----------
  const chips = $('#problemChips'), ageSel = $('#problemAge'), answer = $('#problemAnswer');
  let chosen = null;
  function renderAnswer() {
    if (!chosen) return;
    const a = AGES[ageSel.value].v;
    answer.classList.remove('show'); void answer.offsetWidth;
    answer.innerHTML = `
      <div class="ans-who">${chosen.who.map(w => `<span>${w}</span>`).join('')}</div>
      <p>${chosen.text(a)}</p>
      <div class="ans-cta">
        <a class="btn btn-main" href="${TG}" target="_blank" rel="noopener">Записаться на пробное занятие</a>
        <a class="btn btn-ghost" href="${TEL}">Позвонить</a>
      </div>`;
    answer.classList.add('show');
  }
  if (chips) {
    chips.innerHTML = PROBLEMS.map(p => `<button type="button" class="chip" data-id="${p.id}" aria-pressed="false">${p.l}</button>`).join('');
    ageSel.innerHTML = AGES.map((a, i) => `<option value="${i}" ${i === 3 ? 'selected' : ''}>${a.l}</option>`).join('');
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', chips).forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); });
      chosen = PROBLEMS.find(p => p.id === b.dataset.id);
      renderAnswer();
      if (pickK) { pickK.pose('think'); setTimeout(() => { pickK.pose('happy'); pickK.say('Есть идея!', 1800); }, 700); setTimeout(() => pickK.pose(''), 2300); }
    });
    ageSel.addEventListener('change', renderAnswer);
  }
  $$('.pick-tab').forEach(t => t.addEventListener('click', () => {
    $$('.pick-tab').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
    $$('.pick-pane').forEach(p => p.classList.toggle('on', p.id === t.dataset.pane));
    if (pickK) pickK.say(t.dataset.pane === 'paneAge' ? 'Двигай ползунок!' : 'Что важно для вас?', 1800);
  }));

  // ---------- афиша ----------
  const MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const WDAYS = ['вс','пн','вт','ср','чт','пт','сб'];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  function untilText(d) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const n = Math.round((d - today) / 864e5);
    return n === 0 ? 'Сегодня' : n === 1 ? 'Завтра' : n < 0 ? '' : 'Через ' + n + ' ' + plural(n, 'день', 'дня', 'дней');
  }
  const afisha = $('#afisha');
  if (afisha) fetch(window.KOT_AFISHA || 'afisha-demo.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(data => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const list = ((data && data.events) || []).map(e => ({ ...e, d: new Date(e.date + 'T00:00:00') }))
      .filter(e => e.title && !isNaN(e.d) && e.d >= today).sort((a, b) => a.d - b.d).slice(0, 6);
    if (!list.length) return;
    $('#afishaGrid').innerHTML = list.map((e, i) => {
      const meta = [e.time && ('в ' + e.time), e.age, e.price].filter(Boolean);
      return `<article class="ev" style="--i:${i}">
        <div class="ev-poster${e.image ? ' has-img' : ''}">
          ${e.image ? `<img class="ev-img" src="${esc(e.image)}" alt="" loading="lazy">` : ''}
          <div class="ev-date"><b>${e.d.getDate()}</b><span>${MONTHS[e.d.getMonth()]}<br>${WDAYS[e.d.getDay()]}</span></div>
          <span class="ev-until">${untilText(e.d)}</span>
        </div>
        <div class="ev-body">
          <h3>${esc(e.title)}</h3>
          ${e.text ? `<p>${esc(e.text)}</p>` : ''}
          ${meta.length ? `<ul class="ev-meta">${meta.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
          <a class="btn btn-main" href="${TG}" target="_blank" rel="noopener">Записаться</a>
        </div>
      </article>`;
    }).join('');
    afisha.hidden = false;
  }).catch(() => {});

  // ---------- спутник ----------
  const lines = {
    doors: ['point', 'Выбирай, с чего начать'], day: ['read', 'Вот как проходит день'], pick: ['point', ''],
    prices: ['think', 'Все цены честно'], week: ['point', 'Кружки по дням'], team: ['happy', 'Наши воспитатели'],
    afisha: ['party', 'Праздники каждый месяц!'], reviews: ['happy', 'Мамы о нас'], faq: ['think', 'Спрашивайте!'], find: ['wave', 'Ждём в гости!']
  };
  if (buddy) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.buddy;
      buddyEl.classList.toggle('hide', id === 'hero' || id === 'pick');
      const l = lines[id]; if (!l) return;
      buddy.pose(l[0]); if (l[1]) buddy.say(l[1], 2600);
    }), { threshold: 0.4 });
    $$('[data-buddy]').forEach(s => io.observe(s));
    buddyEl.addEventListener('click', () => { buddy.pose('happy'); buddy.say('Позвонить: +7 900 000-00-00', 3000); setTimeout(() => buddy.pose(''), 2000); });
  }

  // ---------- появление блоков ----------
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: 0.15 });
  $$('.rv').forEach(el => rv.observe(el));
})();
