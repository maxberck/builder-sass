import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { btnDark, btnLine, chip, chipInverse, Fill } from "@/components/landing/ui"
import { cn } from "cn"

const VARIANTS = {
  default: { default: btnDark, sm: cn(chipInverse, "min-h-9 px-2.5") },
  outline: { default: btnLine, sm: cn(chip, "min-h-9 px-2.5") },
}

/** The landing's buttons (`default` size) and chips (`sm`), as real buttons. */
function Button({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: Omit<ButtonPrimitive.Props, "className"> & { className?: string; variant?: "default" | "outline"; size?: "default" | "sm" }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(VARIANTS[variant][size], "shrink-0 disabled:pointer-events-none disabled:opacity-50", className)}
      {...props}
    >
      <Fill>{children}</Fill>
    </ButtonPrimitive>
  )
}

export { Button }
