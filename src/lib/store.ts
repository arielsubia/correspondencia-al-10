import type { RespuestaDiego } from "./diego";

export interface CartaGuardada {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaDiego;
  creadaEn: string;
}

const MAX_CARTAS = 50;

const globalForStore = globalThis as typeof globalThis & {
  __cartasAl10?: CartaGuardada[];
};

function getCartasStore(): CartaGuardada[] {
  if (!globalForStore.__cartasAl10) {
    globalForStore.__cartasAl10 = [];
  }
  return globalForStore.__cartasAl10;
}

export function guardarCarta(
  entrada: Omit<CartaGuardada, "id" | "creadaEn">
): CartaGuardada {
  const store = getCartasStore();
  const nueva: CartaGuardada = {
    id: crypto.randomUUID(),
    ...entrada,
    creadaEn: new Date().toISOString(),
  };

  store.unshift(nueva);
  if (store.length > MAX_CARTAS) {
    store.length = MAX_CARTAS;
  }

  return nueva;
}

export function obtenerCartasRecientes(limite = 20): CartaGuardada[] {
  return getCartasStore().slice(0, limite);
}
