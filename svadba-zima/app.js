/* Даниил & Алиса — зимнее приглашение. GSAP + ScrollTrigger + Lenis */
(() => {
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  document.documentElement.classList.toggle('js', hasGsap);

  /* ---------- личное обращение: ?г=Ольга или ?g=Ольга ---------- */
  const params = new URLSearchParams(location.search);
  const guest = (params.get('г') || params.get('g') || '').trim().slice(0, 40);
  if (guest) {
    $('#envName').textContent = guest;
    $('#greetName').textContent = guest;
  }

  /* ---------- обратный отсчёт ---------- */
  const WEDDING = new Date('2027-01-23T15:00:00+03:00');
  const plural = (n, a, b, c) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return a;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return b;
    return c;
  };
  const words = { d: ['день', 'дня', 'дней'], h: ['час', 'часа', 'часов'], m: ['минута', 'минуты', 'минут'], s: ['секунда', 'секунды', 'секунд'] };
  const cdEls = {};
  document.querySelectorAll('#countdown [data-k]').forEach((b) => {
    cdEls[b.dataset.k] = { b, l: document.querySelector(`#countdown [data-l="${b.dataset.k}"]`), v: null };
  });
  function tickCountdown() {
    let left = Math.max(0, WEDDING - Date.now());
    const v = {
      d: Math.floor(left / 864e5),
      h: Math.floor(left / 36e5) % 24,
      m: Math.floor(left / 6e4) % 60,
      s: Math.floor(left / 1e3) % 60,
    };
    for (const k in v) {
      const el = cdEls[k];
      if (!el || el.v === v[k]) continue;
      el.v = v[k];
      el.b.textContent = k === 'd' ? v[k] : String(v[k]).padStart(2, '0');
      el.l.textContent = plural(v[k], ...words[k]);
      if (window.gsap && !reduce) gsap.fromTo(el.b, { y: -8, autoAlpha: 0.2 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'power2.out' });
    }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- «Добавить в календарь» (.ics подходит iPhone, Android, Outlook) ---------- */
  document.getElementById('addCal')?.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding//ru', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:daniil-alisa-20270123@invite',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
      'DTSTART:20270123T113000Z',
      'DTEND:20270123T210000Z',
      'SUMMARY:Свадьба Даниила и Алисы',
      'LOCATION:Отель «Северный лес»\\, Звенигород\\, Лесная улица\\, 7',
      'DESCRIPTION:Сбор гостей в 14:30\\, церемония в 15:00. Ждём вас!',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Завтра свадьба Даниила и Алисы', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'svadba-daniil-alisa.ics' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });

  /* ---------- снег: мягкие хлопья и редкие снежинки-кристаллы ---------- */
  const petals = (() => {
    const cv = $('#snow');
    const ctx = cv.getContext('2d');
    let W, H, dpr;
    const list = [];
    let scrollBoost = 0;
    let running = false;

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(x, y, burst) {
      const crystal = burst ? Math.random() < 0.55 : Math.random() < 0.16;
      const size = crystal ? (burst ? 5 + Math.random() * 6 : 4 + Math.random() * 5) : 1 + Math.random() * 2.4;
      const ang = Math.random() * Math.PI * 2;
      const sp = burst ? 2 + Math.random() * 6 : 0;
      return {
        x: x ?? Math.random() * W,
        y: y ?? -20 - Math.random() * H,
        vx: burst ? Math.cos(ang) * sp : (Math.random() - 0.5) * 0.3,
        vy: burst ? Math.sin(ang) * sp - 2.5 : 0.35 + Math.random() * 0.7,
        size, crystal,
        depth: 0.5 + Math.random() * 0.7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.02,
        sway: Math.random() * Math.PI * 2,
        tw: Math.random() * Math.PI * 2,
        burst,
      };
    }
    function drawFlake(p) {
      const s = p.size * p.depth;
      ctx.save();
      ctx.translate(p.x, p.y);
      const a = p.burst ? 1 : 0.45 + p.depth * 0.45;
      if (!p.crystal) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.6);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(0.45, `rgba(236,244,252,${a * 0.7})`);
        g.addColorStop(1, 'rgba(220,235,250,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, s * 1.6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.rotate(p.rot);
        ctx.globalAlpha = a * (0.75 + 0.25 * Math.sin(p.tw));
        ctx.strokeStyle = '#fff';
        ctx.shadowColor = 'rgba(190,220,255,.9)';
        ctx.shadowBlur = 4;
        ctx.lineWidth = Math.max(0.7, s * 0.12);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.moveTo(0, 0); ctx.lineTo(0, -s);
          ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.25, -s * 0.78);
          ctx.moveTo(0, -s * 0.55); ctx.lineTo(-s * 0.25, -s * 0.78);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    function tick() {
      ctx.clearRect(0, 0, W, H);
      scrollBoost *= 0.92;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.burst) {
          p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.06;
          if (Math.abs(p.vx) < 0.5 && p.vy > 0.3 && p.vy < 1.2) p.burst = false;
        } else {
          p.sway += 0.012;
          p.vx += Math.sin(p.sway) * 0.008;
          p.vx *= 0.99;
        }
        p.x += p.vx;
        p.y += (p.vy + scrollBoost) * p.depth;
        p.rot += p.vr; p.tw += 0.05;
        if (p.y > H + 30 || p.x < -60 || p.x > W + 60) {
          if (list.length > target) { list.splice(i, 1); continue; }
          Object.assign(p, make(null, -20 - Math.random() * 60, false));
        }
        drawFlake(p);
      }
      if (running) requestAnimationFrame(tick);
    }
    let target = innerWidth < 700 ? 34 : 60;
    addEventListener('resize', () => { resize(); target = innerWidth < 700 ? 34 : 60; });
    resize();
    return {
      burst(x, y, n = 26) {
        for (let i = 0; i < n; i++) list.push(make(x, y, true));
        if (!running) { running = true; requestAnimationFrame(tick); }
      },
      fall() {
        while (list.length < target) list.push(make());
        if (!running) { running = true; requestAnimationFrame(tick); }
      },
      boost(v) { scrollBoost = Math.max(-1.5, Math.min(6, scrollBoost + v)); },
    };
  })();

  /* ---------- музыка: только если есть music.mp3 ---------- */
  const audio = new Audio('music.mp3');
  audio.loop = true; audio.volume = 0;
  let audioOk = false;
  audio.addEventListener('canplay', () => { audioOk = true; }, { once: true });
  audio.preload = 'auto';
  const soundBtn = $('#sound');
  // свернули вкладку — пауза, вернулись — продолжаем (если гость сам не выключил)
  document.addEventListener('visibilitychange', () => {
    if (!audioOk || soundBtn.hidden || soundBtn.classList.contains('off')) return;
    if (document.hidden) audio.pause(); else audio.play().catch(() => {});
  });
  function startMusic() {
    if (!audioOk) return;
    soundBtn.hidden = false;
    audio.play().then(() => {
      if (hasGsap) gsap.to(audio, { volume: 0.55, duration: 3 }); else audio.volume = 0.55;
    }).catch(() => soundBtn.classList.add('off'));
  }
  soundBtn.addEventListener('click', () => {
    if (audio.paused) { audio.play(); soundBtn.classList.remove('off'); soundBtn.setAttribute('aria-label', 'Выключить музыку'); }
    else { audio.pause(); soundBtn.classList.add('off'); soundBtn.setAttribute('aria-label', 'Включить музыку'); }
  });

  /* ---------- плавный скролл ---------- */
  let lenis = null;
  function startScroll() {
    document.body.classList.remove('locked');
    if (typeof Lenis !== 'undefined' && !reduce) {
      lenis = new Lenis({ lerp: 0.09 });
      lenis.on('scroll', (e) => { petals.boost(e.velocity * 0.05); if (window.ScrollTrigger) ScrollTrigger.update(); });
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  /* ---------- дресс-код: шар качнётся и назовёт цвет ---------- */
  const fanName = $('#fanName');
  document.querySelectorAll('.bauble').forEach((bb) => {
    bb.addEventListener('click', () => {
      document.querySelectorAll('.bauble').forEach((o) => o.classList.remove('is-up'));
      void bb.offsetWidth;
      bb.classList.add('is-up');
      fanName.textContent = bb.dataset.name;
      const r = bb.querySelector('.glass').getBoundingClientRect();
      try { petals.burst(r.left + r.width / 2, r.top + r.height / 2, 8); } catch (_) {}
    });
  });

  /* ---------- анкета гостя: собираем сообщение, сайт ничего не хранит ---------- */
  (function rsvp() {
    const sec = $('#rsvp'), form = $('#rsvpForm');
    if (!form) return;
    const tg = (sec.dataset.tg || '').replace(/^@/, '').trim();
    const wa = (sec.dataset.wa || '').replace(/\D/g, '');
    const card = $('#rsvpCard'), ifYes = $('#ifYes'), err = $('#rsvpErr');
    const countEl = $('#rsvpCount');
    let count = 1;
    if (guest) $('#rsvpName').value = guest;
    if (!tg && wa) form.querySelector('.rsvp-small').textContent = 'Ответ придёт Алисе сообщением в WhatsApp';
    if (tg || wa) $('#rsvpDemo').hidden = true;

    // пара или семья по ссылке: ?г=Ольга и Сергей (2 гостя) или ?г=Семья Ивановых&n=4
    const names = guest ? guest.split(/\s+и\s+|,/).map((x) => x.trim()).filter(Boolean) : [];
    const n = parseInt(params.get('n'), 10);
    if (n > 1) count = Math.min(5, n); else if (names.length > 1) count = Math.min(5, names.length);
    const many = count > 1;
    if (many) {
      form.querySelectorAll('[data-many]').forEach((el) => { el.textContent = el.dataset.many; });
      $('#nameL').textContent = 'Ваши имена';
    }
    const withFld = $('#withFld');
    const syncStep = () => {
      withFld.hidden = count < 2 || names.length > 1;
      countEl.textContent = count;
      form.querySelector('[data-step="-1"]').disabled = count <= 1;
      form.querySelector('[data-step="1"]').disabled = count >= 5;
    };
    syncStep();
    form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      count = Math.min(5, Math.max(1, count + +b.dataset.step)); syncStep();
    }));

    form.querySelectorAll('input[name="go"]').forEach((r) => r.addEventListener('change', () => {
      const yes = form.go.value === 'yes';
      const was = ifYes.classList.contains('open');
      ifYes.classList.toggle('open', yes);
      if (yes && !was && window.gsap && !reduce) gsap.from(ifYes.children, { autoAlpha: 0, y: -10, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
      err.textContent = '';
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#rsvpName').value.trim();
      const go = form.go.value;
      if (name.length < 2) { err.textContent = 'Напишите, пожалуйста, ваше имя'; $('#rsvpName').focus(); return; }
      if (!go) { err.textContent = 'Отметьте, придёте ли вы'; return; }
      err.textContent = '';
      const lines = ['Даниил и Алиса, здравствуйте!', many ? `Это мы, ${name.replace(/^Семья/, 'семья')}.` : `Это ${name}.`];
      if (go === 'yes') {
        const mates = $('#rsvpWith').value.trim();
        if (count > 1) {
          lines.push(`С радостью ${many ? 'придём' : 'приду'}, нас будет ${count}.`);
          if (mates && !withFld.hidden) lines.push(many ? `Придут: ${mates}.` : `Со мной: ${mates}.`);
        }
        else lines.push('С радостью приду.');
        const drinks = [...form.querySelectorAll('input[name="drink"]:checked')].map((c) => c.value);
        if (drinks.length) lines.push(`Напитки: ${drinks.join(', ')}.`);
        if (form.bus.checked) lines.push('Нужен трансфер от метро.');
        const note = form.note.value.trim();
        if (note) lines.push(`Пожелания: ${note}`);
      } else {
        lines.push(many ? 'К сожалению, не сможем прийти. Поздравляем вас от всей души!' : 'К сожалению, не смогу прийти. Поздравляю вас от всей души!');
      }
      const text = lines.join('\n');

      const first = name.split(/\s+/)[0];
      $('#rsvpThx').textContent = `Спасибо, ${many ? name : first}!`;
      $('#rsvpSub').textContent = go === 'yes' ? 'Ждём вас 23 января в «Северном лесу»' : 'Жаль, что не получится. Будем вспоминать вас в этот день';
      $('#rsvpMsg').textContent = text;

      if (tg) window.open(`https://t.me/${encodeURIComponent(tg)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      else if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

      card.classList.add('is-flipped');
      if (go === 'yes' && !reduce) {
        const r = card.getBoundingClientRect();
        setTimeout(() => { try { petals.burst(r.left + r.width / 2, r.top + r.height * 0.3, innerWidth < 700 ? 26 : 40); } catch (_) {} }, 650);
      }
    });
    $('#rsvpEdit').addEventListener('click', () => card.classList.remove('is-flipped'));
  })();

  /* ---------- без GSAP или «меньше движения»: сразу страница ---------- */
  const intro = $('#intro');
  if (!hasGsap || reduce) {
    intro.remove();
    document.body.classList.remove('locked');
    document.documentElement.classList.remove('js');
    document.documentElement.classList.add('no-anim');
    document.querySelectorAll('.rk-item').forEach((el) => el.classList.add('on'));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- имена: подготовка «письма от руки» ---------- */
  const nameEls = gsap.utils.toArray('.nm');
  nameEls.forEach((t) => {
    t.style.strokeDasharray = '1400';
    t.style.strokeDashoffset = '1400';
    t.style.fillOpacity = '0';
  });
  gsap.set('.h-in', { autoAlpha: 0, y: 14 });

  /* ---------- конверт: появление, печать мягко светится ---------- */
  const env = $('#env'), flap = $('#flap'), seal = $('#seal'), peek = $('#peek');
  gsap.from(env, { scale: 1.05, autoAlpha: 0, duration: 1.4, ease: 'power2.out' });
  gsap.from([seal, '#envTo'], { autoAlpha: 0, y: 12, duration: 1.1, delay: 0.5, stagger: 0.2, ease: 'power2.out' });
  gsap.from('#hint', { autoAlpha: 0, y: 8, duration: 1, delay: 1.3 });
  gsap.set(peek, { yPercent: 45 });
  const idle = gsap.timeline({ repeat: -1, repeatDelay: 1.8, delay: 2 })
    .to('.seal-halo', { opacity: 0.6, scale: 1, duration: 0.9, ease: 'sine.out' })
    .to(seal, { scale: 1.05, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0)
    .to('.seal-halo', { opacity: 0, scale: 1.25, duration: 1.1, ease: 'sine.in' }, 0.9);
  petals.fall();

  /* ---------- открытие: свет бежит по рельефу, клапан поднимается, вспышка ---------- */
  let opened = false;
  function open() {
    if (opened) return;
    opened = true;
    startMusic();
    idle.kill();

    const sr = seal.getBoundingClientRect();
    const sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
    const er = env.getBoundingClientRect();
    const tipY = sy - er.top;

    const tl = gsap.timeline();
    tl.to('#hint', { autoAlpha: 0, y: 8, duration: 0.3 }, 0)
      // нажатие на печать, она вспыхивает тёплым
      .to(seal, { scale: 0.92, duration: 0.12, ease: 'power2.in' }, 0)
      .to(seal, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
      .to('.seal-halo', { opacity: 1, scale: 1.15, duration: 0.5, ease: 'power2.out' }, '<')
      .call(() => petals.burst(sx, sy, innerWidth < 700 ? 16 : 24), null, '<')
      // свет расходится кольцом по выпуклому рисунку
      .set('.env .glow', { opacity: 1 }, '<')
      .fromTo(env, { '--ring': '0%' }, { '--ring': '165%', duration: 2.3, ease: 'power1.inOut' }, '<')
      .to('.seal-halo', { opacity: 0.4, scale: 1, duration: 0.8 }, '<+0.5')
      .to('#envTo', { autoAlpha: 0, duration: 0.6 }, '<')
      // клапан поднимается вместе с печатью
      .to(flap, { rotationX: 178, duration: 1.4, ease: 'power2.inOut' }, '-=0.85')
      .to(seal, { y: -tipY * 1.02, scale: 1.35, duration: 0.75, ease: 'power2.in' }, '<')
      .to(seal, { autoAlpha: 0, duration: 0.25 }, '<+0.55')
      // изнутри льётся свет, показывается край карточки
      .to('#envLight', { opacity: 1, scale: 1, duration: 1.3, ease: 'power2.out' }, '<+0.15')
      .to(peek, { yPercent: -38, duration: 1.5, ease: 'power3.out' }, '<+0.2')
      .to('#envLight', { scale: 2.2, duration: 1, ease: 'power2.in' }, '-=0.35')
      // вспышка и карточка
      .to('#flash', { opacity: 1, duration: 0.55, ease: 'power2.in' }, '<+0.35')
      .call(reveal);
  }
  seal.addEventListener('click', open);
  env.addEventListener('click', open);

  /* ---------- из вспышки появляется карточка-приглашение ---------- */
  function reveal() {
    const intro = $('#intro');
    $('#env').style.visibility = 'hidden';
    intro.style.background = 'transparent';
    intro.style.pointerEvents = 'none';
    const tl = gsap.timeline({ onComplete: done });
    tl.from('#hero', { scale: 1.06, duration: 1.8, ease: 'power2.out' }, 0)
      .to('#flash', { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0.05)
      .from('.hero-frame, .branch', { autoAlpha: 0, duration: 1.2, ease: 'power1.out', stagger: 0.1 }, 0.3)
      .to('.crest', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 0.35)
      .to('.hero-greet', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.5)
      .to('.arch', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power2.out' }, 0.75)
      // имена пишутся
      .to('#sweepRect', { attr: { width: 400 }, duration: 2.6, ease: 'power1.inOut' }, 1.2)
      .to(nameEls, { strokeDashoffset: 0, duration: 2.6, ease: 'power1.inOut', stagger: 0.35 }, '<')
      .to(nameEls, { fillOpacity: 1, duration: 1.2, ease: 'power1.in', stagger: 0.35 }, '<+1.2')
      .to('.hero-date', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=1.1')
      .to('.scroll-cue', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=0.5');
    startScroll();
  }
  function done() {
    $('#intro').remove();
    document.documentElement.classList.remove('js');
  }

  /* ---------- наша история: снежинка рисуется, кружится и раскрывает фото ---------- */
  gsap.utils.toArray('.moment').forEach((m) => {
    const ph = m.querySelector('.m-photo'), img = ph.querySelector('img'), flake = m.querySelector('.m-flake');
    const lines = flake.querySelectorAll('path, circle');
    gsap.set(flake, { autoAlpha: 0, scale: 0.4, rotation: -60 });
    gsap.set(m.querySelector('.m-text'), { autoAlpha: 0, y: 18 });
    gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 72%' }, onComplete: () => ph.classList.add('is-open') })
      .from(ph, { autoAlpha: 0, y: 30, duration: 0.8, ease: 'power2.out' })
      .to(flake, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1, ease: 'power3.out' }, 0.2)
      .to(flake, { rotation: 90, scale: 2.6, autoAlpha: 0, duration: 1.2, ease: 'power2.in' }, '+=0.15')
      .fromTo(img, { '--m': '0%', filter: 'brightness(1.6) saturate(.4)' }, { '--m': '900%', filter: 'brightness(1) saturate(1)', duration: 1.7, ease: 'power2.in' }, '<+0.15')
      .to(m.querySelector('.m-text'), { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=0.5');
    void lines;
  });

  /* ---------- календарь: дни проявляются, сердце рисуется вокруг даты ---------- */
  (function calendar() {
    const days = gsap.utils.toArray('.cal-day:not(.is-empty)');
    const heart = document.querySelector('.cal-heart path');
    if (!heart) return;
    const len = heart.getTotalLength();
    gsap.set(heart, { strokeDasharray: len, strokeDashoffset: len });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.cal', start: 'top 75%' } });
    tl.from(days, { autoAlpha: 0, y: 8, duration: 0.5, ease: 'power2.out', stagger: { each: 0.025, from: 'start' } })
      .from('.cal-day.is-date b', { scale: 0.6, duration: 0.5, ease: 'back.out(3)' }, '-=0.2')
      .to(heart, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '-=0.1');
  })();

  /* ---------- тайминг: извилистая ледяная дорожка, по ней едут коньки ---------- */
  (function rink() {
    const box = document.getElementById('rink');
    if (!box) return;
    const trace = box.querySelector('.rk-trace'), done = box.querySelector('.rk-done');
    const skates = document.getElementById('skates');
    const items = gsap.utils.toArray('.rk-item', box);
    let len = 0;
    function build() {
      const br = box.getBoundingClientRect();
      const pts = items.map((it) => {
        const d = it.querySelector('.rk-dot').getBoundingClientRect();
        return [d.left - br.left + d.width / 2, d.top - br.top + d.height / 2];
      });
      let d = `M ${br.width / 2} 0 C ${br.width / 2} ${pts[0][1] * 0.6}, ${pts[0][0]} ${pts[0][1] * 0.4}, ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y1 - y0) * 0.55;
        d += ` C ${x0} ${y0 + my}, ${x1} ${y1 - my}, ${x1} ${y1}`;
      }
      trace.setAttribute('d', d); done.setAttribute('d', d);
      len = done.getTotalLength();
      done.style.strokeDasharray = len;
    }
    function place(p) {
      const at = Math.max(0.001, p) * len;
      const pt = done.getPointAtLength(at), pt2 = done.getPointAtLength(Math.min(len, at + 2));
      // коньки стоят ровно и разворачиваются носком туда, куда едут
      skates.style.transform = `translate(${pt.x - 27}px, ${pt.y - 30}px) scaleX(${pt2.x < pt.x - 0.2 ? -1 : 1})`;
      done.style.strokeDashoffset = len - at;
    }
    build();
    const st = { p: 0 };
    place(0);
    gsap.to(st, {
      p: 1, ease: 'none', onUpdate: () => place(st.p),
      scrollTrigger: { trigger: box, start: 'top 60%', end: 'bottom 60%', scrub: 0.6, invalidateOnRefresh: true, onRefresh: () => { build(); place(st.p); } },
    });
    items.forEach((item) => {
      ScrollTrigger.create({
        trigger: item.querySelector('.rk-dot'), start: 'center 60%',
        onEnter: () => item.classList.add('on'),
        onLeaveBack: () => item.classList.remove('on'),
      });
      gsap.from(item.querySelector('.rk-body'), {
        autoAlpha: 0, y: 14, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: item, start: 'top 82%' },
      });
    });
  })();

  /* ---------- место: фото раскрывается из арки, внутри лёгкий параллакс ---------- */
  (function venue() {
    const ph = document.getElementById('venuePhoto');
    if (!ph) return;
    const clip = ph.querySelector('.venue-clip'), img = clip.querySelector('img'), frame = ph.querySelector('.venue-frame');
    gsap.timeline({ scrollTrigger: { trigger: ph, start: 'top 80%' } })
      .fromTo(clip, { clipPath: 'inset(50% 50% 50% 50% round 999px 999px 6px 6px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 6px 6px)', duration: 1.5, ease: 'power3.inOut' })
      .from(img, { scale: 1.25, duration: 1.8, ease: 'power2.out' }, 0)
      .from(frame, { autoAlpha: 0, scale: 0.94, duration: 1.1, ease: 'power2.out' }, 0.6);
    gsap.fromTo(img, { yPercent: -8 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: ph, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  })();

  /* ---------- дресс-код: шары опускаются на нитях ---------- */
  gsap.from('.bauble', { top: -170, autoAlpha: 0, duration: 1.3, ease: 'bounce.out', stagger: 0.12, scrollTrigger: { trigger: '#garland', start: 'top 80%' } });

  /* ---------- анкета: карточка выплывает с лёгким поворотом ---------- */
  gsap.from('#rsvpCard', {
    y: 70, rotation: -4, autoAlpha: 0, duration: 1.3, ease: 'power3.out',
    scrollTrigger: { trigger: '#rsvpCard', start: 'top 85%' },
  });

  /* ---------- детали: значки рисуются линией, текст проявляется ---------- */
  gsap.utils.toArray('.det-item').forEach((item) => {
    const paths = item.querySelectorAll('.det-ic path, .det-ic circle, .det-ic rect');
    paths.forEach((p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
    gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 82%' } })
      .to(paths, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: 0.12 })
      .from(item.querySelector('div'), { autoAlpha: 0, x: 16, duration: 0.8, ease: 'power2.out' }, 0.15);
  });

  /* ---------- финал: свечи приближаются, надпись проявляется, печать ставится ---------- */
  (function finale() {
    const sec = document.getElementById('finale');
    if (!sec) return;
    gsap.fromTo('.finale-bg', { scale: 1.18 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.finale-bgwrap', start: 'top bottom', end: 'bottom bottom', scrub: true },
    });
    const seal = document.getElementById('finaleSeal');
    gsap.timeline({ scrollTrigger: { trigger: '.finale-in', start: 'top 70%' } })
      .from('.finale .kicker', { autoAlpha: 0, y: 12, duration: 0.7, ease: 'power2.out' })
      .fromTo('#finaleTitle', { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)', duration: 1.6, ease: 'power2.inOut' }, '-=0.3')
      .from('.finale-date', { autoAlpha: 0, letterSpacing: '0.6em', duration: 1, ease: 'power2.out' }, '-=0.6')
      .fromTo(seal, { scale: 2.6, rotation: -28, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.5, ease: 'power4.in' }, '-=0.2')
      .call(() => {
        const r = seal.getBoundingClientRect();
        petals.burst(r.left + r.width / 2, r.top + r.height / 2, innerWidth < 700 ? 18 : 28);
      })
      .to(seal, { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.out' })
      .from('.finale-sign', { autoAlpha: 0, y: 16, duration: 0.9, ease: 'power2.out' }, '-=0.1')
      ;
  })();
  $('.finale-up').addEventListener('click', (e) => {
    if (!lenis) return;
    e.preventDefault();
    lenis.scrollTo('#hero', { duration: 2.2 });
  });

  /* ---------- блоки всплывают при прокрутке ---------- */
  gsap.utils.toArray('.rv').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0, y: 26, duration: 1, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  // ссылка «листайте» плавно
  $('.scroll-cue').addEventListener('click', (e) => {
    if (!lenis) return;
    e.preventDefault();
    lenis.scrollTo('#guests', { offset: 0, duration: 1.4 });
  });
})();
