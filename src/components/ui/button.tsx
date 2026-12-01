"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-bold transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F] disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#C8400D] text-white border-b-4 border-[#8C2A06] hover:bg-[#A83308] active:translate-y-[2px] active:border-b-0",
        primary:
          "bg-[#C8400D] text-white border-b-4 border-[#8C2A06] hover:bg-[#A83308] active:translate-y-[2px] active:border-b-0",
        secondary:
          "bg-[#0B1B3A] text-white border-b-4 border-[#071228] hover:bg-[#162C59] active:translate-y-[2px] active:border-b-0",
        success:
          "bg-[#15803D] text-white border-b-4 border-[#166534] hover:bg-[#166534] active:translate-y-[2px] active:border-b-0",
        outline:
          "bg-white text-[#0F172A] border border-[#CBD5E1] border-b-4 border-b-[#94A3B8] hover:bg-[#F8FAFC] hover:border-[#0B1B3A] active:translate-y-[2px] active:border-b-2",
        outlineDark:
          "bg-transparent text-white border border-white/30 border-b-4 border-b-white/20 hover:bg-white/10 active:translate-y-[2px] active:border-b-2",
        ghost:
          "bg-transparent text-[#0F172A] hover:bg-[#F1F5F9]",
        link:
          "bg-transparent text-[#0B1B3A] underline-offset-4 hover:underline hover:text-[#F25C1F] p-0 min-h-0",
      },
      size: {
        default: "min-h-12 px-5 py-3 text-base",
        sm: "min-h-11 px-4 py-2 text-sm",
        lg: "min-h-14 px-7 py-3.5 text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
