import { NextResponse, connection } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

export async function GET() {
  await connection();
  try {
    const cartas = await obtenerCartasRecientesFirestore(20);
    return NextResponse.json(
      { cartas },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Error al obtener las cartas recientes de Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes." },
      { status: 500 }
    );
  }
}
