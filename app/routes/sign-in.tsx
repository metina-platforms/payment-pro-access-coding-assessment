import React, { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { AuthShell } from "../../components/AuthShell";
import { Button, Input } from "../../components/ui";

export default function SignInPage() {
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
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!email.trim()) {
            setError("Enter the email for the account you want to access.");
            return;
        }

        if (!password) {
            setError("Enter the password for this account.");
            return;
        }

        setError(null);
        setLoading(true);

        try {
            await signIn("password", { email, password, flow: "signIn" });
            navigate("/billing");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Sign in failed. Check the credentials and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            eyebrow="Member Access"
            title="Welcome Back"
            subtitle="Sign in to review billing, protected content, and the admin workspace."
            asideTitle="Keep the payment and access story in one place."
            asideCopy="This demo ties together authentication, checkout, and gated routes so each account gives you a complete product walkthrough."
            bulletPoints={[
                "Review billing without jumping through mocked intermediary screens.",
                "Use seeded accounts to inspect both free and PRO access patterns.",
                "See how admin visibility fits naturally into the same interface.",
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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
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
                    {loading ? "Signing In" : "Sign In"}
                </Button>


                <p className="text-center text-sm text-coal-muted">
                    Need an account?{" "}
                    <Link
                        to="/sign-up"
                        className="font-semibold text-coal-ink underline underline-offset-4"
                    >
                        Create one
                    </Link>
                </p>
            </form>
        </AuthShell>
    );
}
