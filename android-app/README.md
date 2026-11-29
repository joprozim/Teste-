# NEON RUNNER MEGA — Android app

Esta pasta contém a configuração separada do aplicativo Android. A versão web continua usando os arquivos existentes em `rebuild/prototype-3d/`.

## Arquitetura

- `capacitor.config.json`: identidade do app e caminho para os arquivos web atuais.
- `package.json`: dependências e comandos do Capacitor.
- `../rebuild/prototype-3d/`: origem do jogo 3D. Não copiar nem editar o jogo para esta pasta manualmente.

O Capacitor usa `../rebuild/prototype-3d` como `webDir`. Ao sincronizar, ele copia os recursos web para o projeto Android nativo; a pasta original do jogo permanece separada.

## Requisitos

- Node.js 22 ou superior.
- Android Studio e Android SDK para gerar/instalar o aplicativo.
- Dependências do projeto instaladas com npm.

## Preparar o projeto Android

Execute os comandos dentro desta pasta (`android-app`):

```bash
npm install
npm run android:add
npm run android:sync
npm run android:open
```

Depois, use o Android Studio para compilar e testar em um dispositivo ou emulador Android.

## Importante

- Esta é somente a estrutura inicial do projeto. O projeto nativo `android/` e o APK ainda não foram gerados.
- A primeira sincronização/compilação ainda precisa ser feita em um ambiente com Android Studio e SDK.
- O jogo ainda importa Three.js do CDN; o empacotamento offline da biblioteca será tratado em uma etapa posterior, após validar esta estrutura.
- Os dados do navegador e do aplicativo podem ficar em armazenamentos separados. Não assumir que o progresso será transferido automaticamente.
- Não alterar `rebuild/prototype-3d/index.html` nesta etapa.
- Não alterar a versão web, a branch `main` ou os arquivos da V6.
- O áudio permanece isolado conforme a decisão atual do projeto.
