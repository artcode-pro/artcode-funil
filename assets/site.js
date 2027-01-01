/* comum às 3 páginas: utm, pixel, animações, dúvidas, barra do celular */
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);
if ($("year")) $("year").textContent = new Date().getFullYear();
document.querySelectorAll("[data-cfg]").forEach(el => { el.textContent = CONFIG[el.dataset.cfg]; });

/* origem do anúncio: guarda e leva junto para a página seguinte */
const UTM = (() => {
  const p = new URLSearchParams(location.search), keys = ["utm_source", "utm_campaign", "utm_content", "nicho"];
  let saved = {}; try { saved = JSON.parse(sessionStorage.getItem("ac_utm") || localStorage.getItem("ac_utm") || "{}"); } catch (_) {}
  keys.forEach(k => { if (p.get(k)) saved[k] = p.get(k); });
  try { sessionStorage.setItem("ac_utm", JSON.stringify(saved)); localStorage.setItem("ac_utm", JSON.stringify(saved)); } catch (_) {}
  return saved;
})();
const qsUTM = (() => { const p = new URLSearchParams(); Object.entries(UTM).forEach(([k, v]) => p.set(k, v)); if (["claro", "preto"].includes(qTema.get("tema"))) p.set("tema", qTema.get("tema")); const s = p.toString(); return s ? "?" + s : ""; })();
/* versão por nicho (?nicho=dentista): troca os textos marcados com data-n-<nicho> */
const NICHO = /^[a-z]{3,20}$/.test(UTM.nicho || "") ? UTM.nicho : "";
if (NICHO) {
  document.documentElement.classList.add("n-" + NICHO);
  document.querySelectorAll(`[data-n-${NICHO}]`).forEach(el => { el.innerHTML = el.getAttribute(`data-n-${NICHO}`); });
}
if (NICHO === "corretor") document.querySelectorAll(".brand").forEach(a => a.setAttribute("href", "tsl.html")); // a VSL mostra dentista
document.querySelectorAll("a[data-keep]").forEach(a => { const [path, hash] = a.getAttribute("href").split("#"); a.href = path + qsUTM + (hash ? "#" + hash : ""); });

/* pixel */
if (CONFIG.pixelId) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq("init", CONFIG.pixelId); fbq("track", "PageView");
}
const track = (ev, data) => { if (window.fbq) fbq("track", ev, data || {}); };
const trackCustom = (ev, data) => { if (window.fbq) fbq("trackCustom", ev, data || {}); };
document.querySelectorAll("[data-cta]").forEach(a => a.addEventListener("click", () => track("InitiateCheckout", { content_name: "cta_" + a.dataset.cta })));

/* faixa de ramos */
if ($("band")) {
  const ramos = NICHO === "corretor" ? ["Corretores autônomos", "Imobiliárias", "Lançamentos", "Alto padrão", "Loteamentos", "Imóveis na planta", "Locação"] : NICHO === "dentista" ? ["Clínicas odontológicas", "Implantes", "Ortodontia", "Estética dental", "Harmonização", "Consultórios", "Alto valor"] : ["Corretores", "Imobiliárias", "Clínicas", "Hotéis e pousadas", "Consórcio", "Energia solar", "Móveis planejados", "Advocacia", "Alto valor"];
  const half = ramos.map(r => `<span>${r}<i></i></span>`).join("");
  $("band").innerHTML = half + half;
}

/* entrada em sequência */
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target); }), { threshold: .18, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".rv").forEach(el => io.observe(el));
const onceVisible = (el, fn, th = .35) => {
  if (!el) return;
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(); o.disconnect(); } }), { threshold: th });
  o.observe(el);
};

/* as 3 perguntas viram respostas */
const qcards = [...document.querySelectorAll(".q")];
onceVisible($("qs"), () => qcards.forEach((q, i) => setTimeout(() => q.classList.add("ok"), REDUCE ? 0 : 900 + i * 700)));

/* números contando */
document.querySelectorAll("[data-count]").forEach(el => onceVisible(el, () => {
  const to = +el.dataset.count, pre = el.dataset.prefix || "";
  if (REDUCE || to === 0) { el.textContent = pre + to; return; }
  const t0 = performance.now(), dur = 1400;
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + Math.round(to * e).toLocaleString("pt-BR"); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}, .6));

/* conversas do WhatsApp, em loop */
function playChat(box) {
  const ms = [...box.children];
  const run = () => {
    ms.forEach(m => m.classList.remove("show"));
    ms.forEach((m, i) => setTimeout(() => m.classList.add("show"), 500 + i * 1100));
    setTimeout(run, 500 + ms.length * 1100 + 3500);
  };
  if (REDUCE) ms.forEach(m => m.classList.add("show")); else run();
}
document.querySelectorAll("[data-chat]").forEach(b => onceVisible(b, () => playChat(b)));

/* celular: toque no link da bio e a página se monta */
const phone = $("phone");
onceVisible(phone, () => {
  if (REDUCE) { phone.classList.add("page"); return; }
  const loop = () => {
    phone.classList.remove("page", "tap-on");
    setTimeout(() => phone.classList.add("tap-on"), 1800);
    setTimeout(() => phone.classList.add("page"), 2500);
    setTimeout(loop, 9500);
  };
  loop();
});

/* dúvidas */
document.querySelectorAll(".fq button").forEach(b => b.addEventListener("click", () => {
  const f = b.parentElement, open = !f.classList.contains("open");
  document.querySelectorAll(".fq").forEach(x => { x.classList.remove("open"); x.querySelector("button").setAttribute("aria-expanded", "false"); });
  if (open) { f.classList.add("open"); b.setAttribute("aria-expanded", "true"); }
}));

/* barra fixa no celular: aparece depois do topo e some perto do fim */
const mbar = $("mbar");
if (mbar) {
  let pastHero = false, atEnd = false;
  const sync = () => mbar.classList.toggle("show", pastHero && !atEnd);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sync(); }).observe(document.querySelector(".hero"));
  const end = document.querySelector("[data-hide-bar]");
  if (end) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; sync(); }, { threshold: .05 }).observe(end);
}
