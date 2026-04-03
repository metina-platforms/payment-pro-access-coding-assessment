import React, { type ButtonHTMLAttributes, type ReactNode } from "react";
import type { ButtonSize, ButtonVariant } from "../types";

interface ButtonStyleOptions {
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    children: ReactNode;
}

const baseButtonClassName =
    "inline-flex touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coal-orange/45 focus-visible:ring-offset-2 focus-visible:ring-offset-coal-bg active:translate-y-px disabled:pointer-events-none disabled:opacity-60";

const variantStyles: Record<ButtonVariant, string> = {
    primary:
        "border border-coal-ink bg-coal-ink text-white shadow-[0_18px_34px_-24px_rgba(23,19,31,0.9)] hover:-translate-y-px hover:bg-coal-ink-soft",
    secondary:
        "border border-coal-gray-200 bg-white/85 text-coal-ink shadow-[0_16px_28px_-26px_rgba(23,19,31,0.45)] hover:-translate-y-px hover:border-coal-gray-300 hover:bg-white",
    ghost:
        "border border-transparent bg-transparent text-coal-muted hover:border-coal-gray-200 hover:bg-white/70 hover:text-coal-ink",
    danger:
        "border border-red-600 bg-red-600 text-white shadow-[0_16px_28px_-24px_rgba(220,38,38,0.6)] hover:-translate-y-px hover:bg-red-700",
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: "h-10 px-4 text-xs",
    md: "h-11 px-5 text-sm",
    lg: "h-12 px-6 text-sm",
};

export function buttonClassName({
    variant = "primary",
    size = "md",
    className = "",
}: ButtonStyleOptions = {}) {
    return [
        baseButtonClassName,
        variantStyles[variant],
        sizeStyles[size],
        className,
    ].join(" ");
}

export function Button({
    variant = "primary",
    size = "md",
    loading = false,
    disabled,
    children,
    className = "",
    type,
    ...rest
}: ButtonProps) {
    return (
        <button
            type={type ?? "button"}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={buttonClassName({ variant, size, className })}
            {...rest}
        >
            {loading && <Spinner size={16} className="text-current" />}
            <span className="inline-flex items-center gap-2">{children}</span>
        </button>
    );
}

interface BadgeProps {
    children: ReactNode;
    variant?: "pro" | "free" | "admin" | "success" | "failed" | "pending" | "neutral";
}

const badgeVariants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    pro: "border border-coal-ink bg-coal-ink text-white",
    free: "border border-coal-gray-200 bg-coal-gray-100 text-coal-muted",
    admin: "border border-coal-orange/30 bg-coal-orange/12 text-coal-orange-strong",
    success: "border border-emerald-200 bg-emerald-50 text-emerald-700",
    failed: "border border-red-200 bg-red-50 text-red-600",
    pending: "border border-amber-200 bg-amber-50 text-amber-700",
    neutral: "border border-coal-gray-200 bg-coal-gray-100 text-coal-muted",
};

export function Badge({ children, variant = "neutral" }: BadgeProps) {
    return (
        <span
            className={[
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]",
                badgeVariants[variant],
            ].join(" ")}
        >
            {children}
        </span>
    );
}

interface CardProps {
    children: ReactNode;
    className?: string;
    glow?: boolean;
}

export function Card({ children, className = "", glow = false }: CardProps) {
    return (
        <div
            className={[
                "rounded-[28px] border border-white/70 bg-white/82 shadow-[0_24px_80px_-50px_rgba(23,19,31,0.55)] backdrop-blur-xl",
                glow ? "shadow-[0_34px_95px_-54px_rgba(255,106,61,0.72)]" : "",
                className,
            ].join(" ")}
        >
            {children}
        </div>
    );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function Input({ label, error, className = "", id, name, type, ...rest }: InputProps) {
    const generatedId = React.useId();
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-") ?? generatedId;
    const errorId = `${inputId}-error`;

    return (
        <div className="flex flex-col gap-2">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-coal-muted"
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                name={name ?? inputId}
                type={type}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                spellCheck={rest.spellCheck ?? (type === "email" ? false : undefined)}
                className={[
                    "w-full rounded-[22px] border bg-white px-4 py-3 text-sm text-coal-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-coal-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coal-orange/40",
                    error
                        ? "border-red-400 focus-visible:ring-red-200"
                        : "border-coal-gray-200 focus:border-coal-gray-300",
                    className,
                ].join(" ")}
                {...rest}
            />
            {error && (
                <p id={errorId} role="status" aria-live="polite" className="text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Spinner({
    size = 24,
    className = "",
}: {
    size?: number;
    className?: string;
}) {
    return (
        <svg
            aria-hidden="true"
            className={["animate-spin text-coal-orange", className].join(" ")}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
        >
            <circle
                className="opacity-20"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-80"
                fill="currentColor"
                d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
            />
        </svg>
    );
}

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            {icon && (
                <div
                    aria-hidden="true"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coal-gray-100 text-coal-muted"
                >
                    {icon}
                </div>
            )}
            <div className="space-y-1">
                <p className="font-display text-xl font-semibold text-coal-ink">{title}</p>
                {description && (
                    <p className="max-w-sm text-sm leading-7 text-coal-muted">{description}</p>
                )}
            </div>
            {action}
        </div>
    );
}
