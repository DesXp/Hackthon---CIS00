"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Hand, TrendingUp } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";

type CarouselFilter = "all" | "tecnica" | "universitaria" | "publica";

interface LandingCareerCarouselProps {
  items: CatalogExplorerItem[];
  onOpenExplorer: () => void;
}

export function LandingCareerCarousel({
  items,
  onOpenExplorer,
}: LandingCareerCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<CarouselFilter>("all");
  const [scrollPosition, setScrollPosition] = useState({ left: false, right: true });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      setScrollPosition({ left: track.scrollLeft > 4, right: track.scrollLeft < maxScroll - 4 });
    };
    update();
    track.addEventListener("scroll", update, { passive: true });
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(track);
    return () => {
      track.removeEventListener("scroll", update);
      resizeObserver.disconnect();
    };
  }, [filter, items.length]);

  const featured = useMemo(() => {
    const tecnicas = items.filter((i) => i.career.tipo === "Programa técnico");
    const universitarias = items.filter(
      (i) => i.career.tipo === "Carrera universitaria"
    );
    const picked: CatalogExplorerItem[] = [];
    const maxLen = Math.max(tecnicas.length, universitarias.length);
    for (let idx = 0; idx < maxLen && picked.length < 10; idx++) {
      if (tecnicas[idx]) picked.push(tecnicas[idx]);
      if (universitarias[idx] && picked.length < 10) picked.push(universitarias[idx]);
    }
    return picked;
  }, [items]);

  const visibleItems = useMemo(() => {
    if (filter === "all") return featured.slice(0, 6);
    if (filter === "tecnica")
      return items.filter((i) => i.career.tipo === "Programa técnico").slice(0, 6);
    if (filter === "universitaria")
      return items
        .filter((i) => i.career.tipo === "Carrera universitaria")
        .slice(0, 6);
    return items
      .filter((i) => i.career.pension_mensual_min_soles_ref === 0)
      .slice(0, 6);
  }, [featured, items, filter]);

  function scrollTrack(direction: -1 | 1) {
    trackRef.current?.scrollBy({ left: direction * 356, behavior: "smooth" });
  }

  return (
    <section
      id="catalogo"
      aria-label="Carreras reales en Perú con costos y sueldos referenciales"
      className="w-full scroll-mt-24 bg-gradient-to-b from-[#F8FAFC] via-white to-[#EEF2F8]/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="mb-3 inline-block rounded-full border border-[#F25C1F]/25 bg-[#FFF4EE] px-3.5 py-1 text-sm font-bold uppercase tracking-wider text-[#B83B0B]">
              Catálogo oficial Perú
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl lg:text-4xl">
              Carreras reales con costos y sueldos en soles
            </h2>
            <p className="mt-2 max-w-2xl text-base text-[#475569] sm:text-lg">
              Datos verificados de duración, mensualidades en Lima y regiones y
              sueldos iniciales referenciales (MINEDU / MTPE).
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-end">
            <button
              type="button"
              aria-label="Desplazar carreras a la izquierda"
              onClick={() => scrollTrack(-1)}
              disabled={!scrollPosition.left}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] shadow-sm transition-colors duration-150 hover:bg-[#F1F5F9] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Desplazar carreras a la derecha"
              onClick={() => scrollTrack(1)}
              disabled={!scrollPosition.right}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-[#0B1B3A] text-white shadow-md transition-colors duration-150 hover:bg-[#162C59] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filtrar carreras destacadas"
          className="no-scrollbar mb-8 flex items-center gap-2.5 overflow-x-auto pb-2"
        >
          {(
            [
              { id: "all", label: "Destacadas (6)" },
              { id: "tecnica", label: "Técnicas 3 años" },
              { id: "universitaria", label: "Universitarias 5–7 años" },
              { id: "publica", label: "Opción pública S/ 0" },
            ] as const
          ).map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(pill.id)}
                className={`min-h-11 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-all ${
                  active
                    ? "bg-[#0B1B3A] text-white shadow-sm"
                    : "border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F1F5F9]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div
          ref={trackRef}
          aria-label="Carreras destacadas"
          className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-1 pt-2 pb-6 scroll-smooth"
        >
          {visibleItems.map((item) => {
            const { career, diaReal } = item;
            const cost = getCareerCostInfo(
              career.pension_mensual_min_soles_ref,
              career.pension_mensual_max_soles_ref
            );
            const salary = getCareerSalaryRange(career.id);
            const market = getCareerMarketContext(career);
            const isTech = career.tipo === "Programa técnico";

            return (
              <article
                key={career.id}
                className="flex w-[308px] shrink-0 snap-start flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_-10px_rgba(11,27,58,0.14)] sm:w-[348px]"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-bold ${
                        isTech
                          ? "border border-[#16A34A]/25 bg-[#F0FDF4] text-[#15803D]"
                          : "border border-[#0B1B3A]/15 bg-[#EEF2F8] text-[#0B1B3A]"
                      }`}
                    >
                      {isTech ? "Técnica" : "Universitaria"} · {career.duracion_anios} años
                    </span>
                    <CareerAreaIcon
                      area={career.area}
                      className="h-10 w-10"
                    />
                  </div>

                  <h3 className="text-xl font-extrabold text-[#0B1B3A]">
                    {career.nombre}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#475569]">
                    {cost.chipText}
                  </p>
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-extrabold text-[#15803D]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{market.senialCorta2030}</span>
                  </div>

                  <div className="my-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#475569]">
                      Ingreso inicial referencial
                    </span>
                    <span className="mt-0.5 block text-xl font-extrabold tabular-nums text-[#0B1B3A]">
                      {salary.label}
                    </span>
                    <span className="block text-xs text-[#475569]">
                      Ref. MTPE / Mi Carrera Perú
                    </span>
                  </div>

                  <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-[#475569]">
                    {cleanUiCopy(diaReal || career.salidas_laborales.join(" · "))}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenExplorer}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 border-t border-[#E2E8F0] pt-3 text-sm font-bold text-[#0B1B3A] transition-colors hover:text-[#F25C1F]"
                >
                  <span>Ver detalle en el catálogo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 text-sm text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <Hand className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
            {visibleItems.length} carreras destacadas · desliza o usa las flechas
          </span>
          <button
            type="button"
            onClick={onOpenExplorer}
            className="cursor-pointer font-bold text-[#B83B0B] underline-offset-4 hover:underline"
          >
            Explorar las {items.length} carreras completas →
          </button>
        </div>
      </div>
    </section>
  );
}
