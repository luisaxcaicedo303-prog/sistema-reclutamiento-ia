// Webhook URL de n8n
const N8N_CREATE_JOB_WEBHOOK = 'https://juulicanizares.app.n8n.cloud/webhook-test/136c1e03-6300-4307-81d8-9a638c9366db';
const selectedSkills = new Set();

// Manejo de Competencias Técnicas
document.querySelectorAll('.tag-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    const skill = this.getAttribute('data-skill');
    addSkill(skill);
  });
});

const customInput = document.getElementById('customSkillInput');
if (customInput) {
  customInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      const skill = this.value.trim();
      if (skill) {
        addSkill(skill);
        this.value = '';
      }
    }
  });
}

function addSkill(skill) {
  if (selectedSkills.has(skill)) return;
  selectedSkills.add(skill);

  const container = document.getElementById('selectedSkills');
  if (!container) return;
  const tag = document.createElement('div');
  tag.className = 'skill-tag';
  tag.innerHTML = `${skill} <span onclick="removeSkill('${skill}', this)">&times;</span>`;
  container.appendChild(tag);
}

function removeSkill(skill, element) {
  selectedSkills.delete(skill);
  element.parentElement.remove();
}

// Agregar Dinámicamente Experiencias Requeridas
const addExpBtn = document.getElementById('addExperienceBtn');
if (addExpBtn) {
  addExpBtn.addEventListener('click', function () {
    const container = document.getElementById('experienceList');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.innerHTML = `
      <button type="button" class="btn-remove" onclick="this.parentElement.remove()">Eliminar</button>
      <div class="form-row">
        <div class="form-group">
          <label>Cargo deseado o desempeñado</label>
          <input type="text" class="exp-role" placeholder="Ej. Desarrollador Java / Backend">
        </div>
        <div class="form-group">
          <label>Sector / Tipo de Empresa (Opcional)</label>
          <input type="text" class="exp-company" placeholder="Ej. FinTech, Banca, E-commerce">
        </div>
      </div>
      <div class="form-group">
        <label>Funciones principales requeridas</label>
        <textarea class="exp-functions" placeholder="Ej. Desarrollo de APIs, optimización de base de datos..."></textarea>
      </div>
    `;
    container.appendChild(div);
  });
}

// Agregar Dinámicamente Formación
const addEduBtn = document.getElementById('addEducationBtn');
if (addEduBtn) {
  addEduBtn.addEventListener('click', function () {
    const container = document.getElementById('educationList');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.innerHTML = `
      <button type="button" class="btn-remove" onclick="this.parentElement.remove()">Eliminar</button>
      <div class="form-row">
        <div class="form-group">
          <label>Estudios / Título requerido</label>
          <input type="text" class="edu-title" placeholder="Ej. Especialización en Bases de Datos">
        </div>
        <div class="form-group">
          <label>Certificaciones deseadas (Opcional)</label>
          <input type="text" class="edu-cert" placeholder="Ej. Oracle Certified, Scrum Master">
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

// Envío Forzado a n8n
const jobForm = document.getElementById('jobPostingForm');
if (jobForm) {
  jobForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    console.log("--> Intentando enviar datos a n8n...");

    const submitBtn = document.getElementById('submitBtn');

    // Recopilar experiencias requeridas dinámicas
    const experiencias = [];
    document.querySelectorAll('#experienceList .dynamic-item').forEach(item => {
      const role = item.querySelector('.exp-role')?.value.trim();
      const company = item.querySelector('.exp-company')?.value.trim();
      const functions = item.querySelector('.exp-functions')?.value.trim();
      if (role || functions) {
        experiencias.push({ cargoRequerido: role, sectorEmpresa: company, funcionesRequeridas: functions });
      }
    });

    // Recopilar formación académica dinámica
    const formacion = [];
    document.querySelectorAll('#educationList .dynamic-item').forEach(item => {
      const title = item.querySelector('.edu-title')?.value.trim();
      const cert = item.querySelector('.edu-cert')?.value.trim();
      if (title) {
        formacion.push({ tituloRequerido: title, certificacionesDeseadas: cert });
      }
    });

    const jobTitleInput = document.getElementById('jobTitle');
    const minExpInput = document.getElementById('minExperience');

    const payload = {
      nombreVacante: jobTitleInput ? jobTitleInput.value.trim() : "Vacante de Prueba",
      experienciaMinimaAños: minExpInput ? Number(minExpInput.value) : 0,
      experienciaProfesionalRequerida: experiencias,
      formacionAcademicaRequerida: formacion,
      competenciasTecnicas: Array.from(selectedSkills),
      fechaCreacion: new Date().toISOString()
    };

    console.log("Payload a enviar:", payload);

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = 'Guardando vacante...';
    }

    try {
      const response = await fetch(N8N_CREATE_JOB_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log("Respuesta de n8n:", response.status);

      if (response.ok) {
        alert('¡CONECTADO Y ENVIADO CON ÉXITO A N8N!');
      } else {
        alert('Error en n8n: ' + response.status);
      }

    } catch (error) {
      console.error('Error al conectar con n8n:', error);
      alert('Error de conexión: Revisa la consola');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Guardar y Publicar Vacante';
      }
    }
  });
}