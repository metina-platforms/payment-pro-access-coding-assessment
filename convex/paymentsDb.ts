import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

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
    if (existing) return;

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
  },
});

// ─── Public: get current user's payments ─────────────────────────────────────

export const listMyPayments = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();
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
