/* =====================================================================
   CARROS DO RANDY (no jogo: "Randy's Wish List")
   fixo: true  = o carro tem lugar marcado, igual em três mapas da comunidade.
         false = posição aproximada, ou o carro aparece na rua e pode variar.
   x, y: posição em % do mapa, como em data.js.
   NÃO mude o id depois de começar a usar: o progresso é salvo por ele.
   ===================================================================== */
const RANDY_ENTREGA = { nome: "Entrega: Leonida Auto World", x: 57.93, y: 50.59 };

const RANDY = [
  { id: "randy-granforma-zorrusso", nome: "Granforma Zorrusso", regiao: "Ocean Beach, Vice Beach", x: 94.9, y: 54.71, fixo: true,
    descricao: "Garagem do prédio Hathaway Apartments, na Shore Dr. É o primeiro carro da lista." },
  { id: "randy-pegassi-vitello", nome: "Pegassi Vitello", regiao: "Waning Sands", x: 84.04, y: 33.87, fixo: true,
    descricao: "Garagem de uma mansão em Vinewood Beach, na ponta sudeste de Waning Sands." },
  { id: "randy-pegassi-96-infernus", nome: "Pegassi '96 Infernus", regiao: "Crosstown, Vice City", x: 72.0, y: 50.93, fixo: true,
    descricao: "Estacionamento da delegacia de Crosstown, no sétimo andar. Um guia informa o código 5270." },
  { id: "randy-bravado-banshee", nome: "Bravado Banshee", regiao: "Southside, Vice City", x: 65.81, y: 65.64, fixo: true,
    descricao: "Loja Sunrise Premium Autos, na El Joven Blvd. Guias dizem que só aparece de dia." },
  { id: "randy-ascot-paragon", nome: "Ascot Paragon", regiao: "Chateau Cellerica, Leonard County", x: 65.92, y: 35.4, fixo: true,
    descricao: "Garagem ao lado da pista de pouso do Chateau Cellerica." },
  { id: "randy-pegassi-tempesta", nome: "Pegassi Tempesta", regiao: "Lummox County", x: 63.18, y: 15.23, fixo: true,
    descricao: "Cabana do Tallaloko Resort." },
  { id: "randy-piccia-furia", nome: "Piccia Furia", regiao: "Peacock Estates, Vice City", x: 70.1, y: 71.23, fixo: true,
    descricao: "Garagem da última mansão da Palladia Lane." },
  { id: "randy-bravado-gauntlet-hellfire", nome: "Bravado Gauntlet Hellfire", regiao: "Hamlet", x: 58.92, y: 74.9, fixo: true,
    descricao: "Parte sul do ferro-velho Nova Auto Junkyard, vigiado pela gangue M7. Fica disponível após ligar para o Randy." },
  { id: "randy-invetero-coquette-d10", nome: "Invetero Coquette D10", regiao: "Waxman Island, Vice City", x: 79.68, y: 53.48, fixo: true,
    descricao: "Docas no lado oeste da ilha. O Randy liga para avisar deste." },
  { id: "randy-pegassi-toros", nome: "Pegassi Toros", regiao: "Tequesta Retreat, Vice City", x: 78.76, y: 60.82, fixo: false,
    descricao: "Em frente ao Pegassi Residences, na Bayside Dr." },
  { id: "randy-buckingham-windsor-drop", nome: "Buckingham Windsor Drop", regiao: "Crosstown, Vice City", x: 74.33, y: 47.01, fixo: false,
    descricao: "Loja Status Auto Imports. Os guias divergem: outros citam Washington Beach e a área rica de Capri." },
  { id: "randy-buckingham-jubilee", nome: "Buckingham Jubilee", regiao: "Crosstown, Vice City", x: 74.33, y: 47.03, fixo: false,
    descricao: "Loja Status Auto Imports. Também aparece em frente às casas das Rialto Islands." },
  { id: "randy-ocelot-jugular", nome: "Ocelot Jugular", regiao: "Belville", x: 67.71, y: 37.99, fixo: false,
    descricao: "Casa em Belville, ao norte do Peewees." },
  { id: "randy-grotti-itali-rsx", nome: "Grotti Itali RSX", regiao: "Vespucci Island, Rialto Islands", x: 82.54, y: 47.14, fixo: false,
    descricao: "Garagem de uma mansão em Vespucci Island." },
  { id: "randy-pfister-growler", nome: "Pfister Growler", regiao: "Ocean Beach, Vice Beach", x: 92.55, y: 50.01, fixo: false,
    descricao: "Em frente aos restaurantes de Ocean Beach. O pino marca só a área. Não entregue o Vanessa's Growler, que é único." },
  { id: "randy-gallivanter-baller-st-d", nome: "Gallivanter Baller ST-D", regiao: "Southside, Vice City", x: 66.22, y: 68.64, fixo: false,
    descricao: "Concessionária da Gallivanter, na El Joven Blvd." },
  { id: "randy-benefactor-dubsta", nome: "Benefactor Dubsta", regiao: "Ocean Beach, Vice Beach", x: 93.48, y: 57.61, fixo: false,
    descricao: "Entrada de uma casa em Vice Beach. Posição registrada em um único mapa." },
  { id: "randy-declasse-mamba-gt", nome: "Declasse Mamba GT", regiao: "Leaf Links, Vice Beach", x: 83.22, y: 41.11, fixo: false,
    descricao: "Mansão vigiada na Delamore Dr. O pino marca só a área. Fica disponível quando o Randy ligar." },
  { id: "randy-truffade-thrax", nome: "Truffade Thrax", regiao: "Dalton Island", x: 91.94, y: 64.57, fixo: false,
    descricao: "Estacionamento do clube de Dalton Island. É o último carro, e a ida e a volta são de balsa." }
];
