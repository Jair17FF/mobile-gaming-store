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

// BLOQUE 1: Consumo de API con async/await
async function buscarJuegos(query) {
    if (!query) return;
    
    ultimaBusqueda = query;
    mostrarEstado('buscando');
    if (contenedorApiCards) contenedorApiCards.innerHTML = '';

    const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&sfw`;

    try {
        const response = await fetch(url);

        // Verificación de response.ok explícita
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Error 404: Recurso no encontrado.');
            } else if (response.status >= 500) {
                throw new Error(`Error ${response.status}: Error interno del servidor.`);
            } else {
                throw new Error(`Error HTTP: ${response.status}`);
            }
        }

        const data = await response.json();
        const resultados = data.data;

        if (!resultados || resultados.length === 0) {
            mostrarEstado('vacio');
        } else {
            mostrarEstado('ok');
            renderizarTarjetas(resultados);
        }

    } catch (error) {
        console.error('Error:', error.message);
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            if (mensajeErrorTexto) mensajeErrorTexto.textContent = 'Sin conexión a Internet.';
        } else {
            if (mensajeErrorTexto) mensajeErrorTexto.textContent = error.message;
        }
        mostrarEstado('error');
    }
}

// BLOQUE 2: Renderizado Dinámico con createDocumentFragment
function renderizarTarjetas(elementos) {
    const fragmento = document.createDocumentFragment();

    elementos.forEach(item => {
        const titulo = item.title || 'Sin título';
        const imagenUrl = item.images?.jpg?.image_url || 'https://via.placeholder.com/150';
        const tipo = item.type || 'Juego/Serie';
        const puntaje = item.score ? `⭐ ${item.score}` : 'Sin puntaje';
        const id = item.mal_id;

        const card = document.createElement('article');
        card.classList.add('card');
        card.style.cursor = 'pointer';

        card.innerHTML = `
            <img src="${imagenUrl}" alt="${titulo}" style="width: 100%; border-radius: 8px; height: 200px; object-fit: cover;">
            <h3>${titulo}</h3>
            <p><strong>Tipo:</strong> ${tipo}</p>
            <p><strong>Puntaje:</strong> ${puntaje}</p>
            <button class="btn-comprar" style="margin-top: 10px; width: 100%;">Ver Detalle</button>
        `;

        // Evento para el SEGUNDO FETCH (Vista de detalle)
        card.addEventListener('click', () => obtenerDetalle(id));

        fragmento.appendChild(card);
    });

    if (contenedorApiCards) contenedorApiCards.appendChild(fragmento);
}

// SEGUNDO FETCH: Vista de Detalle (Modal)
async function obtenerDetalle(id) {
    const urlDetalle = `https://api.jikan.moe/v4/anime/${id}`;

    try {
        const response = await fetch(urlDetalle);
        if (!response.ok) throw new Error('No se pudo obtener el detalle.');

        const data = await response.json();
        const detalle = data.data;

        if (contenidoModalDinamico) {
            contenidoModalDinamico.innerHTML = `
                <h2>${detalle.title}</h2>
                <img src="${detalle.images?.jpg?.large_image_url}" alt="${detalle.title}" style="max-width: 100%; border-radius: 8px; margin: 10px 0;">
                <p><strong>Estado:</strong> ${detalle.status || 'Desconocido'}</p>
                <p><strong>Entregas/Episodios:</strong> ${detalle.episodes || 'N/A'}</p>
                <p style="margin-top: 10px; text-align: justify;"><strong>Sinopsis:</strong> ${detalle.synopsis || 'Sin descripción disponible.'}</p>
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