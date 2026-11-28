# Neon Runner Mega — versão de navegador

Esta pasta contém um único jogo web em `index.html`, pronto para ser servido pelo navegador do celular ou computador. Não precisa Unity Hub, Unity Editor, licença Unity, instalação de engine ou conta no PlayCanvas.

## Conteúdo
- Cena 3D com Three.js via CDN e modelo real de túnel em GLB.
- Túnel Subway Tunnel Curve repetido em segmentos para criar uma passagem contínua.
- Três faixas ferroviárias, trilhos, dormentes e prédios.
- Personagem procedural animado, trens, barreiras e moedas.
- Troca de faixa, pulo, deslize, HUD, tela inicial e reinício.
- Controles por toque, gestos e teclado.

## Modelo 3D e créditos
- Arquivo: `subway-tunnel-curve.glb` (aprox. 485 KB).
- Modelo: “Subway Tunnel Curve”, de vinish.dev.
- Licença: CC BY 4.0; manter a atribuição ao autor e à fonte.
- O jogo carrega o GLB com `GLTFLoader`, usando caminho relativo à pasta `prototype-3d`.
- Fonte: https://vinish.dev/free-3d-models/.

## Abrir
Publique/execute esta pasta por HTTPS ou servidor web. É necessária internet para carregar Three.js do CDN. Abrir por `file://` pode bloquear módulos JavaScript.

## Controles
- Celular: botões na tela ou deslize para esquerda/direita/cima/baixo.
- Teclado: setas ou WASD; espaço para pular.

## Limites
Esta é uma nova base web para testar sem Unity, não uma conversão automática dos scripts C#. Ainda precisa de teste visual real no Safari/iPhone e refinamento de arte e dificuldade.
