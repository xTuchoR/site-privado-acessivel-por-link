/* =====================================================================
   CARROS DO RANDY (no jogo: "Randy's Wish List")
   fixo: true  = o carro tem lugar marcado, igual em três mapas da comunidade.
         false = posição aproximada, ou o carro aparece na rua e pode variar.
   x, y: posição em % do mapa, como em data.js.
   desenho: formato do carro, dos perfis em desenhos.js.
   lembra: carro real parecido, segundo fãs. Não é informação oficial.
   foto: opcional. Print seu do carro, ex.: "assets/toros.jpg". Troca o desenho.
   NÃO mude o id depois de começar a usar: o progresso é salvo por ele.
   ===================================================================== */
const RANDY_ENTREGA = { nome: "Entrega: Leonida Auto World", x: 57.93, y: 50.59 };

const RANDY = [
  { id: "randy-granforma-zorrusso", nome: "Granforma Zorrusso", regiao: "Ocean Beach, Vice Beach", x: 94.9, y: 54.71, fixo: true,
    desenho: "pista", lembra: "Italdesign Zerouno", foto: "",
    descricao: "Garagem do prédio Hathaway Apartments, na Shore Dr. É o primeiro carro da lista." },
  { id: "randy-pegassi-vitello", nome: "Pegassi Vitello", regiao: "Waning Sands", x: 84.04, y: 33.87, fixo: true,
    desenho: "cunha", lembra: "Lamborghini Aventador", foto: "",
    descricao: "Garagem de uma mansão em Vinewood Beach, na ponta sudeste de Waning Sands." },
  { id: "randy-pegassi-96-infernus", nome: "Pegassi '96 Infernus", regiao: "Crosstown, Vice City", x: 72.0, y: 50.93, fixo: true,
    desenho: "classico", lembra: "Lamborghini Diablo", foto: "",
    descricao: "Estacionamento da delegacia de Crosstown, no sétimo andar. Um guia informa o código 5270." },
  { id: "randy-bravado-banshee", nome: "Bravado Banshee", regiao: "Southside, Vice City", x: 65.81, y: 65.64, fixo: true,
    desenho: "viper", lembra: "Dodge Viper", foto: "",
    descricao: "Loja Sunrise Premium Autos, na El Joven Blvd. Guias dizem que só aparece de dia." },
  { id: "randy-ascot-paragon", nome: "Ascot Paragon", regiao: "Chateau Cellerica, Leonard County", x: 65.92, y: 35.4, fixo: true,
    desenho: "granturismo", lembra: "Bentley Continental GT", foto: "",
    descricao: "Garagem ao lado da pista de pouso do Chateau Cellerica." },
  { id: "randy-pegassi-tempesta", nome: "Pegassi Tempesta", regiao: "Lummox County", x: 63.18, y: 15.23, fixo: true,
    desenho: "cunha", lembra: "Lamborghini Huracán", foto: "",
    descricao: "Cabana do Tallaloko Resort." },
  { id: "randy-piccia-furia", nome: "Piccia Furia", regiao: "Peacock Estates, Vice City", x: 70.1, y: 71.23, fixo: true,
    desenho: "liso", lembra: "Pininfarina Battista", foto: "",
    descricao: "Garagem da última mansão da Palladia Lane." },
  { id: "randy-bravado-gauntlet-hellfire", nome: "Bravado Gauntlet Hellfire", regiao: "Hamlet", x: 58.92, y: 74.9, fixo: true,
    desenho: "muscle", lembra: "Dodge Challenger Hellcat", foto: "",
    descricao: "Parte sul do ferro-velho Nova Auto Junkyard, vigiado pela gangue M7. Fica disponível após ligar para o Randy." },
  { id: "randy-invetero-coquette-d10", nome: "Invetero Coquette D10", regiao: "Waxman Island, Vice City", x: 79.68, y: 53.48, fixo: true,
    desenho: "corvette", lembra: "Chevrolet Corvette C8", foto: "",
    descricao: "Docas no lado oeste da ilha. O Randy liga para avisar deste." },
  { id: "randy-pegassi-toros", nome: "Pegassi Toros", regiao: "Tequesta Retreat, Vice City", x: 78.76, y: 60.82, fixo: false,
    desenho: "suvcupe", lembra: "Lamborghini Urus", foto: "",
    descricao: "Em frente ao Pegassi Residences, na Bayside Dr." },
  { id: "randy-buckingham-windsor-drop", nome: "Buckingham Windsor Drop", regiao: "Crosstown, Vice City", x: 74.33, y: 47.01, fixo: false,
    desenho: "cabrio", lembra: "Rolls-Royce Dawn", foto: "",
    descricao: "Loja Status Auto Imports. Os guias divergem: outros citam Washington Beach e a área rica de Capri." },
  { id: "randy-buckingham-jubilee", nome: "Buckingham Jubilee", regiao: "Crosstown, Vice City", x: 74.33, y: 47.03, fixo: false,
    desenho: "suvluxo", lembra: "Rolls-Royce Cullinan", foto: "",
    descricao: "Loja Status Auto Imports. Também aparece em frente às casas das Rialto Islands." },
  { id: "randy-ocelot-jugular", nome: "Ocelot Jugular", regiao: "Belville", x: 67.71, y: 37.99, fixo: false,
    desenho: "seda", lembra: "Jaguar XE SV Project 8", foto: "",
    descricao: "Casa em Belville, ao norte do Peewees." },
  { id: "randy-grotti-itali-rsx", nome: "Grotti Itali RSX", regiao: "Vespucci Island, Rialto Islands", x: 82.54, y: 47.14, fixo: false,
    desenho: "liso", lembra: "Ferrari SF90 Stradale", foto: "",
    descricao: "Garagem de uma mansão em Vespucci Island." },
  { id: "randy-pfister-growler", nome: "Pfister Growler", regiao: "Ocean Beach, Vice Beach", x: 92.55, y: 50.01, fixo: false,
    desenho: "porsche", lembra: "Porsche 718 Cayman", foto: "",
    descricao: "Em frente aos restaurantes de Ocean Beach. O pino marca só a área. Não entregue o Vanessa's Growler, que é único." },
  { id: "randy-gallivanter-baller-st-d", nome: "Gallivanter Baller ST-D", regiao: "Southside, Vice City", x: 66.22, y: 68.64, fixo: false,
    desenho: "suvreto", lembra: "Range Rover", foto: "",
    descricao: "Concessionária da Gallivanter, na El Joven Blvd." },
  { id: "randy-benefactor-dubsta", nome: "Benefactor Dubsta", regiao: "Ocean Beach, Vice Beach", x: 93.48, y: 57.61, fixo: false,
    desenho: "caixa", lembra: "Mercedes-Benz Classe G", foto: "",
    descricao: "Entrada de uma casa em Vice Beach. Posição registrada em um único mapa." },
  { id: "randy-declasse-mamba-gt", nome: "Declasse Mamba GT", regiao: "Leaf Links, Vice Beach", x: 83.22, y: 41.11, fixo: false,
    desenho: "daytona", lembra: "Shelby Cobra Daytona", foto: "",
    descricao: "Mansão vigiada na Delamore Dr. O pino marca só a área. Fica disponível quando o Randy ligar." },
  { id: "randy-truffade-thrax", nome: "Truffade Thrax", regiao: "Dalton Island", x: 91.94, y: 64.57, fixo: false,
    desenho: "bugatti", lembra: "Bugatti Divo", foto: "",
    descricao: "Estacionamento do clube de Dalton Island. É o último carro, e a ida e a volta são de balsa." }
];
