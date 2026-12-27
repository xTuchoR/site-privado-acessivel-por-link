"use strict";
{
/* =====================================================================
   1. SALVAMENTO
   Para sincronizar entre aparelhos no futuro, troque SÓ este objeto.
   As funções já são assíncronas, então basta usar fetch no lugar:
     carregar: return (await fetch("/api/progresso")).json();
     salvar:   await fetch("/api/progresso", {method:"PUT", body: JSON.stringify(p)});
   ===================================================================== */
const CHAVE = "gta6-meditations-progress-v1";
const armazenamento = {
  async carregar() { return JSON.parse(localStorage.getItem(CHAVE)); },
  async salvar(p) { localStorage.setItem(CHAVE, JSON.stringify(p)); }
};

/* =====================================================================
   2. ESTADO E REGRAS
   progresso = { "casa-jason": "feita" | "perdida",
                 "smooth-sand": {jason:true, lucia:false}, "ascent": true }
   ===================================================================== */
const $ = id => document.getElementById(id);
const duplas = MEDITACOES.filter(m => m.tipo === "dupla");
const casa = MEDITACOES.find(m => m.tipo === "casa");
const final = MEDITACOES.find(m => m.tipo === "final");
const TOTAL_TROFEU = duplas.length * 2 + 1;  // 17
const TOTAL_JOGO = TOTAL_TROFEU + 1;         // 18, com a Casa do Jason
let progresso = {};

// Aceita só os campos conhecidos. Vale para o que vem salvo e para o importado.
function limpar(bruto) {
  const p = {}, b = bruto && typeof bruto === "object" ? bruto : {};
  for (const m of MEDITACOES) {
    const v = b[m.id];
    if (m.tipo === "dupla") p[m.id] = { jason: v?.jason === true, lucia: v?.lucia === true };
    else if (m.tipo === "casa") p[m.id] = v === "feita" || v === "perdida" ? v : null;
    else p[m.id] = v === true;
  }
  return p;
}

function totais() {
  const jason = duplas.filter(m => progresso[m.id].jason).length;
  const lucia = duplas.filter(m => progresso[m.id].lucia).length;
  const liberado = jason + lucia === duplas.length * 2;
  const ascent = liberado && progresso[final.id];
  const trofeu = jason + lucia + (ascent ? 1 : 0);
  return { jason, lucia, liberado, ascent, trofeu,
    pct: Math.floor(trofeu / TOTAL_TROFEU * 100),
    jogo: trofeu + (progresso[casa.id] === "feita" ? 1 : 0) };  // Casa só entra aqui
}

function situacao(m) {
  const v = progresso[m.id];
  if (m.tipo === "casa") return v === "feita" ? "completo" : v === "perdida" ? "perdida" : "pendente";
  if (m.tipo === "final") return totais().ascent ? "completo" : "pendente";
  return v.jason && v.lucia ? "completo" : v.jason || v.lucia ? "parcial" : "pendente";
}

const FILTROS = {
  todos: ["Todos", "", () => true],
  pendentes: ["Pendentes", "", m => situacao(m) === "pendente"],
  parciais: ["Parciais", "", m => situacao(m) === "parcial"],
  completos: ["Completos", "", m => situacao(m) === "completo"],
  jason: ["Só Jason", "Jason já meditou, falta a Lucia.", m => progresso[m.id].jason && !progresso[m.id].lucia],
  lucia: ["Só Lucia", "Lucia já meditou, falta o Jason.", m => progresso[m.id].lucia && !progresso[m.id].jason]
};
let filtro = "todos", selecionado = null;

const semAcento = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const visivel = m => FILTROS[filtro][2](m) &&
  semAcento(m.nome + " " + m.regiao).includes(semAcento($("busca").value.trim()));

/* =====================================================================
   3. MARCAÇÃO
   ===================================================================== */
async function aplicar(novo) {
  const antes = totais();
  progresso = novo;
  const t = totais();
  atualizar();
  if (t.pct === 100 && antes.pct < 100) avisar("toast", "Troféu Positive Mental Attitude concluído", 5000);
  else if (t.liberado && !antes.liberado && !t.ascent) avisar("toast", "Ascent liberado", 5000);
  try { await armazenamento.salvar(progresso); avisar("salvo", "Progresso salvo", 1600); }
  catch { avisar("salvo", "Não foi possível salvar neste navegador. Exporte uma cópia.", 5000); }
}

function marcar(id, acao) {
  const novo = structuredClone(progresso);
  if (id === casa.id) novo[id] = novo[id] === acao ? null : acao;
  else if (id === final.id) { if (!totais().liberado) return; novo[id] = !novo[id]; }
  else novo[id][acao] = !novo[id][acao];
  aplicar(novo);
}

const relogios = {};
function avisar(id, texto, ms) {
  const el = $(id);
  el.textContent = texto; el.classList.add("on");
  clearTimeout(relogios[id]);
  relogios[id] = setTimeout(() => { el.classList.remove("on"); el.textContent = ""; }, ms);
}

/* =====================================================================
   4. DESENHO DOS CARDS, PINOS E PAINEL
   Os elementos são criados uma vez; atualizar() só troca os estados.
   ===================================================================== */
function el(tag, props = {}, ...filhos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos);
  return e;
}
function botaoMarca(m, acao, texto, rotulo) {
  const b = el("button", { type: "button", textContent: texto });
  b.dataset.id = m.id; b.dataset.acao = acao;
  b.setAttribute("aria-label", rotulo);
  return b;
}
function conteudo(m, noPainel) {
  const selo = el("span", { className: "pino", textContent: m.numero });
  selo.dataset.selo = m.id;
  const titulo = el("h3", { textContent: m.nome });
  const cab = el("div", { className: "cab" }, selo, titulo);
  const partes = [cab];
  if (m.imagem) partes.push(el("img", { src: m.imagem, alt: "Local de " + m.nome, loading: "lazy", onerror() { this.remove(); } }));
  const estado = el("p", { className: "estado" });
  estado.dataset.estado = m.id;
  const marcas = el("div", { className: "marcar" });
  if (m.tipo === "casa") marcas.append(
    botaoMarca(m, "feita", "Feita", "Feita: " + m.nome), botaoMarca(m, "perdida", "Perdida", "Perdida: " + m.nome));
  else if (m.tipo === "final") marcas.append(botaoMarca(m, "final", "Concluir Ascent", "Concluir Ascent"));
  else marcas.append(
    botaoMarca(m, "jason", "Jason", "Jason meditou em " + m.nome), botaoMarca(m, "lucia", "Lucia", "Lucia meditou em " + m.nome));
  partes.push(el("p", { className: "regiao", textContent: m.regiao }), el("p", { textContent: m.descricao }), estado, marcas);
  if (noPainel) {
    titulo.id = "painel-titulo"; titulo.tabIndex = -1;
    const x = el("button", { type: "button", className: "fechar", textContent: "×", onclick: fecharPainel });
    x.setAttribute("aria-label", "Fechar painel");
    cab.append(x);
  } else {
    const v = el("button", { type: "button", className: "link", textContent: "Ver no mapa", onclick() { mostrar("mapa"); abrirPainel(m); $("sec-mapa").scrollIntoView({ block: "nearest" }); } });
    v.setAttribute("aria-label", "Ver no mapa: " + m.nome);
    partes.push(v);
  }
  return partes;
}

function textoEstado(m, t) {
  const v = progresso[m.id];
  if (m.tipo === "casa") return [v === "feita" ? "Feita" : v === "perdida" ? "Perdida" : "Pendente", "Não conta para o troféu"];
  if (m.tipo === "final") return [t.ascent ? "Concluído" : t.liberado ? "Ascent liberado" :
    `Bloqueado: faltam ${duplas.length * 2 - t.jason - t.lucia} de ${duplas.length * 2} sessões`];
  return ["Jason: " + (v.jason ? "feita" : "pendente"), "Lucia: " + (v.lucia ? "feita" : "pendente")];
}

const NOME_SITUACAO = { pendente: "pendente", parcial: "parcial", completo: "completo", perdida: "perdida" };

function atualizar() {
  const t = totais(), emFoco = document.activeElement?.closest?.(".card");
  $("pct").textContent = t.pct + "%";
  $("anel").setAttribute("aria-valuenow", t.pct);
  $("arco").style.strokeDasharray = `${t.trofeu / TOTAL_TROFEU * 100} 100`;
  $("arco").style.opacity = t.trofeu ? 1 : 0;
  $("sessoes").textContent = `${t.trofeu} de ${TOTAL_TROFEU}`;
  for (const [k, n, max] of [["jason", t.jason, duplas.length], ["lucia", t.lucia, duplas.length], ["jogo", t.jogo, TOTAL_JOGO]]) {
    $("n-" + k).textContent = `${n}/${max}`;
    $("b-" + k).style.width = n / max * 100 + "%";
  }
  $("marca-meta").style.left = META_JOGO / TOTAL_JOGO * 100 + "%";
  $("t-meta").textContent = t.jogo >= META_JOGO ? `Meta de ${META_JOGO} meditações para o 100% do jogo atingida`
    : `Meta de ${META_JOGO} meditações para o 100% do jogo: ${META_JOGO - t.jogo === 1 ? "falta" : "faltam"} ${META_JOGO - t.jogo}`;
  $("trofeu").hidden = t.pct < 100;

  let n = 0;
  for (const m of MEDITACOES) {
    const s = situacao(m), ver = visivel(m), preso = m.tipo === "final" && !t.liberado;
    if (ver) n++;
    const card = $("card-" + m.id), pino = $("pino-" + m.id);
    card.className = "card " + s; card.hidden = !ver;
    pino.className = `pino ${s}${preso ? " bloqueado" : ""}${selecionado === m ? " ativo" : ""}`;
    pino.hidden = !ver && selecionado !== m;
    pino.setAttribute("aria-label", `${m.numero}. ${m.nome}, ${m.regiao}, ${preso ? "bloqueado" : NOME_SITUACAO[s]}`);
    pino.setAttribute("aria-expanded", selecionado === m);
    document.querySelectorAll(`[data-selo="${m.id}"]`).forEach(e => e.className = `pino ${s}${preso ? " bloqueado" : ""}`);
    document.querySelectorAll(`[data-estado="${m.id}"]`).forEach(e => e.replaceChildren(...textoEstado(m, t).map(x => el("span", { textContent: x }))));
    document.querySelectorAll(`[data-id="${m.id}"]`).forEach(b => {
      const a = b.dataset.acao, v = progresso[m.id];
      b.setAttribute("aria-pressed", a === "final" ? !!t.ascent : m.tipo === "casa" ? v === a : v[a]);
      if (a === "final") { b.disabled = preso; b.textContent = t.ascent ? "Ascent concluído" : "Concluir Ascent"; b.setAttribute("aria-label", b.textContent); }
    });
  }
  for (const b of $("filtros").children) b.setAttribute("aria-pressed", b.dataset.f === filtro);
  $("contagem").textContent = [n === 0 ? "Nenhum local encontrado. Mude o filtro ou a busca." : `${n} ${n === 1 ? "local" : "locais"}.`, FILTROS[filtro][1]].join(" ");
  // Se o card em uso sumiu por causa do filtro, o foco vai para o filtro ativo.
  if (emFoco?.hidden) $("filtros").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
}

/* =====================================================================
   5. MAPA: zoom, arrastar, pinos e painel
   ===================================================================== */
const janela = $("janela"), mundo = $("mundo");
let proporcao = 1200 / 1673, zoom = 0, px = 0, py = 0;
const ZOOM_MAX = 10;
const inteiro = () => Math.min(janela.clientWidth, janela.clientHeight * proporcao); // largura com o mapa todo à vista
const limite = (v, a, b) => Math.min(b, Math.max(a, v));

// Espaço que o painel aberto cobre, para o pino nunca ficar atrás dele.
function coberto() {
  const p = $("painel");
  if (p.hidden) return { d: 0, b: 0 };
  return p.offsetWidth > janela.clientWidth * .7 ? { d: 0, b: p.offsetHeight + 8 } : { d: p.offsetWidth + 12, b: 0 };
}
function posicionar() {
  const W = janela.clientWidth, H = janela.clientHeight, w = inteiro() * zoom, h = w / proporcao, c = coberto();
  const eixo = (p, vista, tam, extra) => tam <= vista - extra ? (vista - extra - tam) / 2 : limite(p, vista - extra - tam, 0);
  px = eixo(px, W, w, c.d); py = eixo(py, H, h, c.b);
  mundo.style.width = w + "px"; mundo.style.height = h + "px";
  mundo.style.transform = `translate(${px}px,${py}px)`;
  $("mais").disabled = zoom >= ZOOM_MAX; $("menos").disabled = zoom <= 1;
}
function darZoom(fator, cx = janela.clientWidth / 2, cy = janela.clientHeight / 2) {
  const novo = limite(zoom * fator, 1, ZOOM_MAX), k = novo / zoom;
  if (k === 1) return false;
  px = cx - (cx - px) * k; py = cy - (cy - py) * k; zoom = novo;
  posicionar();
  return true;
}
function centralizar(m) {
  const w = inteiro() * zoom, c = coberto();
  px = (janela.clientWidth - c.d) / 2 - w * m.x / 100;
  py = (janela.clientHeight - c.b) / 2 - w / proporcao * m.y / 100;
  posicionar();
}
function iniciarMapa() { // primeira abertura: preenche a tela, centrado em Leonida
  if (!janela.clientWidth) return;
  if (!zoom) { zoom = limite(janela.clientWidth / inteiro(), 1, 2.3) * (janela.clientWidth < 600 ? 1.5 : 1); centralizar({ x: 50, y: 28 }); }
  else posicionar();
}
new ResizeObserver(iniciarMapa).observe(janela);

$("mais").onclick = () => darZoom(1.4);
$("menos").onclick = () => darZoom(1 / 1.4);
$("centro").onclick = () => { zoom = 1; posicionar(); };
janela.addEventListener("wheel", e => {
  const r = janela.getBoundingClientRect();
  if (darZoom(Math.exp(-limite(e.deltaY, -100, 100) * .003), e.clientX - r.left, e.clientY - r.top)) e.preventDefault();
}, { passive: false });

// Um dedo ou mouse arrasta; dois dedos dão zoom.
const dedos = new Map();
let andou = 0, arrastou = false;
janela.addEventListener("pointerdown", e => {
  if (e.button) return;
  if (!dedos.size) { andou = 0; arrastou = false; }
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
addEventListener("pointermove", e => {
  const a = dedos.get(e.pointerId);
  if (!a) return;
  const outro = [...dedos].find(([id]) => id !== e.pointerId)?.[1];
  const dx = e.clientX - a.x, dy = e.clientY - a.y;
  andou += Math.hypot(dx, dy);
  if (outro) {
    const r = janela.getBoundingClientRect(), d0 = Math.hypot(a.x - outro.x, a.y - outro.y), d1 = Math.hypot(e.clientX - outro.x, e.clientY - outro.y);
    px += dx / 2; py += dy / 2;
    if (d0 > 0) darZoom(d1 / d0, (e.clientX + outro.x) / 2 - r.left, (e.clientY + outro.y) / 2 - r.top);
    posicionar();
  } else { px += dx; py += dy; posicionar(); }
  if (andou > 6) { arrastou = true; janela.classList.add("arrastando"); }
  a.x = e.clientX; a.y = e.clientY;
});
for (const fim of ["pointerup", "pointercancel"]) addEventListener(fim, e => { dedos.delete(e.pointerId); if (!dedos.size) janela.classList.remove("arrastando"); });
// Soltar o arrasto em cima de um pino não conta como clique.
janela.addEventListener("click", e => {
  if (arrastou && e.detail) { e.stopPropagation(); arrastou = false; return; }
  if (MAP_CONFIG.mostrarCoordenadas) {
    const r = mundo.getBoundingClientRect(), f = v => limite(v * 100, 0, 100).toFixed(1);
    $("coord").textContent = `x: ${f((e.clientX - r.left) / r.width)}, y: ${f((e.clientY - r.top) / r.height)}`;
  }
}, true);
janela.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const pino = e.target.closest(".pino"), seta = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (e.key === "+" || e.key === "=") darZoom(1.4);
  else if (e.key === "-") darZoom(1 / 1.4);
  else if (seta && pino) { // com um pino em foco, as setas vão para o pino vizinho na numeração
    const v = [...$("pinos").children].filter(p => !p.hidden), passo = seta[0] + seta[1] > 0 ? -1 : 1;
    v[(v.indexOf(pino) + passo + v.length) % v.length].focus({ preventScroll: true });
  } else if (seta) { px += seta[0] * 70; py += seta[1] * 70; posicionar(); }
  else return;
  e.preventDefault();
});

function abrirPainel(m) {
  selecionado = m;
  $("painel").replaceChildren(...conteudo(m, true));
  $("painel").hidden = false; $("painel").scrollTop = 0;
  atualizar(); iniciarMapa(); centralizar(m);
  $("painel-titulo").focus({ preventScroll: true });
}
function fecharPainel() {
  const m = selecionado;
  if (!m) return;
  selecionado = null; $("painel").hidden = true;
  atualizar(); posicionar();
  const p = $("pino-" + m.id);
  (p.hidden ? janela : p).focus({ preventScroll: true });
}
$("sec-mapa").addEventListener("keydown", e => { if (e.key === "Escape") fecharPainel(); });

// Miniatura de cada card: um recorte do próprio mapa em volta do pino.
// Quem tem um print configurado em "imagem" fica com o print.
function miniaturas() {
  const S = 6, V = S * (16 / 9) / proporcao; // tamanho do mapa em relação à miniatura
  for (const m of MEDITACOES) {
    if (m.imagem) continue;
    const pos = (v, k) => limite((v / 100 * k - .5) / (k - 1), 0, 1) * 100 + "%";
    const d = el("div", { className: "mini" }, el("i"));
    d.style.backgroundImage = `url("${MAP_CONFIG.imagem}")`;
    d.style.backgroundSize = `${S * 100}% ${V * 100}%`;
    d.style.backgroundPosition = `${pos(m.x, S)} ${pos(m.y, V)}`;
    d.setAttribute("aria-hidden", "true");
    $("card-" + m.id).querySelector(".cab").after(d);
  }
}

// Se a imagem configurada existir, ela substitui o desenho e define a proporção.
if (MAP_CONFIG.imagem) {
  const img = $("mapa-imagem");
  img.onload = () => {
    proporcao = img.naturalWidth / img.naturalHeight;
    img.hidden = false; $("mapa-desenho").style.display = "none"; $("aviso-mapa").hidden = true;
    $("moldura").classList.add("com-imagem");
    if (MAP_CONFIG.credito) {
      $("credito").hidden = false;
      $("credito").replaceChildren("Mapa: ", el("a", { href: MAP_CONFIG.creditoLink, textContent: MAP_CONFIG.credito }), ", ", el("a", { href: MAP_CONFIG.licencaLink, textContent: MAP_CONFIG.licenca }));
    }
    miniaturas();
    zoom = 0; iniciarMapa();
    if (selecionado) centralizar(selecionado);
  };
  img.src = MAP_CONFIG.imagem;
}
$("coord").hidden = !MAP_CONFIG.mostrarCoordenadas;

/* =====================================================================
   6. MONTAGEM, ABAS E FILTROS
   ===================================================================== */
for (const m of MEDITACOES) {
  const card = el("article", {}, ...conteudo(m, false));
  card.id = "card-" + m.id;
  $("sec-lista").append(card);
  const pino = el("button", { type: "button", id: "pino-" + m.id, textContent: m.numero, onclick: () => abrirPainel(m) });
  pino.style.left = m.x + "%"; pino.style.top = m.y + "%";
  pino.addEventListener("focus", () => { // leva à vista um pino alcançado pelo teclado
    if (!pino.matches(":focus-visible")) return;
    const r = pino.getBoundingClientRect(), j = janela.getBoundingClientRect(), c = coberto();
    if (r.left < j.left || r.right > j.right - c.d || r.top < j.top || r.bottom > j.bottom - c.b) centralizar(m);
  });
  $("pinos").append(pino);
}
for (const r of MAP_CONFIG.regioes) {
  const s = el("span", { className: "rotulo", textContent: r.nome });
  s.style.left = r.x + "%"; s.style.top = r.y + "%";
  $("rotulos").append(s);
}
for (const [k, [nome]] of Object.entries(FILTROS)) {
  const b = el("button", { type: "button", textContent: nome, onclick() { filtro = k; atualizar(); } });
  b.dataset.f = k;
  $("filtros").append(b);
}
$("busca").oninput = atualizar;
document.addEventListener("click", e => {
  const b = e.target.closest("[data-acao]");
  if (b) marcar(b.dataset.id, b.dataset.acao);
});

function mostrar(ver) {
  $("sec-lista").hidden = ver !== "lista"; $("sec-mapa").hidden = ver !== "mapa";
  for (const v of ["lista", "mapa"]) $("ver-" + v).setAttribute("aria-pressed", v === ver);
  try { history.replaceState(null, "", "#" + ver); } catch { /* sem histórico, segue igual */ }
  if (ver === "mapa") iniciarMapa();
}
for (const b of document.querySelectorAll("[data-ver]")) b.onclick = () => mostrar(b.dataset.ver);
const daUrl = () => mostrar(location.hash === "#mapa" ? "mapa" : "lista");
addEventListener("hashchange", daUrl);

/* =====================================================================
   7. EXPORTAR, IMPORTAR E REINICIAR
   ===================================================================== */
for (const b of document.querySelectorAll("[data-fechar]")) b.onclick = () => b.closest("dialog").close();

$("reiniciar").onclick = () => $("d-reiniciar").showModal();
$("ok-reiniciar").onclick = () => { $("d-reiniciar").close(); aplicar(limpar({})); };

$("exportar").onclick = () => {
  $("json-saida").value = JSON.stringify({ app: CHAVE, versao: 1, exportadoEm: new Date().toISOString(), progresso }, null, 2);
  $("msg-exportar").textContent = "";
  $("d-exportar").showModal();
};
$("baixar").hidden = !!window.claude; // a prévia do Claude bloqueia downloads; lá use Copiar
$("baixar").onclick = () => {
  const url = URL.createObjectURL(new Blob([$("json-saida").value], { type: "application/json" }));
  el("a", { href: url, download: "progresso-meditacoes-gta6.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("copiar").onclick = async () => {
  try { await navigator.clipboard.writeText($("json-saida").value); $("msg-exportar").textContent = "Copiado."; }
  catch { $("json-saida").select(); $("msg-exportar").textContent = "Texto selecionado. Copie com Ctrl+C."; }
};

$("importar").onclick = () => {
  $("arquivo").value = $("json-entrada").value = $("msg-importar").textContent = "";
  $("d-importar").showModal();
};
$("arquivo").onchange = async () => {
  const f = $("arquivo").files[0];
  if (f) $("json-entrada").value = await f.text();
};
$("ok-importar").onclick = () => {
  try {
    const j = JSON.parse($("json-entrada").value);
    if (j?.app !== CHAVE || !j.progresso || typeof j.progresso !== "object") throw 0;
    $("d-importar").close();
    aplicar(limpar(j.progresso));
  } catch { $("msg-importar").textContent = "Esse conteúdo não é um progresso exportado por este site. Nada foi alterado."; }
};

/* =====================================================================
   8. INÍCIO
   ===================================================================== */
async function restaurar() {
  try { progresso = limpar(await armazenamento.carregar()); } catch { progresso = limpar({}); }
  atualizar();
}
progresso = limpar({});
atualizar(); daUrl(); restaurar();
// Mantém duas abas do mesmo navegador iguais.
addEventListener("storage", e => { if (e.key === CHAVE || e.key === null) restaurar(); });
}
