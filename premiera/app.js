/* Кира · «Премьера года». Без библиотек. */
{
const $ = s => document.querySelector(s);
/* после обновления браузер возвращал прокрутку в середину: всегда начинаем сверху, с постера */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- гость: ?g=Соня, пара ?g=Оля и Сергей, своя номинация &nom=Королева танцпола ---------- */
const params = new URLSearchParams(location.search);
const guest = ((params.get('г') || params.get('g') || '').trim() || 'Ксения и Артём').slice(0, 40);
const pair = /\s+и\s+|,/.test(guest);
const nom = (params.get('nom') || '').trim().slice(0, 40) || (pair ? 'Лучший дуэт года' : 'Гость года');
$('#wNom').textContent = '«' + nom.replace(/^«|»$/g, '') + '»';
$('#wAnd').textContent = pair ? 'И победителями становятся…' : 'И победителем становится…';
$('#wName').textContent = guest;
$('#dear').textContent = (pair ? 'Дорогие ' : 'Дорогой гость, ') + guest + '!';
if (!pair) $('#dear').textContent = guest + ', привет!';
$('#cYou').textContent = guest;

/* ---------- золотые конфетти и искры ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], raf = 0;
const cols = ['#e8cb86', '#c9a35b', '#fff1c9', '#a8843c', '#f2e4c8', '#8e1018'];
function size() { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', size); size();
function spark(x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * spread;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, w: 2 + Math.random() * 4, h: 1 + Math.random() * 2, c: cols[i % cols.length],
      rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 0, max: 80 + Math.random() * 80 });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function rain() {
  const W = innerWidth, H = innerHeight, n = Math.min(240, Math.round(W * H / 3400));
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

/* ---------- музыка: включается касанием конверта ---------- */
const audio = new Audio('music.mp3?v=2');
audio.loop = true; audio.preload = 'auto';
let started = false;
const soundBtn = $('#sound');
function startMusic() {
  if (started) return;
  started = true;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  soundBtn.hidden = false; audio.volume = 0;
  setTimeout(() => { if (audio.paused || audio.currentTime === 0) { soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); } }, 3500);
  audio.play().then(() => { let v = 0; const t = setInterval(() => { v = Math.min(.55, v + .02); audio.volume = v; if (v >= .55) clearInterval(t); }, 100); })
    .catch(() => soundBtn.classList.add('off'));
}
soundBtn.addEventListener('click', () => {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (audio.paused || soundBtn.classList.contains('off')) { audio.volume = .55; audio.play().catch(() => {}); soundBtn.classList.remove('off'); soundBtn.setAttribute('aria-label', 'Выключить музыку'); }
  else { audio.pause(); soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); }
});
document.addEventListener('visibilitychange', () => {
  if (!started || soundBtn.classList.contains('off')) return;
  if (document.hidden) audio.pause(); else audio.play().catch(() => {});
});

/* ---------- вход: конверт → карточка → занавес ---------- */
const stage = $('#stage'), env = $('#env'), page = $('#page'), flash = $('#flash');
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function openEnv() {
  if (env.classList.contains('flip')) return;
  startMusic();
  stage.classList.add('opened');
  env.classList.add('flip');
  env.setAttribute('aria-label', 'Номинация: ' + nom + '. ' + guest);
  later(() => sparkAt(env, 50, 7), 700);
  later(() => sparkAt($('#wName'), 70, 8), calm ? 0 : 3300);
  later(() => { stage.classList.add('ready'); $('#go').focus({ preventScroll: true }); }, calm ? 0 : 4200);
}
function enter() {
  if (stage.classList.contains('part')) return;
  stage.classList.add('part');
  scrollTo(0, 0);
  if (!calm) { flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); }
  later(() => { page.classList.add('open'); }, 500);
  later(() => { if (!calm) rain(); }, 1100);
  later(() => { stage.classList.add('gone'); document.body.classList.remove('locked'); }, calm ? 0 : 2300);
}
env.addEventListener('click', openEnv);
env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnv(); } });
$('#go').addEventListener('click', enter);
$('#toStart').addEventListener('click', () => {
  timers.forEach(clearTimeout); timers = []; parts = [];
  scrollTo(0, 0);
  page.classList.remove('open');
  stage.className = 'stage'; env.classList.remove('flip');
  document.body.classList.add('locked');
});

/* ---------- трейлер ---------- */
{
  const screen = $('#screen'), leader = $('#leader'), num = $('#leadNum'), sweep = $('#sweep'), sub = $('#sub'), tcard = $('#tcard'), play = $('#play');
  const shots = [...screen.querySelectorAll('.shot')];
  const SCRIPT = [
    [0, 'Этой зимой…'], [0, 'одна девушка соберёт всех, кого любит'],
    [1, 'пройдёт по красной дорожке'], [1, 'и вручит премию самым близким'],
    [2, 'а потом устроит вечер,'], [2, 'который никто не забудет']
  ];
  let run = 0, t = [];
  const at = (fn, ms) => t.push(setTimeout(fn, ms));
  function setSweep(p) { // p от 0 до 1: закрашенный сектор отсчёта
    const a = p * Math.PI * 2, x = 50 + 38 * Math.sin(a), y = 50 - 38 * Math.cos(a);
    sweep.setAttribute('d', p >= 1 ? 'M50 50 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0' : `M50 50 L50 12 A38 38 0 ${p > .5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`);
  }
  function start() {
    t.forEach(clearTimeout); t = []; run++;
    const id = run;
    play.classList.add('hide');
    tcard.classList.remove('on'); shots.forEach(s => s.classList.remove('on')); sub.classList.remove('on');
    if (calm) { shots[1].classList.add('on'); tcard.classList.add('on'); play.classList.remove('hide'); return; }
    leader.classList.add('on');
    let n = 3;
    const count = () => {
      if (id !== run) return;
      num.textContent = n;
      const t0 = performance.now();
      const step = now => { if (id !== run) return; const p = Math.min(1, (now - t0) / 800); setSweep(p); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      if (--n > 0) at(count, 850);
      else at(roll, 850);
    };
    count();
    function roll() {
      leader.classList.remove('on');
      let ms = 0;
      SCRIPT.forEach(([s, text], i) => {
        at(() => {
          shots.forEach((el, k) => el.classList.toggle('on', k === s));
          sub.classList.remove('on');
          at(() => { sub.textContent = text; sub.classList.add('on'); }, 260);
        }, ms);
        ms += 2300;
      });
      at(() => { sub.classList.remove('on'); tcard.classList.add('on'); sparkAt(screen, 40, 6); }, ms);
      at(() => { play.classList.remove('hide'); }, ms + 2600);
    }
  }
  play.addEventListener('click', start);
  // сам запускается один раз, когда экран полностью в кадре
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); setTimeout(start, 400); } }), { threshold: .85 });
  io.observe(screen);
}

/* ---------- отсчёт и календарь ---------- */
const PARTY = new Date('2027-02-27T19:00:00+03:00');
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
    'UID:kira-premiere-20270227@invite',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:20270227T160000Z', 'DTEND:20270227T220000Z',
    'SUMMARY:Премьера года: день рождения Киры',
    'LOCATION:Киноклуб «Софит»\\, Москва\\, Пятницкая улица\\, 40',
    'DESCRIPTION:Сбор гостей в 19:00. Дресс-код: red carpet.',
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Завтра премьера у Киры', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'kira-premiere.ics' });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

/* ---------- номинации: бюллетень ---------- */
const NOMS = [
  ['Лучший дуэт', 'пара, на которую хочется смотреть'],
  ['Душа компании', 'с кем не бывает скучно'],
  ['Главный по танцполу', 'первым выходит, последним уходит'],
  ['Самый громкий смех', 'слышно из соседнего зала'],
  ['Опоздание года', 'приходит эффектно, но позже всех'],
  ['Лучший тост', 'после него все плачут или смеются'],
  ['Звезда фотозоны', 'ни одного неудачного кадра']
];
const CAST = ['Ксения и Артём', 'Соня', 'Дима', 'Лена и Макс', 'Вика', 'Гоша', 'Настя'];
const votes = {};
{
  const box = $('#ballot');
  box.innerHTML = NOMS.map(([t, d], i) => `
    <div class="nm rv" data-i="${i}">
      <button class="nm-h" type="button" aria-expanded="false" aria-controls="nmb${i}">
        <span class="nm-i">${i + 1}</span>
        <span class="nm-t"><b>${t}</b><span data-def="${d}">${d}</span></span>
        <span class="nm-a" aria-hidden="true"></span>
      </button>
      <div class="nm-b" id="nmb${i}"><div><div class="nm-c" role="group" aria-label="Номинанты: ${t}">
        ${CAST.map(c => `<button type="button" aria-pressed="false">${c}</button>`).join('')}
      </div></div></div>
    </div>`).join('');
  box.addEventListener('click', e => {
    const nm = e.target.closest('.nm'); if (!nm) return;
    const i = +nm.dataset.i;
    if (e.target.closest('.nm-h')) {
      const open = !nm.classList.contains('open');
      box.querySelectorAll('.nm.open').forEach(o => { o.classList.remove('open'); o.querySelector('.nm-h').setAttribute('aria-expanded', 'false'); });
      nm.classList.toggle('open', open); nm.querySelector('.nm-h').setAttribute('aria-expanded', open);
      return;
    }
    const b = e.target.closest('.nm-c button'); if (!b) return;
    nm.querySelectorAll('.nm-c button').forEach(x => x.setAttribute('aria-pressed', x === b));
    votes[i] = b.textContent;
    nm.classList.add('done');
    nm.querySelector('.nm-i').textContent = '★';
    const s = nm.querySelector('.nm-t span'); s.textContent = 'ваш голос: ' + b.textContent;
    const n = Object.keys(votes).length;
    $('#bCount').textContent = n === NOMS.length ? 'бюллетень заполнен, спасибо!' : `в бюллетене ${n} из ${NOMS.length}`;
    $('#votesNote').textContent = `Ваши голоса (${n}) добавятся к ответу`;
    sparkAt(nm.querySelector('.nm-i'), 18, 4);
    setTimeout(() => { nm.classList.remove('open'); nm.querySelector('.nm-h').setAttribute('aria-expanded', 'false'); }, 450);
  });
}

/* ---------- появление при прокрутке ---------- */
const show = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  show.unobserve(e.target);
}), { threshold: .15 });
document.querySelectorAll('.rv').forEach(el => show.observe(el));
const credits = $('#credits');
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { credits.classList.add('run'); o.disconnect(); } }), { threshold: .4 }).observe(credits);

/* ---------- аккредитация: сообщение Кире, сайт ничего не хранит ---------- */
{
  const sec = $('#rsvp'), form = $('#rsvpForm');
  const tg = (sec.dataset.tg || '').replace(/^@/, '').trim();
  const wa = (sec.dataset.wa || '').replace(/\D/g, '');
  const card = $('#rsvpCard'), ifYes = $('#ifYes'), err = $('#rsvpErr'), countEl = $('#rsvpCount');
  const realGuest = (params.get('г') || params.get('g') || '').trim();
  let count = pair ? 2 : 1;
  if (realGuest) $('#rsvpName').value = realGuest.slice(0, 60);
  if (!tg && wa) $('#rsvpVia').textContent = 'Ответ придёт Кире сообщением в WhatsApp';
  if (tg || wa) $('#rsvpDemo').hidden = true;
  const n = parseInt(params.get('n'), 10);
  if (n > 1) count = Math.min(6, n);
  const sync = () => {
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
    if (!go) { err.textContent = 'Отметьте, будете ли вы на премьере'; return; }
    err.textContent = '';
    const many = count > 1 || /\s+и\s+|,/.test(name);
    const lines = ['Кира, привет!', many ? `Это мы, ${name}.` : `Это ${name}.`];
    if (go === 'yes') {
      lines.push(count > 1 ? `Будем на премьере, нас ${count}.` : 'Буду на премьере!');
      const drinks = [...form.querySelectorAll('input[name="drink"]:checked')].map(c => c.value);
      if (drinks.length) lines.push(`Пьём: ${drinks.join(', ')}.`);
      const song = $('#rsvpSong').value.trim();
      if (song) lines.push(`Саундтрек: ${song}`);
    } else lines.push(many ? 'В этот раз не получится, но поздравляем от всей души!' : 'В этот раз не получится, но поздравляю от всей души!');
    const vk = Object.keys(votes);
    if (vk.length) { lines.push('', 'Мои голоса за «Золотую плёнку»:'); vk.sort((a, b) => a - b).forEach(i => lines.push(`${NOMS[i][0]} — ${votes[i]}`)); }
    const text = lines.join('\n');
    $('#bdName').textContent = name;
    $('#bdK').textContent = go === 'yes' ? 'press · vip' : 'зритель онлайн';
    $('#rsvpThx').textContent = go === 'yes' ? 'Аккредитация получена' : 'Ответ получен';
    $('#rsvpSub').textContent = go === 'yes' ? 'Ждём вас 27 февраля на красной дорожке' : 'Жаль! Пришлём вам кадры с премьеры';
    if (tg) window.open(`https://t.me/${encodeURIComponent(tg)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    card.classList.add('flip');
    if (go === 'yes') setTimeout(() => sparkAt(card, 70, 9), 1100);
  });
  $('#rsvpEdit').addEventListener('click', () => card.classList.remove('flip'));
}
}
