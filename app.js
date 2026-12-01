"use strict";

const icons = {
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  building: '<path d="M3 21h18M5 21V10l6-3v14M11 21V3l8 3v15M8 12v1m0 3v1m6-10v1m3 0v1m-3 2v1m3 0v1m-3 2v1m3 0v1m-3 2v2"/>',
  retrofit: '<path d="M4 20h16m-14 0V9l6-5 6 5v11m-8 0v-5h4v5M3 11l9-8 9 8m-5 1h2m-6-4v3m-4 1h2"/>',
  public: '<path d="M3 21h18M5 21V11h14v10M3 11l9-7 9 7H3Zm6 10v-6h6v6m-3-17V2h5v2m-1 9h1m-10 0h1"/>',
  sport: '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M12 5v14M2 8h5v8H2m20-8h-5v8h5"/><circle cx="12" cy="12" r="2.5"/>',
  plan: '<path d="M4 4h16v16H4V4Zm7 0v8H4m7 0h9m-5 0v8m-8-3h4"/>',
  check: '<path d="M12 22s7-3 8-8V5l-8-3-8 3v9c1 5 8 8 8 8Z"/><path d="m9 12 2 2 4-4"/>',
  chart: '<path d="M4 3v17h17M8 16v-4m4 4V7m4 9v-6m4 6V5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icons[name] + '</svg>';
}

for (const glyph of document.querySelectorAll("[data-icon]")) {
  glyph.innerHTML = icon(glyph.dataset.icon);
}

const nav = document.querySelector("#site-nav");
const menuToggle = document.querySelector(".menu-toggle");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  nav.toggleAttribute("data-open", open);
}

menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
  setMenu(false);
  menuToggle.focus();
});

function updateNav() {
  for (const link of nav.querySelectorAll("a")) {
    if (link.hash === location.hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateNav);
updateNav();

const portfolio = { sector: "all", status: "all", view: "cards", city: "all", expanded: false };
const grid = document.querySelector("#works-grid");
const mapView = document.querySelector("#works-map");
const statusFilter = document.querySelector("#status-filter");
const count = document.querySelector("#result-count");
const showAll = document.querySelector("#show-all");
const empty = document.querySelector("#portfolio-empty");
const mapMarkers = document.querySelector("#map-markers");
const mapResults = document.querySelector("#map-results");

function setPressed(group, dataKey, value) {
  for (const button of group.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset[dataKey] === value));
  }
}

function statusPill(project) {
  return '<span class="status-pill status-' + project.status + '">' + projectStatus[project.status] + '</span>';
}

function cardMarkup(project) {
  const photo = project.photos?.[0];
  const visual = photo
    ? '<img class="work-card-img" src="assets/' + photo.file + '-640.webp" width="640" height="427" loading="lazy" alt="' + photo.alt + '">'
    : '<div class="project-art ' + (project.sector === "public" ? "public-art" : "") + '" aria-hidden="true"><span class="glyph">' + icon(project.icon) + '</span></div>';

  return '<article class="work-card"><div class="work-card-head">' + visual + statusPill(project)
    + '</div><div class="work-body"><p class="work-location"><span class="glyph">' + icon("pin") + '</span>'
    + cities[project.city].name + ', MT</p><h3>' + project.name + '</h3><p class="work-type">'
    + projectSector[project.sector] + ' · ' + project.type
    + '</p><button class="work-button" data-project="' + project.id + '" type="button" aria-label="Ver ficha de ' + project.name + '">Ver ficha da obra</button></div></article>';
}

function renderPortfolio() {
  const visible = projects.filter((project) => (
    (portfolio.sector === "all" || project.sector === portfolio.sector)
    && (portfolio.status === "all" || project.status === portfolio.status)
  ));
  const cardView = portfolio.view === "cards";
  setPressed(document.querySelector("#sector-filters"), "sector", portfolio.sector);
  setPressed(document.querySelector("#view-filters"), "view", portfolio.view);
  statusFilter.value = portfolio.status;

  grid.hidden = !cardView || !visible.length;
  mapView.hidden = cardView || !visible.length;
  empty.hidden = visible.length > 0;
  showAll.hidden = !cardView || portfolio.expanded || visible.length <= 3;
  if (cardView) {
    const displayed = portfolio.expanded ? visible : visible.slice(0, 3);
    count.textContent = displayed.length < visible.length
      ? 'Mostrando ' + displayed.length + ' de ' + visible.length + ' fichas'
      : visible.length + (visible.length === 1 ? ' ficha encontrada' : ' fichas encontradas');
    grid.innerHTML = displayed.map(cardMarkup).join("");
    showAll.textContent = 'Ver todas as obras (' + visible.length + ')';
  } else {
    count.textContent = visible.length + (visible.length === 1 ? ' ficha no mapa' : ' fichas no mapa');
    if (visible.length) renderMap(visible);
  }
}

function renderMap(visible) {
  const cityKeys = [...new Set(visible.map((project) => project.city))];
  const markerKeys = Object.keys(mapPins).filter((key) => cityKeys.some((city) => cities[city].pin === key));
  const hasSelection = cityKeys.includes(portfolio.city) || markerKeys.includes(portfolio.city);
  if (portfolio.city !== "all" && !hasSelection) portfolio.city = "all";

  mapMarkers.innerHTML = markerKeys.map((key) => {
    const marker = mapPins[key];
    const nearby = visible.filter((project) => cities[project.city].pin === key);
    const label = nearby.length === 1 ? '1 ficha' : nearby.length + ' fichas';
    const active = portfolio.city === key || cityKeys.some((city) => portfolio.city === city && cities[city].pin === key);
    return '<button type="button" class="map-pin" style="left:' + marker.x + '%;top:' + marker.y
      + '%" data-pin="' + key + '" aria-label="' + marker.name + ', ' + label + '" aria-pressed="' + active + '">'
      + '<span class="map-pin-dot" aria-hidden="true">' + nearby.length + '</span><span class="map-pin-city" aria-hidden="true">'
      + marker.name + '</span></button>';
  }).join("");

  const isCluster = portfolio.city === "metro";
  const displayed = visible.filter((project) => portfolio.city === "all" || portfolio.city === project.city || (
    isCluster && cities[project.city].pin === "metro"
  ));
  const regionLabel = isCluster ? mapPins.metro.name : cities[portfolio.city]?.name ?? "Todas as obras no mapa";
  const options = [{ key: "all", name: "Todos os municípios" }, ...cityKeys.map((key) => ({ key, name: cities[key].name }))];
  if (isCluster) options.push({ key: "metro", name: mapPins.metro.name });

  mapResults.innerHTML = '<label for="map-city">Filtrar por município<select id="map-city">'
    + options.map((option) => '<option value="' + option.key + '"' + (portfolio.city === option.key ? ' selected' : '') + '>'
      + option.name + '</option>').join("")
    + '</select></label><h3 aria-live="polite">' + regionLabel + '</h3><ul class="map-list">'
    + displayed.map((project) => '<li><button type="button" data-project="' + project.id + '">' + project.name
      + '<small>' + projectStatus[project.status] + ' · ' + cities[project.city].name + '</small></button></li>').join("")
    + '</ul>';
}

function filterPortfolio(changes) {
  Object.assign(portfolio, { expanded: false, city: "all" }, changes);
  renderPortfolio();
}

document.querySelector("#sector-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sector]");
  if (button) filterPortfolio({ sector: button.dataset.sector });
});
document.querySelector("#view-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (button) filterPortfolio({ view: button.dataset.view, expanded: portfolio.expanded });
});
statusFilter.addEventListener("change", () => filterPortfolio({ status: statusFilter.value }));
document.querySelector("#reset-filters").addEventListener("click", () => {
  filterPortfolio({ sector: "all", status: "all" });
  document.querySelector("[data-sector=all]").focus();
});
showAll.addEventListener("click", () => {
  portfolio.expanded = true;
  renderPortfolio();
  grid.querySelectorAll(".work-button")[3]?.focus({ preventScroll: true });
});
mapMarkers.addEventListener("click", (event) => {
  const button = event.target.closest("[data-pin]");
  if (!button) return;
  const pin = button.dataset.pin;
  const matchingCities = new Set(projects.filter((project) => (
    cities[project.city].pin === pin
    && (portfolio.sector === "all" || project.sector === portfolio.sector)
    && (portfolio.status === "all" || project.status === portfolio.status)
  )).map((project) => project.city));
  const selection = matchingCities.size === 1 ? [...matchingCities][0] : pin;
  portfolio.city = portfolio.city === selection ? "all" : selection;
  renderPortfolio();
  mapMarkers.querySelector('[data-pin="' + pin + '"]')?.focus({ preventScroll: true });
});
mapResults.addEventListener("change", (event) => {
  if (event.target.id !== "map-city") return;
  portfolio.city = event.target.value;
  renderPortfolio();
  document.querySelector("#map-city")?.focus({ preventScroll: true });
});
document.querySelector("#active-works-link").addEventListener("click", () => {
  filterPortfolio({ sector: "all", status: "active", view: "cards" });
});
document.querySelector("#public-works-link").addEventListener("click", () => {
  filterPortfolio({ sector: "public", status: "all", view: "cards" });
});

const dialog = document.querySelector("#work-dialog");
const dialogContent = document.querySelector("#dialog-content");
let lastWorkTrigger;
let gallery;

function renderGallery() {
  const photo = gallery.photos[gallery.index];
  const image = dialogContent.querySelector(".dialog-image");
  image.src = 'assets/' + photo.file + '.webp';
  image.alt = photo.alt;
  dialogContent.querySelector(".gallery-count").textContent = 'Foto ' + (gallery.index + 1) + ' de ' + gallery.photos.length;
}

function openWork(project, trigger) {
  lastWorkTrigger = trigger;
  gallery = project.photos ? { photos: project.photos, index: 0 } : null;
  const delivered = project.status === "done";
  const showcase = gallery
    ? '<div class="dialog-gallery"><img class="dialog-image" width="1200" height="800" alt="">'
      + '<div class="gallery-controls"><button type="button" data-photo="-1">Foto anterior</button>'
      + '<span class="gallery-count" aria-live="polite"></span><button type="button" data-photo="1">Próxima foto</button></div></div>'
    : '';
  dialogContent.innerHTML = showcase + '<div class="dialog-body' + (gallery ? '' : ' no-image') + '">' + statusPill(project)
    + '<h2 id="dialog-title">' + project.name + '</h2><p class="work-location"><span class="glyph">' + icon("pin")
    + '</span>' + cities[project.city].name + ', MT · ' + projectSector[project.sector] + '</p><p>' + project.scope + '</p>'
    + '<h3>Situação registrada</h3><ol class="work-stages"><li class="recorded">Contratação</li><li class="'
    + (delivered ? 'recorded' : 'current" aria-current="step') + '">Execução</li><li'
    + (delivered ? ' class="recorded" aria-current="step"' : '') + '>Entrega</li></ol>'
    + '<p class="dialog-source">Referência institucional de novembro de 2026.'
    + (delivered ? '' : ' Avanço físico e próximas etapas aguardam medição validada.') + '</p>'
    + '<p><a class="text-link" href="/obras/' + project.id + '">Abrir página da obra</a></p>'
    + (delivered ? '' : '<a class="button button-light" href="#acompanhamento" data-demo-link>Ver painel demonstrativo</a>')
    + '</div>';
  if (gallery) renderGallery();
  if (gallery?.photos.length === 1) dialogContent.querySelector(".gallery-controls").hidden = true;
  if (project.videos) {
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = project.videoTitle || "Vídeos da escavação";
    section.append(heading);
    for (const [index, file] of project.videos.entries()) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "none";
      video.poster = "assets/" + file + ".webp";
      video.src = "assets/" + file + ".mp4";
      video.setAttribute("aria-label", project.videoLabels?.[index] || "Escavação das fundações, vista " + (index + 1));
      section.append(video);
    }
    dialogContent.querySelector(".dialog-body").append(section);
  }
  dialog.showModal();
}

document.querySelector("#obras").addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-project]");
  if (!trigger) return;
  const project = projects.find((item) => item.id === trigger.dataset.project);
  if (project) openWork(project, trigger);
});
dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog || event.target.closest("[data-demo-link]")) dialog.close();
  const direction = event.target.closest("[data-photo]")?.dataset.photo;
  if (!direction || !gallery) return;
  gallery.index = (gallery.index + Number(direction) + gallery.photos.length) % gallery.photos.length;
  renderGallery();
});
dialog.addEventListener("close", () => {
  for (const video of dialogContent.querySelectorAll("video")) video.pause();
  if (lastWorkTrigger?.isConnected) lastWorkTrigger.focus({ preventScroll: true });
});

const mapCanvas = document.querySelector("#map-outline");
const chartCanvas = document.querySelector("#progress-chart");
const chartMonths = document.querySelector("#chart-months");
const progressReadout = document.querySelector("#progress-readout");
let activeMonth = measurements.length - 1;

function canvasArea(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return null;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  return { context, width, height };
}

function drawMap() {
  const area = canvasArea(mapCanvas);
  if (!area) return;
  const { context: ctx, width, height } = area;
  // Simplified state boundary for the portfolio map. Markers show approximate locations.
  const outline = [
    [8, 15], [27, 12], [31, 18], [40, 18], [42, 22], [51, 22], [55, 16], [69, 16],
    [73, 8], [80, 9], [84, 6], [89, 8], [92, 7], [88, 26], [87, 39], [89, 48],
    [92, 52], [89, 62], [92, 67], [88, 73], [80, 69], [77, 76], [73, 78], [76, 85],
    [72, 91], [64, 90], [60, 94], [52, 90], [46, 91], [42, 86], [34, 88], [35, 80],
    [29, 76], [28, 69], [21, 68], [17, 61], [14, 63], [10, 56], [13, 43], [16, 37],
    [14, 30], [7, 28], [8, 23], [5, 19],
  ];
  ctx.beginPath();
  for (const [index, [x, y]] of outline.entries()) {
    if (index === 0) ctx.moveTo(x * width / 100, y * height / 100);
    else ctx.lineTo(x * width / 100, y * height / 100);
  }
  ctx.closePath();
  ctx.fillStyle = "#393e42";
  ctx.strokeStyle = "#839094";
  ctx.lineWidth = 1.2;
  ctx.fill();
  ctx.stroke();
}

function chartX(index, width) {
  const left = 32.8;
  return left + (index + 0.5) * (width - left - 0.8) / measurements.length;
}

function drawChart() {
  const area = canvasArea(chartCanvas);
  if (!area) return;
  const { context: ctx, width, height } = area;
  const top = 15;
  const bottom = height - 47;
  const y = (value) => bottom - value * (bottom - top) / 100;
  const selectedX = chartX(activeMonth, width);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textBaseline = "middle";
  for (const percent of [0, 25, 50, 75, 100]) {
    ctx.fillStyle = "#c1c4c8";
    ctx.fillText(percent + "%", 0, y(percent));
    ctx.beginPath();
    ctx.moveTo(34, y(percent));
    ctx.lineTo(width - 2, y(percent));
    ctx.strokeStyle = "#494c50";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = "#fa757c1d";
  ctx.fillRect(selectedX - 12, top, 24, bottom - top);

  const series = [
    { key: "planned", color: "#c2c6cc", dash: [5, 4] },
    { key: "measured", color: "#ff767d", dash: [] },
  ];
  for (const { key, color, dash } of series) {
    ctx.beginPath();
    measurements.forEach((measurement, index) => {
      const x = chartX(index, width);
      if (index === 0) ctx.moveTo(x, y(measurement[key]));
      else ctx.lineTo(x, y(measurement[key]));
    });
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(selectedX, y(measurements[activeMonth][key]), 3.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function selectMonth(index) {
  activeMonth = index;
  const { month, planned, measured } = measurements[index];
  setPressed(chartMonths, "month", String(index));
  progressReadout.innerHTML = '<span class="period">' + month + '</span><span><i class="progress-dot planned" aria-hidden="true"></i> Previsto <strong>'
    + planned + '%</strong></span><span><i class="progress-dot" aria-hidden="true"></i> Medido <strong>' + measured + '%</strong></span>';
  drawChart();
}

chartMonths.innerHTML = measurements.map(({ short, month }, index) => (
  '<button type="button" data-month="' + index + '" aria-label="' + month + '" aria-pressed="false">' + short + '</button>'
)).join("");
chartMonths.addEventListener("click", (event) => {
  const button = event.target.closest("[data-month]");
  if (button) selectMonth(Number(button.dataset.month));
});
chartCanvas.addEventListener("click", (event) => {
  const { left, width } = chartCanvas.getBoundingClientRect();
  const index = Math.floor((event.clientX - left - 32.8) / (width - 33.6) * measurements.length);
  selectMonth(Math.max(0, Math.min(measurements.length - 1, index)));
});
const dashboardTabs = document.querySelector(".dash-toggle");
dashboardTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-panel]");
  if (!button) return;
  const panel = button.dataset.panel;
  setPressed(dashboardTabs, "panel", panel);
  document.querySelector("#advance").hidden = panel !== "advance";
  document.querySelector("#phases").hidden = panel !== "phases";
  if (panel === "advance") drawChart();
});
const observation = new ResizeObserver(() => {
  drawMap();
  drawChart();
});
observation.observe(document.querySelector("#map-plot"));
observation.observe(document.querySelector("#chart"));

const briefing = document.querySelector("#briefing");
const feedback = document.querySelector("#form-feedback");
const copyFallback = document.querySelector("#copy-fallback");

function briefingMessage() {
  for (const field of briefing.querySelectorAll("input[required],textarea[required]")) {
    field.setCustomValidity(field.value.length && !field.value.trim() ? "Preencha este campo." : "");
  }
  if (!briefing.reportValidity()) return "";
  const values = new FormData(briefing);
  const fields = [
    ["Nome", "name"], ["Empresa ou condomínio", "organization"], ["Tipo de obra", "service"],
    ["Município/UF", "city"], ["Fase do projeto", "stage"], ["Escopo", "scope"],
  ];
  return ["Olá, equipe da Forz! Gostaria de solicitar um orçamento para a minha obra.", "",
    ...fields.filter(([, name]) => values.get(name)?.trim()).map(([label, name]) => label + ": " + values.get(name).trim()),
  ].join("\n");
}

function showBriefingFeedback(message) {
  feedback.textContent = message;
  feedback.hidden = false;
}

briefing.addEventListener("input", (event) => {
  event.target.setCustomValidity?.("");
  copyFallback.hidden = true;
  feedback.hidden = true;
});
briefing.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = briefingMessage();
  if (!message) return;
  const link = document.createElement("a");
  link.href = "https://wa.me/5565999614921?text=" + encodeURIComponent(message);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Abrir novamente";
  showBriefingFeedback("Mensagem preparada. Revise os dados no WhatsApp antes de enviar. ");
  feedback.append(link);
  link.click();
});
document.querySelector("#copy-briefing").addEventListener("click", async () => {
  const message = briefingMessage();
  if (!message) return;
  try {
    await navigator.clipboard.writeText(message);
    showBriefingFeedback("Mensagem copiada.");
  } catch {
    const field = copyFallback.querySelector("textarea");
    copyFallback.hidden = false;
    field.value = message;
    field.focus();
    field.select();
    showBriefingFeedback("Copie o texto selecionado abaixo.");
  }
});
for (const link of document.querySelectorAll("[data-service]")) {
  link.addEventListener("click", () => {
    briefing.elements.service.value = link.dataset.service;
    feedback.hidden = true;
    copyFallback.hidden = true;
  });
}

selectMonth(activeMonth);
renderPortfolio();
