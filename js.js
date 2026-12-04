class Producto {
    constructor(codigo, nombre, cantidad, precio, imagen = "") {
        this.codigo = Number(codigo);
        this.nombre = String(nombre);
        this.cantidad = Number(cantidad);
        this.precio = Number(precio);
        this.imagen = String(imagen);
    }

    calcularSubtotal() {
        return this.cantidad * this.precio;
    }

    toArray() {
        return [this.codigo, this.nombre, this.cantidad, this.precio, this.calcularSubtotal()];
    }
}

function openFullscreen(elementId) {
    var elem = elementId ? document.getElementById(elementId) : document.documentElement;
    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
    }
}

function closeFullscreen() {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
    }
}

function swap(array, i, j) {
    let tmp = array[i];
    array[i] = array[j];
    array[j] = tmp;
}

function bubble_sort_productos(array, criterio = "codigo") {
    if (!(array && array.constructor === Array)) {
        throw ("Argumento no es un arreglo");
    }
    let copia = array.slice(0);
    for (let i = 0; i < copia.length; i++) {
        for (let j = 0; j < copia.length - i - 1; j++) {
            let condicion = false;
            if (criterio === "codigo") {
                condicion = copia[j + 1].codigo < copia[j].codigo;
            } else if (criterio === "precio") {
                condicion = copia[j + 1].precio < copia[j].precio;
            } else {
                condicion = copia[j + 1].nombre.toLowerCase() < copia[j].nombre.toLowerCase();
            }
            if (condicion) {
                swap(copia, j, j + 1);
            }
        }
    }
    return copia;
}

function inicializarDatos() {
    if (!localStorage.getItem("inventarioPatitas")) {
        const iniciales = [
            new Producto(101, "Cama Antiestrés Acolchada Talla L", 10, 89.90, "Imagenes/CamaAntiestres_GatosPerros.jpg"),
            new Producto(102, "Rascador Interactivo Multinivel", 8, 65.00, "Imagenes/Rascador_Gatos.jpg"),
            new Producto(103, "Jaula Espaciosa con Columpio", 6, 115.00, "Imagenes/Jaula_Aves.jpg"),
            new Producto(104, "Kit Acuario Vidrio 15L + Filtro + Luz LED", 5, 140.00, "Imagenes/Pecera_Peces.jpg")
        ];
        localStorage.setItem("inventarioPatitas", JSON.stringify(iniciales));
    }
    if (!localStorage.getItem("carritoPatitas")) {
        localStorage.setItem("carritoPatitas", JSON.stringify([]));
    }
    if (!localStorage.getItem("cuentaPatitas")) {
        const usuario = {
            nombre: "Cliente Patitas",
            correo: "cliente@patitascomodas.pe",
            ciudad: "Arequipa",
            saldo: 1500.00,
            historialPagos: ["Compra de bienvenida - S/ 45.00"]
        };
        localStorage.setItem("cuentaPatitas", JSON.stringify(usuario));
    }
}

function obtenerInventario() {
    inicializarDatos();
    const raw = JSON.parse(localStorage.getItem("inventarioPatitas"));
    return raw.map(p => new Producto(p.codigo, p.nombre, p.cantidad, p.precio, p.imagen));
}

function guardarInventario(lista) {
    localStorage.setItem("inventarioPatitas", JSON.stringify(lista));
}

function obtenerCarrito() {
    inicializarDatos();
    const raw = JSON.parse(localStorage.getItem("carritoPatitas"));
    return raw.map(p => new Producto(p.codigo, p.nombre, p.cantidad, p.precio, p.imagen));
}

function guardarCarrito(lista) {
    localStorage.setItem("carritoPatitas", JSON.stringify(lista));
}

function obtenerCuenta() {
    inicializarDatos();
    return JSON.parse(localStorage.getItem("cuentaPatitas"));
}

function guardarCuenta(cuenta) {
    localStorage.setItem("cuentaPatitas", JSON.stringify(cuenta));
}

function actualizarBadgeCarrito() {
    const badge = document.getElementById("cart-count");
    if (badge) {
        const carrito = obtenerCarrito();
        let totalItems = 0;
        carrito.forEach(item => { totalItems += item.cantidad; });
        badge.textContent = totalItems;
    }
}

function agregarAlCarrito(codigo, cantidadAgregar = 1) {
    const inventario = obtenerInventario();
    const prod = inventario.find(p => p.codigo === Number(codigo));
    if (!prod || prod.cantidad <= 0) {
        mostrarDialogo(`¡Se agregó "${prod.nombre}" (x${cantidadAgregar}) al carrito!`, "Carrito actualizado");
        return;
    }

    let carrito = obtenerCarrito();
    const existente = carrito.find(item => item.codigo === Number(codigo));
    if (existente) {
        existente.cantidad += Number(cantidadAgregar);
    } else {
        carrito.push(new Producto(prod.codigo, prod.nombre, Number(cantidadAgregar), prod.precio, prod.imagen));
    }

    guardarCarrito(carrito);
    actualizarBadgeCarrito();
    alert(`¡Se agregó "${prod.nombre}" (x${cantidadAgregar}) al carrito!`);
}

function addToCart(codigo = 104, cantidad = 1) {
    agregarAlCarrito(codigo, cantidad);
}

document.addEventListener("DOMContentLoaded", () => {
    inicializarDatos();
    actualizarBadgeCarrito();
});
function inicializarFiltrosCatalogo() {
    const checkboxesMascota = document.querySelectorAll('input[name="pet"]');
    const checkboxesCategoria = document.querySelectorAll('input[name="category"]');
    const radiosPrecio = document.querySelectorAll('input[name="price"]');
    const selectOrden = document.getElementById('sort');

    if (checkboxesMascota.length === 0 && checkboxesCategoria.length === 0) return;

    function aplicarFiltros() {
        const mascotasSeleccionadas = Array.from(checkboxesMascota)
            .filter(chk => chk.checked)
            .map(chk => chk.value);

        const categoriasSeleccionadas = Array.from(checkboxesCategoria)
            .filter(chk => chk.checked)
            .map(chk => chk.value);

        let precioSeleccionado = 'all';
        radiosPrecio.forEach(radio => {
            if (radio.checked) precioSeleccionado = radio.value;
        });

        const tarjetas = document.querySelectorAll('.products-grid .product-card');
        let visibles = 0;

        tarjetas.forEach(tarjeta => {
            const petAttr = tarjeta.getAttribute('data-pet');
            const catAttr = tarjeta.getAttribute('data-category');
            const priceVal = parseFloat(tarjeta.getAttribute('data-price'));

            let cumpleMascota = true;
            let cumpleCategoria = true;
            let cumplePrecio = true;

            if (mascotasSeleccionadas.length > 0) {
                cumpleMascota = mascotasSeleccionadas.some(m => petAttr && petAttr.includes(m));
            }

            if (categoriasSeleccionadas.length > 0) {
                cumpleCategoria = categoriasSeleccionadas.includes(catAttr);
            }

            if (precioSeleccionado === '0-50') {
                cumplePrecio = priceVal <= 50;
            } else if (precioSeleccionado === '50-100') {
                cumplePrecio = priceVal > 50 && priceVal <= 100;
            } else if (precioSeleccionado === '100+') {
                cumplePrecio = priceVal > 100;
            }

            if (cumpleMascota && cumpleCategoria && cumplePrecio) {
                tarjeta.style.display = 'block';
                visibles++;
            } else {
                tarjeta.style.display = 'none';
            }
        });

        const contador = document.querySelector('.results-count');
        if (contador) {
            contador.textContent = `Mostrando ${visibles} accesorio(s) filtrado(s)`;
        }
    }

    checkboxesMascota.forEach(chk => chk.addEventListener('change', aplicarFiltros));
    checkboxesCategoria.forEach(chk => chk.addEventListener('change', aplicarFiltros));
    radiosPrecio.forEach(radio => radio.addEventListener('change', aplicarFiltros));

    if (selectOrden) {
        selectOrden.addEventListener('change', (e) => {
            const grid = document.querySelector('.products-grid');
            const tarjetasArray = Array.from(grid.querySelectorAll('.product-card'));
            
            tarjetasArray.sort((a, b) => {
                const pA = parseFloat(a.getAttribute('data-price'));
                const pB = parseFloat(b.getAttribute('data-price'));
                if (e.target.value === 'low-high') return pA - pB;
                if (e.target.value === 'high-low') return pB - pA;
                return 0;
            });

            tarjetasArray.forEach(t => grid.appendChild(t));
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    inicializarFiltrosCatalogo();
});

function cerrarSesion() {
    localStorage.setItem("sesionActivaPatitas", "false");
    alert("Has cerrado sesión.");
    window.location.href = "LogIn.html";
}

function actualizarEstadoSesion() {
    const sesionActiva = localStorage.getItem("sesionActivaPatitas") === "true";
    const linkCuenta = document.getElementById("link-cuenta");

    if (linkCuenta) {
        if (sesionActiva) {
            const cuenta = obtenerCuenta();
            linkCuenta.textContent = `👤 ${cuenta.nombre || "Mi Cuenta"}`;
            linkCuenta.href = "Cuenta.html";
        } else {
            linkCuenta.textContent = "🔑 Iniciar Sesión";
            linkCuenta.href = "LogIn.html";
        }
    }
}
function irAPagar() {
    const sesionActiva = localStorage.getItem("sesionActivaPatitas") === "true";
    if (!sesionActiva) {
        alert("Inicia sesión para continuar con el pago.");
        window.location.href = "LogIn.html";
        return;
    }
    window.location.href = "Pago.html";
}

document.addEventListener("DOMContentLoaded", () => {
    inicializarDatos();
    actualizarBadgeCarrito();
    inicializarFiltrosCatalogo();
    actualizarEstadoSesion();
});

function mostrarDialogo(mensaje, titulo = "Patitas Cómodas") {
    let dialog = document.getElementById("dialogo-nativo");

    if (!dialog) {
        dialog = document.createElement("dialog");
        dialog.id = "dialogo-nativo";
        dialog.style.cssText = `
            padding: 20px 24px;
            border: none;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            max-width: 400px;
            width: 90%;
            margin: auto;
            font-family: inherit;
        `;

        dialog.innerHTML = `
            <h3 id="dialogo-titulo" style="margin-bottom: 10px; color: #1a365d;"></h3>
            <p id="dialogo-mensaje" style="margin-bottom: 18px; color: #333;"></p>
            <form method="dialog" style="text-align: right;">
                <button type="submit" class="btn-cart" style="display: inline-block; padding: 8px 18px; cursor: pointer;">
                    Aceptar
                </button>
            </form>
        `;

        document.body.appendChild(dialog);
    }

    document.getElementById("dialogo-titulo").textContent = titulo;
    document.getElementById("dialogo-mensaje").textContent = mensaje;

    if (typeof dialog.showModal === "function") {
        dialog.showModal();
    } else {
        alert(mensaje);
    }
}

const mq = window.matchMedia("(max-width: 768px)");

function syncResponsive(e) {
  document.body.classList.toggle("is-mobile", e.matches);
}

syncResponsive(mq);
mq.addEventListener("change", syncResponsive);
