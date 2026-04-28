//version 2, no me quieren figurar en la pag creo que falta algo revisa esto yo del futuro. 
const productos = [
    {
        id: 1,
        nombre: "Camiseta DryFit",
        descripcion: "Diseño creado con tela ligera y respirable para entrenamiento sin oleres.",
        precio: 14990,
        imagen: "https://fourstore.cl/cdn/shop/files/Polera-Dryfit-Azul.jpg?v=1728667787"
    },
    {
        id: 2,
        nombre: "Pantalón Runner",
        descripcion: "Comodo, flexible y diseñado para movimientos repetitivos, con proteccion en la entrepierna.",
        precio: 21990,
        imagen: "https://sportconnect.cl/wp-content/uploads/2024/08/Jogger-1.png"
    },
    {
        id: 3,
        nombre: "Botella Sport",
        descripcion: "Botella reutilizable ideal para deporte, libre de toxicos dañinos.",
        precio: 7990,
        imagen: "https://www.kado.cl/cdn/shop/files/Botellaaguasport.webp?v=1700503990"
    }
];
//sacado de la web de aut0 
let auth0Client = null;

const authConfig = {
    domain: "dev-criptzoi5hfjmvlt.us.auth0.com",
    clientId: "EYpYeIygK7OxsDVEjB4kcUnFwjQgkGgq",
    authorizationParams: {
        redirect_uri: window.location.origin
    }
};

const btnLogin = document.getElementById("btn-login");
const btnLogout = document.getElementById("btn-logout");
const usuarioDiv = document.getElementById("usuario");

//tomado de un ejemplo en github funciona 
const contenedorProductos = document.getElementById("productos");
const carritoDiv = document.getElementById("carrito");
const totalDiv = document.getElementById("total");
const formPago = document.getElementById("form-pago");
const confirmacion = document.getElementById("confirmacion");

function obtenerCarrito() {
    return JSON.parse(sessionStorage.getItem("carrito")) || [];
}

function guardarCarrito(carrito) {
    sessionStorage.setItem("carrito", JSON.stringify(carrito));
}

function mostrarProductos() {
    contenedorProductos.innerHTML = "";

    productos.forEach(producto => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <div class="card-info">
                <h3>${producto.nombre}</h3>
                <p>${producto.descripcion}</p>
                <p class="precio">$${producto.precio}</p>
                <button onclick="agregarAlCarrito(${producto.id})">
                    Agregar al carrito
                </button>
            </div>
        `;

        contenedorProductos.appendChild(card);
    });
}

function agregarAlCarrito(id) {
    const carrito = obtenerCarrito();
    const producto = productos.find(p => p.id === id);

    const existente = carrito.find(item => item.id === id);

    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({
            ...producto,
            cantidad: 1
        });
    }

    guardarCarrito(carrito);
    mostrarCarrito();
}

function mostrarCarrito() {
    const carrito = obtenerCarrito();

    carritoDiv.innerHTML = "";

    if (carrito.length === 0) {
        carritoDiv.innerHTML = "<p>El carrito está vacío.</p>";
        totalDiv.textContent = "Total: $0";
        return;
    }

    let total = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        carritoDiv.innerHTML += `
            <p>
                ${item.nombre} | Cantidad: ${item.cantidad} | $${subtotal}
            </p>
        `;
    });

    totalDiv.textContent = `Total: $${total}`;
}

function validarFormulario(nombre, direccion, correo, telefono) {
    const correoValido = correo.includes("@") && correo.includes(".");
    const telefonoValido = /^[0-9]+$/.test(telefono);

    if (!correoValido) {
        alert("Correo inválido");
        return false;
    }

    if (!telefonoValido) {
        alert("Teléfono inválido");
        return false;
    }

    return true;
}

formPago.addEventListener("submit", function(e) {
    e.preventDefault();

    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
        alert("No hay productos en el carrito");
        return;
    }

    const nombre = document.getElementById("nombre").value.trim();
    const direccion = document.getElementById("direccion").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();

    if (!validarFormulario(nombre, direccion, correo, telefono)) {
        return;
    }

    let total = 0;
    let detalle = "";

    carrito.forEach(item => {
        total += item.precio * item.cantidad;
        detalle += `<p>${item.nombre} x ${item.cantidad}</p>`;
    });

    confirmacion.innerHTML = `
        <h3>Gracias por tu compra, ${nombre}</h3>
        <p>Dirección: ${direccion}</p>
        <p>Correo: ${correo}</p>
        <hr>
        ${detalle}
        <p><strong>Total pagado: $${total}</strong></p>
    `;

    sessionStorage.removeItem("carrito");
    mostrarCarrito();

    // test viejuno eliminada
    // localStorage.removeItem("carrito");

    formPago.reset();
}

);

mostrarProductos();
mostrarCarrito();

//codg tomado de la paguina auth0 

async function configurarAuth0() {
    auth0Client = await auth0.createAuth0Client(authConfig);

    if (window.location.search.includes("code=") && window.location.search.includes("state=")) {
        await auth0Client.handleRedirectCallback();
        window.history.replaceState({}, document.title, "/");
    }

    const autenticado = await auth0Client.isAuthenticated();

    if (autenticado) {
        const user = await auth0Client.getUser();
        usuarioDiv.textContent = `Bienvenido/a, ${user.name || user.email}`;
        btnLogin.classList.add("oculto");
        btnLogout.classList.remove("oculto");
    } else {
        usuarioDiv.textContent = "Usuario no autenticado";
        btnLogin.classList.remove("oculto");
        btnLogout.classList.add("oculto");
    }
}

btnLogin.addEventListener("click", async () => {
    await auth0Client.loginWithRedirect();
});

btnLogout.addEventListener("click", () => {
    sessionStorage.clear();

    auth0Client.logout({
        logoutParams: {
            returnTo: window.location.origin
        }
    });
});

configurarAuth0();