// Simulated Convex + Convex Auth layer.
// Replace these hooks/mutations with real Convex calls when wiring up backend.

import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useEffect,
    type ReactNode,
} from "react";
import type { User, Plan, Role, AdminPaymentRow, Payment } from "../types";

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_USERS: User[] = [
    {
        id: "usr_1",
        email: "alice@example.com",
        plan: "PRO",
        role: "ADMIN",
        createdAt: Date.now() - 86400000 * 30,
    },
    {
        id: "usr_2",
        email: "bob@example.com",
        plan: "FREE",
        role: "USER",
        createdAt: Date.now() - 86400000 * 10,
    },
    {
        id: "usr_3",
        email: "carol@example.com",
        plan: "PRO",
        role: "USER",
        createdAt: Date.now() - 86400000 * 5,
    },
];

const SEED_PAYMENTS: Payment[] = [
    {
        id: "pay_1",
        userId: "usr_1",
        eventId: "evt_stripe_001",
        amount: 2900,
        currency: "usd",
        status: "succeeded",
        createdAt: Date.now() - 86400000 * 2,
    },
    {
        id: "pay_2",
        userId: "usr_3",
        eventId: "evt_stripe_002",
        amount: 2900,
        currency: "usd",
        status: "succeeded",
        createdAt: Date.now() - 86400000 * 1,
    },
];

// ─── Context shape ────────────────────────────────────────────────────────────

interface AppContextValue {
    // Auth
    currentUser: User | null;
    isAuthLoading: boolean;
    signIn: (email: string, _password: string) => Promise<void>;
    signUp: (email: string, _password: string) => Promise<void>;
    signOut: () => void;

    // Data
    users: User[];
    payments: Payment[];
    adminSummary: AdminPaymentRow[];

    // Mutations
    upgradeToPro: () => Promise<string>; // returns mock checkout URL
    markUserPro: (userId: string) => void; // called after "payment"
}

const AppContext = createContext<AppContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
    const [users, setUsers] = useState<User[]>(SEED_USERS);
    const [payments] = useState<Payment[]>(SEED_PAYMENTS);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    // Restore session from localStorage
    useEffect(() => {
        const stored = localStorage.getItem("coal_user_id");
        if (stored) {
            const found = SEED_USERS.find((u) => u.id === stored) ?? null;
            setCurrentUser(found);
        }
        setIsAuthLoading(false);
    }, []);

    const signIn = useCallback(
        async (email: string, _password: string) => {
            const user = users.find(
                (u) => u.email.toLowerCase() === email.toLowerCase()
            );
            if (!user) throw new Error("No account found with that email.");
            setCurrentUser(user);
            localStorage.setItem("coal_user_id", user.id);
        },
        [users]
    );

    const signUp = useCallback(async (email: string, _password: string) => {
        const newUser: User = {
            id: `usr_${Date.now()}`,
            email,
            plan: "FREE",
            role: "USER",
            createdAt: Date.now(),
        };
        setUsers((prev) => [...prev, newUser]);
        setCurrentUser(newUser);
        localStorage.setItem("coal_user_id", newUser.id);
    }, []);

    const signOut = useCallback(() => {
        setCurrentUser(null);
        localStorage.removeItem("coal_user_id");
    }, []);

    const upgradeToPro = useCallback(async (): Promise<string> => {
        // Simulates createCheckoutSession — replace with Convex action + Stripe
        await new Promise((r) => setTimeout(r, 800));
        return "https://checkout.stripe.com/mock-session";
    }, []);

    const markUserPro = useCallback((userId: string) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === userId ? { ...u, plan: "PRO" as Plan } : u))
        );
        setCurrentUser((prev) =>
            prev?.id === userId ? { ...prev, plan: "PRO" } : prev
        );
    }, []);

    // Derived admin summary
    const adminSummary: AdminPaymentRow[] = users.map((u) => {
        const userPayments = payments
            .filter((p) => p.userId === u.id)
            .sort((a, b) => b.createdAt - a.createdAt);
        const last = userPayments[0] ?? null;
        return {
            userId: u.id,
            email: u.email,
            plan: u.plan,
            role: u.role,
            lastPaymentStatus: last?.status ?? null,
            lastPaymentDate: last?.createdAt ?? null,
            lastPaymentAmount: last?.amount ?? null,
            lastPaymentCurrency: last?.currency ?? null,
        };
    });

    return (
        <AppContext.Provider
            value={{
                currentUser,
                isAuthLoading,
                signIn,
                signUp,
                signOut,
                users,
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

// Role helpers
export const isAdmin = (user: User | null): boolean =>
    user?.role === "ADMIN";

export const isPro = (user: User | null): boolean =>
    user?.plan === "PRO" || user?.role === "ADMIN";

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