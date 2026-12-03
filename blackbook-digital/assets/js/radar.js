let mapa;
let capaMarcadores;
let todasLasObras = [];

function inicializarMapa() {
  // Centrado entre La Paz y El Alto
  mapa = L.map("mapa-radar").setView([-16.5030, -68.1400], 13);

  // Capa de mosaicos de OpenStreetMap
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(mapa);

  // Grupo para limpiar y actualizar marcadores al filtrar
  capaMarcadores = L.layerGroup().addTo(mapa);
}

async function cargarRadar() {
  inicializarMapa();

  const respuesta = await fetch("../data/obras.json");
  if (!respuesta.ok) {
    throw new Error(`Error al cargar obras (${respuesta.status})`);
  }

  const data = await respuesta.json();
  todasLasObras = data.obras;

  renderizarRadar(todasLasObras);
  configurarFiltrosRadar();
}

function renderizarRadar(lista) {
  const contenedor = document.querySelector("#lista-obras");
  contenedor.innerHTML = "";
  capaMarcadores.clearLayers();

  if (lista.length === 0) {
    contenedor.innerHTML = "<p class='text-muted'>No hay obras en esta zona o búsqueda.</p>";
    return;
  }

  for (const obra of lista) {
    const urlDetalle = `detalle.html?id=${encodeURIComponent(obra.id)}`;
    const claseEstado = obra.estado === "Activo" ? "" : "borrado";

    // 1. Crear marcador en OpenStreetMap
    const marcador = L.marker([obra.lat, obra.lng]).addTo(capaMarcadores);
    marcador.bindPopup(`
      <div class="mapa-popup">
        <strong>${obra.titulo}</strong><br>
        <span>${obra.artista} · ${obra.zona}</span><br>
        <small>${obra.ubicacion}</small><br>
        <a href="${urlDetalle}" style="display:inline-block; margin-top:6px; font-weight:600; text-decoration:underline;">Ver ficha completa →</a>
      </div>
    `);

    // 2. Crear tarjeta en el panel lateral
    const card = document.createElement("article");
    card.className = "card-obra";
    card.innerHTML = `
      <div class="card-body">
        <div class="card-meta">
          <span>${obra.tipo} · ${obra.zona}</span>
          <span class="badge ${claseEstado}">${obra.estado}</span>
        </div>
        <h3>${obra.titulo}</h3>
        <p class="text-muted"><strong>${obra.artista}</strong> — ${obra.ubicacion}</p>
        <div class="hero-actions" style="margin-top: 0.5rem;">
          <button type="button" class="btn btn-outline btn-ubicar">Ubicar</button>
          <a href="${urlDetalle}" class="btn btn-primary">Ver detalle</a>
        </div>
      </div>
    `;

    // Al hacer clic en "Ubicar", el mapa se mueve a la obra y abre su popup
    card.querySelector(".btn-ubicar").addEventListener("click", () => {
      mapa.flyTo([obra.lat, obra.lng], 16, { duration: 0.8 });
      marcador.openPopup();
    });

    contenedor.appendChild(card);
  }
}

function configurarFiltrosRadar() {
  const buscador = document.querySelector("#buscador");
  const filtroZona = document.querySelector("#filtro-zona");

  const aplicar = () => {
    const texto = buscador ? buscador.value.toLowerCase().trim() : "";
    const zona = filtroZona ? filtroZona.value : "todas";

    const filtradas = todasLasObras.filter((obra) => {
      const coincideTexto =
        obra.titulo.toLowerCase().includes(texto) ||
        obra.artista.toLowerCase().includes(texto) ||
        obra.ubicacion.toLowerCase().includes(texto);
      const coincideZona = zona === "todas" || obra.zona === zona;
      return coincideTexto && coincideZona;
    });

    renderizarRadar(filtradas);
  };

  if (buscador) buscador.addEventListener("input", aplicar);
  if (filtroZona) filtroZona.addEventListener("change", aplicar);
}

cargarRadar().catch((error) => {
  const contenedor = document.querySelector("#lista-obras");
  if (contenedor) contenedor.textContent = error.message;
});