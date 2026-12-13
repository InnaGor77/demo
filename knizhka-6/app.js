/* Соне 6 — книжка-раскладушка. Без библиотек. */
{
/* ---------- данные праздника: под заказ меняется только этот блок и картинка girl ---------- */
const KID = { name: 'Соня', title: 'Сонина сказка', banners: ['Соне 6!', 'Что будет?', 'Ждём тебя!'], parent: 'маме Сони, Ольге', gen: 'Сони', date: '15 мая' };

const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene = $('#scene'), leaf = $('#leaf'), card = $('#card'), banner = $('#banner');
const spreads = [...document.querySelectorAll('.sp')];
const popsOf = i => [...spreads[i].querySelectorAll('.pop')];
let cur = 0;

/* ---------- личное обращение: ?g=Миша ---------- */
const params = new URLSearchParams(location.search);
const guest = (params.get('г') || params.get('g') || '').trim().slice(0, 30);
$('#cvTitle').textContent = KID.title;
function setBanner(t) { $('#bnText').textContent = t; $('#bnLabel').textContent = t; }
setBanner(KID.banners[0]);
if (guest) {
  $('#hintTo').textContent = guest + ', тебе';
  $('#hi').textContent = guest + ', приходи на мой праздник!';
}

/* ---------- золотая пыльца и светлячки (canvas) ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let dust = [], flies = [], raf = 0;
function size() { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', size); size();
const cols = ['#E0B04F', '#f3d58a', '#D9826B', '#fff4d6', '#A7B89A'];
function burst(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, sp = 1.5 + Math.random() * 4.5;
    dust.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: .8 + Math.random() * 2, c: cols[i % cols.length], life: 0, max: 60 + Math.random() * 60 });
  }
  run();
}
function fireflies() {
  const b = $('#book').getBoundingClientRect();
  for (let i = 0; i < 14; i++) flies.push({ x: b.left + Math.random() * b.width, y: b.top + b.height * (.08 + Math.random() * .5),
    t: Math.random() * 100, sp: .4 + Math.random() * .6, ph: Math.random() * 6 });
  run();
}
function run() { if (!raf) raf = requestAnimationFrame(tick); }
function tick() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  dust = dust.filter(p => p.life < p.max);
  for (const p of dust) {
    p.life++; p.vx *= .97; p.vy = p.vy * .97 + .06; p.x += p.vx; p.y += p.vy;
    cx.globalAlpha = Math.min(1, (p.max - p.life) / 30); cx.fillStyle = p.c;
    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
  }
  const by = scrollY;
  for (const f of flies) {
    f.t += .012 * f.sp;
    const x = f.x + Math.sin(f.t * 1.3 + f.ph) * 26, y = f.y - by + Math.cos(f.t + f.ph) * 18;
    const g = .35 + .65 * Math.max(0, Math.sin(f.t * 3 + f.ph));
    const rg = cx.createRadialGradient(x, y, 0, x, y, 9);
    rg.addColorStop(0, `rgba(255,236,170,${.9 * g})`); rg.addColorStop(.3, `rgba(224,176,79,${.45 * g})`); rg.addColorStop(1, 'rgba(224,176,79,0)');
    cx.globalAlpha = 1; cx.fillStyle = rg; cx.beginPath(); cx.arc(x, y, 9, 0, 7); cx.fill();
  }
  cx.globalAlpha = 1;
  raf = (dust.length || flies.length) ? requestAnimationFrame(tick) : 0;
}

/* ---------- музыка: play() прямо по касанию (iPhone), без ожидания загрузки ---------- */
const audio = new Audio('music.mp3');
audio.loop = true; audio.preload = 'auto';
let started = false, noMusic = false;
const soundBtn = $('#sound');
audio.addEventListener('error', () => { noMusic = true; soundBtn.hidden = true; });
function startMusic() {
  if (started || noMusic) return;
  started = true;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  soundBtn.hidden = false;
  setTimeout(() => { if (!noMusic && (audio.paused || audio.currentTime === 0)) { soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); } }, 3500);
  audio.play().catch(() => { soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); });
}
soundBtn.addEventListener('click', () => {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (audio.paused || soundBtn.classList.contains('off')) { audio.play().catch(() => {}); soundBtn.classList.remove('off'); soundBtn.setAttribute('aria-label', 'Выключить музыку'); }
  else { audio.pause(); soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); }
});
document.addEventListener('visibilitychange', () => {
  if (!started || soundBtn.hidden || soundBtn.classList.contains('off')) return;
  if (document.hidden) audio.pause(); else audio.play().catch(() => {});
});

/* ---------- бумажные бабочки вылетают из книжки, одна садится на карточку ---------- */
function butterflies() {
  if (calm) return;
  const box = $('#flies'), b = $('#book').getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const x0 = b.left + b.width / 2, y0 = b.top + b.height * .52;
  const plan = [[-.2, -.15], [1.2, -.1], [-.25, .55], [1.25, .4], [.3, -.25], [.85, -.3]];
  plan.forEach(([ex, ey], i) => {
    const el = document.createElement('div'); el.className = 'bf';
    el.innerHTML = `<img src="img/bf${i % 4 + 1}.webp" alt="">`; box.appendChild(el);
    const sx = x0 + (Math.random() - .5) * 60, sy = y0 + (Math.random() - .5) * 30;
    const mx = (sx + ex * W) / 2 + (Math.random() - .5) * 160, my = Math.min(sy, ey * H) - 60 - Math.random() * 120;
    const last = i === 5;
    const end = last ? (() => { const c = card.getBoundingClientRect(); return [c.right - 31, c.top + 37 - (card.classList.contains('in') ? 0 : 40)]; })() : [ex * W, ey * H];
    const k = [
      { transform: `translate(${sx}px,${sy}px) scale(.3) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${sx}px,${sy - 30}px) scale(.8) rotate(${-20 + i * 8}deg)`, opacity: 1, offset: .12 },
      { transform: `translate(${mx}px,${my}px) scale(1) rotate(${(Math.random() - .5) * 50}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${end[0]}px,${end[1]}px) scale(${last ? .8 : 1.1}) rotate(${last ? 18 : 30}deg)`, opacity: last ? 1 : .9 }];
    const an = el.animate(k, { duration: 2600 + i * 250, delay: i * 140, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' });
    an.onfinish = () => {
      if (!last) { el.remove(); return; }
      /* севшая бабочка живёт на карточке и прокручивается вместе с ней */
      el.getAnimations().forEach(a => a.cancel());
      el.classList.add('rest'); el.style.cssText = 'position:absolute;left:auto;right:12px;top:18px;margin:0;width:38px;transform:rotate(18deg)';
      card.appendChild(el);
    };
  });
}

/* ---------- открыть книжку ---------- */
let opened = false;
/* закрытая книжка стоит посередине экрана */
const bookEl = $('#book');
function place() { if (opened) return; const r = bookEl.offsetTop, h = bookEl.offsetHeight; const y = Math.round(innerHeight * .54 - (r + h * .75)); bookEl.style.setProperty('--closeY', y + 'px'); const hint = $('#hint'); hint.style.top = Math.max(16, r + h * .5 + y - hint.offsetHeight - 26) + 'px'; }
addEventListener('resize', place); place();
leaf.classList.add('peek');
spreads[0].classList.add('f');
function rise(i, d0) {
  popsOf(i).forEach((p, k) => setTimeout(() => {
    p.classList.add('up');
    if (!calm) { const r = p.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom - 10, 22); }
  }, (d0 + k * 220) * (calm ? 0 : 1)));
}
function open() {
  if (opened) return;
  opened = true;
  startMusic();
  leaf.classList.remove('peek');
  scene.classList.add('open');
  leaf.removeAttribute('role'); leaf.removeAttribute('tabindex'); leaf.removeAttribute('aria-label');
  const T = calm ? 0 : 1;
  /* когда обложка проходит вертикаль, она уходит под слои */
  setTimeout(() => { leaf.classList.add('under'); spreads[0].classList.add('live'); }, 640 * T);
  rise(0, 760);
  setTimeout(() => { spreads[0].classList.add('t'); leaf.classList.add('gone'); }, 1300 * T);
  setTimeout(() => { banner.classList.add('down'); }, 1500 * T);
  setTimeout(() => { banner.classList.remove('down'); banner.classList.add('done'); }, 3150 * T);
  setTimeout(() => { card.classList.add('in'); if (!calm) fireflies(); }, 1750 * T);
  setTimeout(() => $('#flip').classList.add('ready'), 3000 * T);
  setTimeout(butterflies, 1150 * T);
}
leaf.addEventListener('click', open);
leaf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });

/* ---------- объём: палец или мышь двигают слои с разной глубиной ---------- */
let tx = 0, ty = 0, cxp = 0, cyp = 0, lastMove = 0, prraf = 0;
function setTarget(nx, ny) { tx = Math.max(-1, Math.min(1, nx)); ty = Math.max(-1, Math.min(1, ny)); lastMove = performance.now(); if (!prraf) prraf = requestAnimationFrame(para); }
function para(now) {
  /* без касания слои еле заметно покачиваются сами */
  if (now - lastMove > 2500) { tx = Math.sin(now / 1900) * .35; ty = Math.cos(now / 2600) * .15; }
  cxp += (tx - cxp) * .08; cyp += (ty - cyp) * .08;
  for (const p of [...popsOf(cur), banner]) {
    const d = +p.dataset.d;
    p.style.setProperty('--px', (cxp * d).toFixed(2) + 'px');
    if (p !== banner) p.style.setProperty('--py', (cyp * d * .25).toFixed(2) + 'px');
  }
  banner.style.setProperty('--rot', (cxp * -1.6).toFixed(2) + 'deg');
  prraf = requestAnimationFrame(para);
}
if (!calm) {
  const book = $('#book');
  const onMove = (x, y) => { const r = book.getBoundingClientRect(); setTarget((x - r.left - r.width / 2) / (r.width / 2), (y - r.top - r.height / 2) / (r.height / 2)); };
  addEventListener('pointermove', e => { if (opened) onMove(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', e => { if (opened && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  /* Android: наклон телефона (на iPhone нужен запрос разрешения, не спрашиваем) */
  addEventListener('deviceorientation', e => { if (opened && e.gamma != null && typeof DeviceOrientationEvent.requestPermission !== 'function') setTarget(e.gamma / 25, (e.beta - 50) / 40); });
  prraf = requestAnimationFrame(para);
}

/* ---------- листание разворотов ---------- */
const turn = $('#turn'), tf = turn.querySelector('.tf'), tb = turn.querySelector('.tb');
const bgOf = (i, part) => spreads[i].querySelector('.' + part).style.backgroundImage;
let busy = false;
function showPane(i) {
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', +p.dataset.p === i));
  document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  $('#flip').textContent = i === spreads.length - 1 ? '↺ Сначала' : 'Листай →';
}
function go(to) {
  if (busy || !opened || to === cur || to < 0 || to >= spreads.length) return;
  busy = true;
  const from = cur, fwd = to > from, T = calm ? 0 : 1, D = 950 * T;
  /* слои ложатся обратно в книжку */
  popsOf(from).forEach(p => p.classList.remove('up'));
  $('#flip').classList.remove('ready');
  banner.classList.remove('done'); banner.style.opacity = '0';
  const fold = 420 * T;
  setTimeout(() => {
    spreads[from].classList.remove('live');
    if (fwd) {
      /* нижняя страница поднимается вверх: лицо = старая поляна, изнанка = новое небо */
      tf.style.backgroundImage = bgOf(from, 'floor'); tb.style.backgroundImage = bgOf(to, 'top');
      spreads[from].classList.remove('f'); spreads[to].classList.add('f');
      turn.className = 'turn on'; void turn.offsetWidth;
      turn.classList.add('anim', 'a');
      setTimeout(() => turn.classList.add('mid'), D / 2);
      setTimeout(() => { spreads[to].classList.add('t'); spreads[from].classList.remove('t'); turn.className = 'turn'; done(); }, D + 30);
    } else {
      /* верхняя страница опускается: изнанка = старое небо, лицо = прежняя поляна */
      tf.style.backgroundImage = bgOf(to, 'floor'); tb.style.backgroundImage = bgOf(from, 'top');
      spreads[from].classList.remove('t'); spreads[to].classList.add('t');
      turn.className = 'turn on a mid'; void turn.offsetWidth;
      turn.classList.add('anim'); turn.classList.remove('a');
      setTimeout(() => turn.classList.remove('mid'), D / 2);
      setTimeout(() => { spreads[to].classList.add('f'); spreads[from].classList.remove('f'); turn.className = 'turn'; done(); }, D + 30);
    }
  }, fold);
  function done() {
    cur = to;
    spreads[to].classList.add('live');
    rise(to, 60);
    setBanner(KID.banners[to]);
    banner.style.opacity = ''; banner.classList.add('down');
    setTimeout(() => { banner.classList.remove('down'); banner.classList.add('done'); }, 1650 * T);
    showPane(to);
    setTimeout(() => $('#flip').classList.add('ready'), 900 * T);
    setTimeout(() => { busy = false; }, 500 * T);
  }
}
$('#flip').addEventListener('click', () => go(cur === spreads.length - 1 ? 0 : cur + 1));
showPane(0);
/* свайп по книжке влево/вправо тоже листает */
let sx0 = 0, sy0 = 0;
$('#book').addEventListener('touchstart', e => { sx0 = e.touches[0].clientX; sy0 = e.touches[0].clientY; }, { passive: true });
$('#book').addEventListener('touchend', e => {
  const t = e.changedTouches[0], dx = t.clientX - sx0, dy = t.clientY - sy0;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(cur + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ---------- секреты по касанию ---------- */
const found = new Set();
function star(key) {
  if (found.has(key)) return;
  found.add(key);
  document.querySelectorAll('#stars i').forEach((s, k) => s.classList.toggle('on', k < found.size));
  if (found.size === 3) {
    setTimeout(() => { if (!calm) { const b = $('#book').getBoundingClientRect(); for (let k = 0; k < 5; k++) setTimeout(() => burst(b.left + Math.random() * b.width, b.top + Math.random() * b.height * .6, 40), k * 160); } say('Ура! Все 3 секрета найдены. Ждём тебя на празднике!'); }, 500);
  }
}
const at = (el, n) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n); };
document.querySelectorAll('.secret').forEach(el => el.addEventListener('click', () => {
  const k = el.dataset.s;
  if (k === 'balloon') {
    if (el.dataset.busy) return; el.dataset.busy = 1;
    const H = innerHeight;
    const fly = el.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '-14px -' + (H * .35) + 'px', rotate: '-6deg', offset: .45 }, { translate: '10px -' + (H * .8) + 'px', rotate: '5deg' }],
      { duration: calm ? 10 : 2300, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'forwards' });
    fly.onfinish = () => {
      const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, Math.max(30, r.top + 30), 70);
      el.style.opacity = '0'; fly.cancel();
      setTimeout(() => { el.style.transition = 'opacity .8s'; el.style.opacity = ''; setTimeout(() => { el.style.transition = ''; delete el.dataset.busy; }, 900); }, 2600);
    };
    star('balloon');
  } else if (k === 'cat') {
    el.classList.add('found'); at(el, 26); star('cat');
    setTimeout(() => el.classList.remove('found'), 4200);
  } else if (k === 'hog') {
    if (el.dataset.busy) return; el.dataset.busy = 1;
    el.animate([{ translate: '0 0' }, { translate: '0 58%', offset: .25 }, { translate: '0 58%', offset: .75 }, { translate: '0 0' }],
      { duration: calm ? 10 : 2600, easing: 'ease-in-out' }).onfinish = () => delete el.dataset.busy;
    star('hog');
  } else if (k === 'cake') {
    const on = el.classList.toggle('on');
    const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .12, on ? 50 : 24);
    if (on) say('Свечи горят! Загадай желание и коснись ещё раз, чтобы задуть');
  } else if (k === 'magic') {
    el.animate([{ translate: '0 0' }, { translate: '0 -10%' }, { translate: '0 0' }], { duration: 500, easing: 'ease-out' });
    const r = el.getBoundingClientRect(); burst(r.left + r.width * .8, r.top + r.height * .35, 50);
  } else if (k === 'cafe') {
    el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow'); at(el, 30);
  }
}));

/* ---------- ответ маме: Telegram или WhatsApp, сайт ничего не хранит ---------- */
const rs = $('#rsvp'), tg = rs.dataset.tg, wa = rs.dataset.wa;
const toast = $('#toast'); let tt = 0;
function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); }
document.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
  const yes = b.dataset.a === 'yes';
  const who = guest || 'Гость';
  const text = yes ? `${who}: приду на день рождения ${KID.gen} ${KID.date}!` : `${who}: к сожалению, не смогу прийти ${KID.date}. Поздравляю!`;
  document.querySelectorAll('[data-a]').forEach(x => x.classList.remove('sent'));
  b.classList.add('sent');
  if (yes && !calm) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 40); }
  if (tg) window.open(`https://t.me/${encodeURIComponent(tg)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  else if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  else say(yes ? `Ура! В настоящем приглашении ответ сразу придёт ${KID.parent} в Telegram` : `Жаль! В настоящем приглашении ответ придёт ${KID.parent}`);
}));
}
