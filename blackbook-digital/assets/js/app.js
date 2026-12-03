// 1. CLASE PADRE (POO)
class Obra {
  constructor(datos, rutaBase) {
    this.id = datos.id;
    this.titulo = datos.titulo;
    this.imagen = datos.imagen;
    this.artista = datos.artista;
    this.tipo = datos.tipo;
    this.tecnica = datos.tecnica;
    this.zona = datos.zona;
    this.ubicacion = datos.ubicacion;
    this.anio = datos.anio;
    this.estado = datos.estado;
    this.rutaBase = rutaBase;
  }

  obtenerEtiquetaTipo() {
    return this.tipo;
  }

  generarHTML() {
    const wrapper = document.createElement("div");
    wrapper.className = "card-wrapper";

    const card = document.createElement("article");
    card.className = "card-obra";

    const claseEstado = this.estado === "Activo" ? "" : "borrado";
    const urlDetalle = `${this.rutaBase}pages/detalle.html?id=${encodeURIComponent(this.id)}`;

    card.innerHTML = `
      <figure class="card-media">
  <img src="${this.rutaBase}assets/images/${this.imagen}" alt="${this.titulo} por ${this.artista}">
</figure>
      <div class="card-body">
        <div class="card-meta">
          <span>${this.obtenerEtiquetaTipo()} · ${this.anio}</span>
          <span class="badge ${claseEstado}">${this.estado}</span>
        </div>
        <h3>${this.titulo}</h3>
        <p class="text-muted"><strong>${this.artista}</strong> — ${this.ubicacion}</p>
        <a href="${urlDetalle}" class="btn btn-outline">Ver detalle</a>
      </div>
    `;

    wrapper.appendChild(card);
    return wrapper;
  }
}

// 2. HERENCIA (Clases derivadas)
class Mural extends Obra {
  constructor(datos, rutaBase) {
    super(datos, rutaBase);
  }
  obtenerEtiquetaTipo() {
    return "Mural / Graffiti";
  }
}

class Sticker extends Obra {
  constructor(datos, rutaBase) {
    super(datos, rutaBase);
  }
  obtenerEtiquetaTipo() {
    return "Sticker";
  }
}

// 3. CARGA ASÍNCRONA DESDE JSON Y FILTROS
let instanciasObras = [];

async function cargarObras() {
  const contenedor = document.querySelector("#lista-obras");
  if (!contenedor) return;

  // Detecta si estamos en index.html o dentro de pages/
  const enSubcarpeta = window.location.pathname.includes("/pages/");
  const rutaJson = enSubcarpeta ? "../data/obras.json" : "./data/obras.json";
  const rutaBase = enSubcarpeta ? "../" : "./";

  const respuesta = await fetch(rutaJson);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar el catálogo (Código ${respuesta.status})`);
  }

  const data = await respuesta.json();

  instanciasObras = data.obras.map((item) => {
    return item.tipo === "Sticker"
      ? new Sticker(item, rutaBase)
      : new Mural(item, rutaBase);
  });

  renderizarObras(instanciasObras, contenedor);
  configurarFiltros(contenedor);
}

function renderizarObras(lista, contenedor) {
  contenedor.innerHTML = "";
  if (lista.length === 0) {
    contenedor.innerHTML = "<p>No se encontraron obras con esos filtros.</p>";
    return;
  }
  for (const obra of lista) {
    contenedor.appendChild(obra.generarHTML());
  }
}

function configurarFiltros(contenedor) {
  const buscador = document.querySelector("#buscador");
  const filtroZona = document.querySelector("#filtro-zona");
  const filtroTipo = document.querySelector("#filtro-tipo");

  const aplicar = () => {
    const texto = buscador ? buscador.value.toLowerCase().trim() : "";
    const zona = filtroZona ? filtroZona.value : "todas";
    const tipo = filtroTipo ? filtroTipo.value : "todos";

    const filtradas = instanciasObras.filter((obra) => {
      const coincideTexto =
        obra.titulo.toLowerCase().includes(texto) ||
        obra.artista.toLowerCase().includes(texto) ||
        obra.tecnica.toLowerCase().includes(texto);
      const coincideZona = zona === "todas" || obra.zona === zona;
      const coincideTipo = tipo === "todos" || obra.tipo === tipo;
      return coincideTexto && coincideZona && coincideTipo;
    });

    renderizarObras(filtradas, contenedor);
  };

  if (buscador) buscador.addEventListener("input", aplicar);
  if (filtroZona) filtroZona.addEventListener("change", aplicar);
  if (filtroTipo) filtroTipo.addEventListener("change", aplicar);
}

cargarObras().catch((error) => {
  const contenedor = document.querySelector("#lista-obras");
  if (contenedor) contenedor.textContent = error.message;
});