"use strict";
/* =====================================================================
   DESENHOS DOS CARROS DO RANDY (vista lateral, frente para a direita)
   São ilustrações do formato, feitas para este site. A cor não é a do jogo.
   Para usar um print seu, preencha "foto" no carro, em data-randy.js.
   Cada perfil: carroceria, vidros, rodas [traseira, dianteira], raio, extras.
   ===================================================================== */
const PERFIS = {
  // Supercarros de motor central
  pista: ["M16 80l4-20q36-14 74-18 34-18 70-17 38 4 70 27 44 6 68 18l4 12H16z", "M112 43q24-13 50-12 26 3 48 19l-62 2z", [66, 250], 17, '<path d="M14 34h50v6H14zM30 40h5v18h-5zM50 40h5v14h-5z"/>'],
  cunha: ["M16 80l2-24 26-10 52-6 44-14h28l66 28 64 16 6 12H16z", "M112 41l32-10h22l42 21-56 2z", [66, 250], 17, ''],
  classico: ["M14 80l2-26 22-8h62l42-18h26l52 26q46 4 80 18l4 10H14z", "M116 46l28-13h22l34 20-46 2z", [66, 248], 16, '<path d="M12 30h44v6H12zM20 36h5v12h-5zM42 36h5v12h-5z"/>'],
  liso: ["M18 80q-4-24 22-32 28-6 58-8 28-15 62-15 34 2 68 26 50 4 72 18l4 11H18z", "M112 41q22-11 46-11 26 2 50 21l-60 1z", [66, 250], 17, ''],
  corvette: ["M16 80l2-26 24-10 58-3q28-16 58-15 32 2 66 26 50 6 74 18l4 10H16z", "M112 42q22-11 44-11 24 2 46 20l-34 2-12-9z", [68, 250], 17, '<path d="M16 38h40l-4 6H18z"/>'],
  bugatti: ["M16 80q-2-26 26-34 30-6 58-8 28-14 58-13 38 3 74 28 44 6 68 16l4 11H16z", "M136 33q36-6 70 19l-46 1z", [66, 250], 18, '<path fill="none" stroke="#12061f" stroke-width="5" d="M150 28q-34 2-34 24t38 24"/>'],
  // Motor na frente
  viper: ["M16 80l4-28q22-8 54-9 22-18 50-18 24 1 44 20 74-2 116 12 20 6 20 23H16z", "M88 42q16-12 36-12 18 1 34 15z", [62, 250], 18, ''],
  daytona: ["M20 80l-2-32 8-4q34-2 64-16 20-6 44-4 20 3 36 22 70-6 112 10 20 8 18 24H20z", "M96 34q18-6 36-4 14 3 26 16l-62 1z", [66, 248], 17, ''],
  granturismo: ["M14 80q-2-24 18-30 36-6 64-20 24-9 54-7 28 3 52 22 56 2 88 14 14 6 14 21H14z", "M88 42q28-14 60-13 24 2 42 17l-102 1z", [66, 246], 18, ''],
  cabrio: ["M14 80q-4-28 18-32l58-4h110q60 0 92 12 14 6 12 24H14z", "M168 44l28-20 5 2-18 19z", [66, 248], 18, '<path d="M78 45q4-12 26-11 18 1 26 11z"/>'],
  muscle: ["M12 80l2-32 58-6 32-17h54l38 20 92 4q16 2 18 31H12z", "M88 42l20-12h46l28 14z", [64, 246], 18, '<path d="M12 38h36v6H12z"/><path d="M214 40h36v7h-36z"/>'],
  seda: ["M12 80l2-30 48-6q22-18 50-20h44q22 2 48 22 60 2 86 12 14 6 14 22H12z", "M78 44q18-13 38-14h12v14zM134 30h20q18 2 34 15h-54z", [62, 246], 17, '<path d="M12 40h34v5H12z"/>'],
  porsche: ["M18 80q-6-24 16-30 34-6 60-20 22-8 48-6 24 3 48 24 60 0 90 12 16 6 16 20H18z", "M96 40q22-11 46-10 20 2 38 17l-90 1z", [66, 246], 18, ''],
  // SUVs
  suvcupe: ["M12 80l2-34 20-8q36-16 70-21h46q26 3 58 26 56 4 76 14 14 8 14 23H12z", "M62 38q26-12 48-15h16v17zM132 23h18q18 2 40 18h-58z", [62, 244], 20, ''],
  suvluxo: ["M12 80V38q4-10 20-20 6-4 60-4h66q16 1 38 26 68 0 92 6 12 4 12 34H12z", "M34 38q6-14 16-16h38v17zM94 22h30v17H94zM130 22h24q10 1 24 17h-48z", [62, 244], 20, '<path fill="#fff" d="M286 48h12v26h-12z"/>'],
  suvreto: ["M12 80V40l16-22q4-4 14-4h112q14 0 36 26l92 6q18 2 18 34H12z", "M34 38l12-15h34v16zM86 23h36v16H86zM128 23h24q8 1 20 16h-44z", [60, 244], 20, ''],
  caixa: ["M24 80V16q0-4 6-4h158q6 0 14 26h84q8 0 8 8v34H24z", "M36 38V20h40v18zM82 38V20h44v18zM132 38V20h50q6 6 9 18z", [70, 244], 21, '<path d="M10 26h12v38H10zM226 32h40v6h-40z"/>']
};
function desenhoCarro(nome) {
  const [corpo, vidros, rodas, raio, extras] = PERFIS[nome];
  return `<svg viewBox="0 0 320 104" aria-hidden="true"><ellipse cx="158" cy="97" rx="150" ry="5" fill="#06071a"/><g fill="#8f6be0">${extras}</g>` +
    `<path fill="#b18cff" d="${corpo}"/><path fill="#8f6be0" d="M20 70h280l4 10H16z"/><path fill="#12061f" d="${vidros}"/>` +
    `<path fill="#fff" d="M282 58l16 5v5l-16-3z"/><path fill="#ff5fae" d="M15 56h12v5H15z"/>${nome === "bugatti" ? extras : ""}` +
    rodas.map(x => `<circle cx="${x}" cy="79" r="${raio + 3}" fill="#12061f"/><circle cx="${x}" cy="79" r="${raio - 5}" fill="#c3c4e4"/><circle cx="${x}" cy="79" r="${raio - 10}" fill="#12061f"/>`).join("") + "</svg>";
}
