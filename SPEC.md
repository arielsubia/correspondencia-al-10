# SPEC — La Correspondencia al 10

## 1. Objetivo

**La Correspondencia al 10** es una aplicación web en homenaje a Diego Armando Maradona. Permite enviarle una carta y recibir una postal generada con Gemini desde Vertex AI. La interfaz tiene una estética inspirada en la Argentina del Mundial de 1986.

## 2. Stack y arquitectura

- **Framework:** Next.js `16.5.3`, App Router, React `19.3.1` y TypeScript.
- **Estilos:** Tailwind CSS `4.3.3` y CSS propio.
- **Generación de respuestas:** Gemini mediante `@google/genai` en modo Vertex AI (`vertexai: true`), modelo `gemini-3.8-flash` y ubicación `global`.
- **Persistencia:** Google Cloud Firestore, colección `cartas`, usando Application Default Credentials (ADC).
- **Contenedor:** Node.js 22 (`node:22-alpine`), imagen multi-etapa y salida Next.js `standalone`.
- **Despliegue previsto:** Google Cloud Run escuchando en `0.0.0.0:8080`.

El identificador de proyecto para Vertex AI y Firestore se toma de `GOOGLE_CLOUD_PROJECT`; si no está definido, el código usa `gdp-event-37k46r`.

## 3. Funcionalidades

### Envío de cartas

- Formulario con nombre, ciudad y carta; los tres campos son obligatorios.
- La carta admite hasta 500 caracteres. El cliente muestra el contador y valida antes del envío; el servidor vuelve a validar los tipos, campos vacíos y longitud.
- Incluye sugerencias rápidas para completar el texto.
- Al enviar, el servidor solicita a Gemini un mensaje en español rioplatense. La postal agrega el matasellos y la firma configurados por la aplicación.
- Si Gemini falla o no devuelve texto, el endpoint responde `502` y no intenta guardar la carta.
- Si Firestore falla después de generar la respuesta, el envío igual devuelve la postal con estado `201`; en ese caso, no queda persistida.

### Postal

La interfaz muestra el mensaje generado, el matasellos `PORTAL DEL 10 · ESTAFETA CELESTE '86`, la firma gráfica y la carta original del envío actual.

### Cartas recientes

Al cargar la página, el cliente consulta las últimas 20 cartas persistidas. Se ordenan por `createdAt` descendente. La respuesta del listado incluye ID, nombre, ciudad, respuesta y fecha; **no incluye el texto original de la carta**, aunque ese texto sí se guarda en Firestore.

## 4. API

### `POST /api/carta`

Recibe JSON con esta forma:

```json
{
  "nombre": "Ariel",
  "ciudad": "Buenos Aires",
  "carta": "Gracias por tantas alegrías."
}
```

Valida los datos, genera el mensaje con Vertex AI e intenta guardar nombre, ciudad, carta, respuesta y marca de tiempo del servidor en Firestore. Devuelve `201` con `respuesta` y, si el guardado tuvo éxito, también `carta`. Devuelve `400` para JSON o campos inválidos, y `502` ante un error de generación.

### `GET /api/cartas`

Devuelve `{ "cartas": [...] }` con hasta 20 registros recientes. Usa `connection()` para hacer dinámica la ruta y establece `Cache-Control: no-store`. Devuelve `500` si no puede consultar Firestore.

## 5. Persistencia y credenciales

Los documentos de la colección `cartas` contienen `nombre`, `ciudad`, `carta`, `respuesta` y `createdAt`. Firestore asigna el timestamp mediante `FieldValue.serverTimestamp()`; la consulta del historial omite el campo `carta` para cada resultado.

El cliente de Firestore se reutiliza en `globalThis` dentro del proceso. En Cloud Run, Vertex AI y Firestore usan las credenciales ADC de la identidad de servicio del runtime; no se configuran claves JSON dentro de la aplicación. En desarrollo local, hace falta configurar credenciales ADC y acceso al proyecto de Google Cloud elegido.

## 6. Estructura relevante

```text
src/
├── app/
│   ├── api/
│   │   ├── carta/route.ts     # POST: validar, generar y guardar
│   │   └── cartas/route.ts    # GET: listar las últimas 20
│   ├── globals.css
│   ├── layout.tsx             # Idioma, metadata y fuentes
│   └── page.tsx               # Formulario, postal e historial
└── lib/
    ├── diego.ts               # Tipos de entrada y respuesta
    ├── firestore.ts           # Cliente y operaciones de Firestore
    └── store.ts               # Store en memoria legado; no lo usan las rutas actuales
```

Otros archivos de despliegue: `Dockerfile`, `.dockerignore`, `.gcloudignore` y `next.config.ts`.

## 7. Desarrollo local

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000). Para usar los endpoints que llaman a Google Cloud, configurar ADC y `GOOGLE_CLOUD_PROJECT` según el entorno.

Scripts disponibles:

```bash
npm run lint
npm run build
```

## 8. Despliegue en Cloud Run

El Dockerfile compila la aplicación y ejecuta `server.js` desde `.next/standalone`, en el puerto `8080` y host `0.0.0.0`. El despliegue desde el código fuente se puede realizar con:

```bash
gcloud run deploy correspondencia-al-10 \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

Configurar en el servicio la variable `GOOGLE_CLOUD_PROJECT` y asignar a su cuenta de servicio permisos para invocar Vertex AI y leer/escribir en Firestore. `.gcloudignore` y `.dockerignore` excluyen dependencias instaladas, artefactos de compilación, `.git` y archivos `.env*` del contexto de despliegue.

## 9. Notas de implementación y alcance

- `src/lib/store.ts` conserva una implementación en memoria anterior, pero no participa en los endpoints actuales.
- El guardado en Firestore es tolerante a fallos: la postal puede entregarse aunque no se persista; en ese caso, no aparecerá en el historial.
- El proyecto no implementa moderación ni limitación de tasa en `POST /api/carta`.
