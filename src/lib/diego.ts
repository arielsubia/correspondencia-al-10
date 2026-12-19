export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaDiego {
  plantillaId: string;
  matasellos: string;
  mensaje: string;
  firma: string;
}

type PlantillaFn = (input: CartaInput) => string;

const PLANTILLAS: { id: string; generar: PlantillaFn }[] = [
  {
    id: "azteca-86",
    generar: ({ nombre, ciudad }) =>
      `¡Querido/a ${nombre} desde ${ciudad}! ¡Qué alegría enorme me da leer tu carta acá arriba! Gracias de corazón por tomarte el tiempo de escribirme y por mantener viva la llama. Yo siempre me acuerdo de todos los que me acompañaron de corazón en las buenas y en las bravas, esa gente linda que nunca me soltó la mano y que gritó cada gol como si fuera la final del Azteca. ¡No bajes los brazos nunca, ${nombre}! Metele garra, jugá cada día como si tuvieras la celeste y blanca pegada al pecho y acordate de que la pelota no se mancha. ¡Un abrazo gigante para vos y para toda la gente de ${ciudad}!`,
  },
  {
    id: "cebollita-eterno",
    generar: ({ nombre, ciudad }) =>
      `¡${nombre}, hermano/a del alma en ${ciudad}! ¡Me hiciste emocionar hasta las lágrimas con tus palabras! Te agradezco muchísimo por esta carta tan sentida. Acá siempre llevo en el corazón a los que me acompañaron de verdad, a los que alentaron sin pedir nada a cambio y defendieron esta camiseta con amor puro. Cuando sientas que el partido se pone cuesta arriba, acordate del potrero, de cuando soñabas de pibe sin miedo a nada. ¡Salí a la cancha de la vida a gambetear cualquier obstáculo, que el 10 te está haciendo el aguante desde la tribuna más alta!`,
  },
  {
    id: "barrilete-cosmico",
    generar: ({ nombre, ciudad }) =>
      `¡Hola ${nombre}! ¡Qué pase magistral me tiraste desde ${ciudad} con esta carta! Gracias totales por escribirme con tanta pasión. Yo nunca me olvido de los que estuvieron conmigo de corazón, los hinchas de fierro que sintieron la celeste y blanca como bandera propia. ¡Levantá la cabeza y salí a buscar la gloria todos los días! No importa cuántas patadas te tire la vida: si tenés fe, corazón y potrero, siempre podés armar la jugada del siglo. ¡Te mando un abrazo campeón para vos y todo ${ciudad}!`,
  },
  {
    id: "potrero-de-oro",
    generar: ({ nombre, ciudad }) =>
      `¡${nombre} querido/a de ${ciudad}! ¡Llegó tu carta volando como un tiro libre al ángulo! Mil gracias por tu cariño y por acordarte del Pelusa. Mi mayor tesoro siempre fueron los que me acompañaron de corazón, esa hinchada fiel que estuvo ahí cuando todo temblaba y que hoy sigue cantando con el alma. ¡Seguí peleándola con alegría, ${nombre}! No dejes que nadie te robe la ilusión ni las ganas de soñar en grande. ¡Vamos Argentina todavía, y vamos vos en ${ciudad}!`,
  },
  {
    id: "bandera-albiceleste",
    generar: ({ nombre, ciudad }) =>
      `¡Mi estimado/a ${nombre} en ${ciudad}! ¡Qué carta hermosa me mandaste, loco/a lindo/a! Te la agradezco con toda el alma. Acá seguimos recordando con orgullo a todos los que me acompañaron de corazón, los que lloraron de emoción en el 86 y los que todavía llevan el fútbol como un abrazo entre hermanos. ¡Hoy te toca a vos salir a brillar! Poné el corazón en cada paso, defendé tus sueños como se defiende la copa y nunca te olvides de sonreírle a la vida. ¡Un beso enorme del 10!`,
  },
];

function seleccionarIndice(input: CartaInput): number {
  const semilla = `${input.nombre}:${input.ciudad}:${input.carta.length}:${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < semilla.length; i++) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }
  return hash % PLANTILLAS.length;
}

/**
 * Genera una respuesta motivacional y eufórica del Diego a partir de la carta del remitente.
 * Diseñada con una firma simple para reemplazarse fácilmente por una llamada a un modelo de IA en el futuro.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): RespuestaDiego {
  const indice = seleccionarIndice({ nombre, ciudad, carta });
  const plantilla = PLANTILLAS[indice];

  return {
    plantillaId: plantilla.id,
    matasellos: "PORTAL DEL 10 · ESTAFETA CELESTE '86",
    mensaje: plantilla.generar({ nombre, ciudad, carta }),
    firma: "Diego Armando Maradona — El 10",
  };
}
