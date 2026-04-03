"use node";

import { action } from "./_generated/server";
import { components, api } from "./_generated/api";
import { StripeSubscriptions } from "@convex-dev/stripe";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

const stripeClient = new StripeSubscriptions(components.stripe, {});

export const createCheckoutSession = action({
  args: {
    priceId: v.string(),
    successUrl: v.string(),
    cancelUrl: v.string(),
  },
  returns: v.object({
    sessionId: v.string(),
    url: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Retrieve email from Convex via internal query to get user details
    const user = await ctx.runQuery(api.paymentsDb.getCurrentUser);
    if (!user) throw new Error("User record not found");

    const customer = await stripeClient.getOrCreateCustomer(ctx, {
      userId: userId,
      email: user.email,
      name: user.email,
    });

    return await stripeClient.createCheckoutSession(ctx, {
      priceId: args.priceId,
      customerId: customer.customerId,
      mode: "subscription",
      metadata: { userId: userId },
      successUrl: args.successUrl,
      cancelUrl: args.cancelUrl,
      subscriptionMetadata: { userId: userId },
    });
  },
});
