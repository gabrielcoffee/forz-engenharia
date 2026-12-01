#!/usr/bin/env python3
"""Generate the SEO pieces of the Forz site from projects.js.

Run after editing projects.js (or company info below):

    python3 scripts/build_pages.py

It writes:
  - obras/<id>.html        one static page per project (indexable by Google and AI crawlers)
  - index.html             JSON-LD block and footer (between <!-- build:... --> markers)
  - sitemap.xml            all pages + images
  - llms.txt               plain-text summary for AI assistants
"""

import html
import json
import re
from datetime import date
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://forzengenharia.com.br"
TODAY = date.today().isoformat()

COMPANY = {
    "name": "Forz Engenharia e Incorporadora",
    "short": "Forz Engenharia",
    "tagline": "Construtora em Cuiabá com obras privadas, retrofit e obras públicas em Mato Grosso.",
    "description": (
        "A Forz Engenharia e Incorporadora é uma construtora de Cuiabá (MT) que executa obras de "
        "construção civil, infraestrutura e retrofit para clientes privados e órgãos públicos em "
        "Mato Grosso, e desenvolve empreendimentos próprios."
    ),
    "street": "Rua Washington, 388 - Jardim das Américas",
    "street_display": "Rua Washington, 388 · Jardim das Américas",
    "city": "Cuiabá",
    "region": "MT",
    "phones": [("+5565999614921", "(65) 99961-4921"), ("+5566996953953", "(66) 99695-3953")],
    "whatsapp": "5565999614921",
    # Add official profiles here (Instagram, LinkedIn, Google Maps link...) once they exist.
    "same_as": [],
}

SERVICES = [
    ("Obras privadas", "Construção civil para empreendimentos residenciais, comerciais e corporativos."),
    ("Retrofit e modernização", "Intervenções em hotéis, condomínios e edificações existentes."),
    ("Obras públicas e infraestrutura", "Edificações escolares, creches e equipamentos esportivos."),
    ("Incorporação imobiliária", "Desenvolvimento de empreendimentos próprios, do investimento à entrega."),
]

STATUS = {"active": "Em execução", "done": "Entregue"}
SECTOR = {"private": "Obra privada", "public": "Obra pública"}
SMALL_WORDS = {"de", "da", "do", "das", "dos", "e", "em"}


def esc(text):
    return html.escape(str(text), quote=True)


def nice(text):
    """'SANTO ANTÔNIO DE LEVERGER' -> 'Santo Antônio de Leverger' (keeps roman numerals)."""
    words = []
    for i, word in enumerate(text.lower().split()):
        if word in {"i", "ii", "iii", "iv"}:
            words.append(word.upper())
        elif i and word in SMALL_WORDS:
            words.append(word)
        else:
            words.append(word[:1].upper() + word[1:])
    return " ".join(words)


def webp_size(path):
    """Read width/height from a WebP header (VP8, VP8L or VP8X). Falls back to 1200x800."""
    try:
        data = path.read_bytes()[:30]
        chunk = data[12:16]
        if chunk == b"VP8 ":
            return int.from_bytes(data[26:28], "little") & 0x3FFF, int.from_bytes(data[28:30], "little") & 0x3FFF
        if chunk == b"VP8L":
            bits = int.from_bytes(data[21:25], "little")
            return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
        if chunk == b"VP8X":
            return int.from_bytes(data[24:27], "little") + 1, int.from_bytes(data[27:30], "little") + 1
    except OSError:
        pass
    return 1200, 800


def load_data():
    src = (ROOT / "projects.js").read_text(encoding="utf-8")
    start = src.index("const projects = ") + len("const projects = ")
    end = src.index("\n];", start) + 2
    projects = json.loads(src[start:end])
    cities_block = src[src.index("const cities = {"):src.index("};")]
    cities = {key: nice(name) for key, name in re.findall(r'(\w+):\s*\{\s*name:\s*"([^"]+)"', cities_block)}
    for p in projects:
        p["city_name"] = cities[p["city"]]
        p["title_name"] = nice(p["name"])
        p["url"] = f"{SITE}/obras/{p['id']}"
        for ph in p.get("photos", []):
            ph["w"], ph["h"] = webp_size(ROOT / "assets" / f"{ph['file']}.webp")
    return projects, cities


def json_ld(data):
    return '<script type="application/ld+json">\n' + json.dumps(data, ensure_ascii=False, indent=2) + "\n</script>"


def org_schema(cities):
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "GeneralContractor",
                "@id": f"{SITE}/#empresa",
                "name": COMPANY["name"],
                "alternateName": COMPANY["short"],
                "description": COMPANY["description"],
                "url": f"{SITE}/",
                "logo": f"{SITE}/assets/forz-logo.png",
                "image": f"{SITE}/assets/og-forz.jpg",
                "telephone": COMPANY["phones"][0][0],
                "address": {
                    "@type": "PostalAddress",
                    "streetAddress": COMPANY["street"],
                    "addressLocality": COMPANY["city"],
                    "addressRegion": COMPANY["region"],
                    "addressCountry": "BR",
                },
                "contactPoint": [
                    {"@type": "ContactPoint", "telephone": number, "contactType": "sales",
                     "areaServed": "BR", "availableLanguage": "Portuguese"}
                    for number, _ in COMPANY["phones"]
                ],
                "areaServed": [{"@type": "State", "name": "Mato Grosso"}]
                + [{"@type": "City", "name": f"{name}, MT"} for name in cities.values()],
                "knowsAbout": [s[0] for s in SERVICES] + ["Construção civil", "Construção residencial"],
                "makesOffer": [
                    {"@type": "Offer", "itemOffered": {"@type": "Service", "name": name, "description": desc}}
                    for name, desc in SERVICES
                ],
                **({"sameAs": COMPANY["same_as"]} if COMPANY["same_as"] else {}),
            },
            {
                "@type": "WebSite",
                "@id": f"{SITE}/#site",
                "url": f"{SITE}/",
                "name": COMPANY["short"],
                "inLanguage": "pt-BR",
                "publisher": {"@id": f"{SITE}/#empresa"},
            },
        ],
    }


def footer_html(projects):
    links = "\n".join(
        f'          <li><a href="/obras/{p["id"]}">{esc(p["title_name"])}</a> <span>· {esc(p["city_name"])}</span></li>'
        for p in projects
    )
    phones = "\n".join(f'          <a href="tel:{n}">{esc(label)}</a>' for n, label in COMPANY["phones"])
    return f"""<footer class="footer">
    <div class="wrap footer-grid">
      <div class="footer-about">
        <a class="brand" href="/#inicio" aria-label="Forz Engenharia, voltar ao início"><img src="/assets/forz-logo.png" alt="Forz Engenharia e Incorporadora" width="103" height="66" loading="lazy"></a>
        <p>{esc(COMPANY["tagline"])}</p>
        <address>
          <span>{esc(COMPANY["street_display"])}<br>{esc(COMPANY["city"])}, {COMPANY["region"]}</span>
{phones}
        </address>
      </div>
      <nav class="footer-works" aria-label="Obras da Forz">
        <p class="footer-title">Obras</p>
        <ul>
{links}
        </ul>
      </nav>
    </div>
    <div class="wrap footer-inner">
      <p>© {date.today().year} {esc(COMPANY["name"])} · Mato Grosso</p>
      <a href="#">Voltar ao topo</a>
    </div>
  </footer>"""


def replace_block(text, name, content):
    pattern = re.compile(rf"(<!-- build:{name} -->)(.*?)(<!-- /build:{name} -->)", re.S)
    if not pattern.search(text):
        raise SystemExit(f"Marker <!-- build:{name} --> not found")
    return pattern.sub(lambda m: m.group(1) + "\n" + content + "\n" + m.group(3), text)


def project_page(p, projects):
    photos = p.get("photos", [])
    videos = p.get("videos", [])
    desc = p["scope"] if len(p["scope"]) <= 158 else p["scope"][:155].rsplit(" ", 1)[0] + "…"
    where = ", MT" if p["city_name"] in p["title_name"] else f" em {p['city_name']}, MT"
    title = f"{p['title_name']} · {p['type']}{where} | Forz Engenharia"
    og_image = f"{SITE}/assets/{photos[0]['file']}.webp" if photos else f"{SITE}/assets/og-forz.jpg"
    delivered = p["status"] == "done"

    gallery = "\n".join(
        f'        <figure><img src="/assets/{esc(ph["file"])}.webp" width="{ph["w"]}" height="{ph["h"]}"'
        + (' fetchpriority="high"' if i == 0 else ' loading="lazy"')
        + f' alt="{esc(ph["alt"])}">'
        f'<figcaption>{esc(ph["alt"])}</figcaption></figure>'
        for i, ph in enumerate(photos)
    )
    labels = p.get("videoLabels", [])
    video_html = "\n".join(
        f'        <figure><video controls playsinline preload="none" poster="/assets/{esc(v)}.webp" src="/assets/{esc(v)}.mp4"'
        f' aria-label="{esc(labels[i] if i < len(labels) else p["title_name"])}"></video>'
        f'<figcaption>{esc(labels[i] if i < len(labels) else "")}</figcaption></figure>'
        for i, v in enumerate(videos)
    )
    others = "\n".join(
        f'        <li><a href="/obras/{o["id"]}">{esc(o["title_name"])}</a><span>{esc(o["type"])} · {esc(o["city_name"])}, MT</span></li>'
        for o in projects if o["id"] != p["id"]
    )
    breadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Início", "item": f"{SITE}/"},
            {"@type": "ListItem", "position": 2, "name": "Obras", "item": f"{SITE}/#obras"},
            {"@type": "ListItem", "position": 3, "name": p["title_name"], "item": p["url"]},
        ],
    }
    page = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "url": p["url"],
        "name": title,
        "description": p["scope"],
        "inLanguage": "pt-BR",
        "isPartOf": {"@id": f"{SITE}/#site"},
        "about": {"@id": f"{SITE}/#empresa"},
        "contentLocation": {"@type": "Place", "name": f"{p['city_name']}, MT"},
        **({"image": [f"{SITE}/assets/{ph['file']}.webp" for ph in photos]} if photos else {}),
    }
    wa_text = f"Olá! Vi a obra {p['title_name']} no site e gostaria de um orçamento."
    wa = f"https://wa.me/{COMPANY['whatsapp']}?text=" + quote(wa_text)

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#151617">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{p['url']}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Forz Engenharia">
  <meta property="og:url" content="{p['url']}">
  <meta property="og:title" content="{esc(p['title_name'])} · Forz Engenharia">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:image" content="{og_image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/forz-icon.png">
  <link rel="preload" href="/assets/open-sans-bold.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/obra.css">
{json_ld(breadcrumb)}
{json_ld(page)}
</head>
<body class="page-obra">
  <a class="skip" href="#conteudo">Ir para o conteúdo</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/" aria-label="Forz Engenharia, início"><img src="/assets/forz-logo.png" alt="Forz Engenharia e Incorporadora" width="103" height="66"></a>
      <a class="button button-red" href="/#contato">Solicitar orçamento</a>
    </div>
  </header>

  <main id="conteudo" class="section section-light">
    <article class="wrap obra">
      <nav class="crumbs" aria-label="Você está em"><a href="/">Início</a> › <a href="/#obras">Obras</a> › <span aria-current="page">{esc(p['title_name'])}</span></nav>
      <header class="obra-head">
        <span class="status-pill status-{p['status']}">{STATUS[p['status']]}</span>
        <h1>{esc(p['name'])}</h1>
        <p class="obra-meta">{esc(p['city_name'])}, MT · {SECTOR[p['sector']]} · {esc(p['type'])}</p>
      </header>
      <p class="obra-scope">{esc(p['scope'])}</p>
      <dl class="obra-facts">
        <div><dt>Município</dt><dd>{esc(p['city_name'])}, Mato Grosso</dd></div>
        <div><dt>Tipo de obra</dt><dd>{esc(p['type'])}</dd></div>
        <div><dt>Setor</dt><dd>{SECTOR[p['sector']]}</dd></div>
        <div><dt>Situação</dt><dd>{STATUS[p['status']]}</dd></div>
        <div><dt>Execução</dt><dd>{esc(COMPANY['name'])}</dd></div>
      </dl>
{('      <section class="obra-gallery" aria-label="Fotos da obra">' + chr(10) + gallery + chr(10) + '      </section>') if photos else ''}
{('      <section class="obra-videos"><h2>' + esc(p.get('videoTitle') or 'Vídeos da obra') + '</h2>' + chr(10) + video_html + chr(10) + '      </section>') if videos else ''}
      <aside class="obra-cta">
        <h2>{'Quer uma obra como esta?' if delivered else 'Precisa executar uma obra parecida?'}</h2>
        <p>Conte o que precisa executar e onde. A equipe da Forz responde pelo WhatsApp.</p>
        <div><a class="button button-red" href="/#contato">Solicitar orçamento</a> <a class="button button-light" href="{wa}" rel="noopener">Falar no WhatsApp</a></div>
      </aside>
      <nav class="obra-others" aria-label="Outras obras">
        <h2>Outras obras da Forz</h2>
        <ul>
{others}
        </ul>
      </nav>
    </article>
  </main>

  {footer_html(projects)}
</body>
</html>
"""


def sitemap(projects):
    def image_tags(photos):
        return "".join(
            f"\n    <image:image><image:loc>{SITE}/assets/{ph['file']}.webp</image:loc></image:image>" for ph in photos
        )
    urls = [f"""  <url>
    <loc>{SITE}/</loc>
    <lastmod>{TODAY}</lastmod>
    <image:image><image:loc>{SITE}/assets/og-forz.jpg</image:loc></image:image>
  </url>"""]
    for p in projects:
        urls.append(f"""  <url>
    <loc>{p['url']}</loc>
    <lastmod>{TODAY}</lastmod>{image_tags(p.get('photos', []))}
  </url>""")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "\n".join(urls) + "\n</urlset>\n")


def llms_txt(projects, cities):
    phones = " / ".join(label for _, label in COMPANY["phones"])
    lines = [
        f"# {COMPANY['name']}",
        "",
        f"> {COMPANY['description']}",
        "",
        f"- Site: {SITE}/",
        f"- Endereço: {COMPANY['street']}, {COMPANY['city']} - {COMPANY['region']}, Brasil",
        f"- Telefone/WhatsApp: {phones}",
        f"- Municípios com obras: {', '.join(cities.values())} (Mato Grosso)",
        "",
        "## Serviços",
        "",
        *[f"- {name}: {desc}" for name, desc in SERVICES],
        "",
        "## Obras",
        "",
        *[f"- [{p['title_name']}]({p['url']}): {p['type']} em {p['city_name']}, MT. "
          f"{SECTOR[p['sector']]}, {STATUS[p['status']].lower()}. {p['scope']}" for p in projects],
        "",
        "## Contato",
        "",
        f"- [Solicitar orçamento]({SITE}/#contato)",
        "",
    ]
    return "\n".join(lines)


def main():
    projects, cities = load_data()
    out = ROOT / "obras"
    out.mkdir(exist_ok=True)
    for old in out.glob("*.html"):
        old.unlink()
    for p in projects:
        (out / f"{p['id']}.html").write_text(project_page(p, projects), encoding="utf-8")

    index = ROOT / "index.html"
    text = index.read_text(encoding="utf-8")
    text = replace_block(text, "schema", json_ld(org_schema(cities)))
    text = replace_block(text, "footer", "  " + footer_html(projects))
    index.write_text(text, encoding="utf-8")

    (ROOT / "sitemap.xml").write_text(sitemap(projects), encoding="utf-8")
    (ROOT / "llms.txt").write_text(llms_txt(projects, cities), encoding="utf-8")
    print(f"OK: {len(projects)} páginas de obra, index.html, sitemap.xml, llms.txt")


if __name__ == "__main__":
    main()
