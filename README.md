# Forz Engenharia — site institucional

Site estático (HTML/CSS/JS puro, sem build). Hospedado na Vercel.

## Rodar localmente

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Estrutura

- `index.html` — página única
- `styles.css`, `estudio.css` — estilos
- `projects.js` — dados das obras (fotos, vídeos, cidades)
- `app.js` — galeria, mapa, filtros, formulário WhatsApp
- `planta.js`, `exterior.js`, `esboco.js`, `estudio.js` — Estúdio 3D
- `assets/` — imagens (`nome.webp` + miniatura `nome-640.webp` para a 1ª foto de cada obra), vídeos `.mp4` + poster `.webp`, fontes e logo

## Adicionar obra

Editar `projects.js`, colocar fotos em `assets/` e gerar a miniatura `-640.webp` da primeira foto.
