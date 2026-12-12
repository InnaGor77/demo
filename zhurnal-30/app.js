/* Алиса, 30 — приглашение «Журнал». Без библиотек. */
{
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- личное обращение: ?g=Ольга, пара ?g=Ольга и Сергей, семья ?g=Семья Ивановых&n=4 ---------- */
const params = new URLSearchParams(location.search);
const guest = (params.get('г') || params.get('g') || '').trim().slice(0, 40);
if (guest) {
  $('#lbName').textContent = guest;
  $('#dear').textContent = guest + ', здравствуйте!';
}

/* ---------- золотые и шампань-конфетти ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], raf = 0;
const cols = ['#e8d5b5', '#c9a66b', '#f6eadb', '#6e1f2a', '#d9bf8c', '#ffffff', '#a8843c'];
function size() { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', size); size();
function spark(x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * spread;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, w: 2 + Math.random() * 4, h: 1 + Math.random() * 2, c: cols[i % cols.length],
      rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 0, max: 90 + Math.random() * 80 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function rain() {
  const W = innerWidth, H = innerHeight, n = Math.min(260, Math.round(W * H / 3200));
  for (let i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * .7,
    vx: (Math.random() - .5) * 1.2, vy: 1.4 + Math.random() * 2.2, w: 3 + Math.random() * 6, h: 1.5 + Math.random() * 3,
    c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .25, life: -Math.random() * 60, max: 340, flut: Math.random() * 6 });
  if (!raf) raf = requestAnimationFrame(tick);
}
function tick() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life < p.max && p.y < innerHeight + 40);
  for (const p of parts) {
    p.life++; if (p.life < 0) continue;
    if (p.flut !== undefined) { p.x += p.vx + Math.sin(p.life * .05 + p.flut) * .8; p.y += p.vy; }
    else { p.vx *= .975; p.vy = p.vy * .975 + .12; p.x += p.vx; p.y += p.vy; }
    p.rot += p.vr;
    cx.globalAlpha = Math.min(1, (p.max - p.life) / 50);
    cx.fillStyle = p.c;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, Math.cos(p.life * .12 + p.rot)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
  }
  cx.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(tick) : 0;
}
const sparkAt = (el, n = 30, spread = 6) => { if (calm) return; const r = el.getBoundingClientRect(); spark(r.left + r.width / 2, r.top + r.height / 2, n, spread); };

/* ---------- музыка (music.mp3, включается открытием журнала) ---------- */
const audio = new Audio('music.mp3');
audio.loop = true; audio.preload = 'auto';
let started = false; /* iPhone не грузит музыку до касания, поэтому запускаем прямо по касанию, не дожидаясь загрузки */
const soundBtn = $('#sound');
function startMusic() {
  if (started) return;
  started = true;
  /* айфон в беззвучном режиме глушит звук сайтов: просим играть как музыку (Safari 16.4+) */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  soundBtn.hidden = false; audio.volume = 0;
  /* если музыка так и не пошла, значок перечёркнут: одно касание по нему включает */
  setTimeout(() => { if (audio.paused || audio.currentTime === 0) { soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); } }, 3500);
  audio.play().then(() => { window.__playRes = 'ок'; let v = 0; const t = setInterval(() => { v = Math.min(.55, v + .02); audio.volume = v; if (v >= .55) clearInterval(t); }, 100); })
    .catch(e => { window.__playRes = 'отказ: ' + e.name + ' ' + e.message; soundBtn.classList.add('off'); });
}
soundBtn.addEventListener('click', () => {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (audio.paused || soundBtn.classList.contains('off')) { audio.volume = .55; audio.play().catch(() => {}); soundBtn.classList.remove('off'); soundBtn.setAttribute('aria-label', 'Выключить музыку'); }
  else { audio.pause(); soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); }
});
document.addEventListener('visibilitychange', () => {
  if (!started || soundBtn.hidden || soundBtn.classList.contains('off')) return;
  if (document.hidden) audio.pause(); else audio.play().catch(() => {});
});

/* ---------- проверка звука на телефоне: ссылка с ?debug=1 ---------- */
if (params.has('debug')) {
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;z-index:99;left:6px;right:6px;bottom:6px;margin:0;padding:8px;background:#000d;color:#7f7;font:12px/1.35 monospace;white-space:pre-wrap;pointer-events:none';
  document.body.appendChild(box);
  const log = [];
  ['loadstart','loadedmetadata','canplay','playing','pause','waiting','stalled','error','ended'].forEach(ev => audio.addEventListener(ev, () => { log.push(ev); if (log.length > 8) log.shift(); }));
  const errs = ['', 'прервано', 'сеть', 'декодирование', 'формат не поддерживается'];
  setInterval(() => {
    box.textContent = `${navigator.userAgent.slice(0, 120)}
audioSession: ${navigator.audioSession ? navigator.audioSession.type : 'нет'} | started: ${started}
paused: ${audio.paused} | time: ${audio.currentTime.toFixed(1)} | ready: ${audio.readyState} | net: ${audio.networkState}
volume: ${audio.volume.toFixed(2)} | muted: ${audio.muted} | error: ${audio.error ? audio.error.code + ' ' + errs[audio.error.code] : 'нет'}
события: ${log.join(', ')}
play(): ${window.__playRes || '—'}`;
  }, 400);
}

/* ---------- открыть / закрыть журнал ---------- */
const mag = $('#mag'), page = $('#page'), flash = $('#flash');
let timers = [];
function open() {
  if (mag.classList.contains('go')) return;
  mag.classList.add('go');
  startMusic();
  timers.push(setTimeout(() => { page.classList.add('open'); }, 500));
  timers.push(setTimeout(() => { if (!calm) { flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); rain(); } }, 1050));
  timers.push(setTimeout(() => { mag.classList.add('gone'); document.body.classList.remove('locked'); }, 1500));
}
function close() {
  timers.forEach(clearTimeout); timers = [];
  scrollTo(0, 0); parts = [];
  page.classList.remove('open'); mag.classList.remove('gone', 'go');
  document.body.classList.add('locked');
}
$('#cv').addEventListener('click', open);
$('#cv').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
$('#again').addEventListener('click', close);
$('#toCover').addEventListener('click', close);

/* ---------- 30 фактов ---------- */
const FACTS = [
  'Родилась в субботу, поэтому до сих пор считает субботу своим днём.',
  'В детстве хотела стать ведущей прогноза погоды.',
  'Без утреннего капучино разговаривать с ней не рекомендуется.',
  'Знает наизусть все песни, под которые танцевали на школьных дискотеках.',
  'Ни разу не опоздала на самолёт, но к выходу всегда бежит последней.',
  'Печёт идеальный «Наполеон» по бабушкиному рецепту.',
  'Боится гусей. Серьёзно.',
  'Побывала в 14 странах, любимая — Италия.',
  'Первая зарплата ушла на красную помаду.',
  'Плачет на всех мультфильмах, даже на весёлых.',
  'Учила французский три раза и до сих пор уверенно знает только «круассан».',
  'Танцует лучше всех на любой свадьбе, включая собственную будущую.',
  'Хранит все билеты из кино с 2009 года.',
  'Любимый цвет — шампань, если вы ещё не догадались.',
  'Собирает чемодан за 7 минут.',
  'Называет растения по именам. Фикуса зовут Геннадий.',
  'Читает последнюю страницу книги первой.',
  'Не умеет свистеть, зато умеет громко смеяться.',
  'Помнит дни рождения всех друзей без напоминаний.',
  'Ест пиццу с ананасами и не стыдится.',
  'Сдала на права с первого раза. С четвёртого.',
  'Каждый Новый год пересматривает один и тот же фильм.',
  'Мечтает увидеть северное сияние.',
  'Носит каблуки даже в магазин за хлебом.',
  'Записывает голосовые по 4 минуты. Слушайте на скорости 1,5.',
  'Лучше всех в компании играет в «Крокодила».',
  'Верит гороскопам, но только хорошим.',
  'Сама придумала этот вечер от первого до последнего бокала.',
  'Считает, что лучший возраст — тот, в котором рядом любимые люди.',
  'И да, ей правда 30. Нет, паспорт показывать не будет.'
];
{
  const grid = $('#fgrid'), card = $('#fcard'), seen = new Set();
  grid.innerHTML = FACTS.map((_, i) => `<button type="button" data-i="${i}" aria-label="Факт ${i + 1}">${i + 1}</button>`).join('');
  grid.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    grid.querySelector('.cur')?.classList.remove('cur');
    b.classList.add('cur', 'seen'); seen.add(i);
    $('#fnum').textContent = '№' + (i + 1);
    $('#ftext').textContent = FACTS[i];
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    $('#fcount').textContent = seen.size === 30 ? 'все 30 открыты: вы знаете Алису лучше всех' : `открыто ${seen.size} из 30`;
    if (seen.size === 30) sparkAt(card, 60, 8);
  });
}

/* ---------- обратный отсчёт ---------- */
const PARTY = new Date('2027-03-13T19:00:00+03:00');
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const words = { d: ['день', 'дня', 'дней'], h: ['час', 'часа', 'часов'], m: ['минута', 'минуты', 'минут'], s: ['секунда', 'секунды', 'секунд'] };
function tickCountdown() {
  const left = Math.max(0, PARTY - Date.now());
  const v = { d: Math.floor(left / 864e5), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1e3) % 60 };
  for (const k in v) {
    $(`#countdown [data-k="${k}"]`).textContent = k === 'd' ? v[k] : String(v[k]).padStart(2, '0');
    $(`#countdown [data-l="${k}"]`).textContent = plural(v[k], ...words[k]);
  }
}
tickCountdown(); setInterval(tickCountdown, 1000);

$('#addCal').addEventListener('click', () => {
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//invite//ru', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:alisa-30-20270313@invite',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:20270313T160000Z', 'DTEND:20270313T220000Z',
    'SUMMARY:30 лет Алисы',
    'LOCATION:Ресторан «Мокко»\\, Санкт-Петербург\\, набережная канала Грибоедова\\, 30',
    'DESCRIPTION:Сбор гостей в 19:00. Дресс-код: шампань\\, шоколад\\, бордо\\, золото.',
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Завтра 30 лет Алисы', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'alisa-30.ics' });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

/* ---------- появление при прокрутке ---------- */
const show = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  show.unobserve(e.target);
}), { threshold: .18 });
document.querySelectorAll('.rv').forEach(el => show.observe(el));
const tocObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); tocObs.unobserve(e.target); } }),
  { rootMargin: '0px 0px -35% 0px' });
document.querySelectorAll('.clip').forEach(el => tocObs.observe(el));

/* ---------- гороскоп ---------- */
const HORO = [
  ['Овен', 'Первым выйдете на танцпол и последним с него уйдёте. Звёзды одобряют.'],
  ['Телец', 'Вселенная обещает вам лучший кусок торта. Не стесняйтесь.'],
  ['Близнецы', 'Вы скажете тост, который потом будут цитировать весь год.'],
  ['Рак', 'Вечер подарит новое знакомство и фото, которое станет аватаркой.'],
  ['Лев', 'Вы будете сиять почти так же ярко, как героиня. Почти.'],
  ['Дева', 'Именно вы заметите, что у героини потекла тушь, и спасёте вечер.'],
  ['Весы', 'Игристое или вино? Звёзды советуют не выбирать.'],
  ['Скорпион', 'Ваш танец увидят все. Это не предсказание, это предупреждение.'],
  ['Стрелец', 'Вы уговорите всех поехать после праздника ещё куда-нибудь.'],
  ['Козерог', 'Вы придёте вовремя, и остальные знаки возьмут с вас пример.'],
  ['Водолей', 'Вы придумаете лучший конкурс вечера, даже если его не было в программе.'],
  ['Рыбы', 'Расплачетесь на тосте. Платочек положите в сумочку заранее.']
];
{
  const box = $('#signs'), out = $('#hoText');
  box.innerHTML = HORO.map(([n], i) => `<button type="button" data-i="${i}" aria-pressed="false">${n}</button>`).join('');
  let typer = 0;
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const [name, text] = HORO[+b.dataset.i];
    $('#hoSign').textContent = name + ' · 13 марта';
    clearInterval(typer);
    if (calm) { out.textContent = text; return; }
    out.textContent = ''; out.classList.add('typing');
    let k = 0;
    typer = setInterval(() => { out.textContent = text.slice(0, ++k); if (k >= text.length) { clearInterval(typer); out.classList.remove('typing'); } }, 28);
  });
}

/* ---------- дресс-код: образцы ткани ---------- */
const swInfo = $('#swInfo');
document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.sw').forEach(o => o.classList.toggle('on', o === b));
  swInfo.innerHTML = '';
  const t = document.createElement('b'); t.textContent = b.dataset.name;
  const s = document.createElement('span'); s.textContent = b.dataset.tip;
  swInfo.append(t, s);
}));

/* ---------- анкета-купон: сообщение героине, сайт ничего не хранит ---------- */
{
  const sec = $('#rsvp'), form = $('#rsvpForm');
  const tg = (sec.dataset.tg || '').replace(/^@/, '').trim();
  const wa = (sec.dataset.wa || '').replace(/\D/g, '');
  const card = $('#rsvpCard'), ifYes = $('#ifYes'), err = $('#rsvpErr'), countEl = $('#rsvpCount'), withFld = $('#withFld');
  let count = 1;
  if (guest) $('#rsvpName').value = guest;
  if (!tg && wa) $('#rsvpVia').textContent = 'Ответ придёт Алисе сообщением в WhatsApp';
  if (tg || wa) $('#rsvpDemo').hidden = true;
  const names = guest ? guest.split(/\s+и\s+|,/).map(x => x.trim()).filter(Boolean) : [];
  const n = parseInt(params.get('n'), 10);
  if (n > 1) count = Math.min(6, n); else if (names.length > 1) count = Math.min(6, names.length);
  const many = count > 1;
  if (many) { form.querySelectorAll('[data-many]').forEach(el => { el.textContent = el.dataset.many; }); $('#nameL').textContent = 'Ваши имена'; }
  const sync = () => {
    withFld.hidden = count < 2 || names.length > 1;
    countEl.textContent = count;
    form.querySelector('[data-step="-1"]').disabled = count <= 1;
    form.querySelector('[data-step="1"]').disabled = count >= 6;
  };
  sync();
  form.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { count = Math.min(6, Math.max(1, count + +b.dataset.step)); sync(); }));
  form.querySelectorAll('input[name="go"]').forEach(r => r.addEventListener('change', () => { ifYes.classList.toggle('open', form.go.value === 'yes'); err.textContent = ''; }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#rsvpName').value.trim(), go = form.go.value;
    if (name.length < 2) { err.textContent = 'Напишите, пожалуйста, ваше имя'; $('#rsvpName').focus(); return; }
    if (!go) { err.textContent = 'Отметьте, придёте ли вы'; return; }
    err.textContent = '';
    const lines = ['Алиса, привет!', many ? `Это мы, ${name.replace(/^Семья/, 'семья')}.` : `Это ${name}.`];
    if (go === 'yes') {
      const mates = $('#rsvpWith').value.trim();
      if (count > 1) { lines.push(`Оформляем подписку на твой вечер: придём, нас будет ${count}.`); if (mates && !withFld.hidden) lines.push(`Со мной: ${mates}.`); }
      else lines.push('Оформляю подписку на твой вечер: приду!');
      const drinks = [...form.querySelectorAll('input[name="drink"]:checked')].map(c => c.value);
      if (drinks.length) lines.push(`Напитки: ${drinks.join(', ')}.`);
      const song = $('#rsvpSong').value.trim();
      if (song) lines.push(`Песня для танцпола: ${song}`);
    } else lines.push(many ? 'К сожалению, в этот раз не сможем. Поздравляем с 30-летием от всей души!' : 'К сожалению, в этот раз не смогу. Поздравляю с 30-летием от всей души!');
    const text = lines.join('\n');
    $('#rsvpThx').textContent = `Спасибо, ${many ? name : name.split(/\s+/)[0]}!`;
    $('#rsvpSub').textContent = go === 'yes' ? 'Ждём вас 13 марта в «Мокко»' : 'Жаль, что не получится. Пришлём вам фото с праздника';
    $('.stamp-ok').innerHTML = go === 'yes' ? 'подписка<br>оформлена' : 'ответ<br>получен';
    $('#rsvpMsg').textContent = text;
    if (tg) window.open(`https://t.me/${encodeURIComponent(tg)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    card.classList.add('flip');
    if (go === 'yes') setTimeout(() => sparkAt(card, 70, 9), 1200);
  });
  $('#rsvpEdit').addEventListener('click', () => card.classList.remove('flip'));
}
}
