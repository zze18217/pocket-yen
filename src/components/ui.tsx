"use client";
import { clsx } from "clsx";
import { createContext, useContext, useId } from "react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
const FieldLabelContext = createContext<string | undefined>(undefined);

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={clsx(
        "rounded-lg border border-line bg-paper/95 p-4 shadow-soft",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const variants = {
    primary: "border-yen bg-yen text-white shadow-soft hover:bg-[#b85f05]",
    secondary: "border-line bg-cream text-ink hover:bg-peach/50",
    ghost:
      "border-transparent bg-transparent text-muted hover:bg-peach/35 hover:text-ink",
    danger: "border-[#f0c9c9] bg-[#fff6f6] text-[#9d2525] hover:bg-[#ffecec]",
  };

  return (
    <button
      className={clsx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const labelId = useId();
  return (
    <div className="grid gap-1.5 text-xs font-medium text-muted">
      <span id={labelId}>{label}</span>
      <FieldLabelContext.Provider value={labelId}>
        {children}
      </FieldLabelContext.Provider>
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const labelledBy = useContext(FieldLabelContext);
  return (
    <input
      aria-labelledby={labelledBy}
      className="min-h-12 w-full rounded-md border border-line bg-cream px-3 text-base text-ink outline-none transition placeholder:text-[#b4a79b] focus:border-yen focus:ring-2 focus:ring-yen/20 md:text-sm"
      {...props}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  const labelledBy = useContext(FieldLabelContext);
  return (
    <select
      aria-labelledby={labelledBy}
      className="min-h-12 w-full rounded-md border border-line bg-cream px-3 text-base text-ink outline-none transition focus:border-yen focus:ring-2 focus:ring-yen/20 md:text-sm"
      {...props}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const labelledBy = useContext(FieldLabelContext);
  return (
    <textarea
      aria-labelledby={labelledBy}
      className="min-h-24 w-full resize-none rounded-md border border-line bg-cream px-3 py-3 text-base text-ink outline-none transition placeholder:text-[#b4a79b] focus:border-yen focus:ring-2 focus:ring-yen/20 md:text-sm"
      {...props}
    />
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-cream/70 px-4 py-8 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
    </div>
  );
}
