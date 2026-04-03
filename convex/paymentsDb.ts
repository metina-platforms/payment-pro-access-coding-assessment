import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// ─── Current user ─────────────────────────────────────────────────────────────

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});

// ─── Admin summary ────────────────────────────────────────────────────────────

export const getAdminSummary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const me = await ctx.db.get(userId);
    if (!me || me.role !== "ADMIN") return [];

    const allUsers = await ctx.db.query("users").take(200);

    return await Promise.all(
      allUsers.map(async (u) => {
        const userPayments = await ctx.db
          .query("payments")
          .withIndex("by_userId", (q) => q.eq("userId", u._id))
          .order("desc")
          .take(1);
        const last = userPayments[0] ?? null;
        return {
          userId: u._id,
          email: u.email,
          plan: u.plan,
          role: u.role,
          lastPaymentStatus: last?.status ?? null,
          lastPaymentDate: last?.createdAt ?? null,
          lastPaymentAmount: last?.amount ?? null,
          lastPaymentCurrency: last?.currency ?? null,
        };
      })
    );
  },
});


// ─── Internal: called by the webhook handler ──────────────────────────────────

export const fulfillCheckout = internalMutation({
  args: {
    userId: v.string(), // tokenIdentifier from Stripe metadata
    eventId: v.string(),
    amount: v.number(),
    currency: v.string(),
    status: v.string(),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    // Idempotency: skip if this Stripe event was already processed
    const existing = await ctx.db
      .query("payments")
      .withIndex("by_eventId", (q) => q.eq("eventId", args.eventId))
      .unique();
    if (existing) return null;

    // Look up user by tokenIdentifier stored in Stripe metadata
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("_id"), args.userId))
      .unique();
    if (!user) throw new Error(`User not found: ${args.userId}`);

    // Save the payment record
    await ctx.db.insert("payments", {
      userId: user._id,
      eventId: args.eventId,
      amount: args.amount,
      currency: args.currency,
      status: args.status,
      createdAt: args.createdAt,
    });

    // Upgrade the user's plan to PRO
    await ctx.db.patch(user._id, { plan: "PRO" });

    return { email: user.email };
  },
});

// ─── Public: get current user's payments ─────────────────────────────────────

export const listMyPayments = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const user = await ctx.db.get(userId);
    if (!user) return [];

    return await ctx.db
      .query("payments")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(50);
  },
});

// ─── Admin: payment summary across all users ─────────────────────────────────

export const getAdminPaymentSummary = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();
    if (!user || user.role !== "ADMIN") throw new Error("Forbidden");

    const payments = await ctx.db.query("payments").take(200);

    return await Promise.all(
      payments.map(async (payment) => {
        const pUser = await ctx.db.get(payment.userId);
        return {
          paymentId: payment._id,
          eventId: payment.eventId,
          amount: payment.amount,
          currency: payment.currency,
          status: payment.status,
          createdAt: payment.createdAt,
          userEmail: pUser?.email ?? null,
          userPlan: pUser?.plan ?? null,
        };
      })
    );
  },
});
