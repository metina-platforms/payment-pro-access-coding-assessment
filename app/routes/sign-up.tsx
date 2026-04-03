import React, { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { AuthShell } from "../../components/AuthShell";
import { Button, Input } from "../../components/ui";

export default function SignUpPage() {
    const { signIn } = useAuthActions();
    const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthLoading && isAuthenticated) {
            navigate("/billing");
        }
    }, [isAuthLoading, isAuthenticated, navigate]);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!email.trim()) {
            setError("Enter an email address to create the account.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            setError("Use at least 8 characters for the password.");
            return;
        }

        if (password !== confirm) {
            setError("Make sure the password confirmation matches.");
            return;
        }

        setError(null);
        setLoading(true);

        try {
            await signIn("password", { email, password, flow: "signUp" });
            navigate("/billing");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Sign up failed. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            eyebrow="New Account"
            title="Create Your Account"
            subtitle="Start with the free plan, then upgrade to PRO when you want the gated workspace and advanced payment modules."
            asideTitle="Launch into billing and protected access from a single sign-up flow."
            asideCopy="The UI keeps the first-run experience clean while still making room for plan details, payment history, and admin-level visibility once the account is created."
            bulletPoints={[
                "Free users can explore checkout and billing without unlocking PRO content.",
                "Upgrading later reveals the protected modules without a separate app shell.",
                "The same account context powers the member and admin experiences.",
            ]}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <Input
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                />

                <Input
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Use at least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                />

                <Input
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    placeholder="Repeat the password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    autoComplete="new-password"
                />

                {error && (
                    <p
                        role="status"
                        aria-live="polite"
                        className="rounded-[20px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {error}
                    </p>
                )}

                <Button type="submit" size="lg" loading={loading} className="w-full">
                    {loading ? "Creating Account" : "Create Account"}
                </Button>

                <p className="text-center text-sm text-coal-muted">
                    Already have an account?{" "}
                    <Link
                        to="/sign-in"
                        className="font-semibold text-coal-ink underline underline-offset-4"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </AuthShell>
    );
}
