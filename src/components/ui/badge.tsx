import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-3 py-1 font-mono text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#455CE9]/60 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#455CE9] text-[#F5F0E6] [a&]:hover:bg-[#354AD4]",
        secondary:
          "border-[#F5F0E6]/12 bg-[#121212] text-[#F5F0E6] [a&]:hover:border-[#F5F0E6]/30",
        destructive:
          "border-red-500/30 bg-red-500/15 text-red-300 [a&]:hover:bg-red-500/25",
        outline:
          "border-[#F5F0E6]/15 bg-transparent text-[#A3A098] [a&]:hover:border-[#F5F0E6]/35 [a&]:hover:text-[#F5F0E6]",
        ghost:
          "border-transparent bg-transparent text-[#A3A098] [a&]:hover:bg-[#171717] [a&]:hover:text-[#F5F0E6]",
        link: "border-transparent text-[#F5F0E6] underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
