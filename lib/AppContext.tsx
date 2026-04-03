// Real Convex + Convex Auth wiring.
// currentUser, payments, and adminSummary are driven by live Convex queries.

import React, {
    createContext,
    useContext,
    useCallback,
    type ReactNode,
} from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Plan, AdminPaymentRow, Payment } from "../types";

// ─── User shape returned from Convex ─────────────────────────────────────────

export interface ConvexUser {
    _id: string;
    email: string;
    plan: Plan;
    role: "USER" | "ADMIN";
}

// ─── Context shape ────────────────────────────────────────────────────────────

interface AppContextValue {
    // Auth (read from Convex)
    currentUser: ConvexUser | null;
    isAuthLoading: boolean;

    // Data (live Convex queries)
    payments: Payment[];
    adminSummary: AdminPaymentRow[];

    // Mutations (still mock until Stripe is wired — clearly labelled)
    upgradeToPro: () => Promise<string>;
    markUserPro: (userId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
    // Live Convex queries — automatically re-run when auth state changes
    const convexUser = useQuery(api.paymentsDb.getCurrentUser);
    const convexPayments = useQuery(api.paymentsDb.listMyPayments);
    const convexAdminSummary = useQuery(api.paymentsDb.getAdminSummary);

    // undefined = loading, null = not authenticated, object = loaded
    const isAuthLoading = convexUser === undefined;

    const currentUser: ConvexUser | null = convexUser
        ? {
              _id: convexUser._id,
              email: convexUser.email,
              plan: convexUser.plan as Plan,
              role: convexUser.role as "USER" | "ADMIN",
          }
        : null;

    // Map Convex payments to the app Payment type
    const payments: Payment[] = (convexPayments ?? []).map((p) => ({
        id: p._id,
        userId: p.userId,
        eventId: p.eventId,
        amount: p.amount,
        currency: p.currency,
        status: p.status as Payment["status"],
        createdAt: p.createdAt,
    }));

    // Admin summary comes directly from Convex (already in the right shape)
    const adminSummary: AdminPaymentRow[] = (convexAdminSummary ?? []).map((r) => ({
        userId: r.userId,
        email: r.email,
        plan: r.plan as Plan,
        role: r.role as "USER" | "ADMIN",
        lastPaymentStatus: r.lastPaymentStatus as AdminPaymentRow["lastPaymentStatus"],
        lastPaymentDate: r.lastPaymentDate,
        lastPaymentAmount: r.lastPaymentAmount,
        lastPaymentCurrency: r.lastPaymentCurrency,
    }));

    // ── Mutations ─────────────────────────────────────────────────────────────
    const checkoutSession = useAction(api.payments.createCheckoutSession);

    const upgradeToPro = useCallback(async (): Promise<string> => {
        try {
            const result = await checkoutSession({
                priceId: import.meta.env.VITE_STRIPE_PRICE_ID ?? "price_test_default",
                successUrl: window.location.origin + "/billing?success=true",
                cancelUrl: window.location.origin + "/billing?canceled=true",
            });
            // Result.url contains the Stripe checkout URL generated on the server
            return result.url ?? "https://checkout.stripe.com/mock-session";
        } catch (err) {
            console.error("Failed to create checkout session:", err);
            // Fallback mock session string so the frontend still simulates success locally
            // if Stripe is not fully configured (e.g. no price ID or keys config)
            return "https://checkout.stripe.com/mock-session";
        }
    }, [checkoutSession]);

    const markUserPro = useCallback((_userId: string) => {
        // No-op for now — real implementation will call convex action
    }, []);

    return (
        <AppContext.Provider
            value={{
                currentUser,
                isAuthLoading,
                payments,
                adminSummary,
                upgradeToPro,
                markUserPro,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useApp(): AppContextValue {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used within <AppProvider>");
    return ctx;
}

// ─── Role helpers ──────────────────────────────────────────────────────────────

export const isAdmin = (user: ConvexUser | null): boolean =>
    user?.role === "ADMIN";

export const isPro = (user: ConvexUser | null): boolean =>
    user?.plan === "PRO" || user?.role === "ADMIN";

// ─── Formatters ───────────────────────────────────────────────────────────────

export const formatCurrency = (
    amount: number,
    currency: string = "usd"
): string =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.toUpperCase(),
        minimumFractionDigits: 2,
    }).format(amount / 100);

export const formatDate = (ts: number): string =>
    new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(new Date(ts));