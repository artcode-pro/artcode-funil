/* VSL: começa sem som; o botão para a próxima página aparece quando faltam CONFIG.liberarFaltando segundos.
   Conta os segundos realmente assistidos: pular o vídeo para a frente não libera. */
(() => {
  const v = $("vid"), pl = $("player"), gate = $("gate"), left = $("gate-left"), fg = $("gate-fg"), note = $("gate-note");
  const KEY = "ac_vsl_ok2", C = 150.8;
  let watched = 0, last = 0, seeking = false, unlocked = false, dur = 0, started = false;
  const marcos = [10, 30, 60]; // segundos assistidos com som que viram evento no pixel: VSL10s, VSL30s, VSL60s
  const fmt = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  function unlock(save) {
    if (unlocked) return;
    unlocked = true; gate.classList.add("open");
    note.innerHTML = "<b>Liberado.</b> Toque no botão para continuar.";
    if (save) { try { localStorage.setItem(KEY, "1"); } catch (_) {} trackCustom("VSLLiberado"); }
  }
  try { if (localStorage.getItem(KEY)) unlock(false); } catch (_) {}
  function upd() {
    if (!dur) return;
    $("pbar").style.transform = `scaleX(${Math.min(1, v.currentTime / dur)})`;
    if (unlocked) return;
    const target = Math.max(1, dur - CONFIG.liberarFaltando), rem = Math.max(0, target - watched);
    left.textContent = fmt(Math.ceil(rem));
    fg.style.strokeDashoffset = C * (1 - Math.min(1, watched / target));
    if (rem <= 0) unlock(true);
  }
  v.addEventListener("loadedmetadata", () => { dur = v.duration; upd(); });
  v.addEventListener("timeupdate", () => {
    const t = v.currentTime, dt = t - last;
    if (!seeking && !v.paused && dt > 0 && dt < 1.5) watched += dt;
    last = t; upd();
    while (started && marcos.length && watched >= marcos[0]) trackCustom("VSL" + marcos.shift() + "s");
  });
  v.addEventListener("seeking", () => { seeking = true; });
  v.addEventListener("seeked", () => { seeking = false; last = v.currentTime; });
  v.addEventListener("play", () => pl.classList.remove("paused"));
  v.addEventListener("pause", () => pl.classList.add("paused"));
  v.addEventListener("ended", () => { pl.classList.add("paused"); upd(); });
  v.addEventListener("error", () => { pl.classList.add("err"); unlock(false); note.textContent = ""; }, true);
  v.muted = true;
  v.src = CONFIG.video;
  const p = v.play();
  if (p) p.then(() => pl.classList.add("preview")).catch(() => pl.classList.add("paused", "preview"));
  function comSom() {
    pl.classList.remove("preview");
    v.currentTime = 0; last = 0; watched = 0; v.muted = false; v.play().catch(() => {});
    if (!started) { started = true; track("ViewContent", { content_name: "VSL" }); }
  }
  /* Tela cheia: no computador e no Android abre o player inteiro (com a barra); no iPhone usa a tela cheia do próprio vídeo. */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function telaCheia() {
    if (pl.classList.contains("preview")) comSom();
    else if (v.paused) v.play().catch(() => {});
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = pl.requestFullscreen || pl.webkitRequestFullscreen;
    if (req) { const r = req.call(pl); if (r && r.catch) r.catch(() => v.webkitEnterFullscreen && v.webkitEnterFullscreen()); }
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  }
  const fsSync = () => pl.classList.toggle("fs", fsEl() === pl);
  document.addEventListener("fullscreenchange", fsSync);
  document.addEventListener("webkitfullscreenchange", fsSync);
  $("fs").addEventListener("click", e => { e.stopPropagation(); telaCheia(); });
  $("fs").addEventListener("keydown", e => e.stopPropagation());
  pl.addEventListener("click", () => {
    if (pl.classList.contains("err")) return;
    if (pl.classList.contains("preview")) { comSom(); return; }
    if (v.paused) v.play().catch(() => {}); else v.pause();
  });
  pl.addEventListener("keydown", e => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); pl.click(); }
    else if (e.key === "f" || e.key === "F") telaCheia();
  });
})();
