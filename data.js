/* =====================================================================
   DADOS DO SITE: este é o único arquivo que você precisa editar.
   ===================================================================== */

/* ---------- MAPA ----------
   imagem: caminho da sua imagem do mapa. Coloque o arquivo na pasta assets.
           Se ele não existir, o site usa o mapa estilizado.
   mostrarCoordenadas: mude para true, abra o Mapa grande e clique no lugar
           certo. O site mostra o x e o y para você copiar para cá embaixo.
   credito, licenca: a licença do mapa exige manter este crédito visível.
           Se trocar a imagem por outra, troque também o crédito.
   regioes: nomes escritos sobre o mapa. */
const MAP_CONFIG = {
  imagem: "assets/leonida-map.jpg",
  mostrarCoordenadas: false,
  credito: "GTA VI Map Tiles, GTADB.ORG (recortado)",
  creditoLink: "https://map.gtadb.org",
  licenca: "CC BY 4.0",
  licencaLink: "https://creativecommons.org/licenses/by/4.0/deed.pt-br",
  regioes: [
    { nome: "Lummox County", x: 42, y: 10 },
    { nome: "Port Gellhorn", x: 21, y: 30 },
    { nome: "Kelly County", x: 42, y: 36 },
    { nome: "Leonard County", x: 73, y: 33 },
    { nome: "Vice City", x: 71.2, y: 52 },
    { nome: "Mariana County", x: 42, y: 77.4 },
    { nome: "Key Lento", x: 76, y: 89 }
  ]
};

/* Meta de meditações para o 100% do jogo. */
const META_JOGO = 15;

/* ---------- MEDITAÇÕES ----------
   nome, regiao, descricao: textos livres.
   x, y: posição do pino no mapa, em % (0,0 = canto superior esquerdo).
         Valem para o mapa que vem na pasta assets. Se trocar a imagem, ajuste.
   imagem: opcional, print do local. Ex.: "assets/smooth-sand.jpg".
   tipo: "casa" (só Jason, fora do troféu), "dupla" (Jason e Lucia)
         ou "final" (sessão conjunta).
   NÃO mude o id depois de começar a usar: o progresso é salvo por ele. */
const MEDITACOES = [
  {
    id: "casa-jason", numero: 1, tipo: "casa",
    nome: "Casa do Jason",
    regiao: "Key Lento, Mariana County",
    descricao: "Varanda (deck) da casa do Jason, com os equipamentos de treino. Sessão do Capítulo 1, só com o Jason, e pode ser perdida. Se você perder, há uma alternativa no Capítulo 2 para desbloquear as outras meditações.",
    x: 60.1, y: 86.9, imagem: ""
  },
  {
    id: "smooth-sand", numero: 2, tipo: "dupla",
    nome: "Smooth Sand",
    regiao: "Mariana County",
    descricao: "Banco de areia pequeno a oeste de Capri, na ponta norte de Belpoint. Chegue de barco ou jet ski.",
    x: 9.6, y: 49.2, imagem: ""
  },
  {
    id: "swamp", numero: 3, tipo: "dupla",
    nome: "Swamp",
    regiao: "Buckskin Swamp, Kelly County",
    descricao: "Fim do píer de madeira ao lado da torre de observação, no meio do pântano.",
    x: 48.6, y: 46, imagem: ""
  },
  {
    id: "worn-stone", numero: 4, tipo: "dupla",
    nome: "Worn Stone",
    regiao: "Camp Moonflower, Kelly County",
    descricao: "Margem do Emerald River, atrás de uma van hippie, na beira da água.",
    x: 44.3, y: 44.1, imagem: ""
  },
  {
    id: "red-rocks", numero: 5, tipo: "dupla",
    nome: "Red Rocks",
    regiao: "Manifest Canyon, Kelly County",
    descricao: "Pequena elevação ao sul da estrada, depois de Manifest Canyon, no caminho para nordeste saindo de Port Gellhorn.",
    x: 37.8, y: 26.2, imagem: ""
  },
  {
    id: "water-wheel", numero: 6, tipo: "dupla",
    nome: "Water Wheel",
    regiao: "Ruínas do rio, perto da Lawton Co. Paper Mill",
    descricao: "Ao sul da MacAlister Gold Mine. Saia da US-628 para sudoeste e siga a trilha.",
    x: 46.6, y: 13.1, imagem: ""
  },

  /* Pontos 7, 8 e 9: preenchidos com guias da comunidade. Edite à vontade. */
  {
    id: "ponto-7", numero: 7, tipo: "dupla",
    nome: "Seaside",
    regiao: "Vinewood Beach, Leonard County",
    descricao: "Afloramento de pedras na praia, logo a leste de Waning Sands.",
    x: 82, y: 27.5, imagem: ""
  },
  {
    id: "ponto-8", numero: 8, tipo: "dupla",
    nome: "Waterfall",
    regiao: "Tallaloko, Lummox County",
    descricao: "Pedra plana de frente para a cachoeira, a noroeste de Tallaloko.",
    x: 60.9, y: 11.8, imagem: ""
  },
  {
    id: "ponto-9", numero: 9, tipo: "dupla",
    nome: "Jutting Cliff",
    regiao: "Mount Kalaga National Park, Lummox County",
    descricao: "Beira do penhasco, logo a nordeste da loja Rusty Willis Jr. Hunting Supplies.",
    x: 54.5, y: 14.6, imagem: ""
  },
  {
    id: "ascent", numero: 10, tipo: "final",
    nome: "Ascent",
    regiao: "Monte Kalaga, Lummox",
    descricao: "Círculo de pedras no topo do Mount Kalaga. Só libera depois de concluir todos os pontos duplos com os dois. É a sessão final, feita com Jason e Lucia juntos.",
    x: 51.8, y: 19.3, imagem: ""
  }
];
