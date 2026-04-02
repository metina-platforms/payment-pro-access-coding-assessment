import { httpRouter } from "convex/server";
import { components, internal } from "./_generated/api";
import { registerRoutes } from "@convex-dev/stripe";
import type Stripe from "stripe";

const http = httpRouter();

registerRoutes(http, components.stripe, {
  webhookPath: "/stripe/webhook",
  events: {
    "checkout.session.completed": async (
      ctx,
      event: Stripe.CheckoutSessionCompletedEvent
    ) => {
      const session = event.data.object;
      // userId was stored as the tokenIdentifier in subscriptionMetadata
      const userId = session.metadata?.userId;
      if (!userId) return;

      await ctx.runMutation(internal.paymentsDb.fulfillCheckout, {
        userId,
        eventId: event.id,
        amount: session.amount_total ?? 0,
        currency: session.currency ?? "usd",
        status: session.payment_status,
        createdAt: Date.now(),
      });
    },
  },
});

export default http;
