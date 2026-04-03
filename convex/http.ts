import { httpRouter } from "convex/server";
import { components, internal } from "./_generated/api";
import { registerRoutes } from "@convex-dev/stripe";
import { auth } from "./auth";
import type Stripe from "stripe";
import { Resend } from "resend";

const http = httpRouter();

// ─── Convex Auth routes ───────────────────────────────────────────────────────
auth.addHttpRoutes(http);

// ─── Stripe webhook ───────────────────────────────────────────────────────────
registerRoutes(http, components.stripe, {
  webhookPath: "/stripe/webhook",
  events: {
    "checkout.session.completed": async (
      ctx,
      event: Stripe.CheckoutSessionCompletedEvent
    ) => {
      console.log("== WEBHOOK RECEIVED: checkout.session.completed ==", event.id);
      const session = event.data.object;
      const userId = session.metadata?.userId;
      console.log("== WEBHOOK METADATA USER ID ==", userId);
      if (!userId) {
         console.warn("== NO USER ID IN METADATA, ABORTING ==");
         return;
      }

      const result = await ctx.runMutation(internal.paymentsDb.fulfillCheckout, {
        userId,
        eventId: event.id,
        amount: session.amount_total ?? 0,
        currency: session.currency ?? "usd",
        status: session.payment_status,
        createdAt: Date.now(),
      });

      // Send confirmation email via Resend if it's a new successful payment
      if (result?.email && process.env.RESEND_API_KEY) {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: "Payment Pro <onboarding@resend.dev>",
          to: [result.email],
          subject: "Your PRO Upgrade is Complete!",
          html: "<p>Thank you for your purchase! Your account has successfully been upgraded to PRO. Access your new features directly from the dashboard.</p>",
        });
      }
    },
  },
});

export default http;
