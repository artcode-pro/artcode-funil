/* formulário: uma pergunta por tela, pontos e temperatura (o cliente não vê) */
/* pts = pontos da qualificação (0 a 16, invisíveis para o cliente) */
const Q = [
  { id: "contato", grp: "Contato", type: "contact", title: "Para começar, como a gente te encontra?", help: "É por aqui que o Yago vai te chamar." },
  { id: "ramo", grp: "O negócio", type: "single", title: "Qual é o seu ramo?", other: "ramo_outro",
    opts: ["Corretor de imóveis", "Imobiliária ou construtora", "Clínica ou consultório", "Advocacia", "Hotel ou pousada", "Consórcio ou crédito", "Energia solar", "Móveis planejados", "Outro"] },
  { id: "o_que_vende", grp: "O negócio", type: "text", title: "O que você vende, e para quem?", help: "Ex.: implantes para adultos que perderam dentes; apartamentos de alto padrão para famílias.", ph: "Escreva do seu jeito", long: true },
  { id: "origem", grp: "O negócio", type: "single", title: "De onde vem a maioria dos seus clientes hoje?",
    opts: ["Indicação", "Instagram", "Anúncios pagos", "Google", "Portais ou marketplaces", "Passam na frente da loja"] },
  { id: "perguntas_cliente", grp: "O negócio", type: "text", title: "O que o seu cliente mais pergunta antes de fechar?", help: "As dúvidas que você responde todo dia no WhatsApp.", ph: "Ex.: quanto tempo leva, se parcela, se dói…", long: true },
  { id: "diferencial", grp: "O negócio", type: "text", title: "Por que o cliente deveria escolher você e não o concorrente?", help: "O que você faz que os outros não fazem.", ph: "Seu diferencial", long: true },
  { id: "perde_cliente", grp: "O negócio", type: "single", title: "Quando você perde um cliente, normalmente é porque ele…",
    opts: ["Pergunta o preço e some", "Diz que vai pensar e não volta", "Fecha com alguém mais barato", "Demora para ser respondido", "Não entende o que eu faço"] },
  { id: "tem_site", grp: "O negócio", type: "single", title: "Você já tem site ou página?",
    opts: ["Não tenho", "Só um link com botões (Linktree e parecidos)", "Tenho, mas está desatualizado", "Tenho e funciona bem"] },
  { id: "ticket", grp: "Seu cliente", type: "single", title: "Quanto vale, em média, um cliente fechado para você?",
    opts: [["Até R$ 500", 0], ["De R$ 500 a R$ 2 mil", 1], ["De R$ 2 mil a R$ 10 mil", 2], ["Mais de R$ 10 mil", 3]] },
  { id: "frequencia", grp: "Seu cliente", type: "single", title: "Com que frequência muda o que você vende ou apresenta?",
    opts: [["Quase nunca", 2], ["Algumas vezes por ano", 2], ["Todo mês", 1], ["Muda toda semana", 0]] },
  { id: "anuncia", grp: "Seu cliente", type: "single", title: "Você faz anúncios pagos hoje?",
    opts: [["Sim, todo mês", 3], ["Já fiz, mas parei", 2], ["Nunca fiz, mas quero", 1], ["Não pretendo", 0]] },
  { id: "prazo", grp: "Momento", type: "single", title: "Quando você quer ter a página no ar?",
    opts: [["O quanto antes", 3], ["Nos próximos 30 dias", 2], ["Em 2 ou 3 meses", 1], ["Estou só pesquisando", 0]] },
  { id: "investimento", grp: "Momento", type: "single", title: () => `A estrutura completa fica na faixa de ${CONFIG.precoFaixa}. Isso cabe para você hoje?`, help: "O valor exato só depois de você ver o modelo.",
    opts: [["Cabe", 3], ["Cabe se for parcelado", 2], ["Preciso entender melhor", 1], ["Não cabe neste momento", 0]] },
  { id: "decisor", grp: "Momento", type: "single", title: "Quem decide essa contratação?",
    opts: [["Eu decido", 2], ["Decido junto com sócio ou família", 1], ["Outra pessoa decide", 0]] },
  { id: "interesses", grp: "Para depois", type: "multi", title: "Depois da página no ar, você teria interesse em…", help: "Pode marcar mais de um. Não muda o modelo, é só para depois.",
    opts: ["Anúncios no Instagram e Facebook", "Visual e identidade da marca", "Vídeos para o Instagram", "Atendimento automático no WhatsApp", "Nenhum por agora"] }
];
const A = {};
let cur = 0, dir = 1;
const body = document.getElementById("app-body"), nextB = document.getElementById("app-next"), backB = document.getElementById("app-back");
const optVal = o => Array.isArray(o) ? o[0] : o;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const L = i => String.fromCharCode(65 + i);
const onlyDigits = s => (s || "").replace(/\D/g, "");
/* tira o +55 se a pessoa digitou o código do país (até 13 dígitos) */
const normPhone = v => { let d = onlyDigits(v).slice(0, 13); if (d.length > 11 && d.startsWith("55")) d = d.slice(2); return d.slice(0, 11); };
function maskPhone(v) {
  const d = normPhone(v);
  if (d.length <= 2) return d ? "(" + d : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function render() {
  const q = Q[cur];
  document.getElementById("app-n").textContent = cur + 1;
  document.getElementById("app-t").textContent = Q.length;
  document.getElementById("app-grp").textContent = q.grp;
  document.getElementById("app-prog").style.width = (cur / Q.length * 100) + "%";
  backB.hidden = cur === 0;
  const title = typeof q.title === "function" ? q.title() : q.title;
  let h = `<div class="scr${dir < 0 ? " back" : ""}"><div class="grp">${esc(q.grp)}</div><h3>${esc(title)}</h3>${q.help ? `<p class="help">${esc(q.help)}</p>` : `<p class="help"></p>`}`;
  if (q.type === "contact") {
    const v = A.contato || {};
    const f = (id, label, ph, extra = "") => `<div class="fld" data-f="${id}"><label for="f-${id}">${label}</label><input id="f-${id}" ${extra} placeholder="${ph}" value="${esc(v[id] || "")}"><span class="e"></span></div>`;
    h += f("nome", "Seu nome", "Como você quer ser chamado", 'autocomplete="name"');
    h += `<div class="row2">${f("whatsapp", "WhatsApp com DDD", "(00) 00000-0000", 'inputmode="tel" autocomplete="tel"')}${f("empresa", "Nome da empresa", "Como aparece para o cliente", 'autocomplete="organization"')}</div>`;
    h += `<div class="row2">${f("instagram", "Instagram da empresa", "@suaempresa ou “não tenho”", 'autocapitalize="off"')}${f("cidade", "Cidade", "Cidade e estado", 'autocomplete="address-level2"')}</div>`;
    h += `<p class="consent">Ao continuar, você aceita que a Art Code fale com você pelo WhatsApp sobre o seu modelo.</p>`;
  } else if (q.type === "text") {
    h += `<div class="fld" data-f="${q.id}"><textarea id="f-${q.id}" rows="${q.long ? 4 : 2}" placeholder="${esc(q.ph || "")}">${esc(A[q.id] || "")}</textarea><span class="e"></span></div>`;
  } else {
    const sel = q.type === "multi" ? (A[q.id] || []) : [A[q.id]];
    h += `<div class="opts${q.opts.length > 6 ? " two" : ""}">` + q.opts.map((o, i) => `<button type="button" class="opt${sel.includes(optVal(o)) ? " sel" : ""}" data-v="${esc(optVal(o))}"><span class="k">${L(i)}</span>${esc(optVal(o))}</button>`).join("") + `</div>`;
    if (q.other) h += `<div class="fld" data-f="${q.other}" style="margin-top:12px;${A[q.id] === "Outro" ? "" : "display:none"}"><input id="f-${q.other}" placeholder="Qual?" value="${esc(A[q.other] || "")}"><span class="e"></span></div>`;
  }
  body.innerHTML = h + `</div>`;
  nextB.firstChild.textContent = cur === Q.length - 1 ? "Enviar respostas" : "Continuar";
  nextB.style.display = q.type === "single" && !q.other ? "none" : "";
  if (q.type === "single" && A[q.id]) nextB.style.display = "";

  body.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
    const v = b.dataset.v;
    if (q.type === "multi") {
      let s = A[q.id] || [];
      if (v === "Nenhum por agora") s = s.includes(v) ? [] : [v];
      else { s = s.filter(x => x !== "Nenhum por agora"); s = s.includes(v) ? s.filter(x => x !== v) : s.concat(v); }
      A[q.id] = s;
      body.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", s.includes(x.dataset.v)));
      return;
    }
    A[q.id] = v;
    body.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b));
    if (q.other) {
      const of = body.querySelector(`[data-f="${q.other}"]`);
      of.style.display = v === "Outro" ? "" : "none";
      nextB.style.display = "";
      if (v === "Outro") { of.querySelector("input").focus(); return; }
    }
    setTimeout(advance, REDUCE ? 0 : 260);
  }));
  const wa = body.querySelector("#f-whatsapp");
  if (wa) wa.addEventListener("input", () => { wa.value = maskPhone(wa.value); });
  const first = body.querySelector("input, textarea");
  if (first && !matchMedia("(hover: none)").matches && started) first.focus({ preventScroll: true });
}

function setErr(name, msg) { const f = body.querySelector(`[data-f="${name}"]`); if (!f) return; f.classList.toggle("err", !!msg); f.querySelector(".e").textContent = msg || ""; }
function collect() {
  const q = Q[cur];
  if (q.type === "contact") {
    const v = {}; ["nome", "whatsapp", "empresa", "instagram", "cidade"].forEach(k => { v[k] = body.querySelector("#f-" + k).value.trim(); });
    A.contato = v;
    let ok = true;
    const need = { nome: "Escreva o seu nome", empresa: "Escreva o nome da empresa", instagram: "Escreva o @ ou “não tenho”", cidade: "Escreva a cidade" };
    Object.keys(need).forEach(k => { const bad = v[k].length < 2; setErr(k, bad ? need[k] : ""); if (bad) ok = false; });
    if (v.nome.length >= 2 && /[\d@]|\.[a-z]{2,3}\b/i.test(v.nome)) { setErr("nome", "Escreva só o seu nome, sem números ou site"); ok = false; }
    const d = normPhone(v.whatsapp); v.whatsapp = maskPhone(d); const badW = d.length < 10 || d.length > 11; setErr("whatsapp", badW ? "Confira o número com DDD" : ""); if (badW) ok = false;
    return ok;
  }
  if (q.type === "text") {
    const t = body.querySelector("textarea").value.trim(); A[q.id] = t;
    const bad = t.length < 3; setErr(q.id, bad ? "Escreva pelo menos uma frase curta" : ""); return !bad;
  }
  if (q.type === "multi") { if (!(A[q.id] || []).length) { shake(); return false; } return true; }
  if (!A[q.id]) { shake(); return false; }
  if (q.other && A[q.id] === "Outro") { const t = body.querySelector("#f-" + q.other).value.trim(); A[q.other] = t; if (t.length < 2) { setErr(q.other, "Escreva o seu ramo"); return false; } }
  else if (q.other) A[q.other] = "";
  return true;
}
function shake() { const o = body.querySelector(".opts"); if (!o || REDUCE) return; o.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 300 }); }
let started = false;
function advance() {
  if (!collect()) return;
  if (cur === 0 && !started) { started = true; }
  if (cur === 0) { track("Contact"); sendPartial(); }
  if (cur === Q.length - 1) return finish();
  cur++; dir = 1; render(); scrollApp();
}
function scrollApp() { const r = document.getElementById("app").getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .4) scrollTo({ top: scrollY + r.top - 80, behavior: REDUCE ? "auto" : "smooth" }); }
nextB.addEventListener("click", () => { started = true; advance(); });
backB.addEventListener("click", () => { if (cur > 0) { if (Q[cur].type === "text") A[Q[cur].id] = body.querySelector("textarea").value.trim(); cur--; dir = -1; render(); } });
body.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  if (e.target.tagName === "TEXTAREA" && e.shiftKey) return;
  if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") { e.preventDefault(); started = true; advance(); }
});
body.addEventListener("focusin", () => { started = true; });

/* pontos, temperatura e alerta (o cliente não vê) */
function score() {
  let p = 0;
  Q.forEach(q => { if (q.type !== "single") return; const o = q.opts.find(o => Array.isArray(o) && o[0] === A[q.id]); if (o) p += o[1]; });
  let t = p >= 11 ? "QUENTE" : p >= 6 ? "MORNO" : "FRIO";
  if ((A.prazo === "Estou só pesquisando" || A.investimento === "Não cabe neste momento") && t === "QUENTE") t = "MORNO";
  const alerta = A.frequencia === "Muda toda semana" ? "MUDA TODA SEMANA: entender antes de marcar" : "";
  return { p, t, alerta };
}
function pad(n) { return String(n).padStart(2, "0"); }
function sendRow(row) {
  if (!CONFIG.planilhaUrl) return;
  fetch(CONFIG.planilhaUrl, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row) }).catch(() => {});
}
/* contato gravado já na primeira tela, para não perder quem para no meio (uma vez por número) */
function sendPartial() {
  const n = A.contato.whatsapp;
  try { if (sessionStorage.getItem("ac_parcial") === n) return; sessionStorage.setItem("ac_parcial", n); } catch (_) {}
  sendRow(makeRow({ p: "", t: "INCOMPLETO", alerta: "Se houver outra linha com este WhatsApp, vale a outra" }));
}
function makeRow(s) {
  const c = A.contato, d = new Date();
  return {
    enviado_em: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
    nome: c.nome, whatsapp: c.whatsapp, empresa: c.empresa, instagram: c.instagram, cidade: c.cidade,
    ramo: A.ramo, ramo_outro: A.ramo_outro || "", o_que_vende: A.o_que_vende, ticket: A.ticket, origem: A.origem,
    perguntas_cliente: A.perguntas_cliente, diferencial: A.diferencial, perde_cliente: A.perde_cliente, tem_site: A.tem_site,
    frequencia: A.frequencia, anuncia: A.anuncia, prazo: A.prazo, investimento: A.investimento, decisor: A.decisor,
    interesses: (A.interesses || []).join("; "), pontos: s.p, temperatura: s.t, alerta: s.alerta,
    utm_source: UTM.utm_source || "", utm_campaign: UTM.utm_campaign || "", utm_content: UTM.utm_content || ""
  };
}
function finish() {
  const s = score(), c = A.contato, row = makeRow(s);
  try { const all = JSON.parse(localStorage.getItem("ac_leads") || "[]"); all.push(row); localStorage.setItem("ac_leads", JSON.stringify(all)); } catch (_) {}
  sendRow(row);
  track("Lead", { content_name: s.t });
  document.getElementById("app-prog").style.width = "100%";
  document.getElementById("app-n").textContent = Q.length;
  document.getElementById("app-grp").textContent = "Pronto";
  document.getElementById("app-foot").style.display = "none";
  const first = esc(c.nome.split(" ")[0]);
  const msg = encodeURIComponent(`Oi, Yago! Sou ${c.nome}, da ${c.empresa}. Acabei de responder o formulário da Art Code.`);
  body.innerHTML = `<div class="scr done"><div class="ok"><svg width="44" height="44" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h3 class="disp">Recebido, ${first}.</h3>
    <p>Vou olhar as suas respostas e o Instagram da ${esc(c.empresa)} e te chamo no WhatsApp ${esc(c.whatsapp)} para mostrar o modelo.</p>
    ${CONFIG.whatsapp ? `<a class="btn btn-red shine" href="https://wa.me/${onlyDigits(CONFIG.whatsapp)}?text=${msg}" target="_blank" rel="noopener">Se preferir, me chame agora<span class="ar"><svg width="16" height="16"><use href="#wa"/></svg></span></a>` : ""}</div>`;
}
render();
