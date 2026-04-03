import React from "react";
import type { LucideIcon } from "lucide-react";
import {
    ArrowRight,
    BadgeCheck,
    ChartColumn,
    CreditCard,
    LayoutDashboard,
    LockKeyhole,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { Link } from "react-router";
import { isAdmin, isPro, useApp } from "../../lib/AppContext";
import { Reveal } from "../../components/motion";
import { Badge, Button, Card, buttonClassName } from "../../components/ui";

const FEATURE_CARDS: Array<{
    label: string;
    title: string;
    description: string;
    icon: LucideIcon;
}> = [
        {
            label: "01",
            title: "Server-Created Checkout",
            description:
                "Checkout sessions are created on the server, so the client only redirects after the billing contract is ready.",
            icon: CreditCard,
        },
        {
            label: "02",
            title: "Webhook-Driven Access",
            description:
                "Payment events update entitlements through verified webhooks before content becomes available.",
            icon: ShieldCheck,
        },
        {
            label: "03",
            title: "Plan-Gated Routes",
            description:
                "Protected pages stay hidden behind auth and plan checks, with clear upgrade paths when access is missing.",
            icon: LockKeyhole,
        },
        {
            label: "04",
            title: "Admin Reporting",
            description:
                "Operators can inspect account plans, payment status, and recent activity from a single workspace.",
            icon: LayoutDashboard,
        },
    ];

const SYSTEM_SIGNALS: Array<{ label: string; value: string; icon: LucideIcon }> = [
    { label: "Auth Sync", value: "Convex Live", icon: ShieldCheck },
    { label: "Checkout", value: "Stripe Ready", icon: CreditCard },
    { label: "Entitlements", value: "Webhook Backed", icon: BadgeCheck },
    { label: "Admin View", value: "Audit Friendly", icon: LayoutDashboard },
];

const ACTIVITY_FEED: Array<{ title: string; detail: string; icon: LucideIcon }> = [
    {
        title: "Checkout session created",
        detail: "Server action prepares a Stripe session for the billing route.",
        icon: CreditCard,
    },
    {
        title: "Webhook verified",
        detail: "Signature checks complete before payment data is written.",
        icon: ShieldCheck,
    },
    {
        title: "PRO route unlocked",
        detail: "Plan checks update the workspace after payment confirmation.",
        icon: LockKeyhole,
    },
];

const WORKFLOW_STEPS: Array<{
    step: string;
    title: string;
    description: string;
    icon: LucideIcon;
}> = [
        {
            step: "Step 1",
            title: "Authenticate the account",
            description:
                "Convex Auth hydrates the session, fetches the current user, and gives the UI the plan context it needs.",
            icon: ShieldCheck,
        },
        {
            step: "Step 2",
            title: "Create the checkout",
            description:
                "The billing screen triggers a server action that returns a Stripe checkout URL instead of building payment state in the browser.",
            icon: CreditCard,
        },
        {
            step: "Step 3",
            title: "Unlock protected surfaces",
            description:
                "Once payment status updates, PRO routes and admin insights reflect the latest access state without a separate sync layer.",
            icon: Sparkles,
        },
    ];

export default function HomePage() {
    const { currentUser, isAuthLoading } = useApp();
    const userIsPro = isPro(currentUser);
    const userIsAdmin = isAdmin(currentUser);

    const statusLabel = isAuthLoading
        ? "Checking Session"
        : currentUser
            ? userIsPro
                ? "PRO Access"
                : "Free Access"
            : "Public Demo";

    return (
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <section className="grid gap-10 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-20">
                <Reveal className="relative">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-6 top-12 h-40 w-40 rounded-full bg-coal-orange/15 blur-3xl"
                    />

                    <p className="section-kicker">Programmable Commerce</p>
                    <h1 className="mt-6 text-5xl font-semibold text-coal-ink sm:text-6xl">
                        Membership, payments, and access in one sharp loop.
                    </h1>
                    <p className="mt-5 max-w-xl text-base leading-8 text-coal-muted sm:text-lg">
                        A single React Router demo that ties together Convex auth, Stripe
                        checkout sessions, webhook-backed entitlements, and admin reporting.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                        {isAuthLoading ? (
                            <Button size="lg" disabled loading>
                                Loading Account
                            </Button>
                        ) : currentUser ? (
                            <>
                                <Link to="/billing" className={buttonClassName({ size: "lg" })}>
                                    Open Billing
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                {userIsPro && (
                                    <Link
                                        to="/pro"
                                        className={buttonClassName({
                                            variant: "secondary",
                                            size: "lg",
                                        })}
                                    >
                                        View PRO Workspace
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                                {userIsAdmin && (
                                    <Link
                                        to="/admin"
                                        className={buttonClassName({
                                            variant: "ghost",
                                            size: "lg",
                                        })}
                                    >
                                        Open Admin
                                    </Link>
                                )}
                            </>
                        ) : (
                            <>
                                <Link to="/sign-up" className={buttonClassName({ size: "lg" })}>
                                    Create Account
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <Link
                                    to="/sign-in"
                                    className={buttonClassName({
                                        variant: "secondary",
                                        size: "lg",
                                    })}
                                >
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="mt-8 flex flex-wrap gap-2">
                        <Badge variant="neutral">
                            <CreditCard className="h-3.5 w-3.5" />
                            Stripe Sessions
                        </Badge>
                        <Badge variant="neutral">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Convex Auth
                        </Badge>
                        <Badge variant="neutral">
                            <Sparkles className="h-3.5 w-3.5" />
                            Role Guards
                        </Badge>
                    </div>

                    <div className="mt-10 grid gap-3 sm:grid-cols-3">
                        {[
                            { label: "Routes Guarded", value: "3" },
                            { label: "Plan Tiers", value: "2" },
                            { label: "Admin Surface", value: "Live" },
                        ].map((item, index) => (
                            <Reveal key={item.label} delay={0.08 + index * 0.06}>
                                <Card className="p-5">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                        {item.label}
                                    </p>
                                    <p className="mt-3 text-3xl font-semibold text-coal-ink tabular-nums">
                                        {item.value}
                                    </p>
                                </Card>
                            </Reveal>
                        ))}
                    </div>
                </Reveal>

                <Reveal delay={0.08}>
                    <Card glow className="relative overflow-hidden p-6 sm:p-8">
                        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />

                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="section-kicker">Live Workspace</p>
                                <h2 className="mt-4 text-3xl font-semibold text-coal-ink">
                                    See auth, billing, and access signals in a single view.
                                </h2>
                            </div>
                            <Badge variant={currentUser ? (userIsPro ? "pro" : "free") : "neutral"}>
                                <Sparkles className="h-3.5 w-3.5" />
                                {statusLabel}
                            </Badge>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            {SYSTEM_SIGNALS.map((signal, index) => (
                                <Reveal
                                    key={signal.label}
                                    delay={0.14 + index * 0.06}
                                    className="rounded-[24px] border border-coal-gray-200 bg-white/75 p-4"
                                >
                                    <signal.icon className="h-4 w-4 text-coal-orange-strong" />
                                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                        {signal.label}
                                    </p>
                                    <p className="mt-2 text-lg font-semibold text-coal-ink">
                                        {signal.value}
                                    </p>
                                </Reveal>
                            ))}
                        </div>

                        <div className="mt-6 rounded-[28px] bg-coal-ink px-5 py-5 text-white">
                            <div className="flex items-center justify-between gap-4">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
                                    Recent Events
                                </p>
                                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
                                    Demo Feed
                                </span>
                            </div>

                            <div className="mt-4 space-y-4">
                                {ACTIVITY_FEED.map((item, index) => (
                                    <Reveal key={item.title} delay={0.12 + index * 0.08} className="flex gap-4">
                                        <div className="flex flex-col items-center">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/6 text-white/80">
                                                <item.icon className="h-4 w-4" />
                                            </span>
                                            {index < ACTIVITY_FEED.length - 1 && (
                                                <span className="mt-2 h-10 w-px bg-white/10" />
                                            )}
                                        </div>
                                        <div className="min-w-0 pb-2">
                                            <p className="text-sm font-semibold text-white">{item.title}</p>
                                            <p className="mt-1 text-sm leading-7 text-white/60">
                                                {item.detail}
                                            </p>
                                        </div>
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    </Card>
                </Reveal>
            </section>

            <section className="py-8">
                <Reveal className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="section-kicker">Core Surfaces</p>
                        <h2 className="mt-3 text-3xl font-semibold text-coal-ink">
                            Everything important is visible without visual clutter.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-7 text-coal-muted">

                    </p>
                </Reveal>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {FEATURE_CARDS.map((feature, index) => (
                        <Reveal key={feature.title} delay={index * 0.05}>
                            <Card className="hairline-top p-6">
                                <feature.icon className="h-5 w-5 text-coal-orange-strong" />
                                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-orange-strong">
                                    {feature.label}
                                </p>
                                <h3 className="mt-4 text-2xl font-semibold text-coal-ink">
                                    {feature.title}
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-coal-muted">
                                    {feature.description}
                                </p>
                            </Card>
                        </Reveal>
                    ))}
                </div>
            </section>

            <section className="grid gap-4 py-14 lg:grid-cols-[0.88fr_1.12fr]">
                <Reveal>
                    <Card className="p-6 sm:p-8">
                        <p className="section-kicker">How It Works</p>
                        <h2 className="mt-4 text-3xl font-semibold text-coal-ink">
                            The flow is stitched together end to end.
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-coal-muted">
                            Instead of treating auth, checkout, and entitlements as separate demos,
                            this project keeps them on the same track so each screen reinforces the next.
                        </p>
                    </Card>
                </Reveal>

                <div className="grid gap-4">
                    {WORKFLOW_STEPS.map((step, index) => (
                        <Reveal key={step.step} delay={0.06 + index * 0.07}>
                            <Card className="p-6 sm:p-7">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <step.icon className="h-4.5 w-4.5 text-coal-orange-strong" />
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-orange-strong">
                                                {step.step}
                                            </p>
                                        </div>
                                        <h3 className="mt-3 text-2xl font-semibold text-coal-ink">
                                            {step.title}
                                        </h3>
                                    </div>
                                    <span className="rounded-full border border-coal-gray-200 bg-coal-gray-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                        Product Flow
                                    </span>
                                </div>
                                <p className="mt-4 text-sm leading-7 text-coal-muted">
                                    {step.description}
                                </p>
                            </Card>
                        </Reveal>
                    ))}
                </div>
            </section>

            {!isAuthLoading && !currentUser && (
                <Reveal className="pb-12">
                    <Card className="overflow-hidden p-6 sm:p-8">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                            <div className="max-w-2xl">
                                <p className="section-kicker">Demo Accounts</p>
                                <h2 className="mt-4 text-3xl font-semibold text-coal-ink">
                                    Sign in with a seeded user and inspect the whole flow.
                                </h2>
                                <p className="mt-3 text-sm leading-7 text-coal-muted">
                                    Use <code className="rounded bg-coal-gray-100 px-1.5 py-0.5 font-mono text-xs">alice@example.com</code>
                                    for admin and PRO access, or <code className="rounded bg-coal-gray-100 px-1.5 py-0.5 font-mono text-xs">bob@example.com</code>
                                    for the free plan. Any password works in the local demo.
                                </p>
                            </div>

                            <Link
                                to="/sign-in"
                                className={buttonClassName({
                                    variant: "secondary",
                                    size: "lg",
                                })}
                            >
                                Use Demo Sign In
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </Card>
                </Reveal>
            )}
        </div>
    );
}
