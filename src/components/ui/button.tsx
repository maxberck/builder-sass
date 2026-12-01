import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { pillOutline, pillPrimary } from "@/components/ui/pills"
import { cn } from "cn"

const VARIANTS = { default: pillPrimary, outline: pillOutline }
const SIZES = { default: "h-11 px-5 sm:px-5 text-sm", sm: "h-9" }

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<ButtonPrimitive.Props, "className"> & { className?: string; variant?: "default" | "outline"; size?: "default" | "sm" }) {
  return <ButtonPrimitive data-slot="button" className={cn(VARIANTS[variant], SIZES[size], className)} {...props} />
}

export { Button }
