import { expect, test } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema";
import { internal } from "./_generated/api";
import { modules } from "./test.setup"; 

test("Signature check rejects bad webhook requests", async () => {
   process.env.STRIPE_SECRET_KEY ??= "sk_test_mock";
   process.env.STRIPE_WEBHOOK_SECRET ??= "whsec_test";
   const t = convexTest(schema, modules);
   const response = await t.fetch("/stripe/webhook", {
      method: "POST",
      body: "{}",
      headers: {
        "stripe-signature": "t=123,v1=bad_signature",
      }
   });
   
   // By failing the Stripe signature check, the backend responds with a 400
   expect(response.status).toBe(400);
});

test("Successful payment updates user plan", async () => {
   const t = convexTest(schema, modules);
   // Create a mock user on FREE plan
   const userId = await t.run(async (ctx) => {
      return await ctx.db.insert("users", {
          email: "test@example.com",
          plan: "FREE",
          role: "USER"
      });
   });

   // Simulate webhook fulfillment internal mutation
   await t.mutation(internal.paymentsDb.fulfillCheckout, {
      userId: userId,
      eventId: "evt_123",
      amount: 9900,
      currency: "usd",
      status: "succeeded",
      createdAt: Date.now()
   });

   // Plan updated
   const user = await t.run(async ctx => ctx.db.get(userId));
   expect(user?.plan).toBe("PRO");

   // Payment record inserted
   const payments = await t.run(async ctx => ctx.db.query("payments").collect());
   expect(payments).toHaveLength(1);
   expect(payments[0].amount).toBe(9900);
});

test("Duplicate event does not create a second payment record", async () => {
   const t = convexTest(schema, modules);
   const userId = await t.run(async (ctx) => {
      return await ctx.db.insert("users", {
          email: "dup@example.com",
          plan: "FREE",
          role: "USER"
      });
   });

   // First fulfillment
   await t.mutation(internal.paymentsDb.fulfillCheckout, {
      userId: userId,
      eventId: "evt_dup",
      amount: 5000,
      currency: "usd",
      status: "succeeded",
      createdAt: Date.now()
   });

   // Second fulfillment (duplicate eventId)
   await t.mutation(internal.paymentsDb.fulfillCheckout, {
      userId: userId,
      eventId: "evt_dup",
      amount: 5000,
      currency: "usd",
      status: "succeeded",
      createdAt: Date.now()
   });

   // Ensure idempotency: only 1 payment logic executed
   const payments = await t.run(async ctx => ctx.db.query("payments").collect());
   expect(payments).toHaveLength(1);
});
