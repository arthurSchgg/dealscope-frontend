# DealScope Frontend

HTML, CSS e JavaScript puro. Deploy preferencial na Vercel, com API Spring Boot no Northflank e PostgreSQL no Neon.

## Vercel

Importe este repositório, branch main. Framework Other, diretório raiz do repositório, output public. O arquivo vercel.json configura os recursos estáticos e a função de proxy de mesma origem.

Configure BACKEND_ORIGIN nas variáveis de ambiente do projeto (Production/Preview conforme necessário). Use a origem HTTPS real do backend, sem caminho. Não inclua senha, token, credencial Neon ou credenciais de login na Vercel.

A função encaminha /api/v1, /login e /logout e mantém os cookies e CSRF. Requisições privadas não devem ser armazenadas em cache. Sem BACKEND_ORIGIN, a API responde 503. Após configurar, faça deploy e teste login, sessão, busca, favoritos, monitoramentos e logout.

O suporte Docker/Nginx anterior permanece como alternativa local. O proxy Vercel ainda exige teste integrado com o backend publicado. Não há dados fictícios.

## Northflank

O backend é mantido em https://github.com/arthurSchgg/dealscope-backend. Consulte docs/NORTHFLANK_DEPLOY.md nesse repositório. O banco existente permanece no Neon.

## Desenvolvimento local

O Compose/Nginx usa BACKEND_HOST (hostname sem esquema); para Vercel use BACKEND_ORIGIN (origem HTTPS completa). Não publique .env.
