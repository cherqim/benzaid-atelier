import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-container)]",
  secondary:
    "border border-[var(--color-outline-soft)] bg-white text-[var(--color-foreground)] hover:bg-[var(--color-surface-low)]",
  ghost: "bg-transparent text-[var(--color-foreground)] hover:bg-[var(--color-surface-low)]",
  danger: "bg-[var(--color-danger)] text-white hover:opacity-90",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
};

export function Button({ className, variant = "primary", icon, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-[4px] px-4 text-sm font-semibold transition-colors",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
