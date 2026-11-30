import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold leading-snug",
  {
    variants: {
      variant: {
        neutral: "bg-[#F1F5F9] text-[#0F172A]",
        brand: "bg-[#EEF2F8] text-[#0B1B3A]",
        success: "bg-[#F0FDF4] text-[#15803D]",
        accent: "bg-[#FFF4EE] text-[#B83B0B]",
        solidBrand: "bg-[#0B1B3A] text-white",
        solidSuccess: "bg-[#16A34A] text-white",
        solidAccent: "bg-[#F25C1F] text-white",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
