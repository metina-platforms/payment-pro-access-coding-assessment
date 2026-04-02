// ─── Domain Types ────────────────────────────────────────────────────────────

export type Plan = "FREE" | "PRO";
export type Role = "USER" | "ADMIN";
export type PaymentStatus = "pending" | "succeeded" | "failed";

export interface User {
    id: string;
    email: string;
    plan: Plan;
    role: Role;
    createdAt: number;
}

export interface Payment {
    id: string;
    userId: string;
    eventId: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    createdAt: number;
}

export interface AdminPaymentRow {
    userId: string;
    email: string;
    plan: Plan;
    role: Role;
    lastPaymentStatus: PaymentStatus | null;
    lastPaymentDate: number | null;
    lastPaymentAmount: number | null;
    lastPaymentCurrency: string | null;
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface CreateCheckoutSessionInput {
    planId: string;
    successUrl: string;
    cancelUrl: string;
}

export interface CreateCheckoutSessionOutput {
    checkoutUrl: string;
}

export interface WebhookPayload {
    rawBody: string;
    signature: string;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}

export interface SignInCredentials {
    email: string;
    password: string;
}

export interface SignUpCredentials extends SignInCredentials {
    name?: string;
}

// ─── UI / Component Types ─────────────────────────────────────────────────────

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface NavItem {
    label: string;
    href: string;
    requiresAuth?: boolean;
    requiresPro?: boolean;
    requiresAdmin?: boolean;
}

export interface PricingTier {
    name: string;
    price: string;
    period?: string;
    description: string;
    features: string[];
    cta: string;
    highlighted?: boolean;
    comingSoon?: boolean;
}

export interface TableColumn<T> {
    key: keyof T | string;
    label: string;
    render?: (value: unknown, row: T) => React.ReactNode;
}