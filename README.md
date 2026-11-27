# DealScope Frontend

Interface web privada para pesquisa e acompanhamento de preços. HTML, CSS e JavaScript puro; identidade Dark Tech + Monochrome.

## Arquitetura

O navegador acessa o frontend por HTTPS. Nginx serve os arquivos estáticos e encaminha /api/v1, /login e /logout ao backend Spring Boot via HTTPS, com validação de certificado. As requisições do navegador permanecem na mesma origem; cookies de sessão e CSRF continuam sob controle do backend. Não há chave de API, senha, token Bearer ou credencial de banco no código do frontend. O HTML inicial não contém dados privados; toda consulta de dados é autenticada pelo backend.

O backend existente continua atendendo sua própria interface até a migração ser verificada. Não é necessário liberar CORS.

## Executar

1. Aguarde um backend acessível por HTTPS.
2. Copie .env.example para .env e configure BACKEND_HOST com o hostname real, sem https://, caminho ou credenciais.
3. Execute docker compose up --build e abra http://localhost:8081. Para testes com cookies Secure utilize HTTPS (a exceção localhost depende do navegador).

## Render

O Blueprint render.yaml define um web service Docker Free, com health check do servidor estático. BACKEND_HOST deve ser informado no painel usando o hostname verificado do backend. O endpoint /healthz verifica apenas o Nginx, não a disponibilidade da API. O serviço precisa de DNS e TLS válidos no backend. O plano Free pode suspender instâncias por inatividade. Verifique login, logout, sessão, pesquisa e monitoramento antes de retirar a interface antiga do backend.

Blueprint: https://dashboard.render.com/blueprint/new?repo=https://github.com/arthurSchgg/dealscope-frontend

## Funcionalidades

- Dashboard com dados persistidos e navegação lateral.
- Pesquisa local e externa, filtros e comparação de ofertas.
- Confirmação de variante e ofertas; acompanhamento somente por seleção manual.
- Favoritos, histórico gráfico e tabular, grupos de monitoramento e notificações.
- Status de fontes e limites de chamadas.
- Interface responsiva sem dependências JavaScript externas.

Código migrado da interface do backend, sem dados fictícios e sem credenciais. A homologação desta separação exige os dois serviços ativos e teste ponta a ponta. O deploy não foi realizado.
