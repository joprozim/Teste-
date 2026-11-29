# NEON RUNNER MEGA — Android app

Esta pasta contém a configuração separada do aplicativo Android. A versão web continua usando os arquivos existentes em `rebuild/prototype-3d/`.

## Arquitetura

- `capacitor.config.json`: identidade do app e caminho para os arquivos web atuais.
- `package.json`: dependências e comandos do Capacitor.
- `../rebuild/prototype-3d/`: origem do jogo 3D. Não copiar nem editar o jogo para esta pasta manualmente.

O Capacitor usa `../rebuild/prototype-3d` como `webDir`. Ao sincronizar, ele copia os recursos web para o projeto Android nativo; a pasta original do jogo permanece separada.

## Requisitos para desenvolvimento local

- Node.js 22 ou superior.
- Android Studio 2025.2.1 ou superior e Android SDK (API 24 ou superior).
- Dependências do projeto instaladas com npm.

## Preparar o projeto Android localmente

Execute os comandos dentro desta pasta (`android-app`):

```bash
npm install
npm run android:add
npm run android:sync
npm run android:open
```

Depois, use o Android Studio para compilar e testar em um dispositivo ou emulador Android.

## Compilação automática na nuvem

O repositório agora tem um workflow em `.github/workflows/android-debug-apk.yml`. Ao enviar alterações na pasta `android-app/` ou no próprio workflow para a branch `v7-mega-update`, o GitHub Actions prepara o projeto nativo e tenta compilar um APK de depuração.

Quando a execução terminar com sucesso:
1. Abra a aba **Actions** do repositório.
2. Entre na execução **Build Android debug APK**.
3. Na seção **Artifacts**, baixe `neon-runner-mega-debug-apk`.

Esse APK é de depuração, não é uma versão assinada para publicação na Play Store. O arquivo só aparecerá se a compilação terminar com sucesso; a criação do workflow, por si só, não significa que o APK já foi gerado.

## Importante

- O projeto nativo `android/` é gerado durante o workflow ou localmente; ele ainda não fica versionado nesta etapa.
- O jogo ainda importa Three.js do CDN; a primeira execução exige internet. O empacotamento offline da biblioteca será tratado depois de validar o WebView.
- Os dados do navegador e do aplicativo podem ficar em armazenamentos separados. Não assumir que o progresso será transferido automaticamente.
- Não alterar `rebuild/prototype-3d/index.html` nesta etapa.
- Não alterar a versão web, a branch `main` ou os arquivos da V6.
- O áudio permanece isolado conforme a decisão atual do projeto.

## Builds desta versão (29/11/2026)

Os workflows de Android e iOS são acionados automaticamente quando há uma alteração nesta pasta ou em `rebuild/prototype-3d/` na branch `v7-mega-update`.

- Android: gera `app-debug.apk` como artefato de teste.
- iOS: gera `NEON-RUNNER-MEGA-unsigned.ipa` sem assinatura Apple.

Os dois arquivos são publicados como artefatos temporários do GitHub Actions (retenção de 14 dias). O IPA sem assinatura não é instalável num iPhone comum; distribuição no iPhone exige assinatura, perfil de provisionamento e fluxo Apple apropriado. O APK de depuração também não substitui um APK/AAB de lançamento assinado.

