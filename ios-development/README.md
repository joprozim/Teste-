# ZIM Admin para iPhone — build de teste

Este projeto gera um aplicativo iOS separado do código do jogo.

## O que o app faz nesta versão
- Mostra uma tela nativa de entrada local; qualquer texto (ou campo vazio) permite abrir a versão de teste.
- Depois da entrada, carrega o Neon Runner Mega publicado em GitHub Pages.
- Exibe um botão flutuante no canto superior direito para abrir as ferramentas.
- O menu permite selecionar seções e alternar opções locais de teste.
- Não altera os arquivos HTML/JavaScript do jogo.

Jogo carregado: https://joprozim.github.io/Teste-/rebuild/prototype-3d/

## Build
O workflow `.github/workflows/zim-admin-ios-ipa.yml` compila o projeto em um runner macOS e publica o artefato `zim-admin-unsigned-ipa`.

**Importante:** o artefato é uma IPA sem assinatura. Para instalar normalmente no iPhone, é necessário assinar com uma identidade Apple e um provisioning profile compatíveis. O login desta compilação é apenas local para teste; as opções do menu ainda não executam alterações administrativas reais no servidor.

O projeto não contém senhas, certificados nem tokens.
