import React, { useState } from "react";
import { useApp, isPro, formatCurrency, formatDate } from "../../lib/AppContext";
import { Button, Card, Badge } from "../../components/ui";
import { Guard } from "../../components/Layout";

// ─── Plan comparison data ─────────────────────────────────────────────────────

const FREE_FEATURES = [
    "Unlimited payment links",
    "Unlimited checkout sessions",
    "Webhook notifications",
    "1 team seat",
    "Community support",
];

const PRO_FEATURES = [
    "Everything in Free",
    "Revenue splits",
    "x402 HTTP paywalls",
    "Advanced analytics + CSV export",
    "Up to 5 team seats",
    "Priority email support",
    "Higher API rate limits",
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function BillingPage() {
    return (
        <Guard requiresAuth>
            <BillingContent />
        </Guard>
    );
}

function BillingContent() {
    const { currentUser, payments, upgradeToPro, markUserPro } = useApp();
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const userPayments = payments
        .filter((p) => p.userId === currentUser?.id)
        .sort((a, b) => b.createdAt - a.createdAt);

    const handleUpgrade = async () => {
        setErrorMsg(null);
        setLoading(true);
        try {
            const url = await upgradeToPro();
            // In production this would redirect to url (Stripe hosted page).
            // For the demo we simulate a completed checkout.
            await new Promise((r) => setTimeout(r, 600));
            if (currentUser) markUserPro(currentUser.id);
            setSuccessMsg(
                `Payment successful! In production you'd be redirected to:\n${url}`
            );
        } catch {
            setErrorMsg("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!currentUser) return null;

    const userIsPro = isPro(currentUser);

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-10">
            {/* Page header */}
            <div>
                <h1 className="text-3xl font-black text-coal-ink tracking-tight">
                    Billing
                </h1>
                <p className="text-coal-muted mt-1">
                    Manage your plan and view payment history.
                </p>
            </div>

            {/* Current plan card */}
            <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-coal-muted uppercase tracking-widest">
                            Current plan
                        </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                        <span className="text-2xl font-black text-coal-ink">
                            {userIsPro ? "PRO" : "Free"}
                        </span>
                        <Badge variant={userIsPro ? "pro" : "free"}>
                            {currentUser.plan}
                        </Badge>
                        {currentUser.role === "ADMIN" && (
                            <Badge variant="admin">Admin</Badge>
                        )}
                    </div>
                    <p className="text-sm text-coal-muted mt-0.5">
                        {userIsPro
                            ? "You have full access to all PRO features."
                            : "Upgrade to PRO to unlock advanced features."}
                    </p>
                </div>

                {!userIsPro && (
                    <Button size="lg" onClick={handleUpgrade} loading={loading}>
                        Upgrade to PRO — $29/mo →
                    </Button>
                )}
            </Card>

            {/* Feedback messages */}
            {successMsg && (
                <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 whitespace-pre-line">
                    ✅ {successMsg}
                </div>
            )}
            {errorMsg && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
                    ⚠️ {errorMsg}
                </div>
            )}

            {/* Plans comparison */}
            <div>
                <h2 className="text-lg font-bold text-coal-ink mb-5 tracking-tight">
                    Plans
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Free */}
                    <Card className={`p-6 flex flex-col gap-5 ${!userIsPro ? "ring-2 ring-coal-ink" : ""}`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-bold text-coal-ink">Starter</p>
                                <p className="text-2xl font-black text-coal-ink mt-1">
                                    Free{" "}
                                    <span className="text-sm font-normal text-coal-muted">
                                        forever
                                    </span>
                                </p>
                            </div>
                            {!userIsPro && (
                                <Badge variant="neutral">Current</Badge>
                            )}
                        </div>
                        <ul className="flex flex-col gap-2">
                            {FREE_FEATURES.map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm text-coal-muted">
                                    <span className="text-emerald-500 font-bold text-base leading-none">✓</span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                    </Card>

                    {/* PRO */}
                    <Card
                        glow
                        className={`p-6 flex flex-col gap-5 ${userIsPro ? "ring-2 ring-coal-ink" : ""}`}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-bold text-coal-ink">Pro</p>
                                <p className="text-2xl font-black text-coal-ink mt-1">
                                    $29{" "}
                                    <span className="text-sm font-normal text-coal-muted">
                                        / month
                                    </span>
                                </p>
                            </div>
                            {userIsPro ? (
                                <Badge variant="pro">Current</Badge>
                            ) : (
                                <Badge variant="neutral">Recommended</Badge>
                            )}
                        </div>
                        <ul className="flex flex-col gap-2">
                            {PRO_FEATURES.map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm text-coal-muted">
                                    <span className="text-coal-orange font-bold text-base leading-none">✓</span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        {!userIsPro && (
                            <Button onClick={handleUpgrade} loading={loading} className="mt-auto">
                                Upgrade now →
                            </Button>
                        )}
                    </Card>
                </div>
            </div>

            {/* Payment history */}
            <div>
                <h2 className="text-lg font-bold text-coal-ink mb-5 tracking-tight">
                    Payment history
                </h2>

                {userPayments.length === 0 ? (
                    <Card className="p-8 text-center">
                        <p className="text-coal-muted text-sm">No payments yet.</p>
                    </Card>
                ) : (
                    <Card className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-coal-gray-200 bg-coal-gray-50">
                                        {["Date", "Amount", "Currency", "Status", "Event ID"].map(
                                            (h) => (
                                                <th
                                                    key={h}
                                                    className="px-4 py-3 text-left text-[11px] font-semibold text-coal-muted uppercase tracking-wider whitespace-nowrap"
                                                >
                                                    {h}
                                                </th>
                                            )
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {userPayments.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="border-b border-coal-gray-100 last:border-0 hover:bg-coal-gray-50 transition-colors"
                                        >
                                            <td className="px-4 py-3 text-xs text-coal-muted whitespace-nowrap">
                                                {formatDate(p.createdAt)}
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-coal-ink whitespace-nowrap">
                                                {formatCurrency(p.amount, p.currency)}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-coal-muted uppercase">
                                                {p.currency}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant={
                                                        p.status === "succeeded"
                                                            ? "success"
                                                            : p.status === "failed"
                                                                ? "failed"
                                                                : "pending"
                                                    }
                                                >
                                                    {p.status}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[11px] text-coal-muted">
                                                {p.eventId}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}
