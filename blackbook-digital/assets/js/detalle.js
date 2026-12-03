async function cargarDetalle() {
  const estadoCarga = document.querySelector("#estado-carga");
  const contenedorDetalle = document.querySelector("#detalle-obra");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    estadoCarga.textContent = "Selecciona una obra desde el Blackbook o el Radar.";
    return;
  }

  const respuesta = await fetch("../data/obras.json");
  if (!respuesta.ok) throw new Error(`Error al cargar datos (${respuesta.status})`);

  const data = await respuesta.json();
  const obra = data.obras.find((item) => item.id === id);

  if (!obra) {
    estadoCarga.textContent = "No se encontró la obra solicitada.";
    return;
  }

  document.title = `${obra.titulo} | Blackbook Digital`;
  document.querySelector("#obra-titulo").textContent = obra.titulo;
  document.querySelector("#obra-artista").textContent = `${obra.artista} (${obra.usuario})`;
  document.querySelector("#obra-tecnica").textContent = obra.tecnica;
  document.querySelector("#obra-ubicacion").textContent = `${obra.zona} — ${obra.ubicacion}`;
  document.querySelector("#obra-estado").textContent = obra.estado;
  document.querySelector("#obra-descripcion").textContent = obra.descripcion;

  const figImagen = document.querySelector("#obra-imagen");
  figImagen.innerHTML = `<img src="../assets/images/${obra.imagen}" alt="${obra.titulo} en ${obra.zona}">`;

  const fechaEl = document.querySelector("#obra-fecha");
  fechaEl.textContent = obra.fecha;
  fechaEl.dateTime = obra.fecha;

  const procesoCont = document.querySelector("#obra-proceso");
procesoCont.innerHTML = "";

for (const paso of obra.proceso) {
  const fig = document.createElement("figure");
  fig.className = "proceso-card";
  fig.innerHTML = `
    <img src="../assets/images/${paso.imagen}" alt="${paso.texto}">
    <figcaption>${paso.texto}</figcaption>
  `;
  procesoCont.appendChild(fig);
}

  estadoCarga.textContent = "";
  contenedorDetalle.hidden = false;
}

cargarDetalle().catch((error) => {
  const figImagen = document.querySelector("#obra-imagen");
figImagen.innerHTML = `<img src="../assets/images/${obra.imagen}" alt="${obra.titulo} en ${obra.zona}">`;
});