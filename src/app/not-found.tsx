import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 text-center">
      <div className="max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-xs">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1B3A] text-white">
          <Compass className="h-6 w-6 text-[#34D399]" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0F172A]">
          Página no encontrada
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          El enlace que buscaste no existe en Rumbo Vocacional IA. Vuelve al inicio para explorar las 40 carreras oficiales o iniciar tu recorrido guiado.
        </p>
        <Link
          href="/"
          className="btn-tactile-coral mt-6 inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
