# Portfólio — Weslley | Front-End

Site estático (HTML, CSS e JavaScript puros). Sem build, sem dependências.

## Testar localmente
Abra a pasta no terminal e rode `python -m http.server 8000`, depois acesse http://localhost:8000
(abrir o `index.html` direto no navegador funciona, mas as pastas `/privacidade/` e `/obrigado/` precisam de servidor).

## Publicar no GitHub Pages
1. Crie o repositório **weslleymc01.github.io** (site raiz) e envie todos estes arquivos.
2. Settings → Pages → Deploy from branch → `main` / root.
3. O `404.html` e o `robots.txt` usam caminhos a partir da raiz (`/`). Se publicar em subpasta (ex.: `/portfolio/`), troque `SITE` e esses caminhos.
4. Depois de publicado, envie `https://weslleymc01.github.io/sitemap.xml` no Google Search Console.

## O que editar (tudo em `assets/js/config.js`)
- `responseTime`: prazo de resposta exibido no site.
- `social`: LinkedIn, Instagram, WhatsApp e e-mail. Vazio = o botão fica oculto.
- `ga4Id`: ID do Google Analytics 4 (`G-XXXXXXXXXX`). Só carrega se o visitante aceitar os cookies.
- `formEndpoint` e `thankYouUrl`: veja abaixo.

## Pontos de integração para Back-End
**Formulário de contato** (`#contact-form` em `index.html`)
- Campos enviados por POST: `nome`, `email`, `tipo`, `descricao`; honeypot `_gotcha` (deve chegar vazio); `_next` (URL da página de obrigado); `_subject`.
- Enquanto `formEndpoint` estiver vazio, o formulário **não envia** e avisa o visitante. Para ativar: cole a URL de um serviço de recebimento (ex.: Formspree, Web3Forms) ou de um endpoint próprio que aceite `application/x-www-form-urlencoded`.
- Confirme se o serviço escolhido aceita o campo de redirecionamento `_next`; se usar outro nome, ajuste em `index.html` e `main.js`.
- Após o envio real, o visitante deve ser redirecionado para `/obrigado/`.

**Cookies / GA4:** `main.js` (seção "Cookies + GA4"). A escolha fica em `localStorage` (`wm_cookie_consent`).

## Pendências suas
- Revisar os textos de "Sobre mim" e a Política de Privacidade (não é aconselhamento jurídico).
