# La Correspondencia al 10 🇦🇷⚽

Aplicación web en homenaje a Diego Armando Maradona con estética de la Argentina del Mundial 1986. Permite escribirle una carta desde cualquier ciudad y recibir una postal de respuesta desde el Portal del 10.

Proyecto desarrollado como parte de un curso de **CódigoFacilito**, listo para ejecutarse en local o desplegarse en **Google Cloud Run**.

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

## Documentación técnica

Podés ver la arquitectura completa, endpoints, decisiones de diseño y pasos de despliegue en Cloud Run en [SPEC.md](./SPEC.md).
