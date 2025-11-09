

const API_URL = 'http://localhost:1337/api/estudiantes';

//const API_URL = 'https://dsi-strapi.onrender.com/api/estudiantes';

// Referencias a elementos del DOM
const form = document.getElementById('formulario-estudiante');
const tabla = document.getElementById('tabla-estudiantes');
const loading = document.getElementById('loading');
const emptyState = document.getElementById('empty-state');
const formTitle = document.getElementById('form-title');
const btnText = document.getElementById('btn-text');
const btnCancelar = document.getElementById('btn-cancelar');
const toastContainer = document.getElementById('toast-container');

// Referencias a inputs (sin carnetInput)
const idInput = document.getElementById('id');
const nombreInput = document.getElementById('nombre');
const apellidoInput = document.getElementById('apellido');
const emailInput = document.getElementById('email');

// ============================================
// SISTEMA DE NOTIFICACIONES TOAST
// ============================================
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '!'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || '•'}</span>
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================
// VALIDACIÓN DE FORMULARIO
// ============================================
const validationRules = {
    nombre: {
        required: true,
        minLength: 2,
        maxLength: 50,
        pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        messages: {
            required: 'El nombre es obligatorio',
            minLength: 'El nombre debe tener al menos 2 caracteres',
            maxLength: 'El nombre no puede exceder 50 caracteres',
            pattern: 'El nombre solo puede contener letras'
        }
    },
    apellido: {
        required: true,
        minLength: 2,
        maxLength: 50,
        pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        messages: {
            required: 'El apellido es obligatorio',
            minLength: 'El apellido debe tener al menos 2 caracteres',
            maxLength: 'El apellido no puede exceder 50 caracteres',
            pattern: 'El apellido solo puede contener letras'
        }
    },
    email: {
        required: true,
        pattern: /^\d+$/,
        messages: {
            required: 'La Edad es obligatoria',
            pattern: 'La Edad debe ser un número'
        }
    }
};

function validateField(fieldName, value) {
    const rules = validationRules[fieldName];
    if (!rules) return { valid: true, message: '' };
    
    if (rules.required && !value.trim()) {
        return { valid: false, message: rules.messages.required };
    }
    
    if (rules.minLength && value.length < rules.minLength) {
        return { valid: false, message: rules.messages.minLength };
    }
    
    if (rules.maxLength && value.length > rules.maxLength) {
        return { valid: false, message: rules.messages.maxLength };
    }
    
    if (rules.pattern && !rules.pattern.test(value)) {
        return { valid: false, message: rules.messages.pattern };
    }
    
    return { valid: true, message: '' };
}

function showFieldError(input, message) {
    const formGroup = input.parentElement;
    const errorElement = formGroup.querySelector('.error-message');
    
    input.classList.add('invalid');
    input.classList.remove('valid');
    errorElement.textContent = message;
}

function clearFieldError(input) {
    const formGroup = input.parentElement;
    const errorElement = formGroup.querySelector('.error-message');
    
    input.classList.remove('invalid');
    input.classList.add('valid');
    errorElement.textContent = '';
}

function validateForm() {
    const fields = ['nombre', 'apellido', 'email'];
    let isValid = true;
    
    fields.forEach(fieldName => {
        const input = document.getElementById(fieldName);
        const validation = validateField(fieldName, input.value);
        
        if (!validation.valid) {
            showFieldError(input, validation.message);
            isValid = false;
        } else {
            clearFieldError(input);
        }
    });
    
    return isValid;
}

// Validación en tiempo real
[nombreInput, apellidoInput, emailInput].forEach(input => {
    input.addEventListener('blur', () => {
        const validation = validateField(input.name, input.value);
        if (!validation.valid) {
            showFieldError(input, validation.message);
        } else {
            clearFieldError(input);
        }
    });
    
    input.addEventListener('input', () => {
        if (input.classList.contains('invalid')) {
            const validation = validateField(input.name, input.value);
            if (validation.valid) {
                clearFieldError(input);
            }
        }
    });
});

// ============================================
// FUNCIÓN GET - Obtener todos los estudiantes
// ============================================
async function obtenerEstudiantes() {
    try {
        loading.style.display = 'block';
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const datos = await response.json();
        loading.style.display = 'none';
        
        console.log('Datos recibidos:', datos);
        
        return datos.data || [];
    } catch (error) {
        loading.style.display = 'none';
        console.error('Error:', error);
        showToast('Error al cargar los estudiantes. Verifica tu conexión.', 'error');
        return [];
    }
}

// ============================================
// FUNCIÓN PARA CARGAR LA TABLA
// ============================================
async function cargarTabla() {
    const estudiantes = await obtenerEstudiantes();
    
    tabla.innerHTML = '';
    
    if (!estudiantes || estudiantes.length === 0) {
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    estudiantes.forEach(estudiante => {
        const docId = estudiante.documentId || estudiante.id;
        
        console.log('Estudiante:', estudiante);
        
        const fila = document.createElement('tr');
        fila.setAttribute('data-document-id', docId);
        
        // Ahora el ID se muestra primero en la tabla
        fila.innerHTML = `
            <td>${escapeHtml(estudiante.id ? estudiante.id.toString() : '')}</td>
            <td>${escapeHtml(estudiante.Nombre || '')}</td>
            <td>${escapeHtml(estudiante.Apellido || '')}</td>
            <td>${escapeHtml(estudiante.Edad ? estudiante.Edad.toString() : '')}</td>
            <td>
                <button class="btn-editar">Editar</button>
                <button class="btn-eliminar">Eliminar</button>
            </td>
        `;
        
        tabla.appendChild(fila);
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// FUNCIÓN POST - Crear nuevo estudiante
// ============================================
async function agregarEstudiante(estudiante) {
    try {
        const datosParaEnviar = {
            Nombre: estudiante.Nombre,
            Apellido: estudiante.Apellido,
            Edad: estudiante.Edad
        };
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data: datosParaEnviar
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Error al crear el estudiante');
        }
        
        showToast('Estudiante creado exitosamente', 'success');
        limpiarFormulario();
        await cargarTabla();
    } catch (error) {
        console.error('Error:', error);
        showToast(error.message || 'Error al crear el estudiante', 'error');
    }
}

// ============================================
// FUNCIÓN PUT - Actualizar estudiante
// ============================================
async function actualizarEstudiante(docId, estudiante) {
    try {
        const datosParaEnviar = {
            Nombre: estudiante.Nombre,
            Apellido: estudiante.Apellido,
            Edad: estudiante.Edad
        };
        
        console.log('Actualizando con documentId:', docId);
        console.log('Datos a enviar:', datosParaEnviar);
        
        const response = await fetch(`${API_URL}/${docId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data: datosParaEnviar
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Error al actualizar el estudiante');
        }
        
        showToast('Estudiante actualizado exitosamente', 'success');
        limpiarFormulario();
        await cargarTabla();
    } catch (error) {
        console.error('Error:', error);
        showToast(error.message || 'Error al actualizar el estudiante', 'error');
    }
}

// ============================================
// FUNCIÓN DELETE - Eliminar estudiante
// ============================================
async function eliminarEstudiante(docId) {
    try {
        const response = await fetch(`${API_URL}/${docId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Error al eliminar el estudiante');
        }
        
        showToast('Estudiante eliminado exitosamente', 'success');
        await cargarTabla();
    } catch (error) {
        console.error('Error:', error);
        showToast(error.message || 'Error al eliminar el estudiante', 'error');
    }
}

// ============================================
// FUNCIÓN PARA LIMPIAR FORMULARIO
// ============================================
function limpiarFormulario() {
    form.reset();
    idInput.value = '';
    formTitle.textContent = 'Nuevo Estudiante';
    btnText.textContent = 'Guardar Estudiante';
    btnCancelar.style.display = 'none';
    
    [nombreInput, apellidoInput, emailInput].forEach(input => {
        input.classList.remove('valid', 'invalid');
        const errorElement = input.parentElement.querySelector('.error-message');
        errorElement.textContent = '';
    });
}

// ============================================
// EVENTO SUBMIT DEL FORMULARIO
// ============================================
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
        showToast('Por favor corrige los errores en el formulario', 'warning');
        return;
    }
    
    const nuevoEstudiante = {
        Nombre: nombreInput.value.trim(),
        Apellido: apellidoInput.value.trim(),
        Edad: parseInt(emailInput.value.trim())
    };
    
    const docId = idInput.value;
    
    if (docId) {
        await actualizarEstudiante(docId, nuevoEstudiante);
    } else {
        await agregarEstudiante(nuevoEstudiante);
    }
});

// ============================================
// BOTÓN CANCELAR
// ============================================
btnCancelar.addEventListener('click', () => {
    limpiarFormulario();
});

// ============================================
// EVENTOS DE EDITAR Y ELIMINAR
// ============================================
tabla.addEventListener('click', (e) => {
    const fila = e.target.closest('tr');
    if (!fila) return;
    
    const documentId = fila.getAttribute('data-document-id');
    
    if (e.target.classList.contains('btn-editar')) {
        const celdas = fila.getElementsByTagName('td');
        
        // Guardamos el documentId para la actualización
        idInput.value = documentId;
        
        // Llenamos solo los campos editables (sin ID)
        nombreInput.value = celdas[1].textContent; // Nombre
        apellidoInput.value = celdas[2].textContent; // Apellido
        emailInput.value = celdas[3].textContent; // Edad
        
        formTitle.textContent = 'Editar Estudiante';
        btnText.textContent = 'Actualizar Estudiante';
        btnCancelar.style.display = 'inline-flex';
        
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    
    if (e.target.classList.contains('btn-eliminar')) {
        const celdas = fila.getElementsByTagName('td');
        const nombreCompleto = `${celdas[1].textContent} ${celdas[2].textContent}`;
        
        const confirmar = confirm(`¿Estás seguro de que deseas eliminar a ${nombreCompleto}?`);
        
        if (confirmar) {
            eliminarEstudiante(documentId);
        }
    }
});

// ============================================
// INICIALIZACIÓN
// ============================================
async function init() {
    console.log('Iniciando aplicación...');
    await cargarTabla();
}

init();
