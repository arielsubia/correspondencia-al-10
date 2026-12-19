# SPEC — La Correspondencia al 10

## 1. Objetivo

**La Correspondencia al 10** es una aplicación web interactiva en homenaje a Diego Armando Maradona. Permite a cualquier persona escribirle una carta desde cualquier ciudad del mundo y recibir una postal de respuesta motivacional y eufórica desde el "Portal del 10", con una estética inspirada en la Argentina del Mundial 1986.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.3` (App Router, salida `standalone`)
- **Lenguaje:** TypeScript `^5`
- **Estilos:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) y CSS personalizado
- **Fuentes:** Google Fonts (`Playfair Display`, `Plus Jakarta Sans`, `Caveat`) vía `next/font/google`
- **Runtime / Contenedor:** Node.js 22 (`node:22-alpine` en Docker), preparado para Google Cloud Run en `0.0.0.0:8080`

---

## 3. Funcionalidades

### Formulario de envío (Panel izquierdo)
- Tres campos obligatorios: **Tu nombre**, **Tu ciudad** y **Tu carta para el Diego**.
- Límite de **500 caracteres** en la carta con contador en tiempo real.
- **Chips de sugerencias rápidas** para autocompletar mensajes con un clic.
- Validación en cliente y servidor (campos no vacíos y longitud máxima).
- Botón **"Enviar carta al Portal del 10"** con estado de carga: *"Los cebollitas están entregando tu carta..."*.

### Postal del Diego (Panel derecho — Pestaña 1)
- Presenta la respuesta generada en formato de **postal postal argentina**:
  - Borde de correo aéreo celeste, blanco y dorado.
  - Matasellos (`PORTAL DEL 10 · ESTAFETA CELESTE '86`) y estampilla conmemorativa del Mundial `'86`.
  - Dedicatoria personalizada con el nombre y la ciudad del remitente, agradecimiento y mención a quienes acompañaron al Diego de corazón.
  - Firma manuscrita del 10 y extracto de la carta enviada.

### Cartas recientes (Panel derecho — Pestaña 2)
- Muestra el historial de las últimas cartas enviadas junto con la respuesta recibida, ciudad del remitente y hora de envío.
- Se consulta mediante `GET /api/carta` al cargar la página y se actualiza automáticamente al enviar una nueva carta.

---

## 4. Estructura de archivos

```text
correspondencia_al_10/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Endpoints POST (crear/responder) y GET (listar recientes)
│   │   ├── globals.css         # Paleta Mundial '86 y estilos de postal/correo aéreo
│   │   ├── layout.tsx          # Metadata, idioma "es" y carga de fuentes Google
│   │   └── page.tsx            # Interfaz principal de dos paneles y buzón
│   └── lib/
│       ├── diego.ts            # generarRespuesta({ nombre, ciudad, carta }) con plantillas
│       └── store.ts            # Almacenamiento en memoria del servidor (máx. 50 cartas)
├── .dockerignore               # Exclusiones para build de imagen Docker
├── .gcloudignore               # Exclusiones para despliegue con gcloud
├── .gitignore                  # Exclusiones estándar de Next.js y archivos .env*
├── Dockerfile                  # Build multi-etapa para Cloud Run (0.0.0.0:8080)
├── next.config.ts              # Configuración con output: 'standalone'
├── package.json                # Dependencias y scripts
└── SPEC.md                     # Este documento de especificación
```

---

## 5. Cómo correr en local

1. Instalar dependencias (si aún no están instaladas):
   ```bash
   npm install
   ```

2. Levantar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

4. *(Opcional)* Verificar lint y compilación de producción:
   ```bash
   npm run lint
   npm run build
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts` y un `Dockerfile` multi-etapa que expone el servidor en `0.0.0.0:8080`.

1. Autenticarse y seleccionar el proyecto de Google Cloud:
   ```bash
   gcloud auth login
   gcloud config set project TU_PROJECT_ID
   ```

2. Desplegar directamente desde el código fuente usando Cloud Build y Cloud Run:
   ```bash
   gcloud run deploy correspondencia-al-10 \
     --source . \
     --region us-central1 \
     --platform managed \
     --allow-unauthenticated \
     --port 8080
   ```

   > `.gcloudignore` y `.dockerignore` evitan subir `node_modules`, `.next`, `.git` y cualquier archivo `.env*` durante el despliegue.

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora:** `generarRespuesta` en `src/lib/diego.ts` selecciona entre varias plantillas motivacionales en español e interpola `nombre` y `ciudad`. Se aisló en una función con interfaz tipada (`CartaInput` -> `RespuestaDiego`) para poder reemplazarla luego por una llamada a un modelo de IA sin modificar la API ni la interfaz.
- **Almacenamiento en memoria:** las cartas se guardan en un arreglo en memoria (`globalThis.__cartasAl10` en `src/lib/store.ts`) limitado a las últimas 50 entradas. Esto simplifica la arquitectura inicial sin requerir base de datos externa, aunque los datos se reinician si el contenedor se recicla o escala a cero en Cloud Run.
- **Salida `standalone`:** habilitada en `next.config.ts` para reducir drásticamente el tamaño de la imagen Docker en producción.
- **`turbopackPluginRuntimeStrategy: "workerThreads"`:** configurado en `next.config.ts` para evitar bloqueos de sockets loopback entre procesos hijo en entornos Windows/CI restringidos durante `next build`.

---

## 8. Pendientes

- **Conectar un modelo de IA:** reemplazar la lógica de plantillas en `src/lib/diego.ts` por una integración con un LLM (por ejemplo, Gemini / Vertex AI) para que el Diego responda de forma dinámica y contextualizada al contenido específico de cada carta.
- **Persistencia permanente de las cartas:** migrar `src/lib/store.ts` desde memoria hacia una base de datos persistente (por ejemplo, Firestore, Cloud SQL o PostgreSQL) para conservar el historial entre reinicios y múltiples instancias en Cloud Run.
- **Moderación y rate limiting:** incorporar filtros de contenido y limitación de tasa en `POST /api/carta` antes de exponer la aplicación con tráfico público masivo.
