import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-1.5 py-0.5 text-[8px] font-bold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900",
        success: "bg-green-500 text-white",
        destructive: "bg-red-500 text-white",
        warning: "bg-orange-500 text-white"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

const Badge = ({ className, variant, ...props }) => {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
};

export { Badge, badgeVariants };
