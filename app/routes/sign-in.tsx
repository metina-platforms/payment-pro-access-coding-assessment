import React, { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useApp } from "../../lib/AppContext";
import { Button, Input, Card } from "../../components/ui";

function AuthShell({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-sm">
                {/* Glow */}
                <div className="absolute pointer-events-none w-72 h-72 rounded-full bg-coal-orange/10 blur-3xl -translate-x-1/2 left-1/2 -translate-y-1/2 top-1/2" />

                <Card className="p-8 flex flex-col gap-6 relative">
                    {/* Logo */}
                    <div className="text-center">
                        <Link
                            to="/"
                            className="text-3xl font-black text-coal-ink tracking-tight"
                        >
                            coal
                        </Link>
                        <h1 className="mt-4 text-lg font-bold text-coal-ink">{title}</h1>
                        <p className="text-sm text-coal-muted mt-1">{subtitle}</p>
                    </div>

                    {children}
                </Card>
            </div>
        </div>
    );
}

export default function SignInPage() {
    const { signIn } = useApp();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return setError("Email is required.");
        if (!password) return setError("Password is required.");

        setError(null);
        setLoading(true);
        try {
            await signIn(email, password);
            navigate("/billing");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Sign in failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell title="Welcome back" subtitle="Sign in to your coal account">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    autoFocus
                />
                <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                />

                {error && (
                    <p className="text-xs text-red-500 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                        {error}
                    </p>
                )}

                <Button type="submit" size="lg" loading={loading} className="w-full mt-1">
                    Sign in →
                </Button>

                <p className="text-xs text-coal-muted text-center">
                    No account?{" "}
                    <Link
                        to="/sign-up"
                        className="text-coal-ink font-semibold underline underline-offset-2"
                    >
                        Create one
                    </Link>
                </p>

                {/* Demo hint */}
                <div className="border-t border-coal-gray-100 pt-4">
                    <p className="text-[11px] text-coal-muted text-center leading-relaxed">
                        Demo:{" "}
                        <button
                            type="button"
                            className="underline text-coal-ink font-mono"
                            onClick={() => { setEmail("alice@example.com"); setPassword("demo"); }}
                        >
                            alice@example.com
                        </button>{" "}
                        (Admin+PRO) ·{" "}
                        <button
                            type="button"
                            className="underline text-coal-ink font-mono"
                            onClick={() => { setEmail("bob@example.com"); setPassword("demo"); }}
                        >
                            bob@example.com
                        </button>{" "}
                        (FREE)
                        <br />
                        Any password works.
                    </p>
                </div>
            </form>
        </AuthShell>
    );
}
