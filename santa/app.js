// Тайный Санта — мини-приложение. Данные живут на сервере (Яндекс Облако), здесь только показ.
// Вне Telegram (просто в браузере) включается демо: подставной сервер в памяти, кнопки сверху.
"use strict";

const API = "https://functions.yandexcloud.net/d4e8aoovjr0rhrlj6vti";
const ORGANIZER = "Инна Горулько";          // оператор данных по 152-ФЗ, показывается в «Как храним данные»
const TZ = "Europe/Moscow";
const MK = { ozon: "Ozon", wb: "Wildberries" };
const MK_STYLE = { ozon: ["#005BFF", "Ozon"], wb: ["#CB11AB", "WB"] };

const tg = window.Telegram && Telegram.WebApp;
const inTG = !!(tg && tg.initData);
const DEMO = !inTG;
if (inTG) {
  tg.ready(); tg.expand(); document.body.classList.add("tg");
  try { tg.setHeaderColor("#1F2C47"); tg.setBackgroundColor("#1F2C47"); } catch (e) {}
}
const haptic = (t = "light") => { try { inTG && tg.HapticFeedback.impactOccurred(t); } catch (e) {} };
const notify = (t = "success") => { try { inTG && tg.HapticFeedback.notificationOccurred(t); } catch (e) {} };
const $ = id => document.getElementById(id);
const UID = inTG && tg.initDataUnsafe.user ? String(tg.initDataUnsafe.user.id) : "demo";

// ---------------------------------------------------------------- куда открыть
// Сервер присылает кнопки вида APP_URL?s=game/gift. Хэш не используем: туда Telegram пишет свои данные.
let deep = new URLSearchParams(location.search).get("s") || "";
if (!deep && inTG && tg.initDataUnsafe.start_param) deep = tg.initDataUnsafe.start_param.replace(/__/g, "/");

// ---------------------------------------------------------------- сервер
async function api(action, data = {}) {
  if (DEMO) return demoApi(action, data);
  let r;
  try {
    // text/plain: браузер не шлёт лишний запрос OPTIONS, сервер всё равно читает JSON
    r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ initData: tg.initData, action, ...data }) });
  } catch (e) { throw new Error("Нет связи. Проверь интернет и попробуй ещё раз"); }
  let j = {};
  try { j = await r.json(); } catch (e) {}
  if (!r.ok || j.ok === false) throw new Error(j.error || "Не получилось, попробуй ещё раз");
  return j;
}

// ---------------------------------------------------------------- мелочи
const fmt = (o, d) => new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, ...o }).format(d);
const dDate = iso => fmt({ day: "numeric", month: "long" }, new Date(iso));
const dTime = d => fmt({ hour: "2-digit", minute: "2-digit" }, typeof d === "string" ? new Date(d) : d);
function when(t) {
  const d = new Date(t * 1000), day = x => fmt({ day: "numeric", month: "short" }, x);
  return (day(d) === day(new Date()) ? "сегодня" : day(d)) + ", " + dTime(d);
}
const first = n => (String(n || "").trim().split(/\s+/)[0]) || "Подопечная";
const initial = n => first(n).charAt(0).toUpperCase();
const words = s => String(s || "").split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
function title(el, plain, italic) {   // «Письмо <i>Марии</i>» без innerHTML
  el.textContent = plain + " "; const i = document.createElement("i"); i.textContent = italic; el.append(i);
}
function tags(box, list, cls) {
  box.textContent = "";
  list.forEach(w => { const s = document.createElement("span"); s.className = "tag" + (cls ? " " + cls : ""); s.textContent = w; box.append(s); });
}
function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 3200); }
function confirmBox(msg) {
  return new Promise(res => {
    try { if (inTG && tg.showConfirm) return tg.showConfirm(msg, ok => res(!!ok)); } catch (e) {}
    res(window.confirm(msg));
  });
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement("textarea"); a.value = text; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); }
  haptic(); toast("Скопировано");
}
function openLink(url) { if (inTG) tg.openLink(url); else window.open(url, "_blank", "noopener"); }
function linkify(box, text) {
  box.textContent = ""; let n = 0;
  String(text || "").split(/[\s,]+/).forEach(w => {
    let u = w.trim(); if (!u) return;
    if (!/^https?:\/\//i.test(u)) { if (/^[\w.-]+\.[a-zа-я]{2,}(\/|$)/i.test(u)) u = "https://" + u; else return; }
    try {
      const url = new URL(u); if (!/^https?:$/.test(url.protocol)) return;
      const a = document.createElement("a"), p = url.pathname.length > 1 ? url.pathname : "";
      a.href = url.href; a.textContent = url.hostname.replace(/^www\./, "") + (p.length > 26 ? p.slice(0, 26) + "…" : p);
      a.onclick = e => { e.preventDefault(); openLink(url.href); }; box.append(a); n++;
    } catch (e) {}
  });
  return n;
}
// Пока ждём ответ сервера, кнопка неактивна, двойного нажатия не будет
async function busy(btn, fn) {
  if (btn && btn.disabled) return;
  if (btn) btn.disabled = true;
  try { await fn(); } catch (e) { notify("error"); toast(e.message); } finally { if (btn) btn.disabled = false; }
}
const seenKey = k => `santa_${k}_${UID}`;
const getSeen = k => +(localStorage.getItem(seenKey(k)) || 0);
const setSeen = (k, v) => localStorage.setItem(seenKey(k), String(v));

// ---------------------------------------------------------------- состояние и экраны
let ME = null, cur = "home";
const inGame = () => !!(ME && ME.profile && ME.profile.complete);
const seenReveal = () => !!localStorage.getItem(seenKey("rev"));
function rootScreen() {
  if (ME && ME.phase === "revealed" && ME.ward) return seenReveal() ? "game" : "reveal";
  return "home";
}

function go(id) {
  cur = id;
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === id));
  window.scrollTo(0, 0);
  if (id === "reveal") showBox(seenReveal());
  if (id === "home") renderHome();
  if (id === "game") { renderGame(); setCta(); }
  if (id === "reveal" || id === "admin") setCta();
  if (inTG) (id === rootScreen() ? tg.BackButton.hide() : tg.BackButton.show());
}
function back() {
  if (document.querySelector(".sheet2.on")) return closeSheets();
  if ($("codeFull").classList.contains("on")) return $("codeFull").classList.remove("on");
  go(rootScreen() === "reveal" ? "game" : rootScreen());
}
if (inTG) tg.BackButton.onClick(back);

// Главная кнопка: в Telegram это MainButton, в браузере красная кнопка внизу
let ctaFn = null;
function setCta(text, fn) {
  ctaFn = text ? fn : null;
  const b = $("cta"); b.hidden = !text; if (text) b.textContent = text;
  if (!inTG) return;
  if (text) tg.MainButton.setParams({ text, color: "#B23A3A", text_color: "#F7EFE5", is_visible: true, is_active: true });
  else tg.MainButton.hide();
}
$("cta").onclick = () => { haptic(); ctaFn && ctaFn(); };
if (inTG) tg.MainButton.onClick(() => { ctaFn && ctaFn(); });

function openSheet(id) { $("veil").classList.add("on"); $(id).classList.add("on"); haptic(); if (inTG) { tg.MainButton.hide(); tg.BackButton.show(); } }
function closeSheets() {
  $("veil").classList.remove("on"); document.querySelectorAll(".sheet2").forEach(x => x.classList.remove("on"));
  if (inTG) { if (ctaFn) tg.MainButton.show(); if (cur === rootScreen()) tg.BackButton.hide(); }
}
$("veil").onclick = closeSheets;

// ---------------------------------------------------------------- запуск
async function boot() {
  try { ME = await api("me"); }
  catch (e) {
    $("status").classList.add("err"); $("stTitle").textContent = "Не получилось загрузить игру"; $("stSub").textContent = e.message;
    go("home"); setCta("Попробовать ещё раз", boot); return;
  }
  $("status").classList.remove("err");
  const s = deep; deep = "";
  if (s === "admin" && ME.isAdmin) return openAdmin();
  const r = rootScreen();
  if (r !== "game") return go(r);
  go("game");
  if (s === "game/letter") openLetters("santa");
  else if (s === "game/ward-letters") openLetters("ward");
  else if (s === "game/gift") giftShortcut();
}
async function refresh() {
  try { ME = await api("me"); } catch (e) { return; }
  if (cur === "game") renderGame();
  if (cur === "home") renderHome();
  if ($("shThread").classList.contains("on")) renderThread();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && ME) refresh(); });
setInterval(() => { if (!document.hidden && cur === "game") refresh(); }, 45000);

// ---------------------------------------------------------------- главная
let cntShown = -1;
function renderHome() {
  if (!ME) return;
  const p = ME.phase;
  document.querySelectorAll(".d-reg").forEach(e => e.textContent = dDate(ME.regEnd));
  document.querySelectorAll(".d-reveal").forEach(e => e.textContent = dDate(ME.revealAt));
  document.querySelectorAll(".d-send").forEach(e => e.textContent = dDate(ME.sendBy));
  $("budget").textContent = ME.budget;
  if (cntShown !== ME.count) countUp(ME.count);
  let t, s, cta = null;
  if (p === "reg") {
    if (inGame()) { t = "Ты в игре ✓"; s = `${dDate(ME.revealAt)} в ${dTime(ME.revealAt)} бот пришлёт, кому ты даришь подарок`; cta = ["Изменить анкету", openForm]; }
    else { t = `Запись открыта до ${dDate(ME.regEnd)}`; s = `Подопечную узнаешь ${dDate(ME.revealAt)} утром`; cta = ["Заполнить анкету", openForm]; }
  } else if (p === "closed" || p === "drawn") {
    if (inGame()) { t = "Запись закрыта, ты в игре ✓"; s = `${dDate(ME.revealAt)} в ${dTime(ME.revealAt)} откроем коробки`; }
    else { t = "Запись закрыта"; s = "Эта игра уже собралась. Загляни в следующий раз 🎄"; }
  } else if (ME.ward) { t = "Игра идёт!"; s = `Подарки отправляем до ${dDate(ME.sendBy)}`; cta = ["Моя игра", () => go("game")]; }
  else { t = "Игра идёт"; s = "Запись уже закрыта. Загляни в следующий раз 🎄"; }
  $("stTitle").textContent = t; $("stSub").textContent = s;
  $("admLink").hidden = !ME.isAdmin;
  timerTarget = new Date(p === "revealed" ? ME.sendBy : ME.revealAt).getTime();
  $("tcap").textContent = p === "revealed" ? "до отправки подарков" : "до открытия коробок";
  tick();
  if (cta) setCta(cta[0], cta[1]); else setCta();
}
$("admLink").onclick = () => { haptic(); openAdmin(); };
$("admLink2").onclick = () => { haptic(); openAdmin(); };
function countUp(to) {
  const el = $("cnt"), from = Math.max(0, cntShown); cntShown = to;
  let n = from; clearInterval(el._i);
  if (to <= from) { el.textContent = to; return; }
  el._i = setInterval(() => { n++; el.textContent = n; if (n >= to) clearInterval(el._i); }, 45);
}

// таймер
const units = [["d", "дней"], ["h", "часов"], ["m", "минут"], ["s", "секунд"]];
$("timer").innerHTML = units.map(([k, l]) => `<div class="tcell"><div class="flip" id="f${k}"><span>00</span></div><div class="tlab">${l}</div></div>`).join("");
let timerTarget = 0;
function tick() {
  const s = Math.max(0, Math.floor((timerTarget - Date.now()) / 1000));
  $("timer").hidden = $("tcap").hidden = !timerTarget || s <= 0;
  const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  for (const [k] of units) {
    const f = $("f" + k), sp = f.firstChild, t = String(v[k]).padStart(2, "0");
    if (sp.textContent !== t) { sp.textContent = t; f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
  }
}
setInterval(tick, 1000);

// снег
(function () {
  const c = $("snow"), x = c.getContext("2d"); let W, H; const fl = [];
  function size() { W = c.width = c.offsetWidth * devicePixelRatio; H = c.height = c.offsetHeight * devicePixelRatio; }
  size(); addEventListener("resize", size);
  for (let i = 0; i < 70; i++) fl.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .6, s: Math.random() * .4 + .2, w: Math.random() * 6 });
  (function loop(t) {
    if (cur === "home") {
      x.clearRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.85)";
      for (const f of fl) {
        f.y += f.s / 400; if (f.y > 1) f.y = -.02; const px = (f.x + Math.sin(t / 2000 + f.w) * .01) * W;
        x.beginPath(); x.arc(px, f.y * H, f.r * devicePixelRatio, 0, 7); x.fill();
      }
    }
    requestAnimationFrame(loop);
  })(0);
})();
// искорки из коробки на картинке
setInterval(() => {
  if (cur !== "home" || document.hidden) return;
  const s = document.createElement("i"); s.className = "spark";
  s.style.left = (20 + Math.random() * 24) + "%"; s.style.top = "70%";
  s.style.setProperty("--dx", (Math.random() * 60 - 30) + "px");
  s.style.animationDuration = (1.5 + Math.random() * 1.5) + "s";
  document.querySelector(".hero").appendChild(s); setTimeout(() => s.remove(), 3200);
}, 350);

// ---------------------------------------------------------------- анкета
let market = "ozon";
function setMarket(m) { market = m; document.querySelectorAll("#seg button").forEach(b => b.classList.toggle("on", b.dataset.m === m)); }
document.querySelectorAll("#seg button").forEach(b => b.onclick = () => { haptic(); setMarket(b.dataset.m); });
const chipWord = c => c.textContent.replace(/^[^\wа-яё]+/i, "").trim();
function syncChips() {
  const have = words($("love").value).map(w => w.toLowerCase());
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", have.includes(chipWord(c).toLowerCase())));
}
document.querySelectorAll(".chip").forEach(c => c.onclick = () => {
  haptic(); const w = chipWord(c); let parts = words($("love").value);
  parts = parts.some(p => p.toLowerCase() === w.toLowerCase()) ? parts.filter(p => p.toLowerCase() !== w.toLowerCase()) : [...parts, w];
  $("love").value = parts.join(", "); syncChips(); $("love").classList.remove("err");
});
$("love").addEventListener("input", syncChips);
document.querySelectorAll("#formBody input, #formBody textarea").forEach(i => i.addEventListener("input", () => i.classList.remove("err")));
$("fConsent").addEventListener("change", () => $("consentRow").classList.remove("err"));
$("policyLink").onclick = e => { e.preventDefault(); openSheet("shPolicy"); };
document.querySelectorAll(".org-name").forEach(e => e.textContent = ORGANIZER);

function openForm() {
  const p = ME.profile || {};
  $("fName").value = p.name || ""; $("fPhone").value = p.phone || ""; $("fCity").value = p.city || "";
  $("fAddr").value = p.address || ""; $("love").value = p.love || ""; $("fNo").value = p.nolove || ""; $("fLinks").value = p.links || "";
  $("fConsent").checked = !!p.consent; setMarket(p.market || "ozon"); syncChips();
  document.querySelectorAll("#formBody .err").forEach(e => e.classList.remove("err"));
  $("formBody").hidden = false; document.querySelector(".form-top").hidden = false; $("formDone").hidden = true;
  $("leaveBtn").hidden = !inGame();
  go("form"); setCta(inGame() ? "Сохранить анкету" : "Отправить анкету", saveForm);
}
// Просим разрешение писать в личку: без него бот не сможет прислать «Тук-тук!» 11 декабря
function askWrite() {
  return new Promise(res => {
    try { if (inTG && tg.requestWriteAccess && tg.isVersionAtLeast("6.9")) return tg.requestWriteAccess(ok => res(!!ok)); } catch (e) {}
    res(true);
  });
}
let saving = false;
async function saveForm() {
  if (saving) return;
  const v = id => $(id).value.trim();
  const miss = ["fName", "fPhone", "fCity", "fAddr", "love"].filter(id => !v(id));
  if (v("fPhone") && v("fPhone").replace(/\D/g, "").length < 10) miss.push("fPhone");
  miss.forEach(id => $(id).classList.add("err"));
  if (miss.length) { notify("error"); toast("Заполни поля, отмеченные красным"); $(miss[0]).scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if (!$("fConsent").checked) { notify("error"); $("consentRow").classList.add("err"); toast("Отметь согласие на обработку данных"); $("consentRow").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  saving = true; const wasIn = inGame();
  if (inTG) tg.MainButton.showProgress();
  try {
    const allowed = await askWrite();
    await api("save_profile", { profile: { name: v("fName"), phone: v("fPhone"), market, city: v("fCity"), address: v("fAddr"),
      love: v("love"), nolove: v("fNo"), links: v("fLinks"), consent: true } });
    ME = await api("me");
    notify();
    if (wasIn) { toast("Анкета обновлена ✓"); go("home"); return; }
    $("formBody").hidden = true; document.querySelector(".form-top").hidden = true; $("formDone").hidden = false;
    $("doneText").textContent = `${dDate(ME.revealAt)} в ${dTime(ME.revealAt)} бот пришлёт тебе сообщение. Не пропусти: внутри коробки будет твоя подопечная.`
      + (allowed ? "" : " Только разреши боту писать тебе, иначе сообщение не дойдёт.");
    window.scrollTo(0, 0); confetti(90); setCta("На главную", () => go("home"));
  } catch (e) { notify("error"); toast(e.message); }
  finally { saving = false; if (inTG) tg.MainButton.hideProgress(); }
}
$("leaveBtn").onclick = async () => {
  if (!await confirmBox("Выйти из игры? Анкета удалится, а подарок тебе не придёт.")) return;
  await busy($("leaveBtn"), async () => { await api("leave"); ME = await api("me"); toast("Анкета удалена"); go("home"); });
};

// ---------------------------------------------------------------- раскрытие
const box = $("box"), wardEl = $("ward"), tc = $("tapcount");
let taps = 0;
function fillWard() {
  const w = ME.ward; if (!w) return;
  $("rAva").textContent = initial(w.name); $("rName").textContent = first(w.name);
  tags($("rLove"), words(w.love));
  const no = words(w.nolove); tags($("rNo"), no, "no"); $("rNoWrap").hidden = !no.length;
  $("rLinksWrap").hidden = !linkify($("rLinks"), w.links);
  const [bg, lbl] = MK_STYLE[w.market] || ["#8a786d", "?"]; $("rMk").style.background = bg; $("rMk").textContent = lbl;
  $("rCity").textContent = w.city ? w.city + "," : ""; $("rAddr").textContent = w.address;
  $("rBudget").textContent = `${MK[w.market] || ""} · до ${ME.budget} · отправить до ${dDate(ME.sendBy)}`;
  $("rFull").textContent = w.name; $("rPhone").textContent = w.phone;
}
document.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => copy($(b.dataset.copy).textContent));
function showBox(opened) {
  fillWard(); taps = opened ? 3 : 0; $("burst").classList.remove("go"); tc.textContent = "";
  box.className = opened ? "box gone" : "box s0"; wardEl.classList.toggle("on", opened);
  $("rlead").textContent = opened ? "Вот кому ты даришь подарок" : "Стучи по коробке, чтобы открыть";
}
box.addEventListener("click", () => {
  if (taps >= 3) return; taps++;
  box.classList.remove("s0", "shake1", "shake2"); void box.offsetWidth;
  if (taps === 1) { haptic("light"); box.classList.add("shake1", "s1"); tc.textContent = "Ещё разок…"; }
  if (taps === 2) { haptic("medium"); box.classList.add("shake2", "s2"); tc.textContent = "Она уже светится!"; }
  if (taps === 3) {
    haptic("heavy"); tc.textContent = ""; box.classList.add("open"); $("burst").classList.add("go");
    localStorage.setItem(seenKey("rev"), "1");
    setTimeout(() => { notify(); confetti(160); box.classList.add("gone"); }, 500);
    setTimeout(() => { wardEl.classList.add("on"); $("rlead").textContent = "Вот кому ты даришь подарок"; }, 1100);
  }
});
$("toGame").onclick = () => { haptic(); go("game"); };
$("rLetter").onclick = () => openCompose("ward");
$("rGift").onclick = () => { const st = (ME.wardGift || {}).status || "none"; if (st === "none") openGift(); else go("game"); };
$("wishBtn").onclick = () => { haptic(); go("reveal"); };

// ---------------------------------------------------------------- моя игра
function setTrack(id, step) {
  const t = $(id), pct = step * 25;
  t.querySelector(".fill").style.width = pct + "%"; t.querySelector(".rider").style.left = pct + "%";
  t.querySelectorAll(".pts i").forEach((p, i) => p.classList.toggle("on", i <= step));
}
function setBtn(id, text, red, dis, fn) { const b = $(id); b.textContent = text; b.classList.toggle("red", !!red); b.disabled = !!dis; b.onclick = fn ? () => { haptic(); fn(b); } : null; }
const lastThem = th => (th || []).filter(m => m.from === "them").reduce((a, m) => Math.max(a, m.t), 0);

function renderGame() {
  if (!ME) return;
  $("gSub").textContent = `Подарки отправляем до ${dDate(ME.sendBy)}`;
  $("admLink2").hidden = !ME.isAdmin;
  const w = ME.ward;
  $("giveCard").hidden = !w;
  if (w) {
    $("wAva").textContent = initial(w.name); $("wName").textContent = first(w.name);
    $("wMeta").textContent = [w.city, MK[w.market], "до " + ME.budget].filter(Boolean).join(" · ");
    renderGive(ME.wardGift || { status: "none" });
    $("wardLetters").classList.toggle("has-new", lastThem(ME.wardThread) > getSeen("ward"));
  }
  const mg = ME.myGift;
  $("getCard").hidden = !mg;
  if (mg) {
    renderGet(mg);
    const lt = lastThem(ME.santaThread);
    $("envWhen").textContent = lt ? "последнее: " + when(lt) : "Писем пока нет";
    $("newBadge").hidden = !(lt > getSeen("santa"));
  }
}

// Путь подарка: 0 выбирает → 1 в пути → 2 в пункте → 3 код на сегодня → 4 получила.
// stale — код прислан не сегодня и уже не действует.
function renderGive(g) {
  const nm = first(ME.ward.name), mk = MK[g.market] || MK[ME.ward.market] || "маркетплейса";
  let step = 0, txt = "", ask = null;
  switch (g.status) {
    case "sent": step = 1; txt = `Подарок в пути (${mk}). Когда увидишь в ${mk}, что он в пункте выдачи, нажми «В пункте»`;
      setBtn("giveBtn", "В пункте 📦", 1, 0, markArrived); break;
    case "arrived": step = 2; txt = "Подарок ждёт в пункте выдачи. Когда подопечная соберётся забирать, тебе придёт просьба прислать код";
      setBtn("giveBtn", "Ждём…", 0, 1); break;
    case "going": step = 2; ask = [`🏃‍♀️ ${nm} сегодня идёт за подарком!`, `Открой заказ в ${mk} и пришли код получения. Он действует только сегодня.`];
      setBtn("giveBtn", "Код 🔑", 1, 0, openCode); break;
    case "code": step = 3; txt = "Код уже у подопечной, он действует сегодня. Ждём, когда заберёт 🤞";
      setBtn("giveBtn", "Код у неё ✓", 0, 1); break;
    case "stale": step = 2; txt = `Код был не на сегодня и уже не действует. Когда ${nm} снова соберётся в пункт, придёт новая просьба`;
      setBtn("giveBtn", "Новый код", 1, 0, openCode); break;
    case "got": step = 4; txt = `🎉 ${nm} получила подарок. Ты настоящий Тайный Санта!`;
      setBtn("giveBtn", "Готово ✓", 0, 1); break;
    default: txt = `Выбери подарок по вишлисту и отправь до ${dDate(ME.sendBy)}`;
      setBtn("giveBtn", "Я дарю", 1, 0, openGift);
  }
  $("undoArrived").hidden = g.status !== "arrived";
  $("undoArrived").onclick = () => undoArrived(g);
  setTrack("trackGive", step);
  $("giveState").textContent = txt; $("giveState").hidden = !txt;
  $("giveAsk").hidden = !ask; if (ask) { $("giveAskT").textContent = ask[0]; $("giveAskS").textContent = ask[1]; }
}
function renderGet(g) {
  const mk = MK[g.market] || "маркетплейса";
  let step = 0, txt = "";
  switch (g.status) {
    case "sent": step = 1; txt = `Подарок в пути (${mk}). Когда соберёшься в пункт, нажми «Иду за подарком»`;
      setBtn("getBtn", "Иду за подарком", 1, 0, goingToPickup); break;
    case "arrived": step = 2; txt = `Подарок уже ждёт тебя в пункте ${mk}! В день, когда пойдёшь забирать, нажми «Иду за подарком»`;
      setBtn("getBtn", "Иду за подарком", 1, 0, goingToPickup); break;
    case "going": step = 2; txt = "Санта уже ищет код получения. Как пришлёт, он появится здесь, а бот напишет";
      setBtn("getBtn", "Ждём код…", 0, 1); break;
    case "code": step = 3; setBtn("getBtn", "Получила 🎉", 1, 0, gotIt); break;
    case "stale": step = 2; txt = "Тот код уже не действует. Когда снова пойдёшь в пункт, нажми «Иду за подарком», и Санта пришлёт свежий";
      setBtn("getBtn", "Иду за подарком", 1, 0, goingToPickup); break;
    case "got": step = 4; txt = "Ура! Твой Санта знает, что подарок дошёл. С наступающим! 🎄";
      setBtn("getBtn", "Получила ✓", 0, 1); break;
    default: txt = "Санта выбирает подарок. Как отправит, бот тебе напишет 🎁";
      setBtn("getBtn", "Ждём подарок", 0, 1);
  }
  setTrack("trackGet", step);
  $("getState").textContent = txt; $("getState").hidden = !txt;
  const showCode = g.status === "code";
  $("codeBox").hidden = !showCode;
  if (showCode) {
    const img = /^data:image\/(jpeg|png|webp);base64,/.test(g.codeImg || "") ? g.codeImg : "";
    $("codeBoxImg").textContent = "";
    if (img) { const im = new Image(); im.src = img; im.alt = "QR-код получения"; $("codeBoxImg").append(im); }
    $("codeBoxImg").hidden = !img; $("codeBoxTap").hidden = !img;
    $("codeBoxTxt").textContent = g.codeTxt || ""; $("codeBoxTxt").hidden = !g.codeTxt;
    $("codeBoxNote").textContent = `Код получения от Санты. Покажи его в пункте ${mk}.`;
    $("codeBox").onclick = img ? () => openCodeFull(img, g.codeTxt) : null;
  }
}
function openCodeFull(src, txt) {
  $("fullImg").src = src; $("fullImg").hidden = !src;
  $("codeFull").classList.add("on"); haptic("medium");
}
$("codeFull").onclick = () => $("codeFull").classList.remove("on");

// --- действия Санты
function openGift() {
  const w = ME.ward; if (cur !== "game") go("game");
  $("gSheetSub").textContent = `${first(w.name)} выбрала ${MK[w.market] || "маркетплейс"}: ${[w.city, w.address].filter(Boolean).join(", ")}. `
    + "Оформи заказ на её имя и телефон, свои данные указывать не нужно.";
  setGiftMk(w.market || "ozon"); $("gOrder").value = "";
  setTimeout(() => openSheet("shGift"), 150);
}
let giftMk = "ozon";
function setGiftMk(m) { giftMk = m; document.querySelectorAll("#gSeg button").forEach(b => b.classList.toggle("on", b.dataset.m === m)); }
document.querySelectorAll("#gSeg button").forEach(b => b.onclick = () => { haptic(); setGiftMk(b.dataset.m); });
$("gSend").onclick = () => busy($("gSend"), async () => {
  await api("gift", { op: "sent", market: giftMk, order: $("gOrder").value.trim() });
  notify(); closeSheets(); await refresh();
  toast("Подопечной ушло: «Лисёнок запряг сани, подарок в пути 🦊»");
});
async function undoArrived(g) {
  if (!await confirmBox("Вернуть статус «Подарок в пути»? Подопечной придёт сообщение, что подарок ещё едет.")) return;
  busy($("undoArrived"), async () => { await api("gift", { op: "sent", market: g.market || ME.ward.market || "ozon", order: g.order || "" }); notify(); await refresh(); toast("Вернули: подарок в пути 🦊"); });
}
function markArrived(btn) {
  busy(btn, async () => { await api("gift", { op: "arrived" }); notify(); await refresh(); toast("Подопечной ушло: «Подарок ждёт тебя в пункте 📦»"); });
}
function giftShortcut() {
  const st = (ME.wardGift || {}).status || "none";
  if (st === "going" || st === "stale") openCode(); else if (st === "none") openGift();
}

// Скриншот QR с телефона весит 1–5 МБ. Уменьшаем до 1600 px по длинной стороне и сохраняем в JPEG:
// выходит 150–400 КБ, QR при этом остаётся чётким и сканируется с экрана в пункте.
let codeImg = "";
function shrinkImage(file, maxSide = 1600) {
  return new Promise((ok, fail) => {
    if (!file.type.startsWith("image/")) return fail(new Error("Это не картинка"));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, maxSide / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); let q = .9, d = c.toDataURL("image/jpeg", q);
      while (d.length > 780000 && q > .5) { q -= .1; d = c.toDataURL("image/jpeg", q); }   // запас под лимит сервера 600 КБ
      if (d.length > 790000) return fail(new Error("Картинка слишком большая, обрежь скриншот до QR"));
      ok(d);
    };
    im.onerror = () => { URL.revokeObjectURL(url); fail(new Error("Не получилось открыть картинку")); };
    im.src = url;
  });
}
function openCode() {
  const g = ME.wardGift || {};
  $("codeMk").textContent = MK[g.market] || MK[ME.ward.market] || "маркетплейса";
  codeImg = ""; $("qrPh").textContent = "▦"; $("qrHint").textContent = "Из галереи телефона"; $("codeTxt").value = "";
  codeReady(); openSheet("shCode");
}
function codeReady() { $("codeSend").disabled = !(codeImg || $("codeTxt").value.trim()); }
$("codeTxt").addEventListener("input", codeReady);
$("qrFile").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  $("qrPh").textContent = "…";
  try {
    codeImg = await shrinkImage(f); $("qrPh").textContent = "";
    const im = new Image(); im.src = codeImg; im.alt = ""; $("qrPh").append(im);
    $("qrHint").textContent = "Скриншот прикреплён, можно заменить"; haptic();
  } catch (err) { codeImg = ""; $("qrPh").textContent = "▦"; toast(err.message); }
  codeReady(); e.target.value = "";
});
$("codeSend").onclick = () => busy($("codeSend"), async () => {
  await api("gift", { op: "code", image: codeImg, text: $("codeTxt").value.trim() });
  notify(); closeSheets(); await refresh();
  toast("Код улетел 🔑 Его видит только подопечная и только сегодня");
});

// --- действия подопечной
async function goingToPickup(btn) {
  if (!await confirmBox("Сегодня идёшь в пункт? Санта получит просьбу прислать код: он действует только в день получения.")) return;
  busy(btn, async () => { await api("gift", { op: "going" }); notify(); await refresh(); toast("Санте ушла просьба прислать код 🏃‍♀️"); });
}
function gotIt(btn) {
  busy(btn, async () => { await api("gift", { op: "got" }); notify(); await refresh(); confetti(140); toast("Ура! Санта узнает, что подарок у тебя 🎉"); });
}

// ---------------------------------------------------------------- письма
// side: "ward" — переписка с моей подопечной (я Санта), "santa" — с моим Сантой (я подопечная)
let side = "ward", composeTo = "ward";
const threadOf = s => (s === "ward" ? ME.wardThread : ME.santaThread) || [];
function openLetters(s) {
  side = s; const th = threadOf(s), lt = lastThem(th);
  if (s === "santa" && lt > getSeen("santa")) {     // новое письмо от Санты открываем в конверте
    const m = th.filter(x => x.from === "them").pop();
    $("lTo").textContent = `Привет, ${first(ME.profile && ME.profile.name)}!`; $("lText").textContent = m.text;
    $("envelope").classList.remove("open"); $("tapHint").style.visibility = "visible";
    setSeen("santa", lt); renderGame(); openSheet("shLetter"); return;
  }
  if (lt) setSeen(s, lt);
  renderThread(); renderGame(); openSheet("shThread");
}
function renderThread() {
  const th = threadOf(side), list = $("tList");
  if (side === "ward") { title($("tTitle"), "Переписка", "с подопечной"); $("tSub").textContent = `${first(ME.ward.name)} не знает, кто пишет. Подпись всегда «Тайный Санта»`; $("tWrite").textContent = "Написать письмо"; }
  else { title($("tTitle"), "Письма", "Санты"); $("tSub").textContent = "Санта не узнает о тебе больше, чем ты напишешь"; $("tWrite").textContent = "Ответить Санте"; }
  list.textContent = "";
  if (!th.length) { const e = document.createElement("div"); e.className = "empty"; e.textContent = side === "ward" ? "Писем пока нет. Спроси что-нибудь, чтобы точно угадать 🦊" : "Санта пока не писал"; list.append(e); }
  th.forEach(m => {
    const d = document.createElement("div"); d.className = "msg " + (m.from === "me" ? "me" : "them"); d.textContent = m.text;
    const s = document.createElement("small"); s.textContent = (m.from === "me" ? "Ты · " : (side === "ward" ? first(ME.ward.name) + " · " : "Санта · ")) + when(m.t);
    d.append(s); list.append(d);
  });
  $("tComplain").hidden = !th.some(m => m.from === "them");
  setTimeout(() => list.scrollTop = list.scrollHeight, 50);
}
$("wardLetters").onclick = () => openLetters("ward");
$("envBtn").onclick = () => openLetters("santa");
$("santaLetters").onclick = () => openCompose("santa");
$("tWrite").onclick = () => { closeSheets(); setTimeout(() => openCompose(side), 350); };
$("lReply").onclick = () => { closeSheets(); setTimeout(() => openCompose("santa"), 350); };
$("lAll").onclick = () => { closeSheets(); setTimeout(() => { side = "santa"; renderThread(); openSheet("shThread"); }, 350); };
$("envelope").onclick = () => { const e = $("envelope"); if (e.classList.contains("open")) return; e.classList.add("open"); haptic("medium"); $("tapHint").style.visibility = "hidden"; };
$("tComplain").onclick = async () => {
  if (!await confirmBox("Пожаловаться организатору? Она получит сигнал и напишет тебе в личку. Текст писем она не увидит.")) return;
  busy($("tComplain"), async () => { await api("complain", { to: side === "santa" ? "santa" : "ward" }); toast("Организатор получила сигнал и скоро напишет"); });
};
function openCompose(to) {
  composeTo = to; $("postcard").classList.remove("fold");
  const w = to === "ward";
  if (w) title($("cTitle"), "Письмо", "подопечной"); else title($("cTitle"), "Ответ", "Санте");
  $("cSub").textContent = w ? "Она не узнает, кто пишет. Подпись будет «Тайный Санта»" : "Санта увидит только то, что ты напишешь";
  $("cTo").textContent = w ? `Дорогая ${first(ME.ward.name)}!` : "Дорогой Санта!";
  $("cSign").textContent = w ? "Твой Тайный Санта" : first(ME.profile && ME.profile.name);
  $("quick").style.display = w ? "flex" : "none";
  $("cText").value = ""; $("cSend").disabled = true;
  openSheet("shCompose");
}
$("cText").addEventListener("input", e => $("cSend").disabled = !e.target.value.trim());
document.querySelectorAll("#quick button").forEach(b => b.onclick = () => { haptic(); const t = $("cText"); t.value = (t.value ? t.value + " " : "") + b.textContent; $("cSend").disabled = false; });
$("cSend").onclick = () => busy($("cSend"), async () => {
  await api("send_msg", { to: composeTo, text: $("cText").value.trim() });
  notify(); $("postcard").classList.add("fold");
  await new Promise(r => setTimeout(r, 900));
  closeSheets(); toast(composeTo === "ward" ? "Письмо улетело к подопечной ✉" : "Ответ улетел к Санте ✉");
  refresh();
});

// ---------------------------------------------------------------- организатор
let A = null, excl = [];
const GIFT_LBL = { none: ["не отправила", "warn"], sent: ["в пути", ""], arrived: ["в пункте", ""], going: ["забирают", ""],
  code: ["забирают", ""], stale: ["забирают", ""], got: ["получено ✓", "ok"] };
async function openAdmin() {
  go("admin"); $("aPhase").textContent = "Загружаю…";
  try { A = await api("admin", { op: "stats" }); excl = A.excl || []; renderAdmin(); }
  catch (e) { $("aPhase").textContent = e.message; }
}
function renderAdmin() {
  const p = A.phase, done = A.users.filter(u => u.complete);
  const nameOf = id => (A.users.find(u => u.id === id) || {}).name || "?";
  $("aCount").textContent = done.length;
  const txt = {
    reg: `Идёт запись до ${dDate(ME.regEnd)}, ${dTime(ME.regEnd)}. В это время жеребьёвка пройдёт сама, а ${dDate(ME.revealAt)} в ${dTime(ME.revealAt)} бот сам разошлёт «Тук-тук!».`,
    closed: "Запись закрыта. Жеребьёвка пройдёт сама в течение часа, или нажми кнопку.",
    drawn: `Пары составлены. ${dDate(ME.revealAt)} в ${dTime(ME.revealAt)} бот сам разошлёт «Тук-тук!».`,
    revealed: `Игра идёт. Подарки отправляем до ${dDate(ME.sendBy)}.`,
  }[p];
  $("aPhase").textContent = txt;
  const playing = A.users.filter(u => u.sentStatus);
  $("aSent").textContent = p === "revealed" ? `${playing.filter(u => u.sentStatus !== "none").length}/${playing.length}` : "—";
  $("aDraw").hidden = !(p === "reg" || p === "closed"); $("aReveal").hidden = p !== "drawn";
  $("aRemind").hidden = $("aSummary").hidden = p !== "revealed";
  $("aExclWrap").hidden = !(p === "reg" || p === "closed");
  // исключения
  const ex = $("aExcl"); ex.textContent = "";
  excl.forEach((pr, i) => {
    const r = document.createElement("div"); r.className = "urow";
    const s = document.createElement("span"); s.textContent = `${nameOf(pr[0])} ✕ ${nameOf(pr[1])}`;
    const x = document.createElement("button"); x.className = "x"; x.textContent = "×"; x.setAttribute("aria-label", "Убрать");
    x.onclick = () => busy(x, async () => { excl.splice(i, 1); await api("admin", { op: "excl", pairs: excl }); renderAdmin(); });
    r.append(s, x); ex.append(r);
  });
  ["exA", "exB"].forEach(id => { const s = $(id); s.textContent = ""; done.forEach(u => { const o = document.createElement("option"); o.value = u.id; o.textContent = u.name; s.append(o); }); });
  // участницы
  const list = $("aList"); list.textContent = "";
  if (!A.users.length) { const e = document.createElement("div"); e.className = "empty"; e.textContent = "Пока никто не записался"; list.append(e); }
  A.users.forEach(u => {
    const r = document.createElement("div"); r.className = "urow";
    const s = document.createElement("span"); s.textContent = u.name || "Без имени";
    const em = document.createElement("em");
    if (p === "revealed" && u.sentStatus) { const [l, c] = GIFT_LBL[u.sentStatus] || ["?", ""]; em.textContent = l; em.className = c; }
    else { em.textContent = u.complete ? "анкета ✓" : "не дописала"; em.className = u.complete ? "ok" : "warn"; }
    const x = document.createElement("button"); x.className = "x"; x.textContent = "×"; x.setAttribute("aria-label", "Удалить");
    x.onclick = async () => {
      const after = p === "drawn" || p === "revealed";
      const q = after ? `${u.name} выбывает? Её подопечную получит её Санта, ему придёт сообщение.` : `Удалить анкету «${u.name}»?`;
      if (!await confirmBox(q)) return;
      busy(x, async () => { await api("admin", { op: "remove", id: u.id }); toast("Готово"); await openAdmin(); });
    };
    r.append(s, em, x); list.append(r);
  });
}
$("exAdd").onclick = () => busy($("exAdd"), async () => {
  const a = +$("exA").value, b = +$("exB").value;
  if (!a || !b || a === b) { toast("Выбери двух разных участниц"); return; }
  if (excl.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return;
  excl.push([a, b]); await api("admin", { op: "excl", pairs: excl }); toast("Их не поставим в пару"); renderAdmin();
});
$("aDraw").onclick = async () => {
  if (!await confirmBox("Провести жеребьёвку сейчас? Запись закроется для всех, анкеты больше не поменять.")) return;
  busy($("aDraw"), async () => { const r = await api("admin", { op: "draw" }); notify(); toast(`Пары составлены: ${r.count}`); ME = await api("me"); openAdmin(); });
};
$("aReveal").onclick = async () => {
  if (!await confirmBox("Разослать всем «Тук-тук!» прямо сейчас, не дожидаясь утра?")) return;
  busy($("aReveal"), async () => { const r = await api("admin", { op: "reveal" }); notify(); toast(`Разослано: ${r.sent}`); ME = await api("me"); openAdmin(); });
};
$("aRemind").onclick = async () => {
  if (!await confirmBox("Отправить напоминание всем, кто ещё не отметил отправку подарка?")) return;
  busy($("aRemind"), async () => { const r = await api("admin", { op: "remind" }); toast(`Напомнили: ${r.sent}`); });
};
$("aSummary").onclick = () => busy($("aSummary"), async () => { await api("admin", { op: "summary" }); toast("Сводка пришла в бот"); });
$("aFinish").onclick = () => { $("finWord").value = ""; $("finGo").disabled = true; openSheet("shFinish"); };
$("finWord").addEventListener("input", e => $("finGo").disabled = e.target.value.trim() !== "УДАЛИТЬ");
$("finGo").onclick = () => busy($("finGo"), async () => {
  const r = await api("admin", { op: "finish", confirm: $("finWord").value.trim() });
  closeSheets(); toast(`Игра завершена, удалено записей: ${r.deleted}`); ME = await api("me"); go("home");
});
$("aBack").onclick = () => go(rootScreen());

// ---------------------------------------------------------------- конфетти
function confetti(n) {
  const c = $("confetti"), x = c.getContext("2d"), d = devicePixelRatio;
  c.width = innerWidth * d; c.height = innerHeight * d;
  const cols = ["#B23A3A", "#D8A657", "#2F5D50", "#F7EFE5", "#E8C27A"];
  const ps = Array.from({ length: n }, () => ({ x: c.width / 2, y: c.height * .45, vx: (Math.random() - .5) * 16 * d, vy: (-Math.random() * 16 - 6) * d,
    r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[Math.random() * cols.length | 0], sq: Math.random() < .5 }));
  let f = 0;
  (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of ps) {
      p.vy += .45 * d; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
      if (p.sq) x.fillRect(-p.r * d / 2, -p.r * d / 4, p.r * d, p.r * d / 2); else { x.beginPath(); x.arc(0, 0, p.r * d / 2.5, 0, 7); x.fill(); }
      x.restore();
    }
    if (++f < 150) requestAnimationFrame(loop); else x.clearRect(0, 0, c.width, c.height);
  })();
}

// ---------------------------------------------------------------- демо вне Telegram
// Подставной сервер повторяет ответы настоящего, чтобы приложение можно было посмотреть в браузере.
const DM = { phase: "reg", profile: null, tw: [], ts: [], wg: { status: "none" }, mg: { status: "sent", market: "wb" }, excl: [] };
const D_WARD = { name: "Мария Иванова", phone: "+7 900 123-45-67", market: "ozon", city: "Казань", address: "ул. Баумана, 44",
  love: "свечи, аромапалочки, для релакса, травяной чай, мягкие пледы", nolove: "сладкое, статуэтки", links: "ozon.ru/t/Bx7Qa2 https://www.wildberries.ru/catalog/123456/detail.aspx" };
const D_ME = { name: "Анна Смирнова", phone: "+7 912 000-00-00", market: "wb", city: "Пермь", address: "ул. Ленина, 10",
  love: "книги, кофе и чай", nolove: "", links: "", complete: true, consent: 1 };
const D_USERS = ["Ольга Петрова", "Светлана Ким", "Дарья Орлова", "Елена Соколова", "Наталья Белова", "Ирина Козлова"];
function demoQR() {
  const c = document.createElement("canvas"); c.width = c.height = 240; const x = c.getContext("2d"), s = 8;
  x.fillStyle = "#fff"; x.fillRect(0, 0, 240, 240); x.fillStyle = "#222";
  for (let i = 0; i < 30; i++) for (let j = 0; j < 30; j++) if (Math.random() < .45) x.fillRect(i * s, j * s, s, s);
  [[0, 0], [168, 0], [0, 168]].forEach(([a, b]) => { x.fillStyle = "#222"; x.fillRect(a, b, 72, 72); x.fillStyle = "#fff"; x.fillRect(a + 12, b + 12, 48, 48); x.fillStyle = "#222"; x.fillRect(a + 22, b + 22, 28, 28); });
  return c.toDataURL("image/png");
}
function demoPing(t) { notify("warning"); toast(t); refresh(); }
function demoApi(a, d) { return new Promise(res => setTimeout(() => res(demoDo(a, d)), 250)).then(r => { if (r.ok === false) throw new Error(r.error); return r; }); }
function demoDo(a, d) {
  const now = Date.now() / 1000;
  if (a === "me") {
    const o = { phase: DM.phase, count: 23 + (DM.profile ? 1 : 0), budget: "1 500 ₽", regEnd: "2026-12-10T23:00:00+03:00",
      revealAt: "2026-12-11T10:00:00+03:00", sendBy: "2026-12-20T23:59:00+03:00", profile: DM.profile, isAdmin: true, firstName: "Анна" };
    if (DM.phase === "revealed" && DM.profile) Object.assign(o, { ward: D_WARD, wardThread: DM.tw, wardGift: DM.wg, santaThread: DM.ts, myGift: DM.mg });
    return o;
  }
  if (a === "save_profile") { if (DM.phase !== "reg") return { ok: false, error: "Запись уже закрыта" }; DM.profile = { ...d.profile, complete: true }; return { ok: true }; }
  if (a === "leave") { DM.profile = null; return { ok: true }; }
  if (a === "send_msg") {
    (d.to === "ward" ? DM.tw : DM.ts).push({ from: "me", text: d.text, t: now });
    if (d.to === "ward") setTimeout(() => { DM.tw.push({ from: "them", text: "Спасибо, Санта! Больше всего хочу плед, а ароматы люблю древесные 🌲", t: Date.now() / 1000 }); demoPing("✉️ Подопечная ответила на письмо"); }, 4000);
    return { ok: true };
  }
  if (a === "gift") {
    const op = d.op;
    if (op === "sent") DM.wg = { status: "sent", market: d.market, order: d.order || "" };
    if (op === "arrived") { DM.wg.status = "arrived"; setTimeout(() => { DM.wg.status = "going"; demoPing("🏃‍♀️ Мария сегодня идёт за подарком!"); }, 3500); }
    if (op === "code") DM.wg.status = "code";
    if (op === "going") { DM.mg.status = "going"; setTimeout(() => { Object.assign(DM.mg, { status: "code", codeImg: demoQR(), codeTxt: "4821" }); demoPing("🔑 Код от Санты пришёл!"); }, 3000); }
    if (op === "got") DM.mg = { status: "got", market: DM.mg.market };
    return { ok: true };
  }
  if (a === "complain") return { ok: true };
  if (a === "admin") {
    const ids = D_USERS.map((n, i) => ({ id: 100 + i, name: n, complete: i !== 5,
      sentStatus: DM.phase === "revealed" && i !== 5 ? ["none", "sent", "got", "arrived", "none"][i] : null }));
    if (DM.profile) ids.push({ id: 1, name: DM.profile.name, complete: true, sentStatus: DM.phase === "revealed" ? DM.wg.status : null });
    if (d.op === "stats") return { ok: true, phase: DM.phase, users: ids, excl: DM.excl };
    if (d.op === "excl") { DM.excl = d.pairs; return { ok: true }; }
    if (d.op === "draw") { DM.phase = "drawn"; return { ok: true, count: ids.filter(u => u.complete).length }; }
    if (d.op === "reveal") { DM.phase = "revealed"; return { ok: true, sent: ids.filter(u => u.complete).length }; }
    if (d.op === "remind") return { ok: true, sent: 2 };
    if (d.op === "finish") return { ok: true, deleted: 42 };
    return { ok: true };
  }
  return { ok: false, error: "Неизвестное действие" };
}
if (DEMO) {
  $("demo").hidden = false;
  document.querySelectorAll("[data-demo]").forEach(b => b.onclick = () => {
    haptic(); closeSheets(); const k = b.dataset.demo;
    document.querySelectorAll("[data-demo]").forEach(x => x.classList.toggle("on", x === b));
    if (k === "reg") { DM.phase = "reg"; DM.profile = null; }
    if (k === "joined") { DM.phase = "reg"; DM.profile = { ...D_ME }; }
    if (k === "reveal" || k === "game") {
      DM.phase = "revealed"; DM.profile = DM.profile || { ...D_ME };
      if (!DM.ts.length) DM.ts.push({ from: "them", text: "Я уже знаю, что ты любишь книги. А какой жанр больше: детективы или что-то уютное, про любовь?", t: Date.now() / 1000 - 3600 });
      if (k === "reveal") localStorage.removeItem(seenKey("rev")); else localStorage.setItem(seenKey("rev"), "1");
    }
    if (k === "admin") { deep = "admin"; }
    boot();
  });
  document.querySelector('[data-demo="reg"]').classList.add("on");
}

boot();
