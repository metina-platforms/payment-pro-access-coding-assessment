import React, { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
    Activity,
    ArrowRight,
    Check,
    CircleDollarSign,
    Clock3,
    CreditCard,
    Crown,
    LayoutDashboard,
} from "lucide-react";
import { Link } from "react-router";
import { formatCurrency, formatDate, isPro, useApp } from "../../lib/AppContext";
import { Reveal } from "../../components/motion";
import { Badge, Button, Card, EmptyState, buttonClassName } from "../../components/ui";
import { Guard } from "../../components/Layout";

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
    "Protected HTTP paywalls",
    "Advanced analytics and CSV export",
    "Up to 5 team seats",
    "Priority email support",
    "Higher API rate limits",
];

export default function BillingPage() {
    return (
        <Guard requiresAuth>
            <BillingContent />
        </Guard>
    );
}

function BillingContent() {
    const { currentUser, payments, upgradeToPro, markUserPro, isAuthLoading } = useApp();
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const userPayments = useMemo(
        () =>
            payments
                .filter((payment) => payment.userId === currentUser?._id)
                .sort((left, right) => right.createdAt - left.createdAt),
        [currentUser?._id, payments]
    );

    const handleUpgrade = async () => {
        setErrorMsg(null);
        setLoading(true);

        try {
            const url = await upgradeToPro();

            if (url && url !== "https://checkout.stripe.com/mock-session") {
                window.location.href = url;
                return;
            }

            await new Promise((resolve) => setTimeout(resolve, 600));

            if (currentUser) {
                markUserPro(currentUser._id);
            }

            setSuccessMsg(
                `Demo checkout completed. In production this account would redirect to: ${url}`
            );
        } catch {
            setErrorMsg("Something went wrong. Try the checkout again.");
        } finally {
            setLoading(false);
        }
    };

    if (isAuthLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-coal-gray-200 bg-white/75">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-coal-orange border-t-transparent" />
                </div>
            </div>
        );
    }

    if (!currentUser) {
        return null;
    }

    const userIsPro = isPro(currentUser);
    const totalSpend = userPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const lastPayment = userPayments[0] ?? null;

    const summaryStats: Array<{
        label: string;
        value: string;
        note: string;
        icon: LucideIcon;
    }> = [
        {
            label: "Current Plan",
            value: userIsPro ? "PRO" : "Free",
            note: currentUser.role === "ADMIN" ? "Admin seat" : "Member seat",
            icon: Crown,
        },
        {
            label: "Payments Recorded",
            value: String(userPayments.length),
            note: userPayments.length === 1 ? "Single charge" : "Charge history",
            icon: CreditCard,
        },
        {
            label: "Total Processed",
            value: userPayments.length ? formatCurrency(totalSpend) : "$0.00",
            note: "Across all recorded payments",
            icon: CircleDollarSign,
        },
        {
            label: "Latest Charge",
            value: lastPayment ? formatDate(lastPayment.createdAt) : "None Yet",
            note: lastPayment ? lastPayment.status : "No completed payments",
            icon: Clock3,
        },
    ];

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
            <Reveal>
                <Card glow className="relative overflow-hidden p-6 sm:p-8">
                    <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />

                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="section-kicker">Billing Workspace</p>
                            <h1 className="mt-4 text-4xl font-semibold text-coal-ink sm:text-5xl">
                                Keep plan control, payment history, and upgrade actions in one view.
                            </h1>
                            <p className="mt-4 text-sm leading-7 text-coal-muted">
                                Review the active plan, inspect recent payments, and move the account
                                into the protected PRO workspace when you are ready.
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                <Badge variant={userIsPro ? "pro" : "free"}>
                                    <Crown className="h-3.5 w-3.5" />
                                    {currentUser.plan}
                                </Badge>
                                {currentUser.role === "ADMIN" && (
                                    <Badge variant="admin">
                                        <LayoutDashboard className="h-3.5 w-3.5" />
                                        Admin
                                    </Badge>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            {!userIsPro ? (
                                <Button size="lg" onClick={handleUpgrade} loading={loading}>
                                    Upgrade to PRO - $29/mo
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            ) : (
                                <Link
                                    to="/pro"
                                    className={buttonClassName({
                                        size: "lg",
                                    })}
                                >
                                    Open PRO Workspace
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            )}
                            {currentUser.role === "ADMIN" && (
                                <Link
                                    to="/admin"
                                    className={buttonClassName({
                                        variant: "secondary",
                                        size: "lg",
                                    })}
                                >
                                    Open Admin
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {summaryStats.map((item, index) => (
                            <Reveal
                                key={item.label}
                                delay={0.08 + index * 0.06}
                                className="rounded-[24px] border border-coal-gray-200 bg-white/76 p-5"
                            >
                                <item.icon className="h-4.5 w-4.5 text-coal-orange-strong" />
                                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                    {item.label}
                                </p>
                                <p className="mt-3 text-2xl font-semibold text-coal-ink tabular-nums">
                                    {item.value}
                                </p>
                                <p className="mt-2 text-sm text-coal-muted">{item.note}</p>
                            </Reveal>
                        ))}
                    </div>
                </Card>
            </Reveal>

            {successMsg && (
                <div
                    role="status"
                    aria-live="polite"
                    className="rounded-[24px] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm leading-7 text-emerald-700"
                >
                    {successMsg}
                </div>
            )}

            {errorMsg && (
                <div
                    role="status"
                    aria-live="polite"
                    className="rounded-[24px] border border-red-200 bg-red-50 px-5 py-4 text-sm leading-7 text-red-600"
                >
                    {errorMsg}
                </div>
            )}

            <section>
                <Reveal className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="section-kicker">Plans</p>
                        <h2 className="mt-3 text-3xl font-semibold text-coal-ink">
                            Choose the access level that fits the account.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-7 text-coal-muted">
                        The free tier is useful for testing payment flows. PRO unlocks the gated
                        modules and the richer analytics surfaces.
                    </p>
                </Reveal>

                <div className="grid gap-4 lg:grid-cols-2">
                    <Reveal>
                        <PlanCard
                            title="Starter"
                            price="Free"
                            subtitle="For setup, testing, and lightweight billing flows."
                            features={FREE_FEATURES}
                            badge={!userIsPro ? "Current" : undefined}
                            icon={CreditCard}
                        />
                    </Reveal>

                    <Reveal delay={0.08}>
                        <PlanCard
                            title="PRO"
                            price="$29"
                            priceSuffix="/ month"
                            subtitle="For teams that need protected content, analytics, and admin visibility."
                            features={PRO_FEATURES}
                            badge={userIsPro ? "Current" : "Recommended"}
                            highlighted
                            icon={Crown}
                            action={
                                !userIsPro ? (
                                    <Button onClick={handleUpgrade} loading={loading} className="w-full sm:w-auto">
                                        Upgrade to PRO
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                ) : (
                                    <Link
                                        to="/pro"
                                        className={buttonClassName({
                                            variant: "secondary",
                                        })}
                                    >
                                        Visit PRO Workspace
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )
                            }
                        />
                    </Reveal>
                </div>
            </section>

            <section>
                <Reveal className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="section-kicker">Payment History</p>
                        <h2 className="mt-3 text-3xl font-semibold text-coal-ink">
                            Review the charge record for this account.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-7 text-coal-muted">
                        Every row is formatted from the stored payment data so you can inspect dates,
                        amounts, and status without leaving the billing surface.
                    </p>
                </Reveal>

                <Reveal delay={0.08}>
                    <Card className="overflow-hidden">
                        {userPayments.length === 0 ? (
                            <EmptyState
                                icon={<Activity className="h-5 w-5" />}
                                title="No Payments Yet"
                                description="Upgrade to PRO or seed a payment to see the account history appear here."
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[720px] text-sm tabular-nums">
                                    <thead className="bg-coal-gray-50">
                                        <tr className="border-b border-coal-gray-200">
                                            {["Date", "Amount", "Currency", "Status", "Event ID"].map((heading) => (
                                                <th
                                                    key={heading}
                                                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted"
                                                >
                                                    {heading}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {userPayments.map((payment) => (
                                            <tr
                                                key={payment.id}
                                                className="border-b border-coal-gray-100 last:border-b-0"
                                            >
                                                <td className="px-4 py-3 text-coal-muted">
                                                    {formatDate(payment.createdAt)}
                                                </td>
                                                <td className="px-4 py-3 font-semibold text-coal-ink">
                                                    {formatCurrency(payment.amount, payment.currency)}
                                                </td>
                                                <td className="px-4 py-3 uppercase text-coal-muted">
                                                    {payment.currency}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge
                                                        variant={
                                                            payment.status === "succeeded"
                                                                ? "success"
                                                                : payment.status === "failed"
                                                                    ? "failed"
                                                                    : "pending"
                                                        }
                                                    >
                                                        {payment.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-coal-muted">
                                                    {payment.eventId}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </Reveal>
            </section>
        </div>
    );
}

function PlanCard({
    title,
    price,
    priceSuffix,
    subtitle,
    features,
    badge,
    highlighted = false,
    action,
    icon: Icon,
}: {
    title: string;
    price: string;
    priceSuffix?: string;
    subtitle: string;
    features: string[];
    badge?: string;
    highlighted?: boolean;
    action?: React.ReactNode;
    icon: LucideIcon;
}) {
    return (
        <Card className={["p-6 sm:p-7", highlighted ? "ring-2 ring-coal-orange/25" : ""].join(" ")}>
            <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <Icon className="h-5 w-5 text-coal-orange-strong" />
                        <p className="section-kicker mt-4">{title}</p>
                        <div className="mt-3 flex items-end gap-2">
                            <span className="text-4xl font-semibold text-coal-ink">{price}</span>
                            {priceSuffix && (
                                <span className="pb-1 text-sm text-coal-muted">{priceSuffix}</span>
                            )}
                        </div>
                        <p className="mt-3 max-w-md text-sm leading-7 text-coal-muted">
                            {subtitle}
                        </p>
                    </div>
                    {badge && (
                        <Badge variant={badge === "Current" && title === "PRO" ? "pro" : "neutral"}>
                            {badge}
                        </Badge>
                    )}
                </div>

                <ul className="space-y-3">
                    {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3 text-sm leading-7 text-coal-muted">
                            <span
                                aria-hidden="true"
                                className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-coal-gray-100 text-coal-ink"
                            >
                                <Check className="h-3.5 w-3.5" />
                            </span>
                            <span>{feature}</span>
                        </li>
                    ))}
                </ul>

                {action && <div className="pt-2">{action}</div>}
            </div>
        </Card>
    );
}
