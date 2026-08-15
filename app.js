// URL para ENVIAR el formulario (POST)
const N8N_WEBHOOK_URL = 'https://juulicanizares.app.n8n.cloud/webhook-test/51555588-eacc-4f04-9fc1-7098fc49bf46';

// URL para CARGAR las vacantes (GET) - La que termina en ...b85a7ec
const N8N_VACANTES_URL = 'https://juulicanizares.app.n8n.cloud/webhook/06002cb4-f5b1-455d-a72b-f40d3085a7ec';
document.addEventListener('DOMContentLoaded', () => {
    // Cargar la lista de vacantes activas al entrar a la págin
    cargarVacantes();

    const fileInput = document.getElementById('resume');
    const fileInfo = document.getElementById('fileInfo');
    const fileNameSpan = document.getElementById('fileName');

    // Manejo de la subida de PDF
    if (fileInput) {
        fileInput.addEventListener('change', function () {
            if (this.files && this.files[0]) {
                const file = this.files[0];
                if (file.type !== 'application/pdf') {
                    showStatus('Por favor selecciona únicamente archivos en formato PDF.', 'error');
                    this.value = '';
                    if (fileInfo) fileInfo.style.display = 'none';
                    return;
                }
                if (fileNameSpan) fileNameSpan.textContent = `PDF Seleccionado: ${file.name}`;
                if (fileInfo) fileInfo.style.display = 'flex';
            } else {
                if (fileInfo) fileInfo.style.display = 'none';
            }
        });
    }

    // Envío del formulario de postulación
    const applicationForm = document.getElementById('applicationForm');
    if (applicationForm) {
        applicationForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const submitBtn = document.getElementById('submitBtn');
            const form = e.target;

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const file = fileInput ? fileInput.files[0] : null;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span>Enviando postulación...</span>';
            }

            try {
                const base64File = file ? await convertFileToBase64(file) : null;

                const payload = {
                    nombreCompleto: document.getElementById('fullName').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    telefono: document.getElementById('phone').value.trim(),
                    vacante: document.getElementById('jobPosition').value,
                    experienciaAños: Number(document.getElementById('experienceYears').value),
                    tecnologias: document.getElementById('technologies').value.trim(),
                    aceptaTratamientoDatos: document.getElementById('dataConsent').checked,
                    hojaDeVida: file ? {
                        nombreArchivo: file.name,
                        mimeType: file.type,
                        base64Data: base64File
                    } : null,
                    fechaPostulacion: new Date().toISOString()
                };

                const response = await fetch(N8N_WEBHOOK_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert('¡Postulación enviada con éxito! Hemos recibido tu información.');
                    showStatus('¡Postulación enviada exitosamente! Revisaremos tu perfil.', 'success');
                    form.reset();
                    if (fileInfo) fileInfo.style.display = 'none';
                } else {
                    throw new Error(`Error en respuesta: ${response.status}`);
                }

            } catch (error) {
                console.error('Error al enviar:', error);
                alert('Ocurrió un error al enviar la postulación. Por favor intenta de nuevo.');
                showStatus('Ocurrió un error al enviar tu postulación. Revisa tu conexión e intenta de nuevo.', 'error');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<span>Enviar Postulación</span> <i data-lucide="send" style="width: 18px; height: 18px;"></i>';
                }
                if (window.lucide) {
                    lucide.createIcons();
                }
            }
        });
    }
});

function convertFileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = (error) => reject(error);
    });
}

function showStatus(message, type) {
    const statusMessage = document.getElementById('statusMessage');
    if (statusMessage) {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        statusMessage.style.display = 'block';
    }
}

// Función encargada de llenar el select de vacantes
async function cargarVacantes() {
    const jobPosition = document.getElementById('jobPosition');
    if (!jobPosition) return;

    try {
        jobPosition.innerHTML = '<option value="" disabled selected>Cargando vacantes...</option>';
        jobPosition.disabled = true;

        const response = await fetch(N8N_VACANTES_URL, { method: 'GET' });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const vacantes = await response.json();
        console.log('Vacantes recibidas:', vacantes);

        jobPosition.innerHTML = '';

        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Seleccionar vacante';
        defaultOption.disabled = true;
        defaultOption.selected = true;
        jobPosition.appendChild(defaultOption);

        // Si n8n devuelve un array con los registros
        if (Array.isArray(vacantes)) {
            vacantes.forEach(vacante => {
                const option = document.createElement('option');
                // Toma id o id_vacante
                option.value = vacante.id || vacante.id_vacante || vacante.nombre_vacante;
                // Toma nombre_vacante o titulo
                option.textContent = vacante.nombre_vacante || vacante.titulo || vacante.nombre;
                jobPosition.appendChild(option);
            });
        }

        jobPosition.disabled = false;

    } catch (error) {
        console.error('Error cargando vacantes:', error);

        jobPosition.innerHTML = '';
        const errorOption = document.createElement('option');
        errorOption.value = '';
        errorOption.textContent = 'No se pudieron cargar las vacantes';
        errorOption.disabled = true;
        errorOption.selected = true;
        jobPosition.appendChild(errorOption);
    }
}