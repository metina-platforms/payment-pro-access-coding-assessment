import React, { useState, type ReactNode } from "react";
import { useApp, isPro, isAdmin } from "../lib/AppContext";
import { Button, Badge } from "./ui";
import { useLocation, useNavigate, Link } from "react-router";

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const { currentUser, signOut } = useApp();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleSignOut = () => {
        signOut();
        navigate("/");
    };

    const navLinks = [
        { label: "Billing", href: "/billing", requiresAuth: true },
        { label: "PRO Content", href: "/pro", requiresAuth: true },
        ...(isAdmin(currentUser)
            ? [{ label: "Admin", href: "/admin", requiresAuth: true }]
            : []),
    ];

    const isActive = (href: string) => location.pathname === href;

    return (
        <div className="min-h-screen bg-coal-bg font-sans">
            {/* Subtle grid background */}
            <div
                className="fixed inset-0 pointer-events-none"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(18,18,28,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(18,18,28,0.03) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                }}
            />

            {/* Navbar */}
            <header className="sticky top-0 z-50 w-full border-b border-coal-gray-200 bg-white/80 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center h-14 gap-6">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="text-2xl font-black text-coal-ink tracking-tight hover:opacity-80 transition-opacity"
                    >
                        coal
                    </Link>

                    {/* Desktop nav */}
                    {currentUser && (
                        <nav className="hidden sm:flex items-center gap-1 ml-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    to={link.href}
                                    className={[
                                        "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                                        isActive(link.href)
                                            ? "bg-coal-ink text-white"
                                            : "text-coal-muted hover:text-coal-ink hover:bg-coal-gray-100",
                                    ].join(" ")}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>
                    )}

                    <div className="ml-auto flex items-center gap-3">
                        {currentUser ? (
                            <>
                                {/* User chip */}
                                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-coal-gray-200 bg-coal-gray-50">
                                    <div className="w-5 h-5 rounded-full bg-coal-ink flex items-center justify-center text-white text-[10px] font-bold uppercase">
                                        {currentUser.email[0]}
                                    </div>
                                    <span className="text-xs font-medium text-coal-ink max-w-[120px] truncate">
                                        {currentUser.email}
                                    </span>
                                    <Badge variant={isPro(currentUser) ? "pro" : "free"}>
                                        {currentUser.plan}
                                    </Badge>
                                </div>
                                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                                    Sign out
                                </Button>
                            </>
                        ) : (
                            <>
                                <Link to="/sign-in">
                                    <Button variant="ghost" size="sm">
                                        Sign in
                                    </Button>
                                </Link>
                                <Link to="/sign-up">
                                    <Button size="sm">Get started</Button>
                                </Link>
                            </>
                        )}

                        {/* Mobile menu toggle */}
                        {currentUser && (
                            <button
                                className="sm:hidden p-2 rounded-lg text-coal-muted hover:text-coal-ink hover:bg-coal-gray-100 transition-colors"
                                onClick={() => setMenuOpen((v) => !v)}
                                aria-label="Toggle menu"
                            >
                                {menuOpen ? (
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M18 6L6 18M6 6l12 12" />
                                    </svg>
                                ) : (
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Mobile menu */}
                {menuOpen && currentUser && (
                    <div className="sm:hidden border-t border-coal-gray-200 bg-white px-4 py-3 flex flex-col gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                to={link.href}
                                onClick={() => setMenuOpen(false)}
                                className={[
                                    "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                    isActive(link.href)
                                        ? "bg-coal-ink text-white"
                                        : "text-coal-muted hover:text-coal-ink hover:bg-coal-gray-100",
                                ].join(" ")}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <div className="pt-2 border-t border-coal-gray-100 mt-1 flex items-center justify-between">
                            <span className="text-xs text-coal-muted truncate max-w-[180px]">
                                {currentUser.email}
                            </span>
                            <Badge variant={isPro(currentUser) ? "pro" : "free"}>
                                {currentUser.plan}
                            </Badge>
                        </div>
                    </div>
                )}
            </header>

            {/* Page content */}
            <main className="relative">{children}</main>

            {/* Footer */}
            <footer className="border-t border-coal-gray-200 bg-white mt-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-xl font-black text-coal-ink">coal</span>
                    <p className="text-xs text-coal-muted text-center sm:text-right">
                        © {new Date().getFullYear()} Coal. Built for programmable commerce.
                    </p>
                </div>
            </footer>
        </div>
    );
}

// ─── Route guard ──────────────────────────────────────────────────────────────

interface GuardProps {
    children: ReactNode;
    requiresAuth?: boolean;
    requiresPro?: boolean;
    requiresAdmin?: boolean;
}

export function Guard({ children, requiresAuth, requiresPro, requiresAdmin }: GuardProps) {
    const { currentUser, isAuthLoading } = useApp();
    const navigate = useNavigate();

    if (isAuthLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin w-8 h-8 border-2 border-coal-orange border-t-transparent rounded-full" />
            </div>
        );
    }

    if (requiresAuth && !currentUser) {
        return (
            <Blocked
                title="Sign in required"
                description="You need to be signed in to view this page."
                action={<Link to="/sign-in"><Button>Sign in</Button></Link>}
            />
        );
    }

    if (requiresPro && !isPro(currentUser)) {
        return (
            <Blocked
                title="PRO plan required"
                description="Upgrade to PRO to unlock this content."
                action={<Link to="/billing"><Button>View plans →</Button></Link>}
            />
        );
    }

    if (requiresAdmin && !isAdmin(currentUser)) {
        return (
            <Blocked
                title="Admin access only"
                description="You don't have permission to view this page."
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
        <div className="max-w-lg mx-auto px-4 py-24 flex flex-col items-center text-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-coal-gray-100 flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
            </div>
            <div>
                <h2 className="text-xl font-bold text-coal-ink">{title}</h2>
                <p className="text-sm text-coal-muted mt-2">{description}</p>
            </div>
            {action}
        </div>
    );
}