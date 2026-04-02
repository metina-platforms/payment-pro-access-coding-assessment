import React, { type ButtonHTMLAttributes, type ReactNode } from "react";
import type { ButtonVariant, ButtonSize } from "../types";

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
    primary:
        "bg-coal-ink text-white hover:bg-coal-ink/90 border border-coal-ink shadow-[0_0_0_2px_theme(colors.coal.orange/30%)] hover:shadow-[0_0_0_3px_theme(colors.coal.orange/50%)]",
    secondary:
        "bg-white text-coal-ink border border-coal-gray-200 hover:border-coal-ink hover:bg-coal-gray-50",
    ghost:
        "bg-transparent text-coal-muted border border-transparent hover:border-coal-gray-200 hover:text-coal-ink",
    danger:
        "bg-red-600 text-white border border-red-600 hover:bg-red-700",
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-xs rounded-lg",
    md: "px-5 py-2.5 text-sm rounded-xl",
    lg: "px-7 py-3.5 text-sm rounded-xl",
};

export function Button({
    variant = "primary",
    size = "md",
    loading = false,
    disabled,
    children,
    className = "",
    ...rest
}: ButtonProps) {
    return (
        <button
            disabled={disabled || loading}
            className={[
                "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-coal-orange/50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none",
                variantStyles[variant],
                sizeStyles[size],
                className,
            ].join(" ")}
            {...rest}
        >
            {loading && (
                <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                >
                    <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                    />
                    <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                </svg>
            )}
            {children}
        </button>
    );
}

// ─── Badge ────────────────────────────────────────────────────────────────────

interface BadgeProps {
    children: ReactNode;
    variant?: "pro" | "free" | "admin" | "success" | "failed" | "pending" | "neutral";
}

const badgeVariants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    pro: "bg-coal-ink text-white",
    free: "bg-coal-gray-100 text-coal-muted",
    admin: "bg-coal-orange/15 text-coal-orange border border-coal-orange/30",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    failed: "bg-red-50 text-red-600 border border-red-200",
    pending: "bg-amber-50 text-amber-700 border border-amber-200",
    neutral: "bg-coal-gray-100 text-coal-muted",
};

export function Badge({ children, variant = "neutral" }: BadgeProps) {
    return (
        <span
            className={[
                "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold tracking-wide uppercase",
                badgeVariants[variant],
            ].join(" ")}
        >
            {children}
        </span>
    );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps {
    children: ReactNode;
    className?: string;
    glow?: boolean;
}

export function Card({ children, className = "", glow = false }: CardProps) {
    return (
        <div
            className={[
                "bg-white border border-coal-gray-200 rounded-2xl",
                glow ? "shadow-[0_0_40px_-10px_rgba(255,90,31,0.15)]" : "shadow-sm",
                className,
            ].join(" ")}
        >
            {children}
        </div>
    );
}

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function Input({ label, error, className = "", id, ...rest }: InputProps) {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-xs font-semibold text-coal-ink uppercase tracking-widest"
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={[
                    "w-full px-4 py-2.5 rounded-xl border text-sm text-coal-ink placeholder:text-coal-muted bg-white transition-all duration-150",
                    "focus:outline-none focus:ring-2 focus:ring-coal-orange/40 focus:border-coal-orange/60",
                    error
                        ? "border-red-400 focus:ring-red-200"
                        : "border-coal-gray-200",
                    className,
                ].join(" ")}
                {...rest}
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

export function Spinner({ size = 24 }: { size?: number }) {
    return (
        <svg
            className="animate-spin text-coal-orange"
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
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
        </svg>
    );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
            {icon && (
                <div className="w-14 h-14 rounded-2xl bg-coal-gray-100 flex items-center justify-center text-coal-muted text-2xl">
                    {icon}
                </div>
            )}
            <div>
                <p className="font-semibold text-coal-ink">{title}</p>
                {description && (
                    <p className="text-sm text-coal-muted mt-1 max-w-xs">{description}</p>
                )}
            </div>
            {action}
        </div>
    );
}