/* Лев & Алиса — приглашение «изумруд и золото». Без библиотек. */
{
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- личное обращение: ?g=Ольга, пара ?g=Ольга и Сергей, семья ?g=Семья Ивановых&n=4 ---------- */
const params = new URLSearchParams(location.search);
const guest = (params.get('г') || params.get('g') || '').trim().slice(0, 40);
if (guest) {
  // «Дорогая Ольга», «Дорогой Илья», «Дорогие Ольга и Сергей», «Дорогая семья Ивановых»; Саша, Женя — без рода
  const first = guest.split(/\s+/)[0].toLowerCase();
  const male = /^(илья|никита|миша|лёша|леша|дима|паша|гоша|кузьма|фома|савва|лука|ваня|петя|коля|толя|федя|вова|гриша|боря|сеня|тёма|тема|яша|костя|стёпа|степа|лёва|лева|серёжа|сережа|алёша|алеша|юра|игорёша|данила|гена|митя|вася|рома|тёма)$/;
  const both = /^(саша|женя|валя|слава|шура|ника)$/;
  let greet;
  if (/^семья\s/i.test(guest)) greet = 'Дорогая ' + guest.replace(/^С/, 'с');
  else if (/\sи\s|,/.test(guest)) greet = 'Дорогие ' + guest;
  else if (both.test(first)) greet = guest;
  else greet = (male.test(first) || !/[ая]$/.test(first) ? 'Дорогой ' : 'Дорогая ') + guest;
  // на створках имя не пишем (решение Инны 18.12.2026), только «коснитесь камеи»
  $('#heroPre').textContent = both.test(first) && !/\s/.test(guest) ? guest + ', ждём вас!' : greet + '!';
  $('#greetTitle').textContent = greet;
}

/* ---------- блёстки ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], raf = 0;
const cols = ['#e3c98e', '#b8955a', '#fff3cf', '#d9b873', '#8a6a35', '#f6ecd2', '#2f7a5c'];
function size() { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', size); size();
function spark(x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * spread;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, r: .8 + Math.random() * 2.2, c: cols[i % cols.length],
      rot: Math.random() * 6, vr: (Math.random() - .5) * .4, star: Math.random() < .25, life: 0, max: 90 + Math.random() * 80, tw: Math.random() * 6 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function burst() {
  const W = innerWidth, H = innerHeight, n = Math.min(560, Math.round(W * H / 1900));
  for (let i = 0; i < n; i++) {
    const side = Math.random() < .5 ? -1 : 1, sp = 3 + Math.random() * 13, a = (Math.random() - .5) * Math.PI * 1.1;
    parts.push({ x: W / 2 + (Math.random() - .5) * 16, y: H * (.1 + Math.random() * .8),
      vx: Math.cos(a) * sp * side, vy: Math.sin(a) * sp - 3, r: .8 + Math.random() * 2.4,
      c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
      star: Math.random() < .2, life: 0, max: 150 + Math.random() * 120, tw: Math.random() * 6 });
  }
  for (let i = 0; i < 110; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * .6,
    vx: (Math.random() - .5) * .6, vy: .5 + Math.random() * 1.1, r: .7 + Math.random() * 1.6,
    c: cols[i % cols.length], rot: 0, vr: .05, star: Math.random() < .25, life: -70 - Math.random() * 100, max: 360, tw: Math.random() * 6 });
  if (!raf) raf = requestAnimationFrame(tick);
}
function star(x, y, r) { cx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .35 : r * 1.9, a = i * Math.PI / 4; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.fill(); }
function tick() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life < p.max);
  for (const p of parts) {
    p.life++; if (p.life < 0) continue;
    p.vx *= .975; p.vy = p.vy * .975 + .12; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    const fade = Math.min(1, (p.max - p.life) / 50), tw = .5 + .5 * Math.sin(p.life * .35 + p.tw);
    cx.globalAlpha = fade * tw; cx.fillStyle = p.c;
    if (p.star) star(p.x, p.y, p.r);
    else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); cx.restore(); }
  }
  cx.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(tick) : 0;
}
const sparkAt = (el, n = 30, spread = 6) => { if (calm) return; const r = el.getBoundingClientRect(); spark(r.left + r.width / 2, r.top + r.height / 2, n, spread); };

/* ---------- музыка (music.mp3, включается открытием конверта) ---------- */
const audio = new Audio('music.mp3');
audio.loop = true; audio.preload = 'auto';
let audioOk = false;
audio.addEventListener('canplay', () => { audioOk = true; }, { once: true });
const soundBtn = $('#sound');
function startMusic() {
  if (!audioOk) return;
  soundBtn.hidden = false; audio.volume = 0;
  audio.play().then(() => { let v = 0; const t = setInterval(() => { v = Math.min(.55, v + .02); audio.volume = v; if (v >= .55) clearInterval(t); }, 100); })
    .catch(() => soundBtn.classList.add('off'));
}
soundBtn.addEventListener('click', () => {
  if (audio.paused) { audio.play().catch(() => {}); soundBtn.classList.remove('off'); soundBtn.setAttribute('aria-label', 'Выключить музыку'); }
  else { audio.pause(); soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); }
});
document.addEventListener('visibilitychange', () => {
  if (!audioOk || soundBtn.hidden || soundBtn.classList.contains('off')) return;
  if (document.hidden) audio.pause(); else audio.play().catch(() => {});
});

/* ---------- открыть / закрыть конверт ---------- */
const env = $('#env'), page = $('#page');
let timers = [];
function open() {
  if (env.classList.contains('crack-on')) return;
  env.classList.add('crack-on');
  startMusic();
  const T = calm ? [0, 0, 300] : [650, 1150, 1450];
  timers.push(setTimeout(() => { env.classList.add('split'); sparkAt($('#seal'), 40, 5); }, T[0]));
  timers.push(setTimeout(() => env.classList.add('go'), T[1]));
  timers.push(setTimeout(() => { page.classList.add('open'); if (!calm) burst(); }, T[2]));
  timers.push(setTimeout(() => { env.classList.add('gone'); document.body.classList.remove('locked'); }, T[2] + 1700));
}
function close() {
  timers.forEach(clearTimeout); timers = [];
  scrollTo(0, 0); parts = [];
  page.classList.remove('open'); env.classList.remove('gone', 'go', 'split', 'crack-on');
  document.body.classList.add('locked');
}
$('#seal').addEventListener('click', open);
env.addEventListener('click', e => { if (e.target.closest('.door')) open(); });
$('#again').addEventListener('click', close);

/* ---------- календарь октября 2027 (1 октября — пятница), 16-е в камее ---------- */
{
  let h = '<span></span>'.repeat(4);
  for (let d = 1; d <= 31; d++) {
    const wd = (d + 3) % 7; // 0 = пн
    if (d === 16) h += '<span class="day"><img src="img/cameo-blank.webp?v=1" alt=""><i>16</i></span>';
    else h += `<span${wd > 4 ? ' class="we"' : ''}>${d}</span>`;
  }
  $('#calGrid').innerHTML = h;
}

/* ---------- обратный отсчёт ---------- */
const WEDDING = new Date('2027-10-16T15:00:00+03:00');
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const words = { d: ['день', 'дня', 'дней'], h: ['час', 'часа', 'часов'], m: ['минута', 'минуты', 'минут'], s: ['секунда', 'секунды', 'секунд'] };
function tickCountdown() {
  const left = Math.max(0, WEDDING - Date.now());
  const v = { d: Math.floor(left / 864e5), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1e3) % 60 };
  for (const k in v) {
    $(`#countdown [data-k="${k}"]`).textContent = k === 'd' ? v[k] : String(v[k]).padStart(2, '0');
    $(`#countdown [data-l="${k}"]`).textContent = plural(v[k], ...words[k]);
  }
}
tickCountdown(); setInterval(tickCountdown, 1000);

$('#addCal').addEventListener('click', () => {
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding//ru', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:lev-alisa-20271016@invite',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:20271016T120000Z', 'DTEND:20271016T200000Z',
    'SUMMARY:Свадьба Льва и Алисы',
    'LOCATION:Оранжерея усадьбы «Ольховка»\\, Ленинградская область\\, деревня Ольховка\\, Садовая улица\\, 1',
    'DESCRIPTION:Сбор гостей в 15:00\\, церемония в 15:30. Дресс-код: изумруд\\, чёрный\\, шампань\\, жемчуг. Ждём вас!',
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Завтра свадьба Льва и Алисы', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'svadba-lev-alisa.ics' });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

/* ---------- появление при прокрутке, свечи, проявление фото, печать ---------- */
const show = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  show.unobserve(e.target);
}), { threshold: .18 });
document.querySelectorAll('.rv, .moment').forEach(el => show.observe(el));

/* Программа: стебель плюща растёт вниз вместе с прокруткой, пункты загораются, когда он до них дорос */
(() => {
  const wrap = $('#planWrap'), vine = $('#vine');
  if (!wrap || !vine) return;
  const items = [...wrap.querySelectorAll('#plan li')];
  let ticking = false;
  const grow = () => {
    ticking = false;
    const r = wrap.getBoundingClientRect(), mark = innerHeight * 0.62;
    const p = Math.max(0, Math.min(1, (mark - r.top) / r.height));
    vine.style.setProperty('--p', (calm ? 1 : p).toFixed(4));
    const tip = r.top + r.height * (calm ? 1 : p);
    items.forEach(li => li.classList.toggle('lit', li.getBoundingClientRect().top + 30 < tip));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(grow); } }, { passive: true });
  addEventListener('resize', grow);
  grow();
})();

const finSeal = $('#finaleSeal');
const stamp = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  finSeal.classList.add('stamp');
  setTimeout(() => sparkAt(finSeal, 40, 7), 480);
  stamp.disconnect();
}), { threshold: .9 });
stamp.observe(finSeal);

/* ---------- дресс-код: печать называет цвет ---------- */
const swInfo = $('#swInfo');
document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.sw').forEach(o => o.classList.toggle('on', o === b));
  swInfo.innerHTML = '';
  const t = document.createElement('b'); t.textContent = b.dataset.name;
  const s = document.createElement('span'); s.textContent = b.dataset.tip;
  swInfo.append(t, s);
  if (!b.classList.contains('bride')) sparkAt(b.querySelector('img'), 14, 4);
}));

/* ---------- анкета: сообщение паре, сайт ничего не хранит ---------- */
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
    const lines = ['Лев и Алиса, здравствуйте!', many ? `Это мы, ${name.replace(/^Семья/, 'семья')}.` : `Это ${name}.`];
    if (go === 'yes') {
      const mates = $('#rsvpWith').value.trim();
      if (count > 1) { lines.push(`С радостью ${many ? 'придём' : 'приду'}, нас будет ${count}.`); if (mates && !withFld.hidden) lines.push(`Со мной: ${mates}.`); }
      else lines.push('С радостью приду.');
      const drinks = [...form.querySelectorAll('input[name="drink"]:checked')].map(c => c.value);
      if (drinks.length) lines.push(`Напитки: ${drinks.join(', ')}.`);
      const note = form.note.value.trim();
      if (note) lines.push(`Пожелания: ${note}`);
    } else lines.push(many ? 'К сожалению, не сможем прийти. Поздравляем вас от всей души!' : 'К сожалению, не смогу прийти. Поздравляю вас от всей души!');
    const text = lines.join('\n');
    $('#rsvpThx').textContent = `Спасибо, ${many ? name : name.split(/\s+/)[0]}!`;
    $('#rsvpSub').textContent = go === 'yes' ? 'Ждём вас 16 октября в «Ольховке»' : 'Жаль, что не получится. Будем вспоминать вас в этот вечер';
    $('#rsvpMsg').textContent = text;
    if (tg) window.open(`https://t.me/${encodeURIComponent(tg)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    card.classList.add('flip');
    if (go === 'yes') setTimeout(() => sparkAt(card, 70, 9), 700);
  });
  $('#rsvpEdit').addEventListener('click', () => card.classList.remove('flip'));
}
}
