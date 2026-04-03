import React, { useDeferredValue, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
    ArrowUpDown,
    ChartColumn,
    CircleDollarSign,
    Crown,
    Search,
    Users,
} from "lucide-react";
import { formatCurrency, formatDate, useApp } from "../../lib/AppContext";
import { Reveal } from "../../components/motion";
import { Badge, Card, EmptyState } from "../../components/ui";
import { Guard } from "../../components/Layout";
import type { AdminPaymentRow } from "../../types";

type SortKey = keyof AdminPaymentRow;
type SortDir = "asc" | "desc";

const COLUMNS: Array<{ key: SortKey; label: string }> = [
    { key: "email", label: "User" },
    { key: "plan", label: "Plan" },
    { key: "role", label: "Role" },
    { key: "lastPaymentStatus", label: "Last Payment" },
    { key: "lastPaymentAmount", label: "Amount" },
    { key: "lastPaymentDate", label: "Date" },
];

export default function AdminPaymentsPage() {
    return (
        <Guard requiresAuth requiresAdmin>
            <AdminContent />
        </Guard>
    );
}

function AdminContent() {
    const { adminSummary, isAuthLoading } = useApp();
    const [search, setSearch] = useState("");
    const [planFilter, setPlanFilter] = useState<"ALL" | "FREE" | "PRO">("ALL");
    const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
        key: "email",
        dir: "asc",
    });
    const deferredSearch = useDeferredValue(search);

    const handleSort = (key: SortKey) => {
        setSort((previous) =>
            previous.key === key
                ? { key, dir: previous.dir === "asc" ? "desc" : "asc" }
                : { key, dir: "asc" }
        );
    };

    const filtered = useMemo(() => {
        let rows = [...adminSummary];
        const query = deferredSearch.trim().toLowerCase();

        if (query) {
            rows = rows.filter((row) => row.email.toLowerCase().includes(query));
        }

        if (planFilter !== "ALL") {
            rows = rows.filter((row) => row.plan === planFilter);
        }

        rows.sort((left, right) => {
            const leftValue = left[sort.key] ?? "";
            const rightValue = right[sort.key] ?? "";
            const comparison = String(leftValue).localeCompare(String(rightValue), undefined, {
                numeric: true,
            });
            return sort.dir === "asc" ? comparison : -comparison;
        });

        return rows;
    }, [adminSummary, deferredSearch, planFilter, sort]);

    const totalPro = adminSummary.filter((row) => row.plan === "PRO").length;
    const totalRevenue = adminSummary.reduce(
        (sum, row) => sum + (row.lastPaymentAmount ?? 0),
        0
    );
    const updatedAt = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date());

    const summaryStats: Array<{ label: string; value: string; icon: LucideIcon }> = [
        { label: "Total Users", value: String(adminSummary.length), icon: Users },
        { label: "PRO Subscribers", value: String(totalPro), icon: Crown },
        { label: "Free Users", value: String(adminSummary.length - totalPro), icon: Users },
        { label: "Total Collected", value: formatCurrency(totalRevenue), icon: CircleDollarSign },
    ];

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
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
            <Reveal>
                <Card glow className="relative overflow-hidden p-6 sm:p-8">
                    <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-coal-orange/60 to-transparent" />

                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="admin">
                                    <ChartColumn className="h-3.5 w-3.5" />
                                    Admin
                                </Badge>
                                <Badge variant="neutral">{filtered.length} Visible Rows</Badge>
                            </div>
                            <h1 className="mt-5 text-4xl font-semibold text-coal-ink sm:text-5xl">
                                Inspect user plans and payment status without leaving the dashboard.
                            </h1>
                            <p className="mt-4 text-sm leading-7 text-coal-muted">
                                Search by account, filter by plan, and sort the table to audit how access
                                and payments line up across the seeded data.
                            </p>
                        </div>

                        <div className="rounded-[24px] border border-coal-gray-200 bg-white/76 px-4 py-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                Updated
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-coal-ink tabular-nums">
                                {updatedAt}
                            </p>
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
                            </Reveal>
                        ))}
                    </div>
                </Card>
            </Reveal>

            <Reveal delay={0.06}>
                <Card className="p-4 sm:p-5">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative w-full max-w-md">
                            <label
                                htmlFor="admin-search"
                                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted"
                            >
                                Search Accounts
                            </label>
                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute left-4 top-[3.35rem] h-4 w-4 -translate-y-1/2 text-coal-muted"
                            />
                            <input
                                id="admin-search"
                                name="adminSearch"
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search by email"
                                autoComplete="off"
                                spellCheck={false}
                                className="w-full rounded-[22px] border border-coal-gray-200 bg-white pl-11 pr-4 py-3 text-sm text-coal-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-coal-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coal-orange/40"
                            />
                        </div>

                        <div>
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted">
                                Plan Filter
                            </p>
                            <div className="inline-flex rounded-full border border-coal-gray-200 bg-coal-gray-50 p-1">
                                {(["ALL", "PRO", "FREE"] as const).map((plan) => (
                                    <button
                                        key={plan}
                                        type="button"
                                        onClick={() => setPlanFilter(plan)}
                                        aria-pressed={planFilter === plan}
                                        className={[
                                            "rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-[background-color,color,box-shadow] duration-200",
                                            planFilter === plan
                                                ? "bg-coal-ink text-white shadow-[0_10px_24px_-18px_rgba(23,19,31,0.9)]"
                                                : "text-coal-muted hover:text-coal-ink",
                                        ].join(" ")}
                                    >
                                        {plan}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </Card>
            </Reveal>

            <Reveal delay={0.1}>
                <Card className="overflow-hidden">
                    {filtered.length === 0 ? (
                        <EmptyState
                            icon={<Search className="h-5 w-5" />}
                            title="No Users Found"
                            description={
                                deferredSearch
                                    ? `No user matches "${deferredSearch}".`
                                    : "No users match the current plan filter."
                            }
                        />
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[840px] text-sm tabular-nums">
                                    <thead className="bg-coal-gray-50">
                                        <tr className="border-b border-coal-gray-200">
                                            {COLUMNS.map((column) => (
                                                <th
                                                    key={column.key}
                                                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-coal-muted"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSort(column.key)}
                                                        className="inline-flex items-center gap-2 rounded-full px-2 py-1 transition-[color,background-color] duration-200 hover:bg-white hover:text-coal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coal-orange/40"
                                                    >
                                                        <span>{column.label}</span>
                                                        <ArrowUpDown className="h-3.5 w-3.5" />
                                                    </button>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((row) => (
                                            <AdminRow key={row.userId} row={row} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-col gap-2 border-t border-coal-gray-100 px-4 py-3 text-xs uppercase tracking-[0.16em] text-coal-muted sm:flex-row sm:items-center sm:justify-between">
                                <span>
                                    Showing {filtered.length} of {adminSummary.length} users
                                </span>
                                <span>Sorted by {sort.key}</span>
                            </div>
                        </>
                    )}
                </Card>
            </Reveal>
        </div>
    );
}

function AdminRow({ row }: { row: AdminPaymentRow }) {
    return (
        <tr className="border-b border-coal-gray-100 last:border-b-0">
            <td className="px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coal-ink text-xs font-semibold uppercase text-white">
                        {row.email[0]}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-mono text-xs text-coal-ink">{row.email}</p>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-coal-muted">
                            {row.userId}
                        </p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                <Badge variant={row.plan === "PRO" ? "pro" : "free"}>{row.plan}</Badge>
            </td>
            <td className="px-4 py-3">
                <Badge variant={row.role === "ADMIN" ? "admin" : "neutral"}>{row.role}</Badge>
            </td>
            <td className="px-4 py-3">
                {row.lastPaymentStatus ? (
                    <Badge
                        variant={
                            row.lastPaymentStatus === "succeeded"
                                ? "success"
                                : row.lastPaymentStatus === "failed"
                                    ? "failed"
                                    : "pending"
                        }
                    >
                        {row.lastPaymentStatus}
                    </Badge>
                ) : (
                    <span className="text-coal-muted">None</span>
                )}
            </td>
            <td className="px-4 py-3 font-semibold text-coal-ink">
                {row.lastPaymentAmount != null
                    ? formatCurrency(row.lastPaymentAmount, row.lastPaymentCurrency ?? "usd")
                    : "None"}
            </td>
            <td className="px-4 py-3 text-coal-muted">
                {row.lastPaymentDate ? formatDate(row.lastPaymentDate) : "None"}
            </td>
        </tr>
    );
}
