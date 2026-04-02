import React from "react";
import { useApp, isPro } from "../../lib/AppContext";
import { Button, Card } from "../../components/ui";
import { Link } from "react-router";

const features = [
    {
        icon: "⚡",
        title: "Instant checkout",
        desc: "Stripe-powered sessions created server-side. Redirect your user in one step.",
    },
    {
        icon: "🔒",
        title: "Webhook verified",
        desc: "Every payment event is signature-verified before any data is touched.",
    },
    {
        icon: "🛡️",
        title: "Access control",
        desc: "Pages and API routes are gated per plan. FREE users see nothing they shouldn't.",
    },
    {
        icon: "📊",
        title: "Admin visibility",
        desc: "Real-time payment summary for every user, right in your dashboard.",
    },
];

export default function HomePage() {
    const { currentUser } = useApp();

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
            {/* Hero */}
            <section className="pt-20 pb-16 text-center flex flex-col items-center gap-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-coal-orange/30 bg-coal-orange/5 text-coal-orange text-xs font-semibold tracking-wider uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-coal-orange animate-pulse" />
                    Full-stack assessment demo
                </div>

                <h1 className="text-5xl sm:text-6xl font-black text-coal-ink leading-[1.05] max-w-2xl tracking-tight">
                    Membership &amp;&nbsp;payments,{" "}
                    <span className="text-coal-orange">done right.</span>
                </h1>

                <p className="text-lg text-coal-muted max-w-lg leading-relaxed">
                    A complete billing flow — Stripe checkout, webhook handling, plan
                    gating, and admin visibility — all in one tight codebase.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                    {currentUser ? (
                        <>
                            <Link to="/billing">
                                <Button size="lg">View billing →</Button>
                            </Link>
                            {isPro(currentUser) && (
                                <Link to="/pro">
                                    <Button variant="secondary" size="lg">
                                        PRO content
                                    </Button>
                                </Link>
                            )}
                        </>
                    ) : (
                        <>
                            <Link to="/sign-up">
                                <Button size="lg">Get started free</Button>
                            </Link>
                            <Link to="/sign-in">
                                <Button variant="secondary" size="lg">
                                    Sign in
                                </Button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mock dashboard card */}
                <div className="w-full max-w-2xl mt-4 relative">
                    <div className="absolute -inset-4 bg-gradient-to-b from-coal-orange/5 to-transparent rounded-3xl pointer-events-none" />
                    <Card className="overflow-hidden">
                        <div className="px-4 py-3 border-b border-coal-gray-200 flex items-center gap-2">
                            <div className="flex gap-1.5">
                                {["bg-red-400", "bg-yellow-400", "bg-green-400"].map((c) => (
                                    <span key={c} className={`w-2.5 h-2.5 rounded-full ${c}`} />
                                ))}
                            </div>
                            <span className="text-xs text-coal-muted ml-2 font-mono">
                                coal — admin payments
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-coal-gray-200">
                                        {["Email", "Plan", "Last payment", "Date"].map((h) => (
                                            <th
                                                key={h}
                                                className="px-4 py-2.5 text-left text-[11px] font-semibold text-coal-muted uppercase tracking-wider"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        {
                                            email: "alice@example.com",
                                            plan: "PRO",
                                            status: "succeeded",
                                            date: "Apr 1, 2026",
                                        },
                                        {
                                            email: "bob@example.com",
                                            plan: "FREE",
                                            status: "—",
                                            date: "—",
                                        },
                                        {
                                            email: "carol@example.com",
                                            plan: "PRO",
                                            status: "succeeded",
                                            date: "Apr 2, 2026",
                                        },
                                    ].map((row, i) => (
                                        <tr
                                            key={i}
                                            className="border-b border-coal-gray-100 last:border-0 hover:bg-coal-gray-50 transition-colors"
                                        >
                                            <td className="px-4 py-3 font-mono text-xs text-coal-ink">
                                                {row.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${row.plan === "PRO"
                                                        ? "bg-coal-ink text-white"
                                                        : "bg-coal-gray-100 text-coal-muted"
                                                        }`}
                                                >
                                                    {row.plan}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {row.status !== "—" ? (
                                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                                                        {row.status}
                                                    </span>
                                                ) : (
                                                    <span className="text-coal-muted text-xs">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-coal-muted">
                                                {row.date}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            </section>

            {/* Features */}
            <section className="py-16">
                <h2 className="text-2xl font-black text-coal-ink text-center mb-10 tracking-tight">
                    Everything in the spec, nothing extra.
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {features.map((f) => (
                        <Card key={f.title} className="p-5 flex flex-col gap-3">
                            <span className="text-2xl">{f.icon}</span>
                            <h3 className="font-bold text-coal-ink text-sm">{f.title}</h3>
                            <p className="text-xs text-coal-muted leading-relaxed">{f.desc}</p>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Demo hint */}
            {!currentUser && (
                <section className="py-12 border-t border-coal-gray-200">
                    <Card className="p-8 flex flex-col sm:flex-row items-center gap-6 justify-between">
                        <div>
                            <h3 className="font-bold text-coal-ink">Try with a demo account</h3>
                            <p className="text-sm text-coal-muted mt-1">
                                Sign in as{" "}
                                <code className="bg-coal-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">
                                    alice@example.com
                                </code>{" "}
                                (Admin + PRO) or{" "}
                                <code className="bg-coal-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">
                                    bob@example.com
                                </code>{" "}
                                (FREE). Any password works.
                            </p>
                        </div>
                        <Link to="/sign-in" className="shrink-0">
                            <Button variant="secondary">Sign in →</Button>
                        </Link>
                    </Card>
                </section>
            )}
        </div>
    );
}