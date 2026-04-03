import React, { useEffect, useState, type ReactNode } from "react";
import {
    CreditCard,
    LayoutDashboard,
    LockKeyhole,
    LogOut,
    Menu,
    ShieldCheck,
    Sparkles,
    X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { isAdmin, isPro, useApp } from "../lib/AppContext";
import { AnimatePresence, m } from "./motion";
import { Badge, Button, Card, buttonClassName } from "./ui";

interface LayoutProps {
    children: ReactNode;
}

const FOOTER_SIGNALS = [
    { label: "Stripe Checkout", icon: CreditCard },
    { label: "Convex Auth", icon: ShieldCheck },
    { label: "Plan Gating", icon: Sparkles },
];

export function Layout({ children }: LayoutProps) {
    const { currentUser } = useApp();
    const { isAuthenticated } = useConvexAuth();
    const { signOut } = useAuthActions();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    const handleSignOut = async () => {
        await signOut();
        navigate("/");
    };

    const navLinks = [
        { label: "Overview", href: "/", icon: Sparkles },
        { label: "Billing", href: "/billing", icon: CreditCard },
        { label: "PRO Workspace", href: "/pro", icon: LayoutDashboard },
        ...(isAdmin(currentUser) ? [{ label: "Admin", href: "/admin", icon: ShieldCheck }] : []),
    ];

    const isActive = (href: string) => location.pathname === href;

    return (
        <div className="min-h-screen bg-coal-bg text-coal-ink">
            <a
                href="#main-content"
                className="absolute left-4 top-4 z-[60] -translate-y-16 rounded-full bg-coal-ink px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coal-orange/50 focus-visible:ring-offset-2 focus-visible:ring-offset-coal-bg"
            >
                Skip to Content
            </a>

            <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6">
                <div className="mx-auto flex max-w-6xl flex-col gap-3">
                    <div className="panel-surface flex min-h-16 items-center gap-4 rounded-full px-4 py-3 sm:px-5">
                        <Link to="/" className="flex min-w-0 items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-coal-ink text-sm font-bold uppercase tracking-[0.2em] text-white shadow-[0_18px_32px_-22px_rgba(23,19,31,0.9)]">
                                P
                            </span>
                            <span className="min-w-0">
                                <span className="block font-display text-2xl font-semibold leading-none text-coal-ink">
                                    PayPro
                                </span>
                                <span className="mt-1 block truncate text-[11px] uppercase tracking-[0.18em] text-coal-muted">
                                    Payment Access
                                </span>
                            </span>
                        </Link>

                        {isAuthenticated && (
                            <nav className="ml-2 hidden items-center gap-1 lg:flex">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        to={link.href}
                                        className={[
                                            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-[background-color,color,border-color] duration-200",
                                            isActive(link.href)
                                                ? "bg-coal-ink text-white"
                                                : "text-coal-muted hover:bg-white/80 hover:text-coal-ink",
                                        ].join(" ")}
                                    >
                                        <link.icon className="h-4 w-4" />
                                        <span>{link.label}</span>
                                    </Link>
                                ))}
                            </nav>
                        )}

                        {!isAuthenticated && (
                            <div className="ml-auto hidden lg:flex lg:items-center">
                                <span className="rounded-full border border-coal-gray-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                    Full-Stack Demo
                                </span>
                            </div>
                        )}

                        <div className="ml-auto flex items-center gap-2 sm:gap-3">
                            {isAuthenticated ? (
                                <>
                                    <div className="hidden min-w-0 items-center gap-3 rounded-full border border-coal-gray-200 bg-white/72 px-3 py-2 sm:flex">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coal-ink text-xs font-bold uppercase text-white">
                                            {currentUser?.email?.[0] ?? "U"}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-coal-ink">
                                                {currentUser?.email ?? ""}
                                            </p>
                                            <p className="text-[11px] uppercase tracking-[0.18em] text-coal-muted">
                                                {isPro(currentUser) ? "PRO Access" : "Free Access"}
                                            </p>
                                        </div>
                                        <Badge variant={isPro(currentUser) ? "pro" : "free"}>
                                            {currentUser?.plan ?? "FREE"}
                                        </Badge>
                                    </div>

                                    <Button variant="ghost" size="sm" onClick={handleSignOut}>
                                        <LogOut className="h-4 w-4" />
                                        Sign Out
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/sign-in"
                                        className={buttonClassName({
                                            variant: "ghost",
                                            size: "sm",
                                        })}
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/sign-up"
                                        className={buttonClassName({
                                            size: "sm",
                                        })}
                                    >
                                        <Sparkles className="h-4 w-4" />
                                        Get Started
                                    </Link>
                                </>
                            )}

                            {isAuthenticated && (
                                <button
                                    type="button"
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-coal-gray-200 bg-white/70 text-coal-muted transition-[background-color,color,border-color] duration-200 hover:bg-white hover:text-coal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coal-orange/45 focus-visible:ring-offset-2 focus-visible:ring-offset-coal-bg lg:hidden"
                                    onClick={() => setMenuOpen((open) => !open)}
                                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                                    aria-expanded={menuOpen}
                                >
                                    {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
                                </button>
                            )}
                        </div>
                    </div>

                    <AnimatePresence initial={false}>
                        {menuOpen && isAuthenticated && (
                            <m.div
                                initial={{ opacity: 0, y: -10, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: "auto" }}
                                exit={{ opacity: 0, y: -8, height: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden lg:hidden"
                            >
                                <div className="panel-surface rounded-[28px] px-4 py-4">
                                    <div className="flex flex-col gap-2">
                                        {navLinks.map((link) => (
                                            <Link
                                                key={link.href}
                                                to={link.href}
                                                className={[
                                                    "inline-flex items-center gap-3 rounded-[20px] px-4 py-3 text-sm font-medium transition-[background-color,color] duration-200",
                                                    isActive(link.href)
                                                        ? "bg-coal-ink text-white"
                                                        : "text-coal-muted hover:bg-white/80 hover:text-coal-ink",
                                                ].join(" ")}
                                            >
                                                <link.icon className="h-4 w-4" />
                                                <span>{link.label}</span>
                                            </Link>
                                        ))}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between rounded-[22px] border border-coal-gray-200 bg-white/72 px-4 py-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-coal-ink">
                                                {currentUser?.email ?? ""}
                                            </p>
                                            <p className="text-[11px] uppercase tracking-[0.18em] text-coal-muted">
                                                {currentUser?.role === "ADMIN" ? "Admin Account" : "Member Account"}
                                            </p>
                                        </div>
                                        <Badge variant={isPro(currentUser) ? "pro" : "free"}>
                                            {currentUser?.plan ?? "FREE"}
                                        </Badge>
                                    </div>
                                </div>
                            </m.div>
                        )}
                    </AnimatePresence>
                </div>
            </header>

            <main id="main-content" className="relative">
                {children}
            </main>

            <footer className="mt-20 px-4 pb-8 sm:px-6 sm:pb-10">
                <div className="mx-auto max-w-6xl">
                    <Card className="overflow-hidden p-6 sm:p-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-2xl">
                                <p className="section-kicker">Built for Programmable Commerce</p>
                                <h2 className="mt-4 text-3xl font-semibold text-coal-ink">
                                    One demo. Auth, billing, entitlements, and admin visibility.
                                </h2>
                                <p className="mt-3 text-sm leading-7 text-coal-muted">
                                    This UI is shaped to show the entire payment access loop at a glance,
                                    from sign-up to checkout to protected content.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {FOOTER_SIGNALS.map((signal) => (
                                    <Badge key={signal.label} variant="neutral">
                                        <signal.icon className="h-3.5 w-3.5" />
                                        {signal.label}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        <div className="mt-6 border-t border-coal-gray-200 pt-5 text-xs uppercase tracking-[0.18em] text-coal-muted">
                            Copyright {new Date().getFullYear()} PayPro
                        </div>
                    </Card>
                </div>
            </footer>
        </div>
    );
}

interface GuardProps {
    children: ReactNode;
    requiresAuth?: boolean;
    requiresPro?: boolean;
    requiresAdmin?: boolean;
}

export function Guard({ children, requiresAuth, requiresPro, requiresAdmin }: GuardProps) {
    const { currentUser } = useApp();
    const { isAuthenticated, isLoading } = useConvexAuth();

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-coal-gray-200 bg-white/75">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-coal-orange border-t-transparent" />
                </div>
            </div>
        );
    }

    if (requiresAuth && !isAuthenticated) {
        return (
            <Blocked
                title="Sign In Required"
                description="Sign in to view billing, protected content, and account-level payment details."
                action={
                    <Link to="/sign-in" className={buttonClassName()}>
                        Sign In
                    </Link>
                }
            />
        );
    }

    if (requiresPro && !isPro(currentUser)) {
        return (
            <Blocked
                title="PRO Plan Required"
                description="Upgrade this account to unlock the protected modules and advanced payment workflows."
                action={
                    <Link to="/billing" className={buttonClassName()}>
                        View Plans
                    </Link>
                }
            />
        );
    }

    if (requiresAdmin && !isAdmin(currentUser)) {
        return (
            <Blocked
                title="Admin Access Only"
                description="This view is reserved for admins who can inspect account plans, payment status, and team activity."
            />
        );
    }

    return <>{children}</>;
}

function Blocked({
    title,
    description,
    action,
}: {
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
            <Card className="relative overflow-hidden p-8 text-center sm:p-10">
                <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />
                <div
                    aria-hidden="true"
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-coal-gray-100"
                >
                    <LockKeyhole className="h-7 w-7 text-coal-gray-500" />
                </div>
                <h2 className="mt-6 text-3xl font-semibold text-coal-ink">{title}</h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-coal-muted">
                    {description}
                </p>
                {action && <div className="mt-8 flex justify-center">{action}</div>}
            </Card>
        </div>
    );
}
