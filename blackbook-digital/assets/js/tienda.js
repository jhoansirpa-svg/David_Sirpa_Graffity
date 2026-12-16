class Producto {
  constructor(datos) {
    this.id = datos.id;
    this.titulo = datos.titulo;
    this.imagen = datos.imagen;
    this.artista = datos.artista;
    this.categoria = datos.categoria;
    this.precioBs = datos.precioBs;
    this.zonaEntrega = datos.zonaEntrega;
    this.descripcion = datos.descripcion;
  }

  generarHTML(alAgregar) {
    const wrapper = document.createElement("div");
    wrapper.className = "card-wrapper";

    const card = document.createElement("article");
    card.className = "card-obra";

    card.innerHTML = `
      <figure class="card-media">
  <img src="../assets/images/${this.imagen}" alt="${this.titulo} de ${this.artista}">
</figure>
      <div class="card-body">
        <div class="card-meta">
          <span>${this.artista}</span>
          <strong>Bs. ${this.precioBs}.00</strong>
        </div>
        <h3>${this.titulo}</h3>
        <p class="text-muted">${this.descripcion}</p>
        <p class="text-muted">Entrega: ${this.zonaEntrega}</p>
        <button type="button" class="btn btn-primary btn-agregar">Agregar al carrito</button>
      </div>
    `;

    const boton = card.querySelector(".btn-agregar");
    boton.addEventListener("click", () => alAgregar(this));

    wrapper.appendChild(card);
    return wrapper;
  }
}

let listaProductos = [];
let carrito = [];

async function cargarTienda() {
  const contenedorProductos = document.querySelector("#lista-productos");
  const contenedorTradeos = document.querySelector("#lista-tradeos");
  if (!contenedorProductos) return;

  const respuesta = await fetch("../data/tienda.json");
  if (!respuesta.ok) throw new Error(`Error al cargar tienda (${respuesta.status})`);

  const data = await respuesta.json();
  listaProductos = data.productos.map((item) => new Producto(item));

  renderizarProductos(listaProductos, contenedorProductos);
  renderizarTradeos(data.tradeos, contenedorTradeos);
  configurarFiltrosTienda(contenedorProductos);
  configurarCheckout();
}

function renderizarProductos(lista, contenedor) {
  contenedor.innerHTML = "";
  for (const prod of lista) {
    contenedor.appendChild(prod.generarHTML(agregarAlCarrito));
  }
}

function renderizarTradeos(tradeos, contenedor) {
  if (!contenedor) return;
  contenedor.innerHTML = "";

  for (const t of tradeos) {
    const mensaje = encodeURIComponent(
      `Hola ${t.artista}, vi tu publicación en Blackbook Digital y me interesa coordinar el tradeo por: ${t.ofrece}.`
    );
    const urlWsp = `https://wa.me/${t.whatsapp}?text=${mensaje}`;

    const art = document.createElement("article");
    art.className = "ficha-box";
    art.innerHTML = `
      <h3>${t.artista}</h3>
      <p><strong>Busca:</strong> ${t.busca}</p>
      <p><strong>Ofrece:</strong> ${t.ofrece}</p>
      <p class="text-muted"><strong>Punto de encuentro:</strong> ${t.puntoEncuentro}</p>
      <a href="${urlWsp}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
        Coordinar Tradeo
      </a>
    `;
    contenedor.appendChild(art);
  }
}

function agregarAlCarrito(producto) {
  carrito.push(producto);
  actualizarCarrito();
}

function actualizarCarrito() {
  const listaCarrito = document.querySelector("#carrito-items");
  const totalEl = document.querySelector("#carrito-total");
  const contadorEl = document.querySelector("#carrito-contador");

  listaCarrito.innerHTML = "";
  let total = 0;

  if (carrito.length === 0) {
    listaCarrito.innerHTML = "<p class='text-muted'>Tu lista de compra está vacía.</p>";
  } else {
    carrito.forEach((item, index) => {
      total += item.precioBs;
      const fila = document.createElement("div");
      fila.className = "carrito-fila";
      fila.innerHTML = `
        <div>
          <strong>${item.titulo}</strong>
          <p class="text-muted">Bs. ${item.precioBs}.00</p>
        </div>
        <button type="button" class="btn-quitar" aria-label="Quitar producto">✕</button>
      `;
      fila.querySelector(".btn-quitar").addEventListener("click", () => {
        carrito.splice(index, 1);
        actualizarCarrito();
      });
      listaCarrito.appendChild(fila);
    });
  }

  totalEl.textContent = `Bs. ${total}.00`;
  contadorEl.textContent = carrito.length;
}

function configurarFiltrosTienda(contenedor) {
  const filtroCat = document.querySelector("#filtro-categoria");
  const buscador = document.querySelector("#buscador-tienda");

  const filtrar = () => {
    const cat = filtroCat ? filtroCat.value : "todos";
    const texto = buscador ? buscador.value.toLowerCase().trim() : "";

    const resultado = listaProductos.filter((p) => {
      const okCat = cat === "todos" || p.categoria === cat;
      const okTexto =
        p.titulo.toLowerCase().includes(texto) ||
        p.artista.toLowerCase().includes(texto);
      return okCat && okTexto;
    });

    renderizarProductos(resultado, contenedor);
  };

  if (filtroCat) filtroCat.addEventListener("change", filtrar);
  if (buscador) buscador.addEventListener("input", filtrar);
}

function configurarCheckout() {
  const btnConfirmar = document.querySelector("#btn-confirmar-compra");
  if (!btnConfirmar) return;

  btnConfirmar.addEventListener("click", () => {
    if (carrito.length === 0) {
      alert("Agrega al menos un producto antes de pasar a Pago y Coordinación.");
      return;
    }
    localStorage.setItem("blackbook_carrito", JSON.stringify(carrito));
    window.location.href = "transaccion.html";
  });
}
cargarTienda().catch((err) => {
  const contenedor = document.querySelector("#lista-productos");
  if (contenedor) contenedor.textContent = err.message;
});