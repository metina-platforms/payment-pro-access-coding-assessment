import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  users: defineTable({
    email: v.string(),
    plan: v.union(v.literal("FREE"), v.literal("PRO")),
    role: v.union(v.literal("USER"), v.literal("ADMIN")),
  }).index("by_email", ["email"]),

  payments: defineTable({
    userId: v.id("users"),
    eventId: v.string(), // Stripe event ID — must be unique for idempotency
    amount: v.number(),
    currency: v.string(),
    status: v.string(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_eventId", ["eventId"]),
});
