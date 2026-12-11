import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The design system adds two font sizes (tailwind.config.ts: `text-meta`, `text-ui`). tailwind-merge must know they
// are sizes; otherwise it reads them as text colours and drops a component's colour class (e.g. a button's
// `text-primary-foreground`), which breaks contrast.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["meta", "ui"] }] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
