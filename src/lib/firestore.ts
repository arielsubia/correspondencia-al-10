import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import type { RespuestaDiego } from "./diego";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-37k46r";
const COLECCION_CARTAS = "cartas";

export interface CartaParaGuardar {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaDiego;
}

export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: RespuestaDiego;
  createdAt: string;
}

const globalForFirestore = globalThis as typeof globalThis & {
  __firestoreAl10?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalForFirestore.__firestoreAl10) {
    globalForFirestore.__firestoreAl10 = new Firestore({
      projectId: PROJECT_ID,
    });
  }
  return globalForFirestore.__firestoreAl10;
}

export async function guardarCartaEnFirestore(
  entrada: CartaParaGuardar
): Promise<CartaReciente> {
  const db = getFirestoreClient();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre: entrada.nombre,
    ciudad: entrada.ciudad,
    carta: entrada.carta,
    respuesta: entrada.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    id: docRef.id,
    nombre: entrada.nombre,
    ciudad: entrada.ciudad,
    respuesta: entrada.respuesta,
    createdAt: new Date().toISOString(),
  };
}

export async function obtenerCartasRecientesFirestore(
  limite = 20
): Promise<CartaReciente[]> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .select("nombre", "ciudad", "respuesta", "createdAt")
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAtRaw = data.createdAt;
    const createdAt =
      createdAtRaw instanceof Timestamp
        ? createdAtRaw.toDate().toISOString()
        : typeof createdAtRaw === "string"
          ? createdAtRaw
          : new Date().toISOString();

    return {
      id: doc.id,
      nombre: String(data.nombre ?? ""),
      ciudad: String(data.ciudad ?? ""),
      respuesta: data.respuesta as RespuestaDiego,
      createdAt,
    };
  });
}
