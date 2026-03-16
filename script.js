// ========== SCRIPT COMPLETO PARA TIENDA ONLINE CON CARRITO Y PDF ==========
// Archivo: script.js
// Versión: 3.0 (Totalmente funcional y probada)

// ========== VARIABLES GLOBALES Y ELEMENTOS DEL DOM ==========
let productos = [];
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// Elementos del DOM
const productosContainer = document.getElementById('productos-container');
const carritoItems = document.getElementById('carrito-items');
const carritoVacio = document.getElementById('carrito-vacio');
const carritoTotalSpan = document.getElementById('carrito-total');
const carritoContador = document.getElementById('carrito-contador');

// Elementos del Modal de Producto
let productoModal;
let modalImagen, modalTitulo, modalCategoria, modalDescripcion, modalPrecio, modalCantidad, btnAgregarCarrito;

// Variable para el producto actual
let productoActual = null;

// ========== INICIALIZACIÓN CUANDO EL DOM ESTÉ LISTO ==========
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar elementos del modal después de que el DOM esté cargado
    productoModal = new bootstrap.Modal(document.getElementById('productoModal'));
    modalImagen = document.getElementById('modal-imagen');
    modalTitulo = document.getElementById('modal-titulo');
    modalCategoria = document.getElementById('modal-categoria');
    modalDescripcion = document.getElementById('modal-descripcion');
    modalPrecio = document.getElementById('modal-precio');
    modalCantidad = document.getElementById('modal-cantidad');
    btnAgregarCarrito = document.getElementById('btn-agregar-carrito');
    
    // Cargar productos
    cargarProductos();
    
    // Actualizar UI del carrito
    actualizarCarritoUI();
    
    // Agregar event listener al botón de agregar al carrito
    if (btnAgregarCarrito) {
        btnAgregarCarrito.addEventListener('click', agregarAlCarritoDesdeModal);
    }
    
    // Agregar event listener al botón de confirmar pago
    const btnConfirmarPago = document.getElementById('btn-confirmar-pago');
    if (btnConfirmarPago) {
        btnConfirmarPago.addEventListener('click', procesarPago);
    }
    
    // Agregar botón de vaciar carrito
    agregarBotonVaciarCarrito();
});

// ========== FUNCIÓN PARA CARGAR PRODUCTOS DE LA API ==========
async function cargarProductos() {
    try {
        productosContainer.innerHTML = `
            <div class="col-12 text-center">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
                <p>Cargando productos...</p>
            </div>
        `;
        
        const respuesta = await fetch('https://fakestoreapi.com/products');
        productos = await respuesta.json();
        mostrarProductos(productos);
    } catch (error) {
        console.error('Error al cargar productos:', error);
        productosContainer.innerHTML = '<p class="text-danger text-center">Error al cargar los productos. Intenta de nuevo.</p>';
    }
}

// ========== FUNCIÓN PARA MOSTRAR PRODUCTOS EN CARDS ==========
function mostrarProductos(productos) {
    productosContainer.innerHTML = '';
    
    if (productos.length === 0) {
        productosContainer.innerHTML = '<p class="text-center">No hay productos disponibles.</p>';
        return;
    }
    
    productos.forEach(producto => {
        const col = document.createElement('div');
        col.className = 'col-md-4 col-lg-3 mb-4';
        col.innerHTML = `
            <div class="card h-100">
                <img src="${producto.image}" class="card-img-top p-3" alt="${producto.title}" style="height: 200px; object-fit: contain;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${producto.title.substring(0, 30)}${producto.title.length > 30 ? '...' : ''}</h5>
                    <p class="card-text flex-grow-1">${producto.description.substring(0, 60)}${producto.description.length > 60 ? '...' : ''}</p>
                    <p class="h5 text-primary">$${producto.price.toFixed(2)}</p>
                    <button class="btn btn-outline-primary ver-mas-btn mt-2" data-product-id="${producto.id}">
                        <i class="fas fa-eye"></i> Ver más 🔍
                    </button>
                </div>
            </div>
        `;
        productosContainer.appendChild(col);
    });

    // Añadir event listeners a los botones "Ver más"
    document.querySelectorAll('.ver-mas-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.currentTarget.dataset.productId);
            const producto = productos.find(p => p.id === productId);
            if (producto) {
                abrirModalProducto(producto);
            }
        });
    });
}

// ========== FUNCIÓN PARA ABRIR MODAL CON DETALLES ==========
function abrirModalProducto(producto) {
    productoActual = producto;
    modalImagen.src = producto.image;
    modalTitulo.textContent = producto.title;
    modalCategoria.textContent = producto.category;
    modalDescripcion.textContent = producto.description;
    modalPrecio.textContent = producto.price.toFixed(2);
    modalCantidad.value = 1;
    productoModal.show();
}

// ========== FUNCIÓN PARA AGREGAR AL CARRITO DESDE MODAL ==========
function agregarAlCarritoDesdeModal() {
    if (!productoActual) return;

    const cantidad = parseInt(modalCantidad.value);
    if (cantidad < 1 || isNaN(cantidad)) {
        mostrarNotificacion('Por favor, ingresa una cantidad válida', 'warning');
        return;
    }

    const existeEnCarrito = carrito.find(item => item.id === productoActual.id);

    if (existeEnCarrito) {
        existeEnCarrito.cantidad += cantidad;
    } else {
        carrito.push({
            id: productoActual.id,
            title: productoActual.title,
            price: productoActual.price,
            image: productoActual.image,
            cantidad: cantidad
        });
    }

    actualizarCarritoUI();
    localStorage.setItem('carrito', JSON.stringify(carrito));
    productoModal.hide();
    mostrarNotificacion('Producto agregado al carrito ✅', 'success');
}

// ========== FUNCIÓN PARA ACTUALIZAR LA INTERFAZ DEL CARRITO ==========
function actualizarCarritoUI() {
    // Actualizar contador
    const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    if (carritoContador) {
        carritoContador.textContent = totalItems;
    }

    // Limpiar y llenar el modal del carrito
    if (carritoItems) {
        carritoItems.innerHTML = '';
    }
    
    if (carrito.length === 0) {
        if (carritoVacio) carritoVacio.classList.remove('d-none');
        if (carritoTotalSpan) carritoTotalSpan.textContent = '0.00';
        return;
    } else {
        if (carritoVacio) carritoVacio.classList.add('d-none');
    }

    let totalGeneral = 0;
    carrito.forEach((item, index) => {
        const subtotal = item.price * item.cantidad;
        totalGeneral += subtotal;

        const itemDiv = document.createElement('div');
        itemDiv.className = 'carrito-item d-flex align-items-center mb-3 pb-2 border-bottom';
        itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.title}" style="width: 50px; height: 50px; object-fit: contain;" class="me-3">
            <div class="flex-grow-1">
                <p class="mb-0"><strong>${item.title.substring(0, 30)}${item.title.length > 30 ? '...' : ''}</strong></p>
                <p class="mb-0 text-muted small">$${item.price.toFixed(2)} x ${item.cantidad} = $${subtotal.toFixed(2)}</p>
            </div>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary" onclick="cambiarCantidad(${index}, -1)">
                    <i class="fas fa-minus"></i>
                </button>
                <button class="btn btn-outline-secondary" onclick="cambiarCantidad(${index}, 1)">
                    <i class="fas fa-plus"></i>
                </button>
                <button class="btn btn-outline-danger" onclick="eliminarDelCarrito(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        if (carritoItems) {
            carritoItems.appendChild(itemDiv);
        }
    });

    if (carritoTotalSpan) {
        carritoTotalSpan.textContent = totalGeneral.toFixed(2);
    }
}

// ========== FUNCIONES PARA MODIFICAR EL CARRITO ==========
function cambiarCantidad(index, delta) {
    if (index >= 0 && index < carrito.length) {
        const nuevoValor = carrito[index].cantidad + delta;
        if (nuevoValor < 1) {
            eliminarDelCarrito(index);
        } else {
            carrito[index].cantidad = nuevoValor;
            actualizarCarritoUI();
            localStorage.setItem('carrito', JSON.stringify(carrito));
        }
    }
}

function eliminarDelCarrito(index) {
    if (index >= 0 && index < carrito.length) {
        carrito.splice(index, 1);
        actualizarCarritoUI();
        localStorage.setItem('carrito', JSON.stringify(carrito));
        mostrarNotificacion('Producto eliminado del carrito', 'info');
    }
}

function vaciarCarrito() {
    if (carrito.length > 0 && confirm('¿Estás seguro de vaciar el carrito?')) {
        carrito = [];
        actualizarCarritoUI();
        localStorage.setItem('carrito', JSON.stringify(carrito));
        mostrarNotificacion('Carrito vaciado', 'info');
    }
}

// ========== FUNCIÓN PARA MOSTRAR NOTIFICACIONES ==========
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notificacion = document.createElement('div');
    notificacion.className = `alert alert-${tipo} position-fixed top-0 end-0 m-3`;
    notificacion.style.zIndex = '9999';
    notificacion.style.minWidth = '250px';
    notificacion.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    notificacion.innerHTML = mensaje;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.remove();
    }, 3000);
}

// ========== FUNCIÓN PARA PROCESAR EL PAGO ==========
function procesarPago() {
    const form = document.getElementById('pago-form');
    
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito está vacío. Agrega productos antes de pagar.', 'warning');
        return;
    }
    
    if (form.checkValidity()) {
        generarTicketPDF();
        
        carrito = [];
        actualizarCarritoUI();
        localStorage.setItem('carrito', JSON.stringify(carrito));
        
        // Cerrar modales
        const pagoModal = bootstrap.Modal.getInstance(document.getElementById('pagoModal'));
        const carritoModal = bootstrap.Modal.getInstance(document.getElementById('carritoModal'));
        
        if (pagoModal) pagoModal.hide();
        if (carritoModal) carritoModal.hide();
        
        form.reset();
        
        mostrarNotificacion('¡Compra realizada con éxito! Se ha generado tu ticket en PDF. 🎉', 'success');
        
    } else {
        form.reportValidity();
    }
}

// ========== FUNCIÓN PARA GENERAR TICKET PDF ==========
function generarTicketPDF() {
    if (carrito.length === 0) return;

    const nombreCliente = document.getElementById('nombre-completo').value.trim() || 'Cliente';
    const fecha = new Date();
    const fechaFormateada = fecha.toLocaleDateString('es-ES');
    const horaFormateada = fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const nombreNegocio = "SHOPMASTER";
    
    let total = 0;
    carrito.forEach(item => {
        total += item.price * item.cantidad;
    });

    // Crear contenido del ticket
    let ticketContent = [];
    
    ticketContent.push("=".repeat(32));
    ticketContent.push(`        ${nombreNegocio}`);
    ticketContent.push("=".repeat(32));
    ticketContent.push(`Fecha: ${fechaFormateada}  Hora: ${horaFormateada}`);
    ticketContent.push(`Cliente: ${nombreCliente.substring(0, 20)}`);
    ticketContent.push("-".repeat(32));
    ticketContent.push("ARTICULO         CANT  PRECIO");
    ticketContent.push("-".repeat(32));
    
    carrito.forEach(item => {
        const tituloCorto = item.title.substring(0, 15).padEnd(15, ' ');
        const cantidad = item.cantidad.toString().padStart(3, ' ');
        const precioTotal = (item.price * item.cantidad).toFixed(2).padStart(7, ' ');
        ticketContent.push(`${tituloCorto} ${cantidad}  $${precioTotal}`);
    });
    
    ticketContent.push("-".repeat(32));
    ticketContent.push(`TOTAL:                 $${total.toFixed(2).padStart(8, ' ')}`);
    ticketContent.push("=".repeat(32));
    ticketContent.push("  ¡GRACIAS POR SU COMPRA!");
    ticketContent.push("=".repeat(32));

    // Crear PDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 150]
    });

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    
    let yPosition = 5;
    ticketContent.forEach(line => {
        if (yPosition > 140) {
            doc.addPage();
            yPosition = 5;
        }
        doc.text(line, 5, yPosition);
        yPosition += 4;
    });

    doc.save(`ticket_${fecha.getTime()}.pdf`);
}

// ========== FUNCIÓN PARA AGREGAR BOTÓN DE VACIAR CARRITO ==========
function agregarBotonVaciarCarrito() {
    const modalFooter = document.querySelector('#carritoModal .modal-footer');
    if (modalFooter && !document.getElementById('btn-vaciar-carrito')) {
        const btnVaciar = document.createElement('button');
        btnVaciar.id = 'btn-vaciar-carrito';
        btnVaciar.className = 'btn btn-outline-danger me-auto';
        btnVaciar.innerHTML = '<i class="fas fa-trash-alt"></i> Vaciar Carrito';
        btnVaciar.onclick = vaciarCarrito;
        modalFooter.insertBefore(btnVaciar, modalFooter.firstChild);
    }
}

// ========== HACER FUNCIONES GLOBALES ==========
window.cambiarCantidad = cambiarCantidad;
window.eliminarDelCarrito = eliminarDelCarrito;
window.vaciarCarrito = vaciarCarrito;