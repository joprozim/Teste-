# Painel ZIM — infraestrutura de administração

Este Worker é a primeira etapa do painel administrativo do Neon Runner Mega.

## Segurança

- O Worker deve ficar atrás de uma aplicação Cloudflare Access.
- Configure um provedor de identidade GitHub no Access e uma política Allow que aceite somente a conta do proprietário. Use o endereço de e-mail verificado vinculado à conta GitHub do proprietário.
- O Worker também compara a identidade autenticada com o segredo `OWNER_EMAIL`.
- A segunda senha fica no segredo `ADMIN_PASSWORD`; a chave de assinatura de sessão fica em `SESSION_SECRET`.
- A sessão é assinada por HMAC, HttpOnly, Secure, SameSite=Strict e expira em 30 minutos.
- Tentativas de senha são limitadas por Durable Object: cinco tentativas por identidade/IP em janela de 15 minutos.
- Não coloque senhas, tokens, e-mails privados ou chaves no repositório.

## Configuração necessária no Cloudflare

1. Criar um Worker chamado `zim-admin), usando esta pasta como diretório de implantação.
2. Criar/ativar Cloudflare Zero Trust e adicionar GitHub como provedor de identidade.
3. Criar uma aplicação Access para o endereço público do Worker. Configure a política Allow para o e-mail verificado da conta GitHub do proprietário; não use regras abertas como Everyone.
4. Em Workers & Pages > zim-admin > Settings > Variables and Secrets, criar os três itens como **Secrets**:
   - `OWNER_EMAIL`: e-mail verificado vinculado à conta GitHub do proprietário.
   - `ADMIN_PASSWORD`: senha administrativa forte, criada e guardada pelo proprietário.
   - `SESSION_SECRET`: valor aleatório longo, exclusivo, para assinar sessões.
5. Fazer deploy das configurações e testar o login. Não envie os valores desses segredos pelo chat nem os grave em arquivos do GitHub.

## Estado funcional

O login de duas etapas, a sessão assinada, a verificação de identidade no servidor e o limitador de tentativas estão implementados. A interface já possui os espaços dos módulos, mas ainda não altera moedas, personagens, mapas ou progresso: o jogo atual guarda esses dados no navegador. Para tornar comandos administrativos reais e seguros, a próxima etapa precisa migrar as operações relevantes para uma API e armazenamento de servidor. Não exponha endpoints de escrita antes disso.

## Desenvolvimento

Use Wrangler para publicar a pasta. A aplicação precisa estar protegida pelo Cloudflare Access antes de ser considerada pronta para uso público.
