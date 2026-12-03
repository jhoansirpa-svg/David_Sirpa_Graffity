const STORAGE_CARRITO = "blackbook_carrito";
const STORAGE_HISTORIAL = "blackbook_historial";

function obtenerCarrito() {
  const guardado = localStorage.getItem(STORAGE_CARRITO);
  return guardado ? JSON.parse(guardado) : [];
}

function obtenerHistorial() {
  const guardado = localStorage.getItem(STORAGE_HISTORIAL);
  return guardado ? JSON.parse(guardado) : [];
}

function agruparProductos(carrito) {
  const mapa = {};
  for (const item of carrito) {
    if (mapa[item.id]) {
      mapa[item.id].cantidad += 1;
    } else {
      mapa[item.id] = { ...item, cantidad: 1 };
    }
  }
  return Object.values(mapa);
}

function renderizarResumen() {
  const contenedor = document.querySelector("#resumen-lista");
  const totalEl = document.querySelector("#resumen-total");
  const carrito = obtenerCarrito();

  contenedor.innerHTML = "";

  if (carrito.length === 0) {
    contenedor.innerHTML = "<p class='text-muted'>No hay productos seleccionados. Vuelve a la tienda para agregar impresos.</p>";
    totalEl.textContent = "Bs. 0.00";
    return;
  }

  const agrupados = agruparProductos(carrito);
  let total = 0;

  for (const item of agrupados) {
    const subtotal = item.precioBs * item.cantidad;
    total += subtotal;

    const fila = document.createElement("article");
    fila.className = "resumen-item";
    fila.innerHTML = `
      <img class="resumen-thumb" src="../assets/images/${item.imagen}" alt="${item.titulo}" style="object-fit: cover;">
      <div class="resumen-info">
        <strong>${item.titulo}</strong>
        <p class="text-muted">Bs. ${item.precioBs}.00</p>
        <p class="text-muted">Cantidad: ${item.cantidad}</p>
      </div>
    `;
    contenedor.appendChild(fila);
  }

  totalEl.textContent = `Bs. ${total}.00`;
}

function renderizarHistorial() {
  const contenedor = document.querySelector("#historial-lista");
  const historial = obtenerHistorial();

  contenedor.innerHTML = "";

  if (historial.length === 0) {
    contenedor.innerHTML = "<p class='text-muted'>Aún no tienes transacciones confirmadas.</p>";
    return;
  }

  for (const reg of historial) {
    const card = document.createElement("article");
    card.className = "historial-card";
    card.innerHTML = `
      <div class="card-meta">
        <strong>${reg.zona}</strong>
        <time datetime="${reg.fechaISO}">${reg.fecha}</time>
      </div>
      <p>${reg.resumenItems}</p>
      <div class="card-meta">
        <span>${reg.metodoPago}</span>
        <strong>Bs. ${reg.total}.00</strong>
      </div>
    `;
    contenedor.appendChild(card);
  }
}

function configurarFormulario() {
  const form = document.querySelector("#form-transaccion");
  const mensaje = document.querySelector("#tx-mensaje");
  if (!form) return;

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
      mensaje.textContent = "Agrega al menos un producto en la tienda antes de confirmar.";
      mensaje.hidden = false;
      return;
    }

    const nombre = document.querySelector("#tx-nombre").value.trim();
    const telefono = document.querySelector("#tx-telefono").value.trim();
    const zona = document.querySelector("#tx-zona").value.trim();
    const metodoPago = document.querySelector('input[name="metodo-pago"]:checked').value;

    const agrupados = agruparProductos(carrito);
    const total = carrito.reduce((acc, item) => acc + item.precioBs, 0);
    const resumenItems = agrupados.map((i) => `${i.titulo} (x${i.cantidad})`).join(", ");

    const hoy = new Date();
    const nuevoRegistro = {
      nombre,
      telefono,
      zona,
      metodoPago,
      total,
      resumenItems,
      fecha: hoy.toLocaleDateString("es-BO"),
      fechaISO: hoy.toISOString().split("T")[0]
    };

    const historial = obtenerHistorial();
    historial.unshift(nuevoRegistro);
    localStorage.setItem(STORAGE_HISTORIAL, JSON.stringify(historial));
    localStorage.removeItem(STORAGE_CARRITO);

    mensaje.textContent = `Transacción confirmada por Bs. ${total}.00 (${metodoPago}). Se guardó en tu historial para coordinar con el artista.`;
    mensaje.hidden = false;

    form.reset();
    renderizarResumen();
    renderizarHistorial();
  });
}

renderizarResumen();
renderizarHistorial();
configurarFormulario();