# 🚀 TalentFlow AI — Sistema Inteligente de Preselección y Evaluación de Candidatos

![n8n](https://img.shields.io/badge/n8n-Workflow_Automation-FF6D5A?logo=n8n&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16.0-4169E1?logo=postgresql&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Google_Gemini-AI_Analysis-8E7CC3?logo=google&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram-Bot_API-26A5E4?logo=telegram&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google_Sheets-Dashboard-34A853?logo=googlesheets&logoColor=white)

**TalentFlow AI** es una solución automatizada end-to-end diseñada para optimizar el triaje técnico de candidatos en procesos de selección. Combina orquestación mediante webhooks, extracción de información no estructurada con IA ética, persistencia transaccional y notificaciones multicanal en tiempo real.

---

## 📌 Características Principales

* **Postulación Web:** Formulario liviano con decodificación de currículums en PDF (Base64).
* **Evaluación Ética con IA:** Análisis automatizado de coincidencia técnica mediante Google Gemini (LangChain), excluyendo cualquier sesgo personal (edad, género, religión).
* **Manejo de Excepciones:** Detección de postulaciones duplicadas y validación estricta de campos.
* **Persistencia Híbrida:** Almacenamiento estructurado en PostgreSQL e integración con Google Sheets para métricas ejecutivas.
* **Notificaciones Multicanal:** Confirmación automática por Gmail al candidato, alertas al equipo de selección y un **Bot de Telegram** interactivo para consultas SQL bajo demanda.

---

## 🛠️ Arquitectura del Sistema

```text
[ Postulante ] ──(HTML/JS Form)──> [ Webhook n8n ]
                                          │
                  ┌───────────────────────┴───────────────────────┐
                  ▼                                               ▼
         [ Validador / DB Check ]                      [ Extractor PDF ]
                  │                                               │
        (Si es duplicado: Stop)                                   ▼
                                                       [ LangChain + Gemini AI ]
                                                                  │
                  ┌───────────────────────────────────────────────┴───────────────────────────────┐
                  ▼                                               ▼                               ▼
       [ DB PostgreSQL ]                                [ Dashboard Sheets ]                  [ Gmail / Telegram ]
  (postulaciones / vacantes)                              (Métricas RRHH)                    (Alertas y Bot Activo)