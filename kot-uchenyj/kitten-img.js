/* Кот Учёный — котик из нарисованных GPT частей (гуашь), собранный и оживлённый кодом.
   Тот же интерфейс, что у kitten.js:
   mountKitten(el) -> api {el, lookAt(x,y), lookHome(), pose(name), say(text, ms)}
   Позы: wave (подпрыгнул и качнул головой), point (наклон головы), happy, think, read, party.
   Лапы и туловище нарисованы целиком и не двигаются: шевелятся голова, глаза, хвост. Части лежат в img/kot/. */
(function () {
  // Сцена в пикселях исходной картинки kot-b.png (части совмещены с ней по шаблону)
  const W = 690, H = 1215;
  const box = (x, y, w, h) =>
    `left:${(x / W) * 100}%;top:${(y / H) * 100}%;width:${(w / W) * 100}%;height:${(h / H) * 100}%`;
  const DIR = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || '';
  const src = (n) => DIR + 'img/kot/' + n + '.webp';

  const markup = `
<div class="ki-stage">
  <div class="ki-all">
    <img class="ki-tail" src="${src('tail')}" alt="" draggable="false" style="${box(489, 475, 180, 398)}">
    <div class="ki-bodywrap" style="${box(17, 510, 652, 698)}">
      <img class="ki-body" src="${src('body')}" alt="" draggable="false">
    </div>
    <div class="ki-head" style="${box(78, 74, 527, 463)}">
      <img class="ki-face"   src="${src('head')}"        alt="" draggable="false" style="width:${(521 / 527) * 100}%">
      <img class="ki-closed" src="${src('head-closed')}" alt="" draggable="false" style="left:${(-2.2 / 527) * 100}%;top:${(1.1 / 463) * 100}%">
      <svg class="ki-hat" viewBox="0 0 60 70" aria-hidden="true">
        <path d="M30 2 L54 64 Q30 72 6 64 Z" fill="#3FA7A0" stroke="#1E2F52" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M18 34 L42 34 M13 48 L47 48" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>
        <circle cx="30" cy="4" r="6.5" fill="#F2667A" stroke="#1E2F52" stroke-width="2.5"/>
      </svg>
    </div>
  </div>
</div>`;

  const css = `
:where(.kitten){position:relative}.kitten{user-select:none;-webkit-user-select:none}
.ki-stage{position:relative;width:100%;aspect-ratio:${W}/${H}}
.ki-stage img,.ki-stage .ki-bodywrap,.ki-stage .ki-head{position:absolute;display:block}
.ki-all{position:absolute;inset:0;transform-origin:50% 100%}
.ki-tail{transform-origin:22% 96%;animation:ki-tail 3.2s ease-in-out infinite}
.ki-bodywrap{transform-origin:50% 100%;animation:ki-breathe 3.6s ease-in-out infinite}
.ki-body{position:static!important;width:100%;height:100%}
.ki-head{transform-origin:50% 92%;transition:transform .35s cubic-bezier(.25,.9,.35,1.15);will-change:transform}
.ki-head-in{position:absolute;inset:0}
.ki-face{position:absolute;left:0;top:0;animation:ki-nod 3.6s ease-in-out infinite}
.ki-closed{position:absolute;width:100%;opacity:0;animation:ki-nod 3.6s ease-in-out infinite}
.kitten.blink .ki-closed{opacity:1}
.kitten.blink .ki-face{opacity:0}
.ki-hat{position:absolute;left:36%;top:-15%;width:29%;transform:translateY(-30%) rotate(-8deg) scale(.4);opacity:0;
  transform-origin:50% 100%;transition:transform .4s cubic-bezier(.3,1.5,.5,1),opacity .2s}
@keyframes ki-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.012,.992)}}
@keyframes ki-nod{0%,100%{transform:translateY(0)}50%{transform:translateY(.6%)}}
@keyframes ki-tail{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(8deg)}}
@keyframes ki-hop{0%,100%{transform:translateY(0) scale(1)}12%{transform:translateY(0) scale(1.03,.96)}
  35%{transform:translateY(-7%) scale(.98,1.03)}58%{transform:translateY(0) scale(1.03,.97)}74%{transform:translateY(-2%)}}
@keyframes ki-talk{0%,100%{transform:translateY(0)}30%{transform:translateY(-1.6%)}60%{transform:translateY(.4%)}}
@keyframes ki-hi{0%,100%{transform:rotate(0)}30%{transform:rotate(-8deg)}70%{transform:rotate(7deg)}}
@keyframes ki-tilt{0%,100%{transform:rotate(-11deg)}50%{transform:rotate(-6deg)}}
.kitten.p-happy .ki-all{animation:ki-hop .9s ease-out infinite}
.kitten.p-happy .ki-closed{opacity:1}.kitten.p-happy .ki-face{opacity:0}
.kitten.p-think .ki-head{transform:rotate(-10deg)!important}
.kitten.p-wave .ki-head-in{animation:ki-hi .7s ease-in-out 2}
.kitten.p-wave .ki-all{animation:ki-hop .9s ease-out 1}
.kitten.p-point .ki-head{transform:translate(2%,0) rotate(9deg)!important}
.kitten.p-read .ki-head{transform:translateY(3%) rotate(4deg)!important}
.kitten.p-read .ki-closed{opacity:1}.kitten.p-read .ki-face{opacity:0}
.kitten.p-party .ki-hat{opacity:1;transform:rotate(-8deg)}
.kitten.p-party .ki-all{animation:ki-hop 1.1s ease-out 2}
.kitten.talk .ki-head-in{animation:ki-talk .45s ease-in-out 2}
.kitten-say{position:absolute;left:50%;bottom:100%;transform:translate(-50%,6px) scale(.9);opacity:0;pointer-events:none;
  white-space:nowrap;line-height:1.25;transition:opacity .25s,transform .35s cubic-bezier(.3,1.4,.5,1);z-index:3}
.kitten-say.on{opacity:1;transform:translate(-50%,-4px) scale(1)}
@media (prefers-reduced-motion:reduce){.kitten *{animation:none!important;transition:none!important}}
`;

  function injectCSS() {
    if (document.getElementById('kitten-css')) return;
    const s = document.createElement('style'); s.id = 'kitten-css'; s.textContent = css;
    document.head.appendChild(s);
  }

  window.mountKitten = function (el) {
    injectCSS();
    el.classList.add('kitten');
    el.insertAdjacentHTML('beforeend', markup);
    const bubble = document.createElement('div'); bubble.className = 'kitten-say'; el.appendChild(bubble);
    const head = el.querySelector('.ki-head');
    // обёртка внутри головы, чтобы «разговор» не спорил с поворотом
    const inner = document.createElement('div'); inner.className = 'ki-head-in';
    while (head.firstChild) inner.appendChild(head.firstChild);
    head.appendChild(inner);

    let current = '', sayTimer;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // моргание: подмена головы на «глаза закрыты» на 130 мс
    (function blinkLoop() {
      const next = 2200 + Math.random() * 3200;
      setTimeout(() => {
        if (!reduce && !document.hidden) {
          el.classList.add('blink');
          setTimeout(() => el.classList.remove('blink'), 130);
          if (Math.random() < 0.18) setTimeout(() => { el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 120); }, 260);
        }
        blinkLoop();
      }, next);
    })();

    function lookAt(x, y) {
      const r = head.getBoundingClientRect();
      if (!r.width) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      const nx = (dx / d) * k, ny = (dy / d) * k;
      head.style.transform =
        `translate(${nx * 3.2}%, ${ny * 2.4}%) rotate(${nx * 9 + ny * nx * 3}deg) skewY(${-nx * 2}deg)`;
    }
    function lookHome() { head.style.transform = ''; }
    function pose(name) {
      if (name === current) return;
      if (current) el.classList.remove('p-' + current);
      current = name || '';
      if (current) el.classList.add('p-' + current);
    }
    function say(text, ms) {
      clearTimeout(sayTimer);
      if (!text) { bubble.classList.remove('on'); return; }
      bubble.textContent = text; bubble.classList.add('on');
      el.classList.remove('talk'); void el.offsetWidth; el.classList.add('talk');
      if (ms) sayTimer = setTimeout(() => bubble.classList.remove('on'), ms);
    }
    return { el, lookAt, lookHome, pose, say };
  };
})();
