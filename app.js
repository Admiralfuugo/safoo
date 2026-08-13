/* ============================================================
   SAFOO BURGER — QORA ZAMONAVIY MENYU
   ------------------------------------------------------------
   Hammasi shu faylda: telefon, Telegram, manzil va menyu.
   HTML/CSSga tegish shart emas.
   ============================================================ */

const CONFIG = {
  PHONE: "+998944356777",
  PHONE_DISPLAY: "+998 94 435 67 77",
  TELEGRAM: "Afzalek",   // buyurtma tushadigan Telegram username (@ belgisisiz)

  // TO'LIQ AVTOMATIK REJIM (Telegram bot orqali):
  // 1) Telegram'da @BotFather ga /newbot yozib bot oching, TOKEN oling.
  // 2) Botga o'zingizdan bitta xabar yuboring, so'ng quyidagi manzilni oching:
  //    https://api.telegram.org/bot<TOKEN>/getUpdates  → "chat":{"id": ...} ni ko'ring.
  // 3) Ikkalasini shu yerga yozing — buyurtma mijoz hech narsa qilmasdan sizga tushadi.
  BOT_TOKEN: "",
  BOT_CHAT_ID: "",

  // Footer'dagi ijtimoiy tarmoqlar (bo'sh qoldirsangiz ko'rinmaydi)
  TG_CHANNEL: "",  // masalan: "https://t.me/safoo_burger"
  INSTAGRAM: "",   // masalan: "https://instagram.com/safoo_burger"

  LOCATION: {
    address: "Safoo Burger — xaritada belgilangan manzil. Yo'nalish uchun tugmani bosing.",
    lat: 41.16797387132862,
    lng: 71.50882427558335,
    embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2651.4984741613735!2d71.50882427558335!3d41.16797387132862!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38a4c9004e08653d%3A0x89162167f618ad79!2sSafoo%20burger!5e1!3m2!1sen!2s!4v1786561470873!5m2!1sen!2s",
  },
};

/* MENYU — narxlar asl menyudan, o'zgartirilmagan */
const MENU = [
  {
    id: "hotdog", title: "Hot-Dog", emoji: "🌭", note: "8 xil tanlov",
    items: [
      { id: "hd1", name: "Hot dog oddiy", price: 12000 },
      { id: "hd2", name: "Hot dog dvaynoy", price: 14000 },
      { id: "hd3", name: "Hot dog Kanada", price: 15000 },
      { id: "hd4", name: "Hot dog Kanada katta", price: 17000 },
      { id: "hd5", name: "Hot dog xaggi", price: 25000 },
      { id: "hd6", name: "Hot dog qazi mini", price: 19000 },
      { id: "hd7", name: "Hot dog qazi o'rta", price: 23000 },
      { id: "hd8", name: "Hot dog qazi katta", price: 25000 },
    ],
  },
  {
    id: "lavash", title: "Lavash", emoji: "🌯", note: "to'yimli o'ram",
    items: [
      { id: "lv1", name: "Lavash mini", price: 25000 },
      { id: "lv2", name: "Lavash obichniy", price: 30000 },
      { id: "lv3", name: "Lavash sirli", desc: "eritilgan pishloq bilan", price: 35000 },
      { id: "lv4", name: "Lavash qazili", desc: "qazi qo'shilgan", price: 40000 },
    ],
  },
  {
    id: "kfc", title: "KFC / FRI", emoji: "🍗", note: "qarsildoq tovuq",
    items: [
      { id: "kf1", name: "Kfs 200 gram", price: 25000 },
      { id: "kf2", name: "Kfs 300 gram", price: 35000 },
      { id: "kf3", name: "Kfs 1 kg", desc: "katta davra uchun", price: 105000 },
    ],
  },
  {
    id: "buger", title: "Burger", emoji: "🍔", note: "donar",
    items: [
      { id: "bg1", name: "Donar obichniy", price: 25000 },
      { id: "bg2", name: "Donar sirli", desc: "pishloqli", price: 30000 },
    ],
  },
  {
    id: "shashlik", title: "Shashlik", emoji: "🍢", note: "cho'g'da pishgan",
    items: [
      { id: "sh1", name: "Qiyma", price: 15000 },
      { id: "sh2", name: "To'rg'amchi", price: 20000 },
    ],
  },
  {
    id: "ichimlik", title: "Ichimliklar", emoji: "☕", note: "issiq va muzdek",
    items: [
      { id: "ic1", name: "Choy: qora / ko'k", price: 3000 },
      { id: "ic2", name: "Choy novvot", price: 10000 },
      { id: "ic3", name: "Kofe Nescafe 3/1", price: 5000 },
      { id: "ic4", name: "Kofe kapuchino", price: 8000 },
      { id: "ic5", name: "Kofe kapuchino katta", price: 10000 },
    ],
  },
];

/* ============================================================
   PASTDAGI KODGA TEGISH SHART EMAS
   ============================================================ */

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const fmt = (n) => n.toLocaleString("uz-UZ").replace(/,/g, " ");

const BYID = {};
const EMOJI = {};
MENU.forEach((c) => c.items.forEach((i) => {
  BYID[i.id] = i;
  EMOJI[i.id] = c.emoji;
}));

// ---------------- SAVAT ----------------
let cart = {};
try { cart = JSON.parse(localStorage.getItem("safoo_cart") || "{}"); } catch (e) { cart = {}; }
Object.keys(cart).forEach((id) => { if (!BYID[id]) delete cart[id]; });

const save = () => localStorage.setItem("safoo_cart", JSON.stringify(cart));
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(cart).reduce((s, [id, q]) => s + BYID[id].price * q, 0);

function setQty(id, q) {
  if (q <= 0) delete cart[id];
  else cart[id] = q;
  save();
  syncRow(id);
  syncCart();
  if (!$("#sheet").hidden) renderSheet();
}

// ---------------- MENYU ----------------
function renderMenu() {
  $("#menuGrid").innerHTML = MENU.map(
    (c) => `
    <section class="cat reveal" id="cat-${c.id}">
      <div class="cat__head">
        <span class="cat__emoji">${c.emoji}</span>
        <h3>${c.title}<small>${c.note || ""}</small></h3>
      </div>
      ${c.items.map(rowHTML).join("")}
    </section>`
  ).join("");
}

function rowHTML(i) {
  return `
  <div class="row" data-id="${i.id}">
    <div class="row__name">${i.name}${i.desc ? `<em>${i.desc}</em>` : ""}</div>
    <div class="row__dots"></div>
    <div class="row__price">${fmt(i.price)} <small>so'm</small></div>
    <div class="row__ctrl">${ctrlHTML(i.id, cart[i.id] || 0)}</div>
  </div>`;
}

function ctrlHTML(id, q) {
  if (q === 0) {
    return `<button class="add" data-add="${id}" aria-label="Savatga qo'shish">+</button>`;
  }
  return `<div class="step">
    <button data-sub="${id}" aria-label="Kamaytirish">−</button>
    <b>${q}</b>
    <button class="plus" data-add="${id}" aria-label="Qo'shish">+</button>
  </div>`;
}

function syncRow(id) {
  $$(`.row[data-id="${id}"] .row__ctrl`).forEach(
    (el) => (el.innerHTML = ctrlHTML(id, cart[id] || 0))
  );
}

document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  const sub = e.target.closest("[data-sub]");
  if (add) {
    setQty(add.dataset.add, (cart[add.dataset.add] || 0) + 1);
    bump();
  } else if (sub) {
    setQty(sub.dataset.sub, (cart[sub.dataset.sub] || 0) - 1);
  }
});

// ---------------- SAVAT UI ----------------
function syncCart() {
  const n = count();
  $("#cartCount").textContent = n;
  const bar = $("#cartbar");
  bar.hidden = n === 0;
  $("#barCount").textContent = n;
  $("#barTotal").textContent = fmt(total()) + " so'm";
  // mobil tab-bar badge
  const tc = $("#tabCount");
  tc.hidden = n === 0;
  tc.textContent = n;
}

function bump() {
  const b = $("#cartOpen");
  b.classList.remove("bump");
  void b.offsetWidth;
  b.classList.add("bump");
}

// ---------------- SAVAT OYNASI ----------------
/* Savat ochilganda orqa fon surilmasin.
   Mobil brauzerlarda oddiy overflow:hidden sahifani boshiga otib yuboradi —
   shuning uchun scroll holatini saqlab, yopilganda qaytaramiz. */
let scrollY = 0;

function openSheet() {
  renderSheet();
  scrollY = window.scrollY;
  document.body.style.position = "fixed";
  document.body.style.top = `-${scrollY}px`;
  document.body.style.width = "100%";
  $("#sheet").hidden = false;
}

function closeSheet() {
  $("#sheet").hidden = true;
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  window.scrollTo(0, scrollY);
}

function renderSheet() {
  const entries = Object.entries(cart);
  $("#sheetItems").innerHTML = entries.length
    ? entries.map(([id, q]) => {
        const p = BYID[id];
        return `
        <div class="sitem">
          <span class="sitem__emoji">${EMOJI[id]}</span>
          <div class="sitem__info">
            <div class="sitem__name">${p.name}</div>
            <div class="sitem__sum">${q} × ${fmt(p.price)} = ${fmt(p.price * q)} so'm</div>
            <button class="sitem__rm" data-rm="${id}">o'chirish</button>
          </div>
          <div class="step">
            <button data-sub="${id}" aria-label="Kamaytirish">−</button>
            <b>${q}</b>
            <button class="plus" data-add="${id}" aria-label="Qo'shish">+</button>
          </div>
        </div>`;
      }).join("")
    : `<p class="sheet__empty">Savat bo'sh 🍔<br>Menyudan «+» bosib taom tanlang.</p>`;
  $("#sheetTotal").textContent = fmt(total()) + " so'm";
}

$("#cartOpen").addEventListener("click", openSheet);
$("#cartbar").addEventListener("click", openSheet);
$$("[data-open-cart]").forEach((b) => b.addEventListener("click", openSheet));
$("#sheet").addEventListener("click", (e) => {
  if (e.target.hasAttribute("data-close")) closeSheet();
  const rm = e.target.closest("[data-rm]");
  if (rm) setQty(rm.dataset.rm, 0);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSheet();
});
$("#clearBtn").addEventListener("click", () => {
  cart = {};
  save();
  renderMenu();
  initReveal(true);
  syncCart();
  renderSheet();
});

// ---------------- BUYURTMA (chek formatida) ----------------

// Mijoz ma'lumotlarini eslab qolish
function loadCustomer() {
  try {
    const c = JSON.parse(localStorage.getItem("safoo_customer") || "{}");
    if (c.name) $("#custName").value = c.name;
    if (c.phone) $("#custPhone").value = c.phone;
    if (c.addr) $("#custAddr").value = c.addr;
  } catch (e) { /* bo'sh */ }
}
function saveCustomer(c) {
  localStorage.setItem("safoo_customer", JSON.stringify(c));
}

// Buyurtma raqami: sana + kunlik hisoblagich (masalan 1308-04)
function orderNumber() {
  const d = new Date();
  const day = `${String(d.getDate()).padStart(2, "0")}${String(d.getMonth() + 1).padStart(2, "0")}`;
  let n = 1;
  try {
    const s = JSON.parse(localStorage.getItem("safoo_orderno") || "{}");
    n = s.day === day ? s.n + 1 : 1;
    localStorage.setItem("safoo_orderno", JSON.stringify({ day, n }));
  } catch (e) { /* bo'sh */ }
  return `${day}-${String(n).padStart(2, "0")}`;
}

function receiptText(cust) {
  const d = new Date();
  const dd = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  const tt = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const L = "━━━━━━━━━━━━━━━━━━━━";

  const lines = [
    "🧾 SAFOO BURGER",
    L,
    `📅 Sana:      ${dd} · ${tt}`,
    `🔢 Buyurtma:  №${orderNumber()}`,
    L,
  ];

  Object.entries(cart).forEach(([id, q], k) => {
    const p = BYID[id];
    lines.push(`${k + 1}. ${EMOJI[id]} ${p.name}`);
    lines.push(`    ${q} × ${fmt(p.price)} = ${fmt(p.price * q)} so'm`);
  });

  lines.push(
    L,
    `📦 Taomlar soni:  ${count()} ta`,
    `💰 JAMI:  ${fmt(total())} SO'M`,
    L,
    `👤 Mijoz:   ${cust.name}`,
    `📞 Telefon: ${cust.phone}`,
  );
  if (cust.addr) lines.push(`📍 Manzil:  ${cust.addr}`);
  else lines.push(`🏃 Olib ketish (manzil ko'rsatilmagan)`);

  lines.push(
    L,
    "✅ Buyurtmani tasdiqlash uchun",
    `qo'ng'iroq qilamiz: ${cust.phone}`,
    "",
    "🍔 Safoo Burger · 00:90-23:00/7",
    `☎️ ${CONFIG.PHONE_DISPLAY}`
  );
  return lines.join("\n");
}

$("#orderBtn").addEventListener("click", () => {
  if (count() === 0) { toast("Savat bo'sh"); return; }

  // Ism va telefon majburiy — chek to'liq bo'lishi uchun
  const name = $("#custName").value.trim();
  const phone = $("#custPhone").value.trim();
  const addr = $("#custAddr").value.trim();

  let ok = true;
  $("#custName").classList.toggle("err", !name);
  $("#custPhone").classList.toggle("err", phone.replace(/\D/g, "").length < 7);
  if (!name) ok = false;
  if (phone.replace(/\D/g, "").length < 7) ok = false;
  if (!ok) { toast("Ism va telefon raqamingizni yozing 🙏"); return; }

  const cust = { name, phone, addr };
  saveCustomer(cust);

  const receipt = receiptText(cust);

  // 1-REJIM: Bot sozlangan bo'lsa — buyurtma O'ZI yuboriladi, mijoz hech narsa bosmaydi
  if (CONFIG.BOT_TOKEN && CONFIG.BOT_CHAT_ID) {
    sendViaBot(receipt);
    return;
  }

  // 2-REJIM: to'g'ridan-to'g'ri @Afzalek (CONFIG.TELEGRAM) profiliga o'tkazamiz.
  // MUHIM: Telegram xavfsizlik sababli shaxsiy chatga matnni URL orqali
  // oldindan to'ldirishga ruxsat bermaydi — shuning uchun chekni clipboard'ga
  // nusxalab, to'g'ridan-to'g'ri Afzalek bilan chatni ochamiz; mijoz shunchaki
  // joylab (paste) «Yuborish»ni bosadi.
  try { navigator.clipboard?.writeText(receipt); } catch (e) { /* eski brauzer */ }
  toast("📋 Chek nusxalandi — Telegram ochilyapti, joylab yuboring");

  // location.href — window.open'dan farqli, mobil brauzerlar bloklamaydi
  window.location.href = `https://t.me/${CONFIG.TELEGRAM}`;
});

// Bot orqali to'g'ridan-to'g'ri yuborish
function sendViaBot(receipt) {
  toast("⏳ Buyurtma yuborilmoqda...");
  fetch(`https://api.telegram.org/bot${CONFIG.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CONFIG.BOT_CHAT_ID, text: receipt }),
  })
    .then((r) => r.json())
    .then((res) => {
      if (!res.ok) throw new Error("bot xato");
      cart = {};
      save();
      renderMenu();
      initReveal(true);
      syncCart();
      closeSheet();
      toast("✅ Buyurtmangiz qabul qilindi! Tez orada qo'ng'iroq qilamiz 📞");
    })
    .catch(() => {
      try { navigator.clipboard?.writeText(receipt); } catch (e) { /* */ }
      toast("Internet bilan muammo — chek nusxalandi, Telegram'ga joylang");
      window.location.href = `https://t.me/share/url?url=${encodeURIComponent(receipt)}`;
    });
}

// ---------------- TOAST ----------------
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2400);
}

// ---------------- KONTAKT / XARITA ----------------
function renderStatic() {
  $$("[data-phone-href]").forEach((a) => (a.href = "tel:" + CONFIG.PHONE));
  $$("[data-phone-text]").forEach((el) => (el.textContent = CONFIG.PHONE_DISPLAY));

  const L = CONFIG.LOCATION;
  $("#locAddr").textContent = L.address;
  $("#map").innerHTML =
    `<iframe src="${L.embed}" loading="lazy" allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin" title="Safoo Burger xaritada"></iframe>`;
  const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${L.lat},${L.lng}`;
  $("#dirGoogle").href = gmaps;
  $("#dirYandex").href = `https://yandex.com/maps/?rtext=~${L.lat},${L.lng}`;
  $("#footMaps").href = gmaps;

  // Footer ijtimoiy tarmoqlar
  const s = [];
  if (CONFIG.TG_CHANNEL) s.push(`<a href="${CONFIG.TG_CHANNEL}" target="_blank" rel="noopener">✈️ Telegram</a>`);
  if (CONFIG.INSTAGRAM) s.push(`<a href="${CONFIG.INSTAGRAM}" target="_blank" rel="noopener">📸 Instagram</a>`);
  $("#social").innerHTML = s.join("");
}

// ---------------- SCROLLSPY (navbar + tab-bar aktiv bo'limi) ----------------
function initSpy() {
  const sections = ["top", "menyu", "manzil", "aloqa"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        $$("[data-spy]").forEach((a) =>
          a.classList.toggle("active", a.dataset.spy === id));
        $$("[data-spy-tab]").forEach((a) =>
          a.classList.toggle("active", a.dataset.spyTab === id));
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => spy.observe(s));
}

// ---------------- REVEAL ----------------
function initReveal(instant = false) {
  const els = $$(".cat, .info div, .place__text, .place__map");
  if (instant) { els.forEach((el) => el.classList.add("reveal", "show")); return; }
  const obs = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("show");
          obs.unobserve(en.target);
        }
      }),
    { threshold: 0.06 }
  );
  els.forEach((el) => { el.classList.add("reveal"); obs.observe(el); });
}

// ---------------- START ----------------
renderMenu();
syncCart();
renderStatic();
initReveal();
initSpy();
loadCustomer();
