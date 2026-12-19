"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import type { RespuestaDiego } from "@/lib/diego";
import type { CartaReciente } from "@/lib/firestore";

type CartaRecienteItem = CartaReciente & { carta?: string };

const MAX_CARACTERES = 500;

const SUGERENCIAS_RAPIDAS = [
  "Gracias Diego por el Mundial 86 y por hacernos tan felices en la cancha.",
  "Hoy me toca jugar un partido difícil en la vida, mandame fuerzas como en el Azteca.",
  "Te escribo desde el potrero de mi barrio, nunca olvidamos tu magia con la 10.",
  "Cada vez que suena la hinchada siento que seguís gambeteando con nosotros.",
];

type TabBuzon = "postal" | "recientes";

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<{
    nombre: string;
    ciudad: string;
    carta: string;
    respuesta: RespuestaDiego;
    createdAt?: string;
  } | null>(null);

  const [cartasRecientes, setCartasRecientes] = useState<CartaRecienteItem[]>([]);

  async function cargarRecientes() {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRecienteItem[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial; se reintenta al enviar
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    let activo = true;

    async function inicializarRecientes() {
      try {
        const res = await fetch("/api/cartas", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaRecienteItem[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial; se reintenta al enviar
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    void inicializarRecientes();

    return () => {
      activo = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Completá tu nombre, tu ciudad y tu carta para que los cebollitas puedan entregarla."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setError(`La carta no puede superar los ${MAX_CARACTERES} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        carta?: CartaRecienteItem;
        respuesta?: RespuestaDiego;
      };

      if (!res.ok || !data.respuesta) {
        setError(data.error ?? "No se pudo entregar la carta. Intentá de nuevo.");
        return;
      }

      setPostalActual({
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: data.respuesta,
        createdAt: data.carta?.createdAt,
      });

      if (data.carta) {
        setCartasRecientes((prev) => [data.carta!, ...prev].slice(0, 20));
      } else {
        await cargarRecientes();
      }

      setCarta("");
    } catch {
      setError("Hubo un problema de conexión con el Portal del 10.");
    } finally {
      setEnviando(false);
    }
  }

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta(texto.slice(0, MAX_CARACTERES));
  }

  const caracteresRestantes = MAX_CARACTERES - carta.length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Franja superior albiceleste '86 */}
      <div className="h-2.5 w-full bg-gradient-to-r from-[#4FA3D9] via-[#FFFDF7] to-[#4FA3D9] border-b border-[#D4A017]/50" />

      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b-2 border-[#0F233D]/15 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0F233D] text-[#FBF5E6] px-3 py-1 text-xs font-semibold tracking-wider uppercase mb-2.5">
              <span className="text-[#F5C542]" aria-hidden="true">
                ★★
              </span>
              <span>Estafeta Argentina · México &apos;86</span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0F233D]">
              La Correspondencia al 10
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#233B59] max-w-2xl">
              Escribile unas líneas al Diego desde cualquier rincón del mundo y
              recibí su postal desde el Portal del 10.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto rounded-xl border border-[#D4A017]/60 bg-[#FFFDF7] px-3 py-2 shadow-xs">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-xs font-bold uppercase tracking-wide text-[#0F233D]">
                Correo Celeste
              </p>
              <p className="text-xs text-[#435B78]">El 10 · Servicio del Potrero</p>
            </div>
            <div className="rounded-lg border-2 border-[#0F233D] bg-white p-1 shadow-inner shrink-0">
              <Image
                src="/diego-pixel.png"
                alt="Caricatura pixelada de Diego Maradona con la camiseta argentina del 86"
                width={64}
                height={52}
                unoptimized
                style={{ imageRendering: "pixelated" }}
                className="w-14 h-11 sm:w-16 sm:h-13 object-contain"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* PANEL IZQUIERDO: Formulario */}
          <section
            aria-label="Escribir carta al Diego"
            className="lg:col-span-5 rounded-2xl border-2 border-[#0F233D]/15 bg-[#FFFDF7] p-5 sm:p-6 shadow-md"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#0F233D]">
                Escribí tu carta
              </h2>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2A82B8] bg-[#4FA3D9]/15 px-2.5 py-1 rounded-md">
                Vía Aérea
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-sm font-semibold text-[#0F233D] mb-1.5"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Martín, Lucía..."
                  className="w-full rounded-xl border border-[#0F233D]/25 bg-white px-3.5 py-2.5 text-base text-[#0F233D] placeholder:text-[#6B7F99] focus:border-[#2A82B8] focus:outline-none focus:ring-2 focus:ring-[#4FA3D9]/40"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="block text-sm font-semibold text-[#0F233D] mb-1.5"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej: Villa Fiorito, Rosario, Nápoles..."
                  className="w-full rounded-xl border border-[#0F233D]/25 bg-white px-3.5 py-2.5 text-base text-[#0F233D] placeholder:text-[#6B7F99] focus:border-[#2A82B8] focus:outline-none focus:ring-2 focus:ring-[#4FA3D9]/40"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#0F233D]"
                  >
                    Tu carta para el Diego
                  </label>
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      caracteresRestantes < 40
                        ? "text-[#B45309] font-semibold"
                        : "text-[#435B78]"
                    }`}
                  >
                    {carta.length} / {MAX_CARACTERES}
                  </span>
                </div>

                <textarea
                  id="carta"
                  name="carta"
                  required
                  rows={5}
                  maxLength={MAX_CARACTERES}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Contale al 10 lo que llevás en el corazón..."
                  className="w-full resize-y rounded-xl border border-[#0F233D]/25 bg-white px-3.5 py-2.5 text-base leading-relaxed text-[#0F233D] placeholder:text-[#6B7F99] focus:border-[#2A82B8] focus:outline-none focus:ring-2 focus:ring-[#4FA3D9]/40"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#435B78] mb-2">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="text-left text-xs font-medium rounded-full border border-[#4FA3D9]/50 bg-[#F4FAFE] hover:bg-[#E1F2FC] active:bg-[#CFE9FA] text-[#0F233D] px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      {sugerencia.length > 44
                        ? `${sugerencia.slice(0, 44)}…`
                        : sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl bg-[#0F233D] hover:bg-[#19355B] disabled:bg-[#5E738F] text-[#FFFDF7] font-semibold text-base px-5 py-3.5 shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {enviando ? (
                  <span>Enviando al Portal...</span>
                ) : (
                  <>
                    <span>Enviar carta al Portal del 10</span>
                    <span aria-hidden="true">⚽</span>
                  </>
                )}
              </button>
            </form>
          </section>

          {/* PANEL DERECHO: Buzón Postal Argentino */}
          <section
            aria-label="Buzón postal argentino"
            className="lg:col-span-7 rounded-2xl border-2 border-[#0F233D]/20 bg-[#F5ECD4] shadow-md overflow-hidden"
          >
            {/* Cabecera del buzón con pestañas */}
            <div className="bg-[#0F233D] px-4 sm:px-6 pt-4 pb-0 text-[#FFFDF7]">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D4A017] text-[#0F233D] font-bold text-sm">
                    ✉
                  </span>
                  <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold">
                    Buzón Postal Argentino
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#9FCBEC]">
                  República del Potrero
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="flex gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl transition-colors cursor-pointer ${
                    tabActiva === "postal"
                      ? "bg-[#FFFDF7] text-[#0F233D]"
                      : "text-[#CFE6F7] hover:text-white hover:bg-white/10"
                  }`}
                >
                  Postal del Diego
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 ${
                    tabActiva === "recientes"
                      ? "bg-[#FFFDF7] text-[#0F233D]"
                      : "text-[#CFE6F7] hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span>Cartas recientes</span>
                  {cartasRecientes.length > 0 && (
                    <span className="inline-flex items-center justify-center rounded-full bg-[#4FA3D9] text-white text-xs font-bold px-2 py-0.5 tabular-nums">
                      {cartasRecientes.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Contenido del buzón */}
            <div className="p-4 sm:p-6 bg-[#FFFDF7] min-h-[420px]">
              {tabActiva === "postal" ? (
                enviando ? (
                  <div className="h-[360px] flex flex-col items-center justify-center text-center px-4">
                    <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#4FA3D9]/30 border-t-[#0F233D] animate-spin" />
                    <p className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#0F233D]">
                      Tu carta está llegando al más allá, donde reside el Diego
                    </p>
                    <p className="mt-2 text-sm text-[#435B78] max-w-sm">
                      Cruzando el potrero hasta el cielo celeste y blanco del
                      86.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postcard-paper rounded-xl border-2 border-[#0F233D]/20 shadow-sm overflow-hidden">
                    <div className="airmail-stripe h-3 w-full" />

                    <div className="p-5 sm:p-7">
                      {/* Encabezado de la postal: Matasellos + Estampilla */}
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#0F233D]/25 pb-4 mb-5">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-[#2A82B8]">
                            {postalActual.respuesta.matasellos}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#0F233D]">
                            Para:{" "}
                            <span className="font-bold">
                              {postalActual.nombre}
                            </span>{" "}
                            · {postalActual.ciudad}
                          </p>
                        </div>

                        {/* Estampilla '86 */}
                        <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-[#D4A017] bg-[#FBF5E6] px-3 py-2 text-center shrink-0">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0F233D]">
                            ARGENTINA
                          </span>
                          <span className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#2A82B8] leading-none my-0.5">
                            10
                          </span>
                          <span className="text-[10px] font-bold text-[#9A6F08]">
                            MUNDIAL &apos;86
                          </span>
                        </div>
                      </div>

                      {/* Cuerpo de la respuesta del Diego */}
                      <div className="space-y-4">
                        <p className="text-base sm:text-lg leading-relaxed text-[#0F233D]">
                          {postalActual.respuesta.mensaje}
                        </p>

                        <div className="pt-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-t border-[#0F233D]/10">
                          <p className="text-xs text-[#435B78] italic line-clamp-2 max-w-md">
                            Tu carta: &ldquo;{postalActual.carta}&rdquo;
                          </p>
                          <Image
                            src="/diego-firma.png"
                            alt={postalActual.respuesta.firma}
                            width={160}
                            height={124}
                            unoptimized
                            className="h-20 sm:h-24 w-auto object-contain self-end shrink-0"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="airmail-stripe h-3 w-full" />
                  </article>
                ) : (
                  <div className="h-[360px] flex flex-col items-center justify-center text-center px-4 border-2 border-dashed border-[#0F233D]/15 rounded-xl bg-[#FBF5E6]/60">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#4FA3D9]/20 text-2xl">
                      🇦🇷
                    </div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#0F233D]">
                      El buzón espera tu carta
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-[#435B78] max-w-md">
                      Completá el formulario de la izquierda o elegí una
                      sugerencia rápida para recibir la postal del 10.
                    </p>
                  </div>
                )
              ) : (
                /* Pestaña: Cartas recientes */
                <div className="space-y-4">
                  {cargandoRecientes ? (
                    <p className="text-sm text-[#435B78] py-8 text-center">
                      Abriendo el buzón de cartas recientes...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="py-14 text-center border-2 border-dashed border-[#0F233D]/15 rounded-xl bg-[#FBF5E6]/50 px-4">
                      <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[#0F233D]">
                        Todavía no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-[#435B78]">
                        Sé el primero en mandarle un saludo al Diego.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3.5 max-h-[520px] overflow-y-auto pr-1">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#0F233D]/15 bg-[#FBF5E6]/70 p-4 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0F233D] text-[#F5C542] text-xs font-bold">
                                10
                              </span>
                              <span className="font-bold text-sm text-[#0F233D]">
                                {item.nombre}
                              </span>
                              <span className="text-xs font-medium text-[#2A82B8] bg-[#4FA3D9]/15 px-2 py-0.5 rounded-full">
                                {item.ciudad}
                              </span>
                            </div>
                            <time
                              dateTime={item.createdAt}
                              className="text-xs text-[#435B78]"
                            >
                              {new Date(item.createdAt).toLocaleTimeString(
                                "es-AR",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </time>
                          </div>

                          {item.carta && (
                            <p className="text-sm text-[#1E3552] leading-relaxed mb-2.5">
                              &ldquo;{item.carta}&rdquo;
                            </p>
                          )}

                          <div className="rounded-lg bg-white/90 border border-[#D4A017]/30 p-3 text-xs sm:text-sm text-[#0F233D] space-y-2">
                            <div>
                              <span className="font-bold text-[#2A82B8]">
                                Respuesta del 10:{" "}
                              </span>
                              <span>{item.respuesta.mensaje}</span>
                            </div>
                            <div className="flex justify-end">
                              <Image
                                src="/diego-firma.png"
                                alt={item.respuesta.firma}
                                width={120}
                                height={93}
                                unoptimized
                                className="h-12 w-auto object-contain"
                              />
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 text-center text-xs text-[#435B78] border-t border-[#0F233D]/10 mt-4">
        La Correspondencia al 10 · Homenaje al eterno capitán del &apos;86
      </footer>
    </div>
  );
}
