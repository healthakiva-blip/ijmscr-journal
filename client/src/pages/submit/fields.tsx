import { useId, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { FileText, Upload, X } from "lucide-react";
import type { FileSlot } from "./model";

export function Field({ label, required, help, children, htmlFor }: { label: string; required?: boolean; help?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive" aria-hidden="true"> *</span>}
        {required && <span className="sr-only"> (required)</span>}
      </Label>
      {children}
      {help && <p className="text-xs text-muted-foreground leading-relaxed">{help}</p>}
    </div>
  );
}

/** Radio choices shown as large tappable cards */
export function Choice<T extends string>({ name, value, onChange, options, columns = 2, legend }: {
  name: string; value: T | ""; onChange: (v: T) => void; legend: string; columns?: 1 | 2 | 3;
  options: Array<{ value: T; label: string; hint?: string }>;
}) {
  const cols = columns === 3 ? "sm:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "";
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium mb-1.5">{legend}<span className="text-destructive" aria-hidden="true"> *</span></legend>
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o) => (
          <label key={o.value}
            className={`flex gap-3 items-start rounded-lg border p-3 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${value === o.value ? "border-primary bg-muted/60" : "hover:border-foreground/40"}`}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="mt-1 accent-[hsl(var(--primary))]" />
            <span>
              <span className="block text-sm font-medium">{o.label}</span>
              {o.hint && <span className="block text-xs text-muted-foreground mt-0.5">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const YES_NO = [{ value: "yes" as const, label: "Yes" }, { value: "no" as const, label: "No" }];

const MB = 1024 * 1024;

export function FileInput({ slot, files, onChange }: { slot: FileSlot; files: File[]; onChange: (f: File[]) => void }) {
  const id = useId();
  const add = (list: FileList | null) => {
    if (!list) return;
    const picked = Array.from(list).filter((f) => f.size <= 10 * MB);
    onChange(slot.multiple ? [...files, ...picked] : picked.slice(0, 1));
  };
  return (
    <div className={`rounded-lg border p-4 ${slot.required && !files.length ? "border-dashed" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">
            {slot.label}
            {slot.required ? <span className="text-destructive" aria-hidden="true"> *</span> : <span className="text-muted-foreground font-normal"> (optional)</span>}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-prose">{slot.help}</p>
        </div>
        <label htmlFor={id} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm cursor-pointer hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <Upload className="h-4 w-4" aria-hidden="true" /> {files.length && !slot.multiple ? "Replace" : "Choose file"}
          <input id={id} type="file" className="sr-only" accept={slot.accept === "*" ? undefined : slot.accept} multiple={slot.multiple}
            aria-label={`${slot.label}${slot.required ? " (required)" : ""}`} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      </div>
      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <span className="truncate">{f.name}</span>
              <span className="text-xs text-muted-foreground shrink-0">{(f.size / MB).toFixed(1)} MB</span>
              <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="ml-auto p-1 rounded hover:bg-muted" aria-label={`Remove ${f.name}`}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">{files.length ? `${files.length} file(s) attached for ${slot.label}` : ""}</p>
    </div>
  );
}

export function Note({ tone = "info", children }: { tone?: "info" | "warn"; children: ReactNode }) {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm leading-relaxed ${tone === "warn" ? "border-amber-300 bg-amber-50 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100 dark:border-amber-800" : "bg-muted/50"}`}>
      {children}
    </div>
  );
}
