const gamingForm = document.getElementById('gaming-form');
const searchInput = document.getElementById('search-input');
const emailInput = document.getElementById('email-input');
const phoneInput = document.getElementById('phone-input');
const idGamerInput = document.getElementById('id-gamer-input');
const submitBtn = document.getElementById('submit-btn');

// Referencias a los mensajes de error del formulario
const errorSearch = document.getElementById('error-search');
const errorEmail = document.getElementById('error-email');
const errorPhone = document.getElementById('error-phone');
const errorIdGamer = document.getElementById('error-id-gamer');

// Funciones de validación
function validarSearch() {
    if (searchInput.value.trim().length >= 3) {
        if (errorSearch) errorSearch.textContent = '';
        return true;
    } else {
        if (errorSearch) errorSearch.textContent = 'Mínimo 3 caracteres.';
        return false;
    }
}

function validarEmail() {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (regexEmail.test(emailInput.value.trim())) {
        if (errorEmail) errorEmail.textContent = '';
        return true;
    } else {
        if (errorEmail) errorEmail.textContent = 'Correo inválido.';
        return false;
    }
}

function validarPhone() {
    const regexPhone = /^\d+$/; // Solo dígitos
    if (regexPhone.test(phoneInput.value.trim())) {
        if (errorPhone) errorPhone.textContent = '';
        return true;
    } else {
        if (errorPhone) errorPhone.textContent = 'Solo números permitidos.';
        return false;
    }
}

function validarIdGamer() {
    if (idGamerInput.value.trim().length >= 5) {
        if (errorIdGamer) errorIdGamer.textContent = '';
        return true;
    } else {
        if (errorIdGamer) errorIdGamer.textContent = 'Mínimo 5 caracteres.';
        return false;
    }
}

// Validar todos los campos para habilitar/deshabilitar el botón
function validarFormularioCompleto() {
    const esSearchValido = searchInput.value.trim().length >= 3;
    const esEmailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
    const esPhoneValido = /^\d+$/.test(phoneInput.value.trim());
    const esIdGamerValido = idGamerInput.value.trim().length >= 5;

    // Si los 4 campos son válidos, habilitamos el botón
    if (esSearchValido && esEmailValido && esPhoneValido && esIdGamerValido) {
        submitBtn.removeAttribute('disabled');
    } else {
        submitBtn.setAttribute('disabled', 'true');
    }
}

// Eventos de escucha en tiempo real (Input) para las validaciones
if (searchInput) searchInput.addEventListener('input', () => { validarSearch(); validarFormularioCompleto(); });
if (emailInput) emailInput.addEventListener('input', () => { validarEmail(); validarFormularioCompleto(); });
if (phoneInput) phoneInput.addEventListener('input', () => { validarPhone(); validarFormularioCompleto(); });
if (idGamerInput) idGamerInput.addEventListener('input', () => { validarIdGamer(); validarFormularioCompleto(); });


// =====================================================
// LÓGICA ASÍNCRONA Y CONSUMO DE API
// =====================================================

// Referencias a los contenedores de la API y Estados de UX
const contenedorApiCards = document.getElementById('contenedor-api-cards');
const estadoInicio = document.getElementById('estado-inicio');
const estadoBuscando = document.getElementById('estado-buscando');
const estadoVacio = document.getElementById('estado-vacio');
const estadoError = document.getElementById('estado-error');
const mensajeErrorTexto = document.getElementById('mensaje-error-texto');
const btnReintentar = document.getElementById('btn-reintentar');

// Referencias al Modal de Detalle
const modalDetalle = document.getElementById('modal-detalle');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const contenidoModalDinamico = document.getElementById('contenido-modal-dinamico');

let ultimaBusqueda = '';

// Controlador de Estados de UX (Bloque 2)
function mostrarEstado(estado) {
    if (estadoInicio) estadoInicio.classList.add('orden-oculto');
    if (estadoBuscando) estadoBuscando.classList.add('orden-oculto');
    if (estadoVacio) estadoVacio.classList.add('orden-oculto');
    if (estadoError) estadoError.classList.add('orden-oculto');

    if (estado === 'inicio' && estadoInicio) estadoInicio.classList.remove('orden-oculto');
    if (estado === 'buscando' && estadoBuscando) estadoBuscando.classList.remove('orden-oculto');
    if (estado === 'vacio' && estadoVacio) estadoVacio.classList.remove('orden-oculto');
    if (estado === 'error' && estadoError) estadoError.classList.remove('orden-oculto');
}

// ====================CONSUMO DE API (FETCH 1) ====================
async function buscarJuegos(query) {
    if (!query) return;
    
    ultimaBusqueda = query;
    mostrarEstado('buscando');
    if (contenedorApiCards) contenedorApiCards.innerHTML = '';

    // API pública y abierta de Pokémon (Funciona perfectamente local y sin CORS)
    const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(query.toLowerCase())}`;

    try {
        const response = await fetch(url);

        // Verificación explícita de response.ok (Exigida en la rúbrica)
        if (!response.ok) {
            if (response.status === 404) {
                mostrarEstado('vacio'); // Si no existe el nombre buscado
                return;
            } else if (response.status >= 500) {
                throw new Error(`Error ${response.status}: Error interno del servidor.`);
            } else {
                throw new Error(`Error HTTP: ${response.status}`);
            }
        }

        const data = await response.json();
        
        // Empaquetamos en un arreglo para reutilizar la función de renderizado
        mostrarEstado('ok');
        renderizarTarjetas([data]);

    } catch (error) {
        console.error('Error:', error.message);
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            if (mensajeErrorTexto) mensajeErrorTexto.textContent = 'Sin conexión a Internet o error de red.';
        } else {
            if (mensajeErrorTexto) mensajeErrorTexto.textContent = error.message;
        }
        mostrarEstado('error');
    }
}

// ==================== RENDERIZADO DINÁMICO ====================
function renderizarTarjetas(elementos) {
    const fragmento = document.createDocumentFragment();

    elementos.forEach(item => {
        const titulo = item.name.toUpperCase();
        const imagenUrl = item.sprites?.other['official-artwork']?.front_default || item.sprites?.front_default;
        const experiencia = `⭐ Exp: ${item.base_experience || 'N/A'}`;
        const tipo = item.types ? item.types.map(t => t.type.name).join(', ') : 'Tipo general';
        const id = item.id;

        const card = document.createElement('article');
        card.classList.add('card');
        card.style.cursor = 'pointer';

        card.innerHTML = `
            <img src="${imagenUrl}" alt="${titulo}" style="width: 100%; border-radius: 8px; height: 180px; object-fit: contain; background: #0a0a10;">
            <h3>${titulo}</h3>
            <p><strong>Categoría/Tipo:</strong> ${tipo}</p>
            <p><strong>Stats:</strong> ${experiencia}</p>
            <button class="btn-comprar" style="margin-top: 10px; width: 100%;">Ver Detalle</button>
        `;

        // Evento para el SEGUNDO FETCH (Vista de detalle)
        card.addEventListener('click', () => obtenerDetalle(id));

        fragmento.appendChild(card);
    });

    if (contenedorApiCards) contenedorApiCards.appendChild(fragmento);
}

// ==================== SEGUNDO FETCH: VISTA DE DETALLE (MODAL) ====================
async function obtenerDetalle(id) {
    const urlDetalle = `https://pokeapi.co/api/v2/pokemon/${id}`;

    try {
        const response = await fetch(urlDetalle);
        if (!response.ok) throw new Error('No se pudo obtener el detalle.');

        const data = await response.json();
        const habilidades = data.abilities ? data.abilities.map(a => a.ability.name).join(', ') : 'Ninguna';
        const peso = `${data.weight / 10} kg`;
        const altura = `${data.height / 10} m`;

        if (contenidoModalDinamico) {
            contenidoModalDinamico.innerHTML = `
                <h2>${data.name.toUpperCase()}</h2>
                <img src="${data.sprites?.other['official-artwork']?.front_default}" alt="${data.name}" style="max-width: 100%; border-radius: 8px; margin: 10px 0; max-height: 200px; display: block; margin-left: auto; margin-right: auto;">
                <p><strong>Habilidades principales:</strong> ${habilidades}</p>
                <p><strong>Peso:</strong> ${peso} | <strong>Altura:</strong> ${altura}</p>
                <p style="margin-top: 10px;"><strong>Estadísticas base:</strong> ${data.stats.map(s => `${s.stat.name}: ${s.base_stat}`).join(' | ')}</p>
            `;
        }

        if (modalDetalle) modalDetalle.classList.remove('orden-oculto');

    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Evento Submit del formulario (Dispara el Fetch 1)
if (gamingForm) {
    gamingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) buscarJuegos(query);
    });
}

// Reintentar en caso de error
if (btnReintentar) {
    btnReintentar.addEventListener('click', () => {
        if (ultimaBusqueda) buscarJuegos(ultimaBusqueda);
    });
}

// Controles para cerrar el Modal
if (btnCerrarModal) {
    btnCerrarModal.addEventListener('click', () => {
        if (modalDetalle) modalDetalle.classList.add('orden-oculto');
    });
}

window.addEventListener('click', (e) => {
    if (e.target === modalDetalle) {
        modalDetalle.classList.add('orden-oculto');
    }
});