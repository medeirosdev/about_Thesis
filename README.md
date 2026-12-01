# about_Thesis

Página pública de apresentação da **Thesis** — plataforma de IA para pesquisadores — feita para os jurados do HackBrasil 2026, com uma **demo interativa completa** funcionando direto no navegador.

🔗 **Página:** https://medeirosdev.github.io/about_Thesis/
🧪 **Demo em tela cheia:** https://medeirosdev.github.io/about_Thesis/demo.html
💻 **Código da plataforma:** https://github.com/medeirosdev/Thesis

A página explica o problema que a Thesis resolve, oferece o workspace completo mockado e interativo (tanto embutido na página quanto em tela cheia), mostra telas reais da plataforma com dados do OpenAlex e GitHub, detalha a arquitetura, o estado atual e o roadmap.

## Estrutura

```
index.html            página principal de apresentação + demo interativa embutida
demo.html             workspace completo da demo em tela cheia (100% no navegador)
assets/
  favicon.svg
  css/                estilos do workspace da demo (base.css, app.css)
  js/                 motor determinístico de relatórios (engine.js) e UI da demo (app.js)
  screens/            capturas reais da plataforma rodando com OpenAlex + GitHub
.nojekyll             publica os arquivos como estão no GitHub Pages
```

## Ver localmente

Abra o `index.html` no navegador, ou rode um servidor local (recomendado para os recursos de iframe/comunicação):

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Publicação

GitHub Pages servindo a branch `main`, pasta raiz (`Settings → Pages → Deploy from a branch → main / (root)`).
