# Neon Runner — Unity WebGL launcher

Esta pasta foi limpa do protótipo Babylon.js e agora contém uma página inicial simples para receber a compilação Unity WebGL.

## Estrutura esperada

Depois de abrir o projeto no Unity e exportar para WebGL, copie os arquivos gerados para a pasta `Build/` com estes nomes:

- `Build/NeonRunner.loader.js`
- `Build/NeonRunner.data`
- `Build/NeonRunner.framework.js`
- `Build/NeonRunner.wasm`

A página `index.html` mostra uma tela inicial, botão JOGAR e barra de progresso real usando `createUnityInstance`.

## Importante

A página é apenas o inicializador. Ela não contém uma compilação Unity nem um jogo 3D ainda. O Unity Editor é necessário para criar os arquivos WebGL. Até esses arquivos serem adicionados, clicar em JOGAR mostra uma mensagem explicando o que falta.

Para testar, sirva esta pasta por HTTP/HTTPS; não abra diretamente por `file://`.
