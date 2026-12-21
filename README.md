# La Correspondencia al 10 🇦🇷⚽

Aplicación web en homenaje a Diego Armando Maradona con estética de la Argentina del Mundial 1986. Permite escribirle una carta desde cualquier ciudad y recibir una postal de respuesta desde el Portal del 10.

Proyecto desarrollado como parte de un curso de **CódigoFacilito**, listo para ejecutarse en local o desplegarse en **Google Cloud Run**.

## Arquitectura

![Arquitectura](./docs/arquitectura.png)

## Stack

- **Next.js** (App Router, `output: "standalone"`)
- **TypeScript**
- **Tailwind CSS**
- **Docker** (multi-etapa en `0.0.0.0:8080`)

## Cómo correr en local

```bash
npm install
npm run dev
```

Luego abrí [http://localhost:3000](http://localhost:3000).

## Despliegue en Google Cloud Run

- **URL en producción:** https://correspondencia-al-10-631783035514.us-central1.run.app
- **Servicio de datos:** Google Cloud Firestore (`@google-cloud/firestore` con ADC, colección `cartas`)
- **Repositorio en GitHub:** https://github.com/arielsubia/correspondencia-al-10

El proyecto incluye `output: "standalone"` en `next.config.ts` y un `Dockerfile` multi-etapa configurado para escuchar en `0.0.0.0:8080`.

```bash
gcloud run deploy correspondencia-al-10 \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

## Documentación técnica

Podés ver la arquitectura completa, endpoints, decisiones de diseño y pasos de despliegue en Cloud Run en [SPEC.md](./SPEC.md).
