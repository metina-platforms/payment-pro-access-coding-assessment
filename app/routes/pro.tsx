import React from "react";
import { Link } from "react-router";
import { useApp, isPro } from "../../lib/AppContext";
import { Button, Card, Badge } from "../../components/ui";
import { Guard } from "../../components/Layout";

// ─── Simulated PRO content sections ──────────────────────────────────────────

const PRO_MODULES = [
    {
        icon: "⚡",
        title: "Revenue Splits",
        description:
            "Configure automatic multi-party payouts once. Funds split instantly between platform, creator, partner, and DAO.",
        tag: "Payments",
        snippet: `// convex/actions/createSplit.ts
await stripe.transfers.create({
  amount: Math.floor(amount * 0.7),
  currency: "usd",
  destination: creatorWalletId,
});`,
    },
    {
        icon: "🔒",
        title: "x402 HTTP Paywalls",
        description:
            "Gate any HTTP resource with a single response header. Charge per-request without building a full checkout flow.",
        tag: "API",
        snippet: `// Any route handler
res.setHeader("WWW-Authenticate",
  'Bearer realm="coal", scope="pro"');
res.status(402).json({ error: "Payment required" });`,
    },
    {
        icon: "📈",
        title: "Advanced Analytics",
        description:
            "Real-time revenue dashboard with CSV export, cohort analysis, and churn prediction — all in one pane.",
        tag: "Analytics",
        snippet: `// convex/queries/analytics.ts
export const revenueByMonth = query(async ({ db }) => {
  return db.query("payments")
    .filter(q => q.eq(q.field("status"), "succeeded"))
    .collect();
});`,
    },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProContentPage() {
    const { currentUser } = useApp();
    const userIsPro = isPro(currentUser);

    return (
        <Guard requiresAuth>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-10">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="pro">PRO</Badge>
                            <span className="text-xs text-coal-muted font-medium">exclusive</span>
                        </div>
                        <h1 className="text-3xl font-black text-coal-ink tracking-tight">
                            PRO Content
                        </h1>
                        <p className="text-coal-muted mt-1">
                            Advanced integrations and modules available on the PRO plan.
                        </p>
                    </div>
                    {userIsPro && (
                        <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-emerald-50 border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-semibold text-emerald-700">
                                PRO access active
                            </span>
                        </div>
                    )}
                </div>

                {!userIsPro ? (
                    /* ── Blocked state ── */
                    <Card className="p-12 flex flex-col items-center text-center gap-6">
                        <div className="w-20 h-20 rounded-2xl bg-coal-gray-100 flex items-center justify-center">
                            <svg
                                width="36"
                                height="36"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#9ca3af"
                                strokeWidth="2"
                            >
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0110 0v4" />
                            </svg>
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-coal-ink">
                                PRO plan required
                            </h2>
                            <p className="text-sm text-coal-muted mt-2 max-w-sm">
                                This content is exclusively available to PRO subscribers.
                                Upgrade now to unlock revenue splits, HTTP paywalls, advanced
                                analytics, and more.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-3">
                            <Link to="/billing">
                                <Button size="lg">Upgrade to PRO — $29/mo →</Button>
                            </Link>
                            <Link to="/billing">
                                <Button variant="secondary" size="lg">
                                    Compare plans
                                </Button>
                            </Link>
                        </div>

                        {/* Blurred preview */}
                        <div className="w-full mt-4 relative select-none pointer-events-none">
                            <div className="absolute inset-0 z-10 flex items-center justify-center">
                                <span className="px-4 py-2 rounded-full bg-coal-ink/80 text-white text-xs font-semibold backdrop-blur-sm">
                                    🔒 Upgrade to preview
                                </span>
                            </div>
                            <div className="blur-sm opacity-50">
                                <CodeSnippet code={PRO_MODULES[0].snippet} tag={PRO_MODULES[0].tag} />
                            </div>
                        </div>
                    </Card>
                ) : (
                    /* ── PRO content ── */
                    <>
                        <div className="grid grid-cols-1 gap-6">
                            {PRO_MODULES.map((mod) => (
                                <Card key={mod.title} className="overflow-hidden">
                                    <div className="p-6 flex flex-col sm:flex-row gap-6">
                                        <div className="flex flex-col gap-3 flex-1">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{mod.icon}</span>
                                                <div>
                                                    <h3 className="font-bold text-coal-ink">{mod.title}</h3>
                                                    <Badge variant="neutral">{mod.tag}</Badge>
                                                </div>
                                            </div>
                                            <p className="text-sm text-coal-muted leading-relaxed">
                                                {mod.description}
                                            </p>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <CodeSnippet code={mod.snippet} tag={mod.tag} />
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        {/* Metrics strip */}
                        <Card className="p-6">
                            <h2 className="text-sm font-bold text-coal-ink mb-5 uppercase tracking-widest">
                                Your PRO stats
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {[
                                    { label: "Revenue (MTD)", value: "$1,247.00" },
                                    { label: "Payments", value: "43" },
                                    { label: "Avg. value", value: "$29.00" },
                                    { label: "Churn rate", value: "2.1%" },
                                ].map((s) => (
                                    <div key={s.label} className="flex flex-col gap-1">
                                        <span className="text-2xl font-black text-coal-ink">
                                            {s.value}
                                        </span>
                                        <span className="text-xs text-coal-muted">{s.label}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </>
                )}
            </div>
        </Guard>
    );
}

// ─── Code block sub-component ─────────────────────────────────────────────────

function CodeSnippet({ code, tag }: { code: string; tag: string }) {
    return (
        <div className="rounded-xl bg-coal-ink overflow-hidden text-left">
            <div className="px-4 py-2 border-b border-white/10 flex items-center gap-2">
                <div className="flex gap-1">
                    {["bg-red-400/60", "bg-yellow-400/60", "bg-green-400/60"].map((c) => (
                        <span key={c} className={`w-2 h-2 rounded-full ${c}`} />
                    ))}
                </div>
                <span className="text-[10px] text-white/40 font-mono ml-auto">
                    {tag.toLowerCase()}
                </span>
            </div>
            <pre className="px-4 py-4 text-[11px] leading-relaxed font-mono text-white/80 overflow-x-auto whitespace-pre">
                {code}
            </pre>
        </div>
    );
}
