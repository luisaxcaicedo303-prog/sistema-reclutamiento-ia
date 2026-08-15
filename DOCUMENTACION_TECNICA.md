7. Documentación Técnica7.1. Arquitectura del SistemaTalentFlow AI es un sistema serverless distribuido diseñado para automatizar el triaje técnico de candidatos de forma ética y eficiente. Su arquitectura modular separa la capa de captura, el procesamiento asíncrono, la evaluación mediante modelos de lenguaje (LLM), la persistencia relacional y las interfaces de consulta para el equipo de Recursos Humanos.Plaintext[ Candidate / Frontend ]
           │
           │ (HTTP POST - Base64 Payload)
           ▼
  [ Webhook Input Node ]
           │
           ├──────────────────────────────────────────┐
           ▼                                          ▼
 [ Validaciones / DB Check ]                  [ Base64 Decode PDF ]
           │                                          │
  (Si es Duplicado)                                   ▼
  [ Respuesta Reject ]                      [ LangChain + Gemini AI ]
                                                      │
           ┌──────────────────────────────────────────┴──────────────────────────────────────────┐
           ▼                                          ▼                                          ▼
 [ PostgreSQL Storage ]                      [ Google Sheets Sync ]                     [ Communication Nodes ]
(postulaciones / vacantes)                     (Dashboard Ejecutivo)                     (Gmail API & Telegram Bot)
Componentes PrincipalesFrontend Web: Formulario liviano (HTML/JS) que recopila los datos del postulado y convierte el archivo PDF del currículum a formato Base64.Motor de Automatización (n8n): Orquestador central encargado de la lógica de negocio, validaciones, control de excepciones y enrutamiento de peticiones.Módulo de Inteligencia Artificial: Agente de IA integrado con LangChain y Google Gemini para la extracción de texto no estructurado y la evaluación de compatibilidad técnica sin sesgos.Capa de Persistencia: Base de datos relacional PostgreSQL para el almacenamiento transaccional seguro y Google Sheets para la generación de dashboards ejecutivos.Capa de Notificación e Interacción: Servicio transaccional vía Gmail API para comunicación externa e interna, y un bot conversacional en Telegram para consultas rápidas de RRHH.7.2. InstalaciónRequisitos PreviosInstancia de n8n (Cloud o Self-Hosted en Docker/VPS).Servidor PostgreSQL 14+ con acceso TCP activo.Cuenta de Google Cloud Console con las APIs de Gmail y Google Sheets habilitadas.Token de acceso para Bot de Telegram (emitido por @BotFather).API Key de Google AI Studio (Gemini API).Pasos de DespliegueBase de Datos: Ejecutar el script SQL de creación de las tablas vacantes y postulaciones en el servidor PostgreSQL.Importación del Workflow:Abrir la interfaz web de n8n.Crear un nuevo flujo y seleccionar Import from File.Cargar el archivo JSON exportado del flujo (TalentFlow_AI_Workflow.json).Despliegue de Frontend:Modificar la variable de endpoint API_URL en el archivo index.html vinculando la URL pública de producción del Webhook de n8n.Alojar la carpeta del frontend en un servidor o servicio de hosting (GitHub Pages, Netlify o Vercel).7.3. ConfiguraciónConfiguración del Webhook: Configurar el nodo de entrada en n8n para escuchar peticiones de tipo POST, habilitando los CORS Headers necesarios para permitir tráfico desde el dominio del frontend.Tiempos de Espera (Timeout): El nodo de IA cuenta con un tiempo límite de ejecución ajustado a 30 segundos para prevenir bloqueos en peticiones pesadas.Generación de Ticket: El nodo de validación inicial asigna de manera dinámica un identificador de seguimiento único con el formato TF-2026-XXXX.7.4. Variables de Entorno y CredencialesTodas las claves de acceso y tokens se gestionan a través del módulo cifrado de Credentials dentro de la plataforma n8n, garantizando que no existan datos sensibles expuestos en el código fuente:Nombre Credencial en n8nTipoPermisos / AlcancePostgres AccountPostgreSQLLectura y escritura sobre las tablas postulaciones y vacantes.Google Gemini APIGoogle PaLM / GeminiAcceso al modelo de inferencia Gemini (Google AI Studio).Gmail AccountOAuth2 / App PasswordEnvío de notificaciones salientes automáticas.Telegram Bot APITelegram APIGestión de peticiones entrantes y respuestas del Bot.Google Sheets OAuthOAuth2 Google APIPermisos de actualización e inserción de filas en el Dashboard.7.5. Workflows (Flujos de Trabajo en n8n)El flujo de trabajo automatizado se compone de 5 fases ejecutivas:Recepción y Validación:El nodo formulario postulacion (Webhook) procesa la carga util (payload).El nodo validacion de datos confirma la existencia de los campos obligatorios y genera el Ticket ID.Filtro de Duplicados:El nodo Execute a SQL query1 verifica en PostgreSQL si el email ingresado ya cuenta con un registro para la misma vacante. En caso afirmativo, desvía el flujo al nodo repuesta duplicados.Decodificación y Análisis con IA:El nodo extractor del texto del PDF convierte el archivo Base64 a formato texto legible.El agente de IA (analiza el perfil...) evalúa la experiencia contra el perfil del cargo.Categorización y Persistencia:El nodo clasificacion score aplica las reglas de negocio ($\ge 80$ Calificado, $60-79$ En Revisión, $< 60$ Descartado).Se insertan los registros estructurados en la base de datos relacional (base de datos postulaciones) y en el reporte ejecutivo (dashboard).Comunicación Híbrida y Bot:Se despacha el correo de confirmación al candidato (notificacion postulado) y la alerta al evaluador (notificacion RRHH).El bot de Telegram administra consultas dinámicas en tiempo real mapeando comandos como /candidato y /pendientes mediante un nodo Switch.7.6. IntegracionesGoogle Gemini AI (LangChain): Extracción de entidades de texto no estructurado y estructuración a un esquema JSON estricto.PostgreSQL: Persistencia transaccional para almacenamiento primario.Google Sheets API: Sincronización en tiempo real para el Dashboard de métricas ejecutivas.Telegram Bot API: Interfaz conversacional y consulta asíncrona de datos para los reclutadores.Gmail API: Motor de envío masivo/transaccional de notificaciones vía correo electrónico.7.7. Modelo de Datos (PostgreSQL)SQL-- Tabla: Vacantes
CREATE TABLE vacantes (
    id SERIAL PRIMARY KEY,
    nombre_puesto VARCHAR(100) NOT NULL,
    descripcion TEXT,
    requisitos_tecnicos TEXT
);

-- Tabla: Postulaciones
CREATE TABLE postulaciones (
    id SERIAL PRIMARY KEY,
    ticket_id VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    vacante_id INT REFERENCES vacantes(id),
    score INT CHECK (score BETWEEN 0 AND 100),
    clasificacion VARCHAR(30),
    resumen_perfil TEXT,
    habilidades_clave TEXT[],
    preguntas_entrevista TEXT[],
    estado_revision VARCHAR(30) DEFAULT 'Pendiente',
    fecha_postulacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
7.8. Prompts UtilizadosPrompt del Agente Evaluador de IA (System Prompt)PlaintextEres un evaluador técnico experto en reclutamiento y selección de personal.
Tu tarea es analizar el texto del currículum vitae (CV) adjunto y compararlo estrictamente con los requerimientos de la vacante solicitada.

REGLAS ÉTICAS ESTRICTAS:
- Evalúa ÚNICAMENTE competencias técnicas, experiencia laboral comprobable y formación académica.
- Ignora cualquier sesgo relacionado con género, edad, origen, estado civil o religión.

EVALUACIÓN Y FORMATO DE SALIDA:
Debes responder ÚNICAMENTE en formato JSON válido con la siguiente estructura exacta:

{
  "score": <Número entre 0 y 100>,
  "resumen_perfil": "<Síntesis de 3 líneas sobre el candidato>",
  "habilidades_clave": ["Habilidad 1", "Habilidad 2", "Habilidad 3"],
  "preguntas_entrevista": [
    "Pregunta técnica 1 personalizada según su CV",
    "Pregunta técnica 2 personalizada según su CV"
  ]
}
7.9. Pruebas RealizadasCaso de PruebaCondición / EntradaResultado EsperadoEstado1. Postulación ExitosaFormulario con datos válidos y archivo PDF legible.Procesamiento completo, puntuación calculada, registro en DB y correos enviados.PASÓ2. Candidato DuplicadoReenvió de formulario con el mismo email para la misma vacante.Bloqueo del proceso por consulta SQL y envío de respuesta por duplicidad.PASÓ3. Datos IncompletosPetición con campos requeridos omitidos.Desvío al flujo de control de errores y notificación al equipo técnico (notificacion de faltantes).PASÓ4. Interacción Bot TelegramEjecución del comando /pendientes en el chat del Bot.Respuesta automática con la lista formateada de candidatos sin revisar.PASÓ5. Excepción por PDF DañadoEnvío de un PDF protegido por clave o corrupto.Captura de excepción y activación de nodo de fallback con alerta a RRHH.PASÓ