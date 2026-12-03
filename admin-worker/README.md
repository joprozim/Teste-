# Painel ZIM — infraestrutura de administração

Este Worker é a primeira etapa do painel administrativo do Neon Runner Mega.

## Segurança

- O próprio Worker valida a senha administrativa; não depende de Cloudflare Access nem de login GitHub.
- A senha fica no segredo `ADMIN_PASSWORD`; a chave de assinatura de sessão fica em `SESSION_SECRET`.
- O namespace Durable Object de produção é ligado por `LOGIN_LIMITER` usando o ID existente no Cloudflare.
- A sessão é assinada por HMAC, HttpOnly, Secure, SameSite=Strict e expira em 30 minutos.
- Tentativas de senha são limitadas por Durable Object: cinco tentativas por identidade/IP em janela de 15 minutos.
- Não coloque senhas, tokens, e-mails privados ou chaves no repositório.

## Configuração necessária no Cloudflare

1. O Worker chama-se `zim-admin` e usa esta pasta como diretório de implantação.
2. Em Workers & Pages > zim-admin > Settings > Variables and Secrets, mantenha `ADMIN_PASSWORD` e `SESSION_SECRET` como **Secrets**.
3. Em Bindings > Durable Objects, confirme que `LOGIN_LIMITER` aponta para o namespace de produção cujo ID está em `wrangler.toml`.
4. Publique o Worker e teste `/`, `/api/session` e o login com a senha administrativa. Não envie os valores dos segredos pelo chat nem os grave em arquivos do GitHub.

## Estado funcional

O login de duas etapas, a sessão assinada, a verificação de identidade no servidor e o limitador de tentativas estão implementados. A interface já possui os espaços dos módulos, mas ainda não altera moedas, personagens, mapas ou progresso: o jogo atual guarda esses dados no navegador. Para tornar comandos administrativos reais e seguros, a próxima etapa precisa migrar as operações relevantes para uma API e armazenamento de servidor. Não exponha endpoints de escrita antes disso.

## Desenvolvimento

Use Wrangler para publicar a pasta. A aplicação precisa estar protegida pelo Cloudflare Access antes de ser considerada pronta para uso público.
