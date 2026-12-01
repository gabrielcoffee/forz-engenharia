# Forz Engenharia — instruções para agentes de IA

Site institucional estático da Forz Engenharia e Incorporadora (construtora em Cuiabá/MT).
HTML/CSS/JS puro, sem framework e sem etapa de build na Vercel. Deploy automático a cada push na `main`.
Domínio oficial: https://forzengenharia.com.br

## Regra principal

Depois de alterar `projects.js` ou os dados da empresa em `scripts/build_pages.py`, rode:

```bash
python3 scripts/build_pages.py
```

e faça commit dos arquivos gerados. O script gera:

- `obras/<id>.html` — uma página por obra (importante para Google e para IAs, que não executam o JS do portfólio)
- os blocos entre `<!-- build:schema -->` e `<!-- build:footer -->` no `index.html`
- `sitemap.xml` e `llms.txt`

Não edite esses arquivos/blocos à mão: serão sobrescritos.

## Estrutura

- `index.html` — página única (seções #obras, #estudio, #acompanhamento, #atuacao, #empresa, #contato)
- `projects.js` — dados das obras. O array `projects` deve continuar JSON válido (chaves com aspas, sem vírgula sobrando), pois o script de build o lê como JSON.
- `app.js` — portfólio, mapa, ficha da obra (modal), formulário que abre o WhatsApp
- `planta.js`, `exterior.js`, `esboco.js`, `estudio.js`, `estudio.css` — Estúdio 3D
- `styles.css` — estilos do site; `obra.css` — estilos das páginas de obra
- `assets/` — imagens `.webp`, vídeos `.mp4` (+ poster `.webp` com o mesmo nome), fontes e logo

## Adicionar uma obra

1. Coloque as fotos em `assets/` como `.webp` (lado maior até ~1800 px, qualidade ~80).
2. Gere a miniatura da **primeira** foto com sufixo `-640.webp` (640 px de largura) — usada no card.
3. Adicione o objeto em `projects.js` (`id`, `name`, `city`, `sector`, `status`, `type`, `icon`, `scope`, `photos`, opcional `videos`).
   Se for um município novo, adicione em `cities` e, se precisar, em `mapPins`.
4. Escreva o `scope` com o município e o tipo de serviço — é o texto que o Google e as IAs leem.
5. Rode `python3 scripts/build_pages.py`, confira localmente e faça commit.

## Rodar localmente

```bash
python3 -m http.server 8000
```

Links `/obras/<id>` (sem `.html`) só funcionam na Vercel (`cleanUrls`); localmente abra `/obras/<id>.html`.
