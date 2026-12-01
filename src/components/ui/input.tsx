import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/** Shared by inputs, textareas and native selects. 16px text on phones: iOS zooms the page on anything smaller. */
export const field = "w-full min-w-0 rounded-xl border border-foreground/20 bg-background px-3.5 text-base transition-colors hover:border-foreground/40 md:text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(field, "h-11",
        className
      )}
      {...props}
    />
  )
}

export { Input }
