import React, { type ReactNode } from "react";
import { BadgeCheck, CreditCard, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { Reveal } from "./motion";
import { Card } from "./ui";

interface AuthShellProps {
    eyebrow: string;
    title: string;
    subtitle: string;
    asideTitle: string;
    asideCopy: string;
    bulletPoints: string[];
    children: ReactNode;
}

const SIGNALS = [
    { label: "Checkout", value: "Server-Side", icon: CreditCard },
    { label: "Access", value: "Plan Gated", icon: ShieldCheck },
    { label: "Visibility", value: "Admin Ready", icon: LayoutDashboard },
];

export function AuthShell({
    eyebrow,
    title,
    subtitle,
    asideTitle,
    asideCopy,
    bulletPoints,
    children,
}: AuthShellProps) {
    return (
        <div className="relative min-h-[calc(100vh-10rem)] px-4 py-10 sm:px-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-coal-orange/15 blur-3xl"
            />

            <div className="relative mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.05fr_440px] lg:items-center">
                <Reveal className="hidden lg:flex lg:flex-col lg:gap-4">
                    <div className="panel-surface rounded-[32px] p-8">
                        <p className="section-kicker">{eyebrow}</p>
                        <h1 className="mt-5 text-4xl font-semibold text-coal-ink">
                            {asideTitle}
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-7 text-coal-muted">
                            {asideCopy}
                        </p>

                        <div className="mt-8 grid gap-3 sm:grid-cols-3">
                            {SIGNALS.map((signal, index) => (
                                <Reveal
                                    key={signal.label}
                                    delay={0.08 + index * 0.06}
                                    className="rounded-[22px] border border-white/70 bg-white/72 px-4 py-4"
                                >
                                    <signal.icon className="h-4 w-4 text-coal-orange-strong" />
                                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                        {signal.label}
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-coal-ink">
                                        {signal.value}
                                    </p>
                                </Reveal>
                            ))}
                        </div>

                        <div className="mt-8 space-y-3">
                            {bulletPoints.map((point, index) => (
                                <Reveal
                                    key={point}
                                    delay={0.12 + index * 0.06}
                                    className="flex items-start gap-3"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-coal-ink text-white"
                                    >
                                        <BadgeCheck className="h-3.5 w-3.5" />
                                    </span>
                                    <p className="text-sm leading-7 text-coal-muted">{point}</p>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </Reveal>

                <Reveal delay={0.06}>
                    <Card className="relative overflow-hidden p-8 sm:p-10">
                        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />

                        <div className="mb-8">
                            <Link to="/" className="inline-flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coal-ink text-sm font-bold uppercase tracking-[0.2em] text-white shadow-[0_18px_32px_-22px_rgba(23,19,31,0.9)]">
                                    P
                                </span>
                                <span className="flex flex-col leading-none">
                                    <span className="font-display text-2xl font-semibold text-coal-ink">
                                        PayPro
                                    </span>
                                    <span className="mt-1 text-[11px] uppercase tracking-[0.18em] text-coal-muted">
                                        Payment Access
                                    </span>
                                </span>
                            </Link>

                            <p className="section-kicker mt-7">{eyebrow}</p>
                            <h2 className="mt-4 text-3xl font-semibold text-coal-ink sm:text-[2.2rem]">
                                {title}
                            </h2>
                            <p className="mt-3 max-w-sm text-sm leading-7 text-coal-muted">
                                {subtitle}
                            </p>
                        </div>

                        {children}
                    </Card>
                </Reveal>
            </div>
        </div>
    );
}
