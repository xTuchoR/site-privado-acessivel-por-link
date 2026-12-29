# Rastreador de Meditações do GTA 6

## Abrir no computador
Baixe o repositório (Code > Download ZIP), extraia e dê dois cliques em `index.html`. Não precisa instalar nada.

## Editar
Meditações e mapa ficam em `data.js`. Carros e motos ficam em `data-veiculos.js`. Os carros do Randy ficam em `data-randy.js`.

- **Textos e coordenadas**: edite direto cada ponto. Não mude o `id`, porque o progresso é salvo por ele.
- **Mapa**: para trocar, substitua `assets/leonida-map.jpg` e ajuste o crédito em `MAP_CONFIG`.
- **Posição dos pinos**: ponha `mostrarCoordenadas: true`, abra o Mapa grande, clique no lugar certo e copie o x e o y. Depois volte para `false`.
- **Print de um local**: preencha `imagem` naquele ponto, por exemplo `"assets/smooth-sand.jpg"`.

## Publicar
- **Netlify Drop**: arraste a pasta para https://app.netlify.com/drop.
- **GitHub Pages**: envie os arquivos para um repositório e ative em Settings > Pages.
- **Hospedagem comum**: envie todos os arquivos para a pasta pública (normalmente `public_html`).

O progresso é separado por endereço: o que você marcar no arquivo local não aparece no site publicado. Use Exportar e Importar para levar.

## Sincronizar entre aparelhos no futuro
Troque só o objeto `armazenamento`, no começo de `app.js`, por chamadas à sua API.

## Créditos
- Mapa: [GTA VI Map Tiles, GTADB.ORG](https://map.gtadb.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br). Montado e recortado para este site. Mantenha o crédito visível.
- Posições: conferidas com os dados do projeto [Lawlietr/gta6-leonida-map](https://github.com/Lawlietr/gta6-leonida-map).
- Carros e motos: nomes e posições das listas de "Standout Vehicles" de [gta6map.io](https://gta6map.io) e [oplay.cc](https://oplay.cc/gta6/map), via [Lawlietr/gta6-leonida-map](https://github.com/Lawlietr/gta6-leonida-map), conferidos em parte com a [GTA Wiki](https://gta.fandom.com/wiki/Map:GTA_VI_Places_of_Interest). Barcos, aeronaves e bicicletas ficaram de fora.
- Carros do Randy: nove posições fixas iguais nas três fontes acima. As outras dez são aproximadas, a partir de guias e dos endereços do GTADB (CC BY 4.0).
- Desenhos dos carros do Randy: feitos para este site, em `desenhos.js`. Para usar um print seu, preencha `foto` em `data-randy.js`.
- GTA VI e Leonida pertencem à Rockstar Games. Projeto de fã, sem vínculo com a empresa.
