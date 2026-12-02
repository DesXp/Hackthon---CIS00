"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Download,
  HelpCircle,
  Home,
  KeyRound,
  LayoutGrid,
  ListChecks,
  Menu,
  Trash2,
  Upload,
  Users,
  Waypoints,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SessionManagementPanel } from "@/components/SessionManagementPanel";

export type ViewMode = "landing" | "catalog" | "focus" | "results";
export type LandingSectionId =
  | "inicio"
  | "como-funciona"
  | "para-familias"
  | "evidencia"
  | "preguntas-frecuentes";

interface SiteNavbarProps {
  viewMode: ViewMode;
  activeSection: Exclude<LandingSectionId, "preguntas-frecuentes">;
  totalCareers: number;
  hasResult: boolean;
  compact?: boolean;
  onNavigate: (mode: ViewMode) => void;
  onJumpToSection: (sectionId: LandingSectionId) => void;
  onOpenRecoverCode: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

const LANDING_NAV_ITEMS: ReadonlyArray<{
  id: Exclude<LandingSectionId, "preguntas-frecuentes">;
  label: string;
  Icon: typeof Home;
}> = [
  { id: "inicio", label: "Inicio", Icon: Home },
  { id: "como-funciona", label: "Cómo funciona", Icon: Waypoints },
  { id: "para-familias", label: "Modo Familia", Icon: Users },
  { id: "evidencia", label: "Estudios y FAQ", Icon: BookOpen },
];

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type DesktopNavKey =
  | Exclude<LandingSectionId, "preguntas-frecuentes">
  | "catalog"
  | "results";

interface SlidingIndicatorState {
  left: number;
  width: number;
  visible: boolean;
  ready: boolean;
  animate: boolean;
}

const MOBILE_ACTION_BASE =
  "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]";

function desktopNavItemClass(
  active: boolean,
  tone: "navy" | "green" = "navy",
  compact = false,
  useFallbackPill = true
) {
  const base = `relative z-10 inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg font-bold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F] ${
    compact ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-1.5 text-sm"
  }`;

  if (tone === "green") {
    const fallbackUnderline = useFallbackPill
      ? " after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#16A34A]"
      : "";
    return active
      ? `${base} text-[#15803D]${fallbackUnderline}`
      : `${base} text-[#15803D] hover:bg-[#DCFCE7]/85 hover:text-[#166534]`;
  }

  const fallbackUnderline = useFallbackPill
    ? " after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#F25C1F]"
    : "";
  return active
    ? `${base} text-[#0B1B3A]${fallbackUnderline}`
    : `${base} text-[#475569] hover:bg-white/90 hover:text-[#0B1B3A]`;
}

function mobileNavItemClass(active: boolean, tone: "navy" | "green" = "navy") {
  const base =
    "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]";
  if (tone === "green") {
    return active
      ? `${base} bg-[#15803D] font-bold text-white shadow-[0_2px_8px_-2px_rgba(21,128,61,0.35)]`
      : `${base} bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]`;
  }
  return active
    ? `${base} bg-[#0B1B3A] font-bold text-white shadow-[0_2px_8px_-2px_rgba(11,27,58,0.28)]`
    : `${base} text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0B1B3A]`;
}

export function SiteNavbar({
  viewMode,
  activeSection,
  totalCareers,
  hasResult,
  compact = false,
  onNavigate,
  onJumpToSection,
  onOpenRecoverCode,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SiteNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const desktopNavVisibility = compact
    ? "@min-[76rem]:flex"
    : "@min-[74rem]:flex";
  const mobileMenuVisibility = compact
    ? "@min-[76rem]:hidden"
    : "@min-[74rem]:hidden";
  const desktopNavRef = useRef<HTMLDivElement>(null);
  const desktopItemRefs = useRef<
    Partial<Record<DesktopNavKey, HTMLButtonElement | null>>
  >({});
  const [indicator, setIndicator] = useState<SlidingIndicatorState>({
    left: 0,
    width: 0,
    visible: false,
    ready: false,
    animate: false,
  });

  const activeDesktopKey: DesktopNavKey | null =
    viewMode === "landing"
      ? activeSection
      : viewMode === "catalog"
        ? "catalog"
        : viewMode === "results" && hasResult
          ? "results"
          : null;

  const syncIndicator = useCallback(
    (allowAnimate: boolean) => {
      if (!activeDesktopKey) {
        setIndicator((prev) =>
          prev.visible ? { ...prev, visible: false, animate: false } : prev
        );
        return;
      }

      const activeEl = desktopItemRefs.current[activeDesktopKey];
      if (!activeEl || activeEl.offsetWidth === 0) {
        return;
      }

      const nextLeft = activeEl.offsetLeft;
      const nextWidth = activeEl.offsetWidth;

      setIndicator((prev) => {
        if (
          prev.ready &&
          prev.visible &&
          prev.left === nextLeft &&
          prev.width === nextWidth
        ) {
          return prev;
        }
        return {
          left: nextLeft,
          width: nextWidth,
          visible: true,
          ready: true,
          animate: allowAnimate && prev.ready && prev.visible,
        };
      });
    },
    [activeDesktopKey, compact]
  );

  useIsomorphicLayoutEffect(() => {
    syncIndicator(true);
  }, [syncIndicator, hasResult, totalCareers]);

  useEffect(() => {
    const container = desktopNavRef.current;
    if (!container) return;

    const handleMeasure = () => syncIndicator(false);
    window.addEventListener("resize", handleMeasure, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleMeasure);
      observer.observe(container);
    }

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) syncIndicator(false);
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleMeasure);
      observer?.disconnect();
    };
  }, [syncIndicator]);

  function handleMobileNav(mode: ViewMode) {
    setMobileMenuOpen(false);
    onNavigate(mode);
  }

  function handleMobileSection(sectionId: LandingSectionId) {
    setMobileMenuOpen(false);
    onJumpToSection(sectionId);
  }

  return (
    <motion.header
      initial={{ opacity: 0.94, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.2,
        ease: [0.19, 1, 0.22, 1],
      }}
      className="no-print @container sticky top-0 z-30 border-b border-[#D9E1EC] bg-white shadow-[0_5px_18px_-18px_rgba(11,27,58,0.65)]"
    >
      <nav
        aria-label="Navegación principal"
        className={`mx-auto flex min-w-0 max-w-[1440px] items-center justify-between py-3 ${
          compact
            ? "gap-1 px-3 sm:gap-2 lg:px-5"
            : "gap-1 px-3 min-[360px]:gap-3 min-[360px]:px-4 sm:px-6 lg:px-10"
        }`}
      >
        {/* Marca */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onJumpToSection("inicio")}
            className="group flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl text-left transition-transform duration-150 ease-out active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#F25C1F]/35 bg-[#0B1B3A] text-[#F25C1F] shadow-sm ring-2 ring-[#0B1B3A]/10 transition-transform duration-200 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[1.375rem] font-black tracking-[-0.06em] text-[#0B1B3A]">
              Rumbo
            </span>
          </button>
          {!compact && (
            <span className="hidden border-l-2 border-[#16A34A] pl-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-[#15803D] sm:inline-block">
              Perú
            </span>
          )}
        </div>

        {/* Enlaces editoriales con indicador activo deslizante */}
        <div
          ref={desktopNavRef}
          className={`relative hidden shrink-0 items-center border-l border-[#E2E8F0] pl-3 ${desktopNavVisibility} ${
            compact ? "gap-0" : "gap-0.5"
          }`}
        >
          {/* Línea activa compartida */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-0 z-0 h-[3px] rounded-full motion-reduce:transition-none ${
              activeDesktopKey === "results"
                ? "bg-[#16A34A]"
                : "bg-[#F25C1F]"
            } ${
              indicator.animate
                ? "transition-[transform,width,opacity,background-color] duration-150 ease-[cubic-bezier(0.19,1,0.22,1)]"
                : "transition-[opacity,background-color] duration-150 ease-out"
            } ${indicator.visible && indicator.ready ? "opacity-100" : "opacity-0"}`}
            style={{
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              width: `${indicator.width}px`,
            }}
          />

          {LANDING_NAV_ITEMS.map(({ id, label }) => {
            const isActive = viewMode === "landing" && activeSection === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  desktopItemRefs.current[id] = el;
                }}
                type="button"
                aria-current={isActive ? "location" : undefined}
                onClick={() => onJumpToSection(id)}
                className={desktopNavItemClass(
                  isActive,
                  "navy",
                  compact,
                  !indicator.ready
                )}
              >
                <span>{label}</span>
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className={`relative z-10 h-4 w-px bg-[#CBD5E1] ${compact ? "mx-1" : "mx-1.5"}`}
          />

          <button
            ref={(el) => {
              desktopItemRefs.current.catalog = el;
            }}
            type="button"
            aria-current={viewMode === "catalog" ? "page" : undefined}
            onClick={() => onNavigate("catalog")}
            className={desktopNavItemClass(
              viewMode === "catalog",
              "navy",
              compact,
              !indicator.ready
            )}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Catálogo ({totalCareers})</span>
          </button>

          {hasResult && (
            <button
              ref={(el) => {
                desktopItemRefs.current.results = el;
              }}
              type="button"
              aria-current={viewMode === "results" ? "page" : undefined}
              onClick={() => onNavigate("results")}
              className={desktopNavItemClass(
                viewMode === "results",
                "green",
                compact,
                !indicator.ready
              )}
            >
              <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mis resultados</span>
            </button>
          )}
        </div>

        {/* Acción principal consistente + menú compacto */}
        <div className="relative flex shrink-0 items-center gap-2">
          <Button
            variant={viewMode === "focus" ? "secondary" : "primary"}
            size="sm"
            aria-current={viewMode === "focus" ? "page" : undefined}
            onClick={() => onNavigate("focus")}
            className={
              viewMode === "focus"
                ? "border-b-[3px] border-[#071228] ring-2 ring-[#F25C1F]/40 ring-offset-2"
                : "group border-b-[3px] border-[#B83B0B] shadow-[0_8px_18px_-16px_rgba(242,92,31,0.8)]"
            }
          >
            {viewMode === "focus" ? (
              <>
                <Compass className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                <span className="hidden sm:inline">Test en curso</span>
                <span className="sm:hidden">En curso</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Empezar (4–5 min)</span>
                <span className="sm:hidden">Empezar</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </>
            )}
          </Button>

          <div className={`hidden shrink-0 ${desktopNavVisibility}`}>
            <SessionManagementPanel
              hasResult={hasResult}
              totalCareers={totalCareers}
              onOpenCatalog={() => onNavigate("catalog")}
              onOpenRecoverCode={onOpenRecoverCode}
              onExportJson={onExportJson}
              onTriggerImport={onTriggerImport}
              onClearSession={onClearSession}
            />
          </div>

          {/* Menú móvil/tablet Sheet de shadcn/ui (< 1024px) */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Abrir menú de navegación"
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#0B1B3A]/20 bg-[#F8FAFC] text-[#0B1B3A] transition-[background-color,border-color,transform] duration-150 ease-out hover:border-[#0B1B3A] hover:bg-white active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F] ${mobileMenuVisibility}`}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto">
              <SheetTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1B3A] text-[#F25C1F]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Rumbo Perú</span>
              </SheetTitle>

              <div className="mt-6 flex flex-col gap-4">
                {/* Grupo 1: Secciones de portada */}
                <div className="space-y-1">
                  <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Secciones
                  </p>
                  {LANDING_NAV_ITEMS.map(({ id, label, Icon }) => {
                    const isActive = viewMode === "landing" && activeSection === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => handleMobileSection(id)}
                        className={mobileNavItemClass(isActive)}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 ${
                              isActive ? "text-[#FDBA74]" : "text-[#475569]"
                            }`}
                            aria-hidden="true"
                          />
                          <span>{label}</span>
                        </span>
                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-[#F25C1F]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleMobileSection("preguntas-frecuentes")}
                    className={mobileNavItemClass(false)}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <HelpCircle className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <span>Preguntas frecuentes</span>
                    </span>
                  </button>
                </div>

                {/* Grupo 2: Herramientas interactivas */}
                <div className="space-y-1 border-t border-[#E2E8F0] pt-3">
                  <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Herramientas
                  </p>
                  <button
                    type="button"
                    aria-current={viewMode === "catalog" ? "page" : undefined}
                    onClick={() => handleMobileNav("catalog")}
                    className={mobileNavItemClass(viewMode === "catalog")}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <LayoutGrid
                        className={`h-4 w-4 ${
                          viewMode === "catalog" ? "text-[#FDBA74]" : "text-[#0B1B3A]"
                        }`}
                        aria-hidden="true"
                      />
                      <span>Catálogo ({totalCareers} carreras)</span>
                    </span>
                    {viewMode === "catalog" && (
                      <span className="h-2 w-2 rounded-full bg-[#F25C1F]" aria-hidden="true" />
                    )}
                  </button>

                  {hasResult && (
                    <button
                      type="button"
                      aria-current={viewMode === "results" ? "page" : undefined}
                      onClick={() => handleMobileNav("results")}
                      className={mobileNavItemClass(viewMode === "results", "green")}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <ListChecks
                          className={`h-4 w-4 ${
                            viewMode === "results" ? "text-[#86EFAC]" : "text-[#16A34A]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>Mis resultados</span>
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-current={viewMode === "focus" ? "page" : undefined}
                    onClick={() => handleMobileNav("focus")}
                    className={mobileNavItemClass(viewMode === "focus")}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Compass className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                      <span>
                        {viewMode === "focus" ? "Test en curso" : "Empezar exploración (4–5 min)"}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                  </button>
                </div>

                {/* Grupo 3: Sesión y privacidad */}
                <div className="space-y-1 border-t border-[#E2E8F0] pt-3">
                  <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Mi sesión y privacidad
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenRecoverCode();
                    }}
                    className={`${MOBILE_ACTION_BASE} text-[#0F172A] hover:bg-[#F8FAFC]`}
                  >
                    <KeyRound className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    <span>Recuperar con código</span>
                  </button>
                  {hasResult && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onExportJson();
                      }}
                      className={`${MOBILE_ACTION_BASE} text-[#0F172A] hover:bg-[#F8FAFC]`}
                    >
                      <Download className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                      <span>Exportar avance (.json)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onTriggerImport();
                    }}
                    className={`${MOBILE_ACTION_BASE} text-[#0F172A] hover:bg-[#F8FAFC]`}
                  >
                    <Upload className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                    <span>Importar avance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onClearSession();
                    }}
                    className={`${MOBILE_ACTION_BASE} text-[#B83B0B] hover:bg-[#FFF4EE]`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Borrar sesión</span>
                  </button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </motion.header>
  );
}
