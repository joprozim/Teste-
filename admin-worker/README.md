# Painel ZIM — infraestrutura de administração

Este Worker é a primeira etapa do painel administrativo do Neon Runner Mega.

## Segurança

- O painel usa autenticação própria; não depende do Cloudflare Access.
- A senha administrativa é armazenada somente como Secret no Cloudflare (`ADMIN_PASSWORD`).
- As sessões são assinadas com HMAC usando `SESSION_SECRET`, e o cookie é HttpOnly, Secure, SameSite=Strict.
- As sessões expiram em 30 minutos.
- Tentativas de senha são limitadas por Durable Object: cinco tentativas por IP em janela de 15 minutos.
- Não coloque senhas, tokens ou chaves no repositório.
- A página de login é pública, mas o painel e as rotas de sessão exigem uma sessão válida. Use uma senha longa, exclusiva e difícil de adivinhar.

## Configuração necessária no Cloudflare

Em Workers & Pages > zim-admin > Settings > Variables and Secrets, crie estes dois itens como **Secrets**:

1. `ADMIN_PASSWORD`: senha longa, exclusiva, criada e guardada pelo proprietário.
2. `SESSION_SECRET`: chave aleatória longa e exclusiva para assinar sessões (recomendado pelo menos 32 bytes aleatórios).

O binding Durable Object `LOGIN_LIMITER` e a migração SQLite já estão declarados em `wrangler.toml`. Depois de adicionar os Secrets, faça um novo deploy e teste o login. Não envie os valores desses segredos pelo chat nem os grave em arquivos do GitHub.

Cloudflare Access ainda pode ser adicionado como uma camada extra opcional, mas não é exigido pelo código atual.

## Estado funcional

O login próprio, a sessão assinada e o limitador de tentativas estão implementados. A interface já possui os espaços dos módulos, mas ainda não altera moedas, personagens, mapas ou progresso: o jogo atual guarda esses dados no navegador. Para tornar comandos administrativos reais e seguros, a próxima etapa precisa migrar as operações relevantes para uma API e armazenamento de servidor. Não exponha endpoints de escrita antes disso.

## Desenvolvimento

Use Wrangler para publicar a pasta. Antes de usar o painel, configure os dois Secrets e confirme que o login funciona.