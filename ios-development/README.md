# ZIM Admin iOS — desenvolvimento

Projeto separado do jogo. Nenhum arquivo HTML do jogo é alterado por este app.

## O que esta versão faz

- Abre o painel ZIM Admin dentro de um app iOS usando WKWebView.
- A tela de login é servida pelo Worker `zim-admin`.
- A senha é enviada diretamente por HTTPS ao Worker; não é salva no app, no GitHub nem no código Swift.
- O Worker continua responsável por validar `ADMIN_PASSWORD`, assinar a sessão com `SESSION_SECRET` e limitar tentativas com `LOGIN_LIMITER`.
- A sessão usa o cookie seguro HttpOnly já implementado no Worker.

URL configurada: https://zim-admin.joaoarcanjo524.workers.dev

## Estrutura

- `ZIMAdmin.xcodeproj/`: projeto Xcode.
- `ZIMAdmin/`: código SwiftUI e WebKit.
- `Info.plist`: configurações do app.

## Abrir e compilar

1. Abra `ZIMAdmin.xcodeproj` no Xcode em um Mac.
2. Em **Signing & Capabilities**, selecione uma equipe de assinatura válida.
3. Escolha um iPhone conectado ou um destino de archive.
4. Faça **Product > Archive** e exporte o IPA com uma distribuição adequada.

Este repositório contém o projeto-fonte, não um IPA assinado. Para instalar em um iPhone, o IPA precisa ser assinado com uma identidade/provisioning profile válido. Não coloque certificados, senhas Apple ou secrets do Worker no repositório.

## Segurança

- Não altere o app para validar a senha localmente.
- Não coloque `ADMIN_PASSWORD` nem `SESSION_SECRET` em arquivos deste diretório.
- O login é validado pelo Worker. O GitHub só armazena o código-fonte.
- Se o endereço do Worker mudar, atualize `WorkerConfig.swift` e mantenha a navegação limitada ao host confiável.
