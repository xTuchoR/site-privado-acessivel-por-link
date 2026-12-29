"use strict";
/* =====================================================================
   COLEÇÕES: as regras de cada lista do site.
   app.js desenha qualquer coleção que siga este formato:
     chave      nome usado para salvar no navegador
     itens      [{ id, nome, regiao, descricao, selo, imagem, pontos: [{x, y, regiao}], botoes }]
     limpar     valida o que vem salvo ou importado
     marcar     devolve o novo progresso depois de um clique
     situacao   "pendente" | "parcial" | "completo" | "perdida"
     resumo     números do cabeçalho
     filtros    grupos de filtros: { id: [nome, explicação, teste] }
   Nas funções, p é o progresso da coleção.
   ===================================================================== */

/* ---------- MEDITAÇÕES ---------- */
const colecaoMeditacoes = (() => {
  const duplas = MEDITACOES.filter(m => m.tipo === "dupla");
  const casa = MEDITACOES.find(m => m.tipo === "casa");
  const final = MEDITACOES.find(m => m.tipo === "final");
  const TOTAL_DUPLAS = duplas.length * 2;     // 16
  const TOTAL_TROFEU = TOTAL_DUPLAS + 1;      // 17
  const TOTAL_JOGO = TOTAL_TROFEU + 1;        // 18, com a Casa do Jason

  function totais(p) {
    const jason = duplas.filter(m => p[m.id].jason).length;
    const lucia = duplas.filter(m => p[m.id].lucia).length;
    const liberado = jason + lucia === TOTAL_DUPLAS;
    const ascent = liberado && p[final.id];
    const trofeu = jason + lucia + (ascent ? 1 : 0);
    return { jason, lucia, liberado, ascent, trofeu, jogo: trofeu + (p[casa.id] === "feita" ? 1 : 0) }; // Casa só entra no contador do jogo
  }
  function situacao(m, p) {
    const v = p[m.id];
    if (m.tipo === "casa") return v === "feita" ? "completo" : v === "perdida" ? "perdida" : "pendente";
    if (m.tipo === "final") return totais(p).ascent ? "completo" : "pendente";
    return v.jason && v.lucia ? "completo" : v.jason || v.lucia ? "parcial" : "pendente";
  }

  return {
    chave: "gta6-meditations-progress-v1",
    hash: ["lista", "mapa"],
    aba: "Meditações",
    titulo: "Rastreador de Meditações do GTA 6",
    figura: "medita",
    arquivo: "progresso-meditacoes-gta6.json",
    unidade: ["local", "locais"],
    concluida: "Troféu Positive Mental Attitude concluído",
    legendaExtra: true,
    itens: MEDITACOES.map(m => ({
      ...m, selo: String(m.numero), pontos: [{ x: m.x, y: m.y, regiao: m.regiao }],
      botoes: m.tipo === "casa" ? [["feita", "Feita", "Feita: " + m.nome], ["perdida", "Perdida", "Perdida: " + m.nome]]
        : m.tipo === "final" ? [["final", "Concluir Ascent", "Concluir Ascent"]]
        : [["jason", "Jason", "Jason meditou em " + m.nome], ["lucia", "Lucia", "Lucia meditou em " + m.nome]]
    })),
    limpar(b) {
      const p = {};
      for (const m of MEDITACOES) {
        const v = b?.[m.id];
        if (m.tipo === "dupla") p[m.id] = { jason: v?.jason === true, lucia: v?.lucia === true };
        else if (m.tipo === "casa") p[m.id] = v === "feita" || v === "perdida" ? v : null;
        else p[m.id] = v === true;
      }
      return p;
    },
    marcar(p, id, acao) {
      const novo = structuredClone(p);
      if (id === casa.id) novo[id] = novo[id] === acao ? null : acao;
      else if (id === final.id) { if (totais(p).liberado) novo[id] = !novo[id]; }
      else novo[id][acao] = !novo[id][acao];
      return novo;
    },
    situacao,
    preso: (m, p) => m.tipo === "final" && !totais(p).liberado,
    ligado: (m, p, acao) => m.tipo === "final" ? !!totais(p).ascent : m.tipo === "casa" ? p[m.id] === acao : p[m.id][acao],
    textoBotao: (m, p, texto) => m.tipo === "final" && totais(p).ascent ? "Ascent concluído" : texto,
    estado(m, p) {
      const v = p[m.id], t = totais(p);
      if (m.tipo === "casa") return [v === "feita" ? "Feita" : v === "perdida" ? "Perdida" : "Pendente", "Não conta para o troféu"];
      if (m.tipo === "final") return [t.ascent ? "Concluído" : t.liberado ? "Ascent liberado" : `Bloqueado: faltam ${TOTAL_DUPLAS - t.jason - t.lucia} de ${TOTAL_DUPLAS} sessões`];
      return ["Jason: " + (v.jason ? "feita" : "pendente"), "Lucia: " + (v.lucia ? "feita" : "pendente")];
    },
    resumo(p) {
      const t = totais(p), falta = META_JOGO - t.jogo;
      return {
        feito: t.trofeu, total: TOTAL_TROFEU, texto: "sessões até o troféu Positive Mental Attitude",
        barras: [["Jason", t.jason, duplas.length], ["Lucia", t.lucia, duplas.length], ["Contador do jogo", t.jogo, TOTAL_JOGO]],
        meta: META_JOGO / TOTAL_JOGO,
        nota: falta <= 0 ? `Meta de ${META_JOGO} meditações para o 100% do jogo atingida`
          : `Meta de ${META_JOGO} meditações para o 100% do jogo: ${falta === 1 ? "falta" : "faltam"} ${falta}`
      };
    },
    aviso(antes, depois) {
      const a = totais(antes), d = totais(depois);
      return d.liberado && !a.liberado && !d.ascent ? "Ascent liberado" : "";
    },
    filtros: [{
      todos: ["Todos", "", () => true],
      pendentes: ["Pendentes", "", (m, p) => situacao(m, p) === "pendente"],
      parciais: ["Parciais", "", (m, p) => situacao(m, p) === "parcial"],
      completos: ["Completos", "", (m, p) => situacao(m, p) === "completo"],
      jason: ["Só Jason", "Jason já meditou, falta a Lucia.", (m, p) => p[m.id].jason && !p[m.id].lucia],
      lucia: ["Só Lucia", "Lucia já meditou, falta o Jason.", (m, p) => p[m.id].lucia && !p[m.id].jason]
    }]
  };
})();

/* ---------- CARROS E MOTOS ÚNICOS ---------- */
const colecaoVeiculos = (() => {
  const carros = VEICULOS.filter(v => v.tipo === "carro"), motos = VEICULOS.filter(v => v.tipo === "moto");
  const conta = (lista, p) => lista.filter(v => p[v.id]).length;
  return {
    chave: "gta6-vehicles-progress-v1",
    hash: ["veiculos", "veiculos-mapa"],
    aba: "Carros e motos",
    titulo: "Carros e Motos Únicos do GTA 6",
    figura: "carro",
    arquivo: "progresso-veiculos-gta6.json",
    unidade: ["veículo", "veículos"],
    concluida: "Coleção completa: todos os carros e motos encontrados",
    agrupar: 40, // distância em pixels para juntar pinos próximos em um grupo
    itens: VEICULOS.map(v => {
      const regioes = [...new Set(v.locais.map(l => l[0]))];
      return {
        ...v, selo: v.tipo, fotos: true, regiao: regioes.join(" ou "),
        descricao: [v.dica, v.locais.length > 1 ? `Há ${v.locais.length} locais registrados. Se não estiver em um, confira o outro.` : ""].filter(Boolean).join(" "),
        pontos: v.locais.map(([regiao, x, y]) => ({ regiao, x, y })),
        botoes: [["achado", "Encontrei", "Encontrei: " + v.nome]]
      };
    }),
    limpar: b => Object.fromEntries(VEICULOS.map(v => [v.id, b?.[v.id] === true])),
    marcar: (p, id) => ({ ...p, [id]: !p[id] }),
    situacao: (v, p) => p[v.id] ? "completo" : "pendente",
    preso: () => false,
    ligado: (v, p) => p[v.id],
    textoBotao: (v, p, texto) => texto,
    estado: () => [],
    resumo: p => ({
      feito: conta(VEICULOS, p), total: VEICULOS.length, texto: "carros e motos encontrados",
      barras: [["Carros", conta(carros, p), carros.length], ["Motos", conta(motos, p), motos.length]],
      nota: "A maioria dos guias diz que eles não são exigidos para o 100% do jogo."
    }),
    aviso: () => "",
    filtros: [{
      todos: ["Todos", "", () => true],
      pendentes: ["Faltam", "", (v, p) => !p[v.id]],
      completos: ["Encontrados", "", (v, p) => p[v.id]]
    }, {
      tipos: ["Carros e motos", "", () => true],
      carros: ["Só carros", "", v => v.tipo === "carro"],
      motos: ["Só motos", "Inclui quadriciclos e scooters.", v => v.tipo === "moto"]
    }]
  };
})();

/* ---------- CARROS DO RANDY ---------- */
const colecaoRandy = (() => {
  const fixos = RANDY.filter(v => v.fixo), variaveis = RANDY.filter(v => !v.fixo);
  const conta = (lista, p) => lista.filter(v => p[v.id]).length;
  return {
    chave: "gta6-randy-progress-v1",
    hash: ["randy", "randy-mapa"],
    aba: "Carros do Randy",
    titulo: "Carros do Randy no GTA 6",
    figura: "carro",
    arquivo: "progresso-randy-gta6.json",
    unidade: ["carro", "carros"],
    concluida: "Lista do Randy concluída",
    agrupar: 40,
    marcos: [RANDY_ENTREGA],
    centro: { x: 74, y: 50 }, // onde o mapa abre
    itens: RANDY.map(v => ({
      ...v, selo: "carro", svg: desenhoCarro(v.desenho), fotos: true, pontos: [{ x: v.x, y: v.y, regiao: v.regiao }],
      botoes: [["entregue", "Entreguei", "Entreguei: " + v.nome]]
    })),
    limpar: b => Object.fromEntries(RANDY.map(v => [v.id, b?.[v.id] === true])),
    marcar: (p, id) => ({ ...p, [id]: !p[id] }),
    situacao: (v, p) => p[v.id] ? "completo" : "pendente",
    preso: () => false,
    ligado: (v, p) => p[v.id],
    textoBotao: (v, p, texto) => texto,
    estado: v => [v.fixo ? "Lugar fixo" : "Local aproximado, pode variar"],
    resumo: p => ({
      feito: conta(RANDY, p), total: RANDY.length, texto: "carros entregues ao Randy",
      barras: [["Lugar fixo", conta(fixos, p), fixos.length], ["Aproximado", conta(variaveis, p), variaveis.length]],
      nota: "Entregue na Leonida Auto World, em Balsero. Quanto menos batido o carro, melhor o pagamento. Os desenhos mostram só o formato; a cor no jogo é outra."
    }),
    aviso: () => "",
    filtros: [{
      todos: ["Todos", "", () => true],
      pendentes: ["Faltam", "", (v, p) => !p[v.id]],
      completos: ["Entregues", "", (v, p) => p[v.id]]
    }, {
      tipos: ["Qualquer local", "", () => true],
      fixos: ["Lugar fixo", "", v => v.fixo],
      variaveis: ["Local aproximado", "Se o carro não estiver lá, saia da área e volte depois.", v => !v.fixo]
    }]
  };
})();

const COLECOES = [colecaoMeditacoes, colecaoVeiculos, colecaoRandy];
