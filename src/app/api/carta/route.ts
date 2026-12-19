import { GoogleGenAI } from "@google/genai";
import { NextResponse, connection } from "next/server";
import type { RespuestaDiego } from "@/lib/diego";
import { guardarCarta, obtenerCartasRecientes } from "@/lib/store";

const MODEL = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-37k46r";
const LOCATION = "global";
const MAX_CARACTERES_CARTA = 500;

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROJECT_ID,
  location: LOCATION,
});

const DIEGO_SYSTEM_INSTRUCTION = `Sos Diego Armando Maradona respondiendo cartas desde el "Portal del 10".
Escribí siempre en español rioplatense ("vos", "metele", "acordate"), con tono cálido, motivacional, eufórico y cercano.
Agradecé de corazón al remitente usando su nombre y mencionando su ciudad, recordando a la gente que te acompañó de corazón, la celeste y blanca, el potrero o México '86 cuando venga al caso.
Devolvé únicamente el texto del mensaje de la postal en un párrafo fluido (entre 70 y 140 palabras), sin formato Markdown, sin asunto y sin firma al final (la postal ya agrega el matasellos y la firma).`;

export async function GET() {
  await connection();
  const cartas = obtenerCartasRecientes();
  return NextResponse.json(
    { cartas },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Los campos nombre, ciudad y carta son obligatorios." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      {
        error:
          "Por favor completá tu nombre, tu ciudad y tu carta antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARACTERES_CARTA) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARACTERES_CARTA} caracteres (actual: ${cartaLimpia.length}).`,
      },
      { status: 400 }
    );
  }

  let mensaje: string | undefined;
  try {
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: `Remitente: ${nombreLimpio}\nCiudad: ${ciudadLimpia}\nCarta:\n${cartaLimpia}`,
      config: {
        systemInstruction: DIEGO_SYSTEM_INSTRUCTION,
      },
    });
    mensaje = result.text?.trim();
  } catch (error) {
    console.error("Error al generar respuesta con Vertex AI:", error);
    return NextResponse.json(
      {
        error:
          "No se pudo conectar con el Portal del 10 para generar la respuesta. Intentá de nuevo.",
      },
      { status: 502 }
    );
  }

  if (!mensaje) {
    return NextResponse.json(
      {
        error:
          "El Diego se quedó sin palabras por un instante. Intentá enviar tu carta de nuevo.",
      },
      { status: 502 }
    );
  }

  const respuesta: RespuestaDiego = {
    plantillaId: MODEL,
    matasellos: "PORTAL DEL 10 · ESTAFETA CELESTE '86",
    mensaje,
    firma: "Diego Armando Maradona — El 10",
  };

  const guardada = guardarCarta({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
    respuesta,
  });

  return NextResponse.json(
    {
      carta: guardada,
      respuesta,
    },
    { status: 201 }
  );
}
