import React from "react";
import type { LucideIcon } from "lucide-react";
import {
    ArrowRight,
    ChartColumn,
    CircleDollarSign,
    Crown,
    LockKeyhole,
    ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";
import { isPro, useApp } from "../../lib/AppContext";
import { Reveal } from "../../components/motion";
import { Badge, Card, buttonClassName } from "../../components/ui";
import { Guard } from "../../components/Layout";

const PRO_MODULES: Array<{
    icon: LucideIcon;
    title: string;
    description: string;
    tag: string;
    snippet: string;
}> = [
    {
        icon: CircleDollarSign,
        title: "Revenue Splits",
        description:
            "Define multi-party payouts once and let the platform allocate funds across the accounts that participate in each charge.",
        tag: "Payments",
        snippet: `// convex/actions/createSplit.ts
await stripe.transfers.create({
  amount: Math.floor(amount * 0.7),
  currency: "usd",
  destination: creatorWalletId,
});`,
    },
    {
        icon: LockKeyhole,
        title: "Protected HTTP Paywalls",
        description:
            "Gate premium resources behind payment-aware routes without rebuilding the entire checkout path for every endpoint.",
        tag: "API",
        snippet: `// Any route handler
res.setHeader(
  "WWW-Authenticate",
  'Bearer realm="coal", scope="pro"'
);
res.status(402).json({ error: "Payment required" });`,
    },
    {
        icon: ChartColumn,
        title: "Advanced Analytics",
        description:
            "Inspect revenue behavior, export charge data, and surface billing patterns that would otherwise stay buried in logs.",
        tag: "Analytics",
        snippet: `// convex/queries/analytics.ts
export const revenueByMonth = query(async ({ db }) => {
  return db
    .query("payments")
    .filter((q) => q.eq(q.field("status"), "succeeded"))
    .collect();
});`,
    },
];

const PRO_METRICS: Array<{ label: string; value: string; icon: LucideIcon }> = [
    { label: "Revenue MTD", value: "$1,247", icon: CircleDollarSign },
    { label: "Protected Routes", value: "3", icon: LockKeyhole },
    { label: "Average Order", value: "$29", icon: Crown },
    { label: "Churn Signal", value: "2.1%", icon: ChartColumn },
];

export default function ProContentPage() {
    const { currentUser, isAuthLoading } = useApp();
    const userIsPro = isPro(currentUser);

    if (isAuthLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-coal-gray-200 bg-white/75">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-coal-orange border-t-transparent" />
                </div>
            </div>
        );
    }

    return (
        <Guard requiresAuth>
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
                <Reveal>
                    <Card glow className="relative overflow-hidden p-6 sm:p-8">
                        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />

                        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-2xl">
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="pro">
                                        <Crown className="h-3.5 w-3.5" />
                                        PRO
                                    </Badge>
                                    <Badge variant="neutral">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Protected Workspace
                                    </Badge>
                                </div>
                                <h1 className="mt-5 text-4xl font-semibold text-coal-ink sm:text-5xl">
                                    Advanced payment modules stay behind the paid access layer.
                                </h1>
                                <p className="mt-4 text-sm leading-7 text-coal-muted">
                                    This area shows the higher-value workflows that only appear once the
                                    account qualifies for the PRO plan.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Badge variant={userIsPro ? "success" : "pending"}>
                                    {userIsPro ? "Access Active" : "Upgrade Required"}
                                </Badge>
                            </div>
                        </div>

                        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {PRO_METRICS.map((metric, index) => (
                                <Reveal
                                    key={metric.label}
                                    delay={0.08 + index * 0.06}
                                    className="rounded-[24px] border border-coal-gray-200 bg-white/76 p-5"
                                >
                                    <metric.icon className="h-4.5 w-4.5 text-coal-orange-strong" />
                                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                        {metric.label}
                                    </p>
                                    <p className="mt-3 text-2xl font-semibold text-coal-ink tabular-nums">
                                        {metric.value}
                                    </p>
                                </Reveal>
                            ))}
                        </div>
                    </Card>
                </Reveal>

                {!userIsPro ? (
                    <Reveal delay={0.08}>
                        <Card className="relative overflow-hidden p-8 text-center sm:p-10">
                            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />
                            <div
                                aria-hidden="true"
                                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-coal-gray-100 text-coal-ink"
                            >
                                <LockKeyhole className="h-7 w-7" />
                            </div>

                            <h2 className="mt-6 text-3xl font-semibold text-coal-ink">
                                Upgrade this account to unlock the protected modules.
                            </h2>
                            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-coal-muted">
                                Revenue splits, protected paywalls, and analytics previews are reserved
                                for paid accounts so the entitlement logic has a concrete UI to gate.
                            </p>

                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                <Link to="/billing" className={buttonClassName({ size: "lg" })}>
                                    Upgrade to PRO
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <Link
                                    to="/billing"
                                    className={buttonClassName({
                                        variant: "secondary",
                                        size: "lg",
                                    })}
                                >
                                    Compare Plans
                                </Link>
                            </div>

                            <div className="mt-8">
                                <div className="pointer-events-none select-none rounded-[28px] border border-coal-gray-200 bg-white/70 p-5 opacity-60 blur-[1px]">
                                    <CodeSnippet code={PRO_MODULES[0].snippet} tag={PRO_MODULES[0].tag} />
                                </div>
                            </div>
                        </Card>
                    </Reveal>
                ) : (
                    <div className="grid gap-4">
                        {PRO_MODULES.map((module, index) => (
                            <Reveal key={module.title} delay={index * 0.08}>
                                <Card className="overflow-hidden p-6 sm:p-7">
                                    <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-coal-ink text-white">
                                                    <module.icon className="h-5 w-5" />
                                                </span>
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-orange-strong">
                                                        {module.tag}
                                                    </p>
                                                    <h2 className="mt-2 text-3xl font-semibold text-coal-ink">
                                                        {module.title}
                                                    </h2>
                                                </div>
                                            </div>
                                            <p className="mt-4 text-sm leading-7 text-coal-muted">
                                                {module.description}
                                            </p>
                                        </div>
                                        <CodeSnippet code={module.snippet} tag={module.tag} />
                                    </div>
                                </Card>
                            </Reveal>
                        ))}
                    </div>
                )}
            </div>
        </Guard>
    );
}

function CodeSnippet({ code, tag }: { code: string; tag: string }) {
    return (
        <div className="overflow-hidden rounded-[24px] bg-coal-ink text-left text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex gap-1.5">
                    {["bg-red-400/70", "bg-yellow-400/70", "bg-green-400/70"].map((color) => (
                        <span key={color} className={`h-2.5 w-2.5 rounded-full ${color}`} />
                    ))}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    {tag}
                </span>
            </div>
            <pre className="overflow-x-auto px-4 py-4 text-[12px] leading-7 text-white/80">
                <code>{code}</code>
            </pre>
        </div>
    );
}
