# ZIM Admin — configuração do servidor

O painel administrativo integrado ao jogo usa o servidor Node em `server/`. A senha nunca fica no HTML nem no repositório: configure-a somente como variável de ambiente no computador/serviço que executa o servidor.

## Variáveis obrigatórias

- `ADMIN_PASSWORD`: senha forte com pelo menos 16 caracteres.
- `SESSION_SECRET`: segredo aleatório com pelo menos 32 caracteres.

Exemplo para gerar valores no Termux/Linux (não publique nem envie os valores):

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Use o primeiro valor como `ADMIN_PASSWORD` e o segundo como `SESSION_SECRET`. Defina-os no ambiente do processo antes de iniciar:

```bash
export ADMIN_PASSWORD='COLOQUE_A_SENHA_GERADA_AQUI'
export SESSION_SECRET='COLOQUE_O_SEGREDO_GERADO_AQUI'
npm start
```

Não coloque esses valores em arquivos versionados, no HTML ou em mensagens públicas. O servidor recusa o login se as variáveis estiverem ausentes ou forem curtas.

## Rotas administrativas

Todas as rotas abaixo, exceto login, exigem o token Bearer retornado por `POST /admin/login`.

- `POST /admin/login` — valida a senha e cria uma sessão de 8 horas.
- `GET /admin/session` — verifica a sessão.
- `POST /admin/logout` — encerra a sessão atual.
- `GET /admin/overview` — mostra uptime, salas, jogadores conectados e tamanho do ranking.
- `GET /admin/ranking` — consulta o ranking.
- `DELETE /admin/ranking` — apaga o ranking global.

As sessões são mantidas em memória; reiniciar o servidor encerra todas elas. O limite atual de login é de 8 tentativas por IP a cada 15 minutos.

## Limites atuais do jogo

Personagens, créditos, fichas, passe e mapa ainda são salvos no `localStorage` do dispositivo. Os comandos correspondentes do painel alteram a conta local do navegador/dispositivo em que o jogo está aberto; eles não alteram contas de outros jogadores. O servidor atual não possui sistema de contas/progresso sincronizado. O ranking e o estado das salas, por outro lado, são dados do servidor.
