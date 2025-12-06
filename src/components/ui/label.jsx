import * as React from "react";
import { cn } from "../../lib/utils";

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-[10px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
