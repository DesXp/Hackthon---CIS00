"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    color?: string;
  }
>;

interface ChartContextProps {
  config: ChartConfig;
}

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) {
    throw new Error("useChart debe usarse dentro de <ChartContainer />");
  }
  return ctx;
}

export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    config: ChartConfig;
    children: React.ComponentProps<
      typeof RechartsPrimitive.ResponsiveContainer
    >["children"];
  }
>(({ className, children, config, style, ...props }, ref) => {
  const cssVars = React.useMemo(() => {
    const vars: Record<string, string> = {};
    for (const [key, item] of Object.entries(config)) {
      if (item.color) {
        vars[`--color-${key}`] = item.color;
      }
    }
    return vars;
  }, [config]);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        style={{ ...cssVars, ...style }}
        className={cn(
          "flex w-full justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-[#475569] [&_.recharts-cartesian-grid_line]:stroke-[#E2E8F0] [&_.recharts-polar-grid_line]:stroke-[#E2E8F0]",
          className
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = "ChartContainer";

export const ChartTooltip = RechartsPrimitive.Tooltip;

interface TooltipPayloadItem {
  name?: string;
  dataKey?: string | number;
  value?: number | string;
  color?: string;
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  valuePrefix = "",
  valueSuffix = "",
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const { config } = useChart();
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-xs shadow-lg">
      {label && (
        <p className="mb-1.5 font-extrabold text-[#0B1B3A]">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const key = String(entry.dataKey ?? entry.name ?? idx);
          const itemConfig = config[key];
          const displayLabel = itemConfig?.label ?? entry.name ?? key;
          const val =
            typeof entry.value === "number"
              ? entry.value.toLocaleString("es-PE")
              : entry.value;
          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 font-medium text-[#475569]">
                <span
                  className="h-2.5 w-2.5 rounded-xs"
                  style={{ backgroundColor: entry.color ?? itemConfig?.color ?? "#0B1B3A" }}
                />
                {displayLabel}
              </span>
              <span className="font-extrabold tabular-nums text-[#0B1B3A]">
                {valuePrefix}
                {val}
                {valueSuffix}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
