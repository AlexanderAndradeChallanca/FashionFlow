const API_BASE = 'http://localhost:3000/api';

const DOM = {
  productosContainer: document.getElementById('productos-container'),
  totalProductos: document.getElementById('total-productos'),
  stockBajo: document.getElementById('stock-bajo'),
  ganancias: document.getElementById('ganancias'),
  searchInput: document.getElementById('search-input'),
  btnNuevo: document.getElementById('btn-nuevo'),
  modalOverlay: document.getElementById('modal-overlay'),
  modalTitle: document.getElementById('modal-title'),
  modalClose: document.getElementById('modal-close'),
  btnCancelar: document.getElementById('btn-cancelar'),
  productoForm: document.getElementById('producto-form'),
  productoId: document.getElementById('producto-id'),
  codigo: document.getElementById('codigo'),
  nombre: document.getElementById('nombre'),
  categoria: document.getElementById('categoria'),
  talla: document.getElementById('talla'),
  stockActual: document.getElementById('stockActual'),
  stockMinimo: document.getElementById('stockMinimo'),
  precioCompra: document.getElementById('precioCompra'),
  precioVenta: document.getElementById('precioVenta'),
  urlImagen: document.getElementById('urlImagen'),
  iaMessages: document.getElementById('ia-messages'),
  iaInput: document.getElementById('ia-input'),
  iaSend: document.getElementById('ia-send'),
  toastContainer: document.getElementById('toast-container')
};

async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error en la solicitud');
    return data;
  } catch (err) {
    if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
      showToast('Error de conexión con el servidor. Verifica que el backend esté corriendo en http://localhost:3000', 'error');
    }
    throw err;
  }
}

function showToast(mensaje, tipo = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${tipo}`;
  const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
  toast.innerHTML = `<i class="fas ${icons[tipo] || icons.info}"></i> ${mensaje}`;
  DOM.toastContainer.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 4000);
}

async function loadEstadisticas() {
  try {
    const data = await apiFetch('/estadisticas');
    DOM.totalProductos.textContent = data.totalProductos;
    DOM.stockBajo.textContent = data.stockBajo;
    DOM.ganancias.textContent = `$${Number(data.ganancias).toFixed(2)}`;
  } catch {
    DOM.totalProductos.textContent = '—';
    DOM.stockBajo.textContent = '—';
    DOM.ganancias.textContent = '—';
  }
}

async function loadProductos(search = '') {
  try {
    const data = await apiFetch('/productos');
    let productos = data;
    if (search) {
      const term = search.toLowerCase();
      productos = data.filter(p =>
        p.nombre.toLowerCase().includes(term) ||
        p.codigo.toLowerCase().includes(term) ||
        p.categoria.toLowerCase().includes(term)
      );
    }
    renderProductos(productos);
    await loadEstadisticas();
  } catch {
    DOM.productosContainer.innerHTML = '<div class="loading">Error al cargar productos. Verifica la conexión con el servidor.</div>';
  }
}

function renderProductos(productos) {
  if (!productos.length) {
    DOM.productosContainer.innerHTML = '<div class="loading">No hay productos registrados. ¡Crea el primero!</div>';
    return;
  }
  DOM.productosContainer.innerHTML = productos.map(p => {
    const stockClass = p.stockActual <= p.stockMinimo ? 'stock-bajo' : 'stock-saludable';
    const imgHtml = p.urlImagen
      ? `<img class="producto-img" src="${p.urlImagen}" alt="${p.nombre}" onerror="this.parentElement.innerHTML='<div class=\\'producto-img-placeholder\\'><i class=\\'fas fa-tshirt\\'></i></div>'">`
      : `<div class="producto-img-placeholder"><i class="fas fa-tshirt"></i></div>`;
    return `
      <div class="producto-card" data-id="${p.id}">
        ${imgHtml}
        <div class="producto-body">
          <div class="producto-categoria">${p.categoria}</div>
          <div class="producto-nombre">${p.nombre}</div>
          <div class="producto-detalles">
            <div class="producto-detalle">
              <span class="detalle-label">Código</span>
              <span class="detalle-value">${p.codigo}</span>
            </div>
            <div class="producto-detalle">
              <span class="detalle-label">Talla</span>
              <span class="detalle-value">${p.talla}</span>
            </div>
            <div class="producto-detalle">
              <span class="detalle-label">Stock</span>
              <span class="detalle-value ${stockClass}">${p.stockActual} / ${p.stockMinimo}</span>
            </div>
            <div class="producto-detalle">
              <span class="detalle-label">Precio Venta</span>
              <span class="detalle-value">$${Number(p.precioVenta).toFixed(2)}</span>
            </div>
          </div>
          <div class="producto-acciones">
            <button class="btn btn-sm btn-secondary btn-editar" data-id="${p.id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-sm btn-secondary btn-vender" data-id="${p.id}"><i class="fas fa-shopping-cart"></i></button>
            <button class="btn btn-sm btn-danger btn-eliminar" data-id="${p.id}"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.btn-editar').forEach(btn => {
    btn.addEventListener('click', () => editarProducto(btn.dataset.id));
  });
  document.querySelectorAll('.btn-vender').forEach(btn => {
    btn.addEventListener('click', () => simularVenta(btn.dataset.id));
  });
  document.querySelectorAll('.btn-eliminar').forEach(btn => {
    btn.addEventListener('click', () => eliminarProducto(btn.dataset.id));
  });
}

function abrirModal(producto = null) {
  DOM.modalOverlay.classList.add('active');
  DOM.productoForm.reset();
  DOM.productoId.value = '';

  if (producto) {
    DOM.modalTitle.textContent = 'Editar Producto';
    DOM.productoId.value = producto.id;
    DOM.codigo.value = producto.codigo;
    DOM.nombre.value = producto.nombre;
    DOM.categoria.value = producto.categoria;
    DOM.talla.value = producto.talla;
    DOM.stockActual.value = producto.stockActual;
    DOM.stockMinimo.value = producto.stockMinimo;
    DOM.precioCompra.value = producto.precioCompra;
    DOM.precioVenta.value = producto.precioVenta;
    DOM.urlImagen.value = producto.urlImagen || '';
  } else {
    DOM.modalTitle.textContent = 'Nuevo Producto';
    DOM.stockMinimo.value = 5;
  }
}

function cerrarModal() {
  DOM.modalOverlay.classList.remove('active');
  DOM.productoForm.reset();
  DOM.productoId.value = '';
}

DOM.btnNuevo.addEventListener('click', () => abrirModal(null));
DOM.modalClose.addEventListener('click', cerrarModal);
DOM.btnCancelar.addEventListener('click', cerrarModal);
DOM.modalOverlay.addEventListener('click', (e) => {
  if (e.target === DOM.modalOverlay) cerrarModal();
});

DOM.productoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = DOM.productoId.value;
  const data = {
    codigo: DOM.codigo.value.trim(),
    nombre: DOM.nombre.value.trim(),
    categoria: DOM.categoria.value,
    talla: DOM.talla.value.trim(),
    stockActual: parseInt(DOM.stockActual.value),
    stockMinimo: parseInt(DOM.stockMinimo.value),
    precioCompra: parseFloat(DOM.precioCompra.value),
    precioVenta: parseFloat(DOM.precioVenta.value),
    urlImagen: DOM.urlImagen.value.trim() || null
  };

  try {
    if (id) {
      await apiFetch(`/productos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
      showToast('Producto actualizado correctamente', 'success');
    } else {
      await apiFetch('/productos', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      showToast('Producto creado correctamente', 'success');
    }
    cerrarModal();
    await loadProductos(DOM.searchInput.value);
  } catch (err) {
    showToast(err.message, 'error');
  }
});

async function editarProducto(id) {
  try {
    const data = await apiFetch(`/productos`);
    const producto = data.find(p => p.id == id);
    if (producto) abrirModal(producto);
  } catch {
    showToast('Error al obtener datos del producto', 'error');
  }
}

async function simularVenta(id) {
  try {
    const data = await apiFetch(`/productos/${id}/vender`, {
      method: 'POST',
      body: JSON.stringify({ cantidad: 1 })
    });
    showToast(data.mensaje, 'success');
    await loadProductos(DOM.searchInput.value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function eliminarProducto(id) {
  if (!confirm('¿Estás seguro de eliminar este producto?')) return;
  try {
    await apiFetch(`/productos/${id}`, { method: 'DELETE' });
    showToast('Producto eliminado', 'success');
    await loadProductos(DOM.searchInput.value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

DOM.searchInput.addEventListener('input', () => {
  loadProductos(DOM.searchInput.value);
});

async function enviarIAMensaje() {
  const texto = DOM.iaInput.value.trim();
  if (!texto) return;

  agregarMensajeIA(texto, 'user');
  DOM.iaInput.value = '';
  DOM.iaInput.disabled = true;

  try {
    const data = await apiFetch('/ia/chat', {
      method: 'POST',
      body: JSON.stringify({ mensaje: texto })
    });
    agregarMensajeIA(data.respuesta, 'bot');
  } catch (err) {
    agregarMensajeIA('Lo siento, no pude procesar tu consulta. Verifica la conexión con el servidor.', 'bot');
  } finally {
    DOM.iaInput.disabled = false;
    DOM.iaInput.focus();
  }
}

function agregarMensajeIA(texto, tipo) {
  const div = document.createElement('div');
  div.className = `ia-message ia-${tipo === 'bot' ? 'bot' : 'user'}`;

  if (tipo === 'bot') {
    div.innerHTML = `
      <div class="ia-avatar"><i class="fas fa-robot"></i></div>
      <div class="ia-bubble"><p>${texto.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p></div>
    `;
  } else {
    div.innerHTML = `
      <div class="ia-avatar"><i class="fas fa-user"></i></div>
      <div class="ia-bubble"><p>${texto}</p></div>
    `;
  }

  DOM.iaMessages.appendChild(div);
  DOM.iaMessages.scrollTop = DOM.iaMessages.scrollHeight;
}

DOM.iaSend.addEventListener('click', enviarIAMensaje);
DOM.iaInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') enviarIAMensaje();
});

loadProductos();
