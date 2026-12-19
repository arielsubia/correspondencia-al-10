import { NextResponse, connection } from "next/server";
import { generarRespuesta } from "@/lib/diego";
import { guardarCarta, obtenerCartasRecientes } from "@/lib/store";

const MAX_CARACTERES_CARTA = 500;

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

  const respuesta = generarRespuesta({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
  });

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
