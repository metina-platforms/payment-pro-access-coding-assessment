import React, { useState, useMemo } from "react";
import { useApp, formatCurrency, formatDate } from "../../lib/AppContext";
import { Card, Badge, EmptyState } from "../../components/ui";
import { Guard } from "../../components/Layout";
import type { AdminPaymentRow } from "../../types";

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminPaymentsPage() {
    return (
        <Guard requiresAuth requiresAdmin>
            <AdminContent />
        </Guard>
    );
}

type SortKey = keyof AdminPaymentRow;
type SortDir = "asc" | "desc";

function AdminContent() {
    const { adminSummary } = useApp();
    const [search, setSearch] = useState("");
    const [planFilter, setPlanFilter] = useState<"ALL" | "FREE" | "PRO">("ALL");
    const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
        key: "email",
        dir: "asc",
    });

    const handleSort = (key: SortKey) => {
        setSort((prev) =>
            prev.key === key
                ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
                : { key, dir: "asc" }
        );
    };

    const filtered = useMemo(() => {
        let rows = [...adminSummary];

        if (search.trim()) {
            const q = search.toLowerCase();
            rows = rows.filter((r) => r.email.toLowerCase().includes(q));
        }

        if (planFilter !== "ALL") {
            rows = rows.filter((r) => r.plan === planFilter);
        }

        rows.sort((a, b) => {
            const av = a[sort.key] ?? "";
            const bv = b[sort.key] ?? "";
            const cmp = String(av).localeCompare(String(bv), undefined, {
                numeric: true,
            });
            return sort.dir === "asc" ? cmp : -cmp;
        });

        return rows;
    }, [adminSummary, search, planFilter, sort]);

    // Summary stats
    const totalPro = adminSummary.filter((r) => r.plan === "PRO").length;
    const totalRevenue = adminSummary.reduce(
        (sum, r) => sum + (r.lastPaymentAmount ?? 0),
        0
    );

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
            {/* Header */}
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <Badge variant="admin">Admin</Badge>
                </div>
                <h1 className="text-3xl font-black text-coal-ink tracking-tight">
                    Payments
                </h1>
                <p className="text-coal-muted mt-1">
                    All users, plans, and payment activity in one view.
                </p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: "Total users", value: adminSummary.length },
                    { label: "PRO subscribers", value: totalPro },
                    {
                        label: "Free users",
                        value: adminSummary.length - totalPro,
                    },
                    {
                        label: "Total collected",
                        value: formatCurrency(totalRevenue),
                    },
                ].map((s) => (
                    <Card key={s.label} className="p-4 flex flex-col gap-1">
                        <span className="text-2xl font-black text-coal-ink">
                            {s.value}
                        </span>
                        <span className="text-xs text-coal-muted">{s.label}</span>
                    </Card>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-coal-muted"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <path d="M21 21l-4.35-4.35" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search by email…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-coal-gray-200 text-sm text-coal-ink placeholder:text-coal-muted bg-white focus:outline-none focus:ring-2 focus:ring-coal-orange/40 focus:border-coal-orange/60 transition-all"
                    />
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl border border-coal-gray-200 bg-coal-gray-50 self-start">
                    {(["ALL", "PRO", "FREE"] as const).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPlanFilter(p)}
                            className={[
                                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer",
                                planFilter === p
                                    ? "bg-coal-ink text-white shadow-sm"
                                    : "text-coal-muted hover:text-coal-ink",
                            ].join(" ")}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <Card className="overflow-hidden">
                {filtered.length === 0 ? (
                    <EmptyState
                        icon="🔍"
                        title="No users found"
                        description={
                            search
                                ? `No users match "${search}".`
                                : "No users in this plan tier."
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-coal-gray-200 bg-coal-gray-50">
                                    {(
                                        [
                                            { key: "email", label: "User" },
                                            { key: "plan", label: "Plan" },
                                            { key: "role", label: "Role" },
                                            { key: "lastPaymentStatus", label: "Last payment" },
                                            { key: "lastPaymentAmount", label: "Amount" },
                                            { key: "lastPaymentDate", label: "Date" },
                                        ] as { key: SortKey; label: string }[]
                                    ).map((col) => (
                                        <th
                                            key={col.key}
                                            onClick={() => handleSort(col.key)}
                                            className="px-4 py-3 text-left text-[11px] font-semibold text-coal-muted uppercase tracking-wider whitespace-nowrap cursor-pointer hover:text-coal-ink select-none transition-colors"
                                        >
                                            <span className="inline-flex items-center gap-1">
                                                {col.label}
                                                {sort.key === col.key && (
                                                    <span className="text-coal-orange">
                                                        {sort.dir === "asc" ? "↑" : "↓"}
                                                    </span>
                                                )}
                                            </span>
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
                )}

                {/* Table footer */}
                {filtered.length > 0 && (
                    <div className="px-4 py-3 border-t border-coal-gray-100 flex items-center justify-between">
                        <span className="text-xs text-coal-muted">
                            {filtered.length} of {adminSummary.length} users
                        </span>
                        <span className="text-xs text-coal-muted font-mono">
                            Last updated: {new Date().toLocaleTimeString()}
                        </span>
                    </div>
                )}
            </Card>
        </div>
    );
}

// ─── Table row ────────────────────────────────────────────────────────────────

function AdminRow({ row }: { row: AdminPaymentRow }) {
    return (
        <tr className="border-b border-coal-gray-100 last:border-0 hover:bg-coal-gray-50 transition-colors group">
            {/* User */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-coal-ink flex items-center justify-center text-white text-[10px] font-bold uppercase shrink-0">
                        {row.email[0]}
                    </div>
                    <span className="font-mono text-xs text-coal-ink truncate max-w-[160px]">
                        {row.email}
                    </span>
                </div>
            </td>

            {/* Plan */}
            <td className="px-4 py-3">
                <Badge variant={row.plan === "PRO" ? "pro" : "free"}>
                    {row.plan}
                </Badge>
            </td>

            {/* Role */}
            <td className="px-4 py-3">
                <Badge variant={row.role === "ADMIN" ? "admin" : "neutral"}>
                    {row.role}
                </Badge>
            </td>

            {/* Status */}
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
                    <span className="text-coal-muted text-xs">—</span>
                )}
            </td>

            {/* Amount */}
            <td className="px-4 py-3 text-sm font-semibold text-coal-ink">
                {row.lastPaymentAmount != null
                    ? formatCurrency(row.lastPaymentAmount, row.lastPaymentCurrency ?? "usd")
                    : <span className="text-coal-muted font-normal text-xs">—</span>}
            </td>

            {/* Date */}
            <td className="px-4 py-3 text-xs text-coal-muted whitespace-nowrap">
                {row.lastPaymentDate ? formatDate(row.lastPaymentDate) : "—"}
            </td>
        </tr>
    );
}
