"use strict";
{
/* =====================================================================
   1. SALVAMENTO
   Para sincronizar entre aparelhos no futuro, troque SÓ este objeto.
   As funções já são assíncronas, então basta usar fetch no lugar:
     carregar: return (await fetch("/api/progresso/" + chave)).json();
     salvar:   await fetch("/api/progresso/" + chave, {method:"PUT", body: JSON.stringify(p)});
   ===================================================================== */
const armazenamento = {
  async carregar(chave) { return JSON.parse(localStorage.getItem(chave)); },
  async salvar(chave, p) { localStorage.setItem(chave, JSON.stringify(p)); }
};

/* =====================================================================
   2. ESTADO
   As regras de cada coleção ficam em colecoes.js.
   ===================================================================== */
const $ = id => document.getElementById(id);
const POR_PAGINA = 48;
for (const c of COLECOES) {
  c.p = c.limpar({});
  c.filtro = c.filtros.map(g => Object.keys(g)[0]);
  c.mostrar = POR_PAGINA;
  c.porId = new Map(c.itens.map(m => [m.id, m]));
}
let col = COLECOES[0], ver = "lista";
let selecionado = null; // { m: item, i: índice do local }

const semAcento = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const passaFiltro = m => col.filtros.every((g, i) => g[col.filtro[i]][2](m, col.p)) &&
  semAcento(m.nome + " " + m.regiao).includes(semAcento($("busca").value.trim()));

/* =====================================================================
   3. MARCAÇÃO
   ===================================================================== */
async function aplicar(c, novo) {
  const antes = c.p, cheio = p => { const r = c.resumo(p); return r.feito === r.total; };
  c.p = novo;
  atualizar();
  const texto = cheio(novo) && !cheio(antes) ? c.concluida : c.aviso(antes, novo);
  if (texto) avisar("toast", texto, 5000);
  try { await armazenamento.salvar(c.chave, novo); avisar("salvo", "Progresso salvo", 1600); }
  catch { avisar("salvo", "Não foi possível salvar neste navegador. Exporte uma cópia.", 5000); }
}

const relogios = {};
function avisar(id, texto, ms) {
  const e = $(id);
  e.textContent = texto; e.classList.add("on");
  clearTimeout(relogios[id]);
  relogios[id] = setTimeout(() => { e.classList.remove("on"); e.textContent = ""; }, ms);
}

/* =====================================================================
   4. CARDS, PAINEL E CABEÇALHO
   Os cards são criados uma vez por coleção; atualizar() troca os estados.
   ===================================================================== */
function el(tag, props = {}, ...filhos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos);
  return e;
}
const ICONES = {
  carro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l2-5q.5-1 2-1h10q1.500 0 2 1l2 5q1 .6 1 2v5h-3v2h-3v-2H8v2H5v-2H2v-5q0-1.400 1-2zm3-.500h12L16.700 7H7.300zM6.500 15.500a1.300 1.300 0 100-2.600 1.300 1.300 0 000 2.600zm11 0a1.300 1.300 0 100-2.600 1.300 1.300 0 000 2.600z"/></svg>',
  moto: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M5 13a3.500 3.500 0 100 7 3.500 3.500 0 000-7zm14 0a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM5 16.500l4-5.500h6l-3 5.500H5M19 16.500L15 6h-3M4 10h5"/></svg>'
};
// Selo do item: número (meditações) ou ícone (veículos).
function porSelo(e, m) { if (ICONES[m.selo]) e.innerHTML = ICONES[m.selo]; else e.textContent = m.selo; }

// Recorte do próprio mapa em volta do local. Um print em "imagem" tem preferência.
let mapaCarregado = false;
function miniatura(ponto) {
  const S = 6, V = S * (16 / 9) / proporcao; // tamanho do mapa em relação à miniatura
  const pos = (v, k) => limite((v / 100 * k - .5) / (k - 1), 0, 1) * 100 + "%";
  const d = el("div", { className: "mini" }, el("i"));
  d.style.backgroundImage = `url("${MAP_CONFIG.imagem}")`;
  d.style.backgroundSize = `${S * 100}% ${V * 100}%`;
  d.style.backgroundPosition = `${pos(ponto.x, S)} ${pos(ponto.y, V)}`;
  d.setAttribute("aria-hidden", "true");
  return d;
}

function conteudo(c, m, noPainel) {
  const selo = el("span", { className: "pino" });
  porSelo(selo, m); selo.dataset.selo = m.id;
  const titulo = el("h3", { textContent: m.nome });
  const cab = el("div", { className: "cab" }, selo, titulo);
  const partes = [cab];
  if (m.imagem) partes.push(el("img", { src: m.imagem, alt: "Local de " + m.nome, loading: "lazy", onerror() { this.remove(); } }));
  if (m.foto) partes.splice(1, 0, el("img", { src: m.foto, alt: m.nome, loading: "lazy", onerror() { this.remove(); } }));
  else if (m.svg) partes.splice(1, 0, el("div", { className: "desenho", innerHTML: m.svg }));
  if (m.lembra) partes.push(el("p", { className: "lembra", textContent: "Parece um " + m.lembra }));
  if (m.fotos) partes.push(el("a", { className: "ver-fotos", target: "_blank", rel: "noopener", textContent: "Ver fotos",
    href: "https://www.google.com/search?udm=2&q=" + encodeURIComponent("GTA 6 " + m.nome), ariaLabel: `Ver fotos: ${m.nome} (abre o Google Imagens)` }));
  partes.push(el("p", { className: "regiao", textContent: m.regiao }));
  if (m.descricao) partes.push(el("p", { textContent: m.descricao }));
  const estado = el("p", { className: "estado" });
  estado.dataset.estado = m.id;
  const marcas = el("div", { className: "marcar" });
  for (const [acao, texto, rotulo] of m.botoes) {
    const b = el("button", { type: "button", textContent: texto });
    Object.assign(b.dataset, { id: m.id, acao, texto });
    b.setAttribute("aria-label", rotulo);
    marcas.append(b);
  }
  partes.push(estado, marcas);
  if (noPainel) {
    titulo.id = "painel-titulo"; titulo.tabIndex = -1;
    cab.append(botaoFechar());
  } else m.pontos.forEach((pt, i) => {
    const texto = m.pontos.length > 1 ? `Ver no mapa: local ${i + 1}, ${pt.regiao}` : "Ver no mapa";
    const v = el("button", { type: "button", className: "link", textContent: texto, onclick() { abrir(c, "mapa"); abrirPainel(m, i); $("sec-mapa").scrollIntoView({ block: "nearest" }); } });
    v.setAttribute("aria-label", `${texto}: ${m.nome}`);
    partes.push(v);
  });
  return partes;
}
function botaoFechar() {
  const x = el("button", { type: "button", className: "fechar", textContent: "×", onclick: fecharPainel });
  x.setAttribute("aria-label", "Fechar painel");
  return x;
}

function montarCards(c) {
  c.cards = new Map(c.itens.map(m => [m.id, el("article", { id: "card-" + m.id }, ...conteudo(c, m, false))]));
  c.lista?.remove();
  c.lista = el("div", { className: "cards", hidden: true });
  c.lista.append(...c.cards.values());
  $("sec-lista").prepend(c.lista);
}

const NOME_SITUACAO = { pendente: "pendente", parcial: "parcial", completo: "completo", perdida: "perdida" };
const classe = m => `pino ${col.situacao(m, col.p)}${col.preso(m, col.p) ? " bloqueado" : ""}`;

function atualizar() {
  const { p } = col, r = col.resumo(p), emFoco = document.activeElement?.closest?.(".card");

  // Cabeçalho
  $("pct").textContent = Math.floor(r.feito / r.total * 100) + "%";
  $("anel").setAttribute("aria-valuenow", Math.floor(r.feito / r.total * 100));
  $("arco").style.strokeDasharray = `${r.feito / r.total * 100} 100`;
  $("arco").style.opacity = r.feito ? 1 : 0;
  $("sessoes").textContent = `${r.feito} de ${r.total}`;
  $("sub-texto").textContent = r.texto;
  $("barras").replaceChildren(...r.barras.map(([nome, n, max], i) => {
    const barra = el("i"), larga = i === 2;
    barra.style.width = n / max * 100 + "%";
    const trilho = el("i", {}, barra);
    if (larga && r.meta) { const e = el("em"); e.style.left = r.meta * 100 + "%"; trilho.append(e); }
    return el("div", { className: "barra" + (larga ? " larga" : "") }, el("span", { textContent: nome }), el("b", { textContent: `${n}/${max}` }), trilho);
  }), el("small", { textContent: r.nota }));
  $("trofeu").hidden = r.feito < r.total;
  $("trofeu").textContent = col.concluida;

  // Lista
  const achados = col.itens.filter(passaFiltro), naPagina = new Set(achados.slice(0, col.mostrar));
  for (const [id, card] of col.cards) {
    const m = col.porId.get(id);
    card.className = "card " + col.situacao(m, p);
    card.hidden = !naPagina.has(m);
  }
  $("ver-mais").hidden = achados.length <= col.mostrar;
  $("ver-mais").textContent = `Mostrar mais (${achados.length - naPagina.size})`;

  // Selos, textos de estado e botões, nos cards e no painel
  for (const raiz of [col.lista, $("painel")]) {
    for (const e of raiz.querySelectorAll("[data-selo]")) e.className = classe(col.porId.get(e.dataset.selo));
    for (const e of raiz.querySelectorAll("[data-estado]")) {
      const textos = col.estado(col.porId.get(e.dataset.estado), p);
      e.hidden = !textos.length;
      e.replaceChildren(...textos.map(x => el("span", { textContent: x })));
    }
    for (const b of raiz.querySelectorAll("[data-acao]")) {
      const m = col.porId.get(b.dataset.id);
      b.setAttribute("aria-pressed", col.ligado(m, p, b.dataset.acao));
      b.disabled = col.preso(m, p);
      b.textContent = col.textoBotao(m, p, b.dataset.texto);
    }
  }

  // Filtros e contagem
  for (const b of $("filtros").querySelectorAll("button")) b.setAttribute("aria-pressed", col.filtro[b.dataset.g] === b.dataset.f);
  const n = achados.length, dicas = col.filtros.map((g, i) => g[col.filtro[i]][1]);
  $("contagem").textContent = [n ? `${n} ${col.unidade[n === 1 ? 0 : 1]}.` : "Nada encontrado. Mude o filtro ou a busca.", ...dicas].join(" ").trim();
  desenharPinos();
  // Se o card em uso sumiu por causa do filtro, o foco vai para o filtro ativo.
  if (emFoco?.hidden) $("filtros").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
}

/* =====================================================================
   5. MAPA: zoom, arrastar, pinos, grupos e painel
   ===================================================================== */
const janela = $("janela"), mundo = $("mundo");
let proporcao = 1200 / 1673, zoom = 0, px = 0, py = 0, zoomDesenhado = 0;
const ZOOM_MAX = 16;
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
  if (zoomDesenhado !== w) desenharPinos(); // os grupos só mudam com o zoom
}
function darZoom(fator, cx = janela.clientWidth / 2, cy = janela.clientHeight / 2) {
  const novo = limite(zoom * fator, 1, ZOOM_MAX), k = novo / zoom;
  if (k === 1) return false;
  px = cx - (cx - px) * k; py = cy - (cy - py) * k; zoom = novo;
  posicionar();
  return true;
}
function centralizar(pt) {
  const w = inteiro() * zoom, c = coberto();
  px = (janela.clientWidth - c.d) / 2 - w * pt.x / 100;
  py = (janela.clientHeight - c.b) / 2 - w / proporcao * pt.y / 100;
  posicionar();
}
function iniciarMapa() { // primeira abertura: preenche a tela, centrado em Leonida
  if (!janela.clientWidth) return;
  if (!zoom) { zoom = limite(janela.clientWidth / inteiro(), 1, 2.3) * (janela.clientWidth < 600 ? 1.5 : 1); centralizar(col.centro || { x: 50, y: 28 }); }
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
    const v = [...$("pinos").children], passo = seta[0] + seta[1] > 0 ? -1 : 1;
    v[(v.indexOf(pino) + passo + v.length) % v.length].focus({ preventScroll: true });
  } else if (seta) { px += seta[0] * 70; py += seta[1] * 70; posicionar(); }
  else return;
  e.preventDefault();
});

// Junta pontos a menos de "raio" pixels um do outro. O selecionado fica sempre solto.
function agrupar(pontos, raio) {
  const w = zoomDesenhado, h = w / proporcao, grupos = [];
  for (const q of pontos) {
    const x = q.x / 100 * w, y = q.y / 100 * h, solto = selecionado?.m === q.m && selecionado.i === q.i;
    const g = !solto && raio && grupos.find(g => !g.solto && Math.hypot(g.px - x, g.py - y) < raio);
    if (g) g.pontos.push(q); else grupos.push({ px: x, py: y, solto, pontos: [q] });
  }
  return grupos;
}
let pinos = new Map(); // reaproveita os elementos para não perder o foco
function desenharPinos() {
  if (!zoom) return;
  zoomDesenhado = inteiro() * zoom;
  const pontos = col.itens.filter(m => passaFiltro(m) || selecionado?.m === m).flatMap(m => m.pontos.map((pt, i) => ({ ...pt, m, i })));
  const novos = new Map();
  for (const g of agrupar(pontos, col.agrupar || 0)) {
    const [q] = g.pontos, chave = g.pontos.map(q => `${q.m.id}/${q.i}`).join();
    let b = pinos.get(chave);
    if (!b) {
      b = el("button", { type: "button" });
      if (g.pontos.length === 1) { b.id = "pino-" + q.m.id + (q.i ? "-" + (q.i + 1) : ""); porSelo(b, q.m); }
      else b.textContent = g.pontos.length;
      b.style.left = q.x + "%"; b.style.top = q.y + "%";
      b.addEventListener("focus", () => { // leva à vista um pino alcançado pelo teclado
        if (!b.matches(":focus-visible")) return;
        const r = b.getBoundingClientRect(), j = janela.getBoundingClientRect(), c = coberto();
        if (r.left < j.left || r.right > j.right - c.d || r.top < j.top || r.bottom > j.bottom - c.b) centralizar(q);
      });
      $("pinos").append(b);
    }
    if (g.pontos.length === 1) {
      const ativo = selecionado?.m === q.m && selecionado.i === q.i;
      b.className = classe(q.m) + (ativo ? " ativo" : "");
      b.setAttribute("aria-label", `${col.agrupar ? "" : q.m.selo + ". "}${q.m.nome}, ${q.regiao}, ${col.preso(q.m, col.p) ? "bloqueado" : NOME_SITUACAO[col.situacao(q.m, col.p)]}`);
      b.setAttribute("aria-expanded", ativo);
      b.onclick = () => abrirPainel(q.m, q.i);
    } else {
      const feitos = g.pontos.filter(q => col.situacao(q.m, col.p) === "completo").length;
      b.className = `pino grupo ${feitos === g.pontos.length ? "completo" : feitos ? "parcial" : "pendente"}`;
      b.setAttribute("aria-label", `Grupo com ${g.pontos.length} ${col.unidade[1]}, ${feitos} marcados. Aproximar.`);
      b.onclick = () => abrirGrupo(g.pontos);
    }
    novos.set(chave, b);
  }
  for (const [chave, b] of pinos) if (!novos.has(chave)) b.remove();
  pinos = novos;
}

function abrirGrupo(pontos) {
  const xs = pontos.map(q => q.x), ys = pontos.map(q => q.y);
  const lx = Math.max(...xs) - Math.min(...xs), ly = (Math.max(...ys) - Math.min(...ys)) / proporcao;
  const vao = Math.max(lx, ly) / 100 * inteiro(); // tamanho do grupo na tela com zoom 1
  if (vao * ZOOM_MAX < col.agrupar || zoom >= ZOOM_MAX) return listarGrupo(pontos);
  fecharPainel();
  zoom = limite(Math.max(zoom * 1.8, Math.min(janela.clientWidth, janela.clientHeight) * .6 / vao), 1, ZOOM_MAX);
  centralizar({ x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 });
  janela.focus({ preventScroll: true });
}
// Pontos praticamente no mesmo lugar: em vez de aproximar, mostra a lista.
function listarGrupo(pontos) {
  selecionado = null;
  const t = el("h3", { id: "painel-titulo", tabIndex: -1, textContent: "Neste local" });
  $("painel").replaceChildren(el("div", { className: "cab" }, t, botaoFechar()),
    ...pontos.map(q => el("button", { type: "button", textContent: q.m.nome, onclick: () => abrirPainel(q.m, q.i) })));
  $("painel").hidden = false;
  atualizar(); posicionar();
  t.focus({ preventScroll: true });
}

function abrirPainel(m, i = 0) {
  selecionado = { m, i };
  $("painel").replaceChildren(...conteudo(col, m, true));
  $("painel").hidden = false; $("painel").scrollTop = 0;
  iniciarMapa();
  if (col.agrupar) zoom = Math.max(zoom, 4);
  atualizar(); centralizar(m.pontos[i]);
  $("painel-titulo").focus({ preventScroll: true });
}
function fecharPainel() {
  if ($("painel").hidden) return;
  const s = selecionado;
  selecionado = null; $("painel").hidden = true; $("painel").replaceChildren();
  atualizar(); posicionar();
  (s && $("pino-" + s.m.id + (s.i ? "-" + (s.i + 1) : "")) || janela).focus({ preventScroll: true });
}
$("sec-mapa").addEventListener("keydown", e => { if (e.key === "Escape") fecharPainel(); });

// Se a imagem configurada existir, ela substitui o desenho e define a proporção.
if (MAP_CONFIG.imagem) {
  const img = $("mapa-imagem");
  img.onload = () => {
    proporcao = img.naturalWidth / img.naturalHeight; mapaCarregado = true;
    img.hidden = false; $("mapa-desenho").style.display = "none"; $("aviso-mapa").hidden = true;
    $("moldura").classList.add("com-imagem");
    if (MAP_CONFIG.credito) {
      $("credito").hidden = false;
      $("credito").replaceChildren("Mapa: ", el("a", { href: MAP_CONFIG.creditoLink, textContent: MAP_CONFIG.credito }), ", ", el("a", { href: MAP_CONFIG.licencaLink, textContent: MAP_CONFIG.licenca }));
    }
    for (const c of COLECOES) for (const [id, card] of c.cards) { // miniaturas
      const m = c.porId.get(id);
      if (!m.imagem) card.querySelector(".regiao").before(miniatura(m.pontos[0]));
    }
    zoom = 0; iniciarMapa();
    if (selecionado) centralizar(selecionado.m.pontos[selecionado.i]);
  };
  img.src = MAP_CONFIG.imagem;
}
$("coord").hidden = !MAP_CONFIG.mostrarCoordenadas;

/* =====================================================================
   6. MONTAGEM, ABAS E FILTROS
   ===================================================================== */
for (const r of MAP_CONFIG.regioes) {
  const s = el("span", { className: "rotulo", textContent: r.nome });
  s.style.left = r.x + "%"; s.style.top = r.y + "%";
  $("rotulos").append(s);
}
COLECOES.forEach(c => {
  montarCards(c);
  c.botao = el("button", { type: "button", textContent: c.aba, onclick: () => abrir(c, ver) });
  $("colecoes").append(c.botao);
});
$("busca").oninput = () => { col.mostrar = POR_PAGINA; atualizar(); };
$("ver-mais").onclick = () => {
  const primeiro = [...col.cards.values()].find(c => c.hidden && passaFiltro(col.porId.get(c.id.slice(5))));
  col.mostrar += POR_PAGINA; atualizar();
  primeiro?.querySelector("button").focus({ preventScroll: true });
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-acao]");
  if (b) aplicar(col, col.marcar(col.p, b.dataset.id, b.dataset.acao));
});

// Mostra uma coleção ("Meditações" ou "Carros e motos") em uma visão ("lista" ou "mapa").
function abrir(c, visao) {
  const trocou = c !== col || !$("filtros").children.length;
  if (trocou) {
    selecionado = null; $("painel").hidden = true; $("painel").replaceChildren();
    col = c; zoom = 0; $("busca").value = "";
    $("titulo").textContent = c.titulo;
    $("anel").dataset.figura = c.figura;
    // Pontos de referência da coleção, como o local de entrega do Randy.
    $("marcos").replaceChildren(...(c.marcos || []).map(k => {
      const s = el("span", { className: "marco", textContent: k.nome });
      s.style.left = k.x + "%"; s.style.top = k.y + "%";
      return s;
    }));
    for (const e of document.querySelectorAll(".so-meditacao")) e.hidden = !c.legendaExtra;
    $("filtros").replaceChildren(...c.filtros.map((g, i) => {
      const grupo = el("div", { className: "filtros" }, ...Object.entries(g).map(([f, [nome]]) => {
        const b = el("button", { type: "button", textContent: nome, onclick() { c.filtro[i] = f; c.mostrar = POR_PAGINA; atualizar(); } });
        b.dataset.g = i; b.dataset.f = f;
        return b;
      }));
      grupo.setAttribute("role", "group"); grupo.setAttribute("aria-label", i ? "Filtrar por tipo" : "Filtrar por situação");
      return grupo;
    }));
  }
  ver = visao;
  for (const o of COLECOES) { o.lista.hidden = o !== c; o.botao.setAttribute("aria-pressed", o === c); }
  $("sec-lista").hidden = ver !== "lista"; $("sec-mapa").hidden = ver !== "mapa";
  for (const v of ["lista", "mapa"]) $("ver-" + v).setAttribute("aria-pressed", v === ver);
  try { history.replaceState(null, "", "#" + c.hash[ver === "mapa" ? 1 : 0]); } catch { /* sem histórico, segue igual */ }
  atualizar();
  if (ver === "mapa") iniciarMapa();
}
for (const b of document.querySelectorAll("[data-ver]")) b.onclick = () => abrir(col, b.dataset.ver);
function daUrl() {
  const h = location.hash.slice(1), c = COLECOES.find(c => c.hash.includes(h)) || COLECOES[0];
  abrir(c, h === c.hash[1] ? "mapa" : "lista");
}
addEventListener("hashchange", daUrl);

/* =====================================================================
   7. EXPORTAR, IMPORTAR E REINICIAR (sempre da coleção aberta)
   ===================================================================== */
for (const b of document.querySelectorAll("[data-fechar]")) b.onclick = () => b.closest("dialog").close();

$("reiniciar").onclick = () => { $("nome-reiniciar").textContent = col.aba; $("d-reiniciar").showModal(); };
$("ok-reiniciar").onclick = () => { $("d-reiniciar").close(); aplicar(col, col.limpar({})); };

$("exportar").onclick = () => {
  $("json-saida").value = JSON.stringify({ app: col.chave, versao: 1, exportadoEm: new Date().toISOString(), progresso: col.p }, null, 2);
  $("msg-exportar").textContent = "";
  $("d-exportar").showModal();
};
$("baixar").hidden = !!window.claude; // a prévia do Claude bloqueia downloads; lá use Copiar
$("baixar").onclick = () => {
  const url = URL.createObjectURL(new Blob([$("json-saida").value], { type: "application/json" }));
  el("a", { href: url, download: col.arquivo }).click();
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
    const c = COLECOES.find(c => c.chave === j?.app); // o arquivo diz de qual coleção ele é
    if (!c || !j.progresso || typeof j.progresso !== "object") throw 0;
    $("d-importar").close();
    abrir(c, ver);
    aplicar(c, c.limpar(j.progresso));
  } catch { $("msg-importar").textContent = "Esse conteúdo não é um progresso exportado por este site. Nada foi alterado."; }
};

/* =====================================================================
   8. INÍCIO
   ===================================================================== */
async function restaurar() {
  for (const c of COLECOES) {
    try { c.p = c.limpar(await armazenamento.carregar(c.chave)); } catch { c.p = c.limpar({}); }
  }
  atualizar();
}
daUrl(); restaurar();
// Mantém duas abas do mesmo navegador iguais.
addEventListener("storage", e => { if (e.key === null || COLECOES.some(c => c.chave === e.key)) restaurar(); });
}
