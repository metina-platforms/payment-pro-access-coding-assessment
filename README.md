# Payment Pro Access - Full-Stack Assessment

A full-stack React application implementing a complete billing flow, Stripe webhook processing, access control gating, and an admin dashboard.

## Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Initialize Convex (creates your backend project):
   ```bash
   npx convex dev
   ```

3. Start the local Vite development server:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5173`.

## Environment Variables

For the application to function correctly, you need to configure the following environment variables in your **Convex Dashboard** (Settings -> Environment Variables). *Do not use a `.env` file since this relies on the cloud backend processing components:*

* `STRIPE_KEY`: Your Stripe secret key (`sk_test_...`) to create checkout sessions.
* `STRIPE_WEBHOOKS_SECRET`: Your Stripe webhook signing secret (`whsec_...`) to verify incoming events.
* `JWT_PRIVATE_KEY` / `SITE_URL` (usually handled automatically by `@convex-dev/auth`)

Locally in your `.env.local`, you should export:
* `VITE_CONVEX_URL`: The URL to your Convex deployment.
* `VITE_STRIPE_PRICE_ID`: (Optional) Provide your Stripe price ID to charge. If missing, the app defaults to fallback testing logic.

## How to Run Tests

This project uses Vitest + jsdom + Convex Test for end-to-end component and backend simulation. To execute the test suite:

```bash
npm run test
```

## Design Notes

This architecture focuses heavily on decoupling state complexity by pushing the "source of truth" to the Convex backend while tightly integrating `@convex-dev/auth` for declarative security. Instead of managing complex synchronous auth states locally across multiple contexts, the `Layout` and `<Guard>` wrapper hooks directly listen to Convex real-time streams to gracefully permit or reject page renders based on role (`ADMIN`) or plan (`PRO`).

For the payments flow, rather than handling raw Stripe webhook streams manually which is prone to security misconfiguration, the project relies on `@convex-dev/stripe` natively bound to the `http.ts` route. This component automatically verifies the cryptographic signature of every incoming event, and subsequently triggers a secure internal mutation (`fulfillCheckout`). This ensures zero duplicate entries due to native Convex inserts and locks webhook side-effects directly inside ACID-compliant backend actions.

---

## Assessment Submission Notes

### What is complete
- **Member upgrade flow:** Checkout session generation using Convex actions.
- **Payment webhook handling:** Validates incoming payloads securely and mutates the user profile to PRO whilst recording immutable payment history ledgers.
- **Email Notifications:** The Resend client natively hooks into the webhook sequence to blast an immediate welcome email securely only upon successful Stripe completion.
- **Administrative views:** Only users strictly tagged as `ADMIN` can render the ledger page, which queries live Stripe history.
- **Frontend & Access Guards:** Strict client-side and backend protections block non-authenticated or non-pro users from accessing gated domains.
- **Code validation:** Vitest coverage verifies webhook rejection, positive payment fulfillment, deduplication logic, and `<Guard>` page blocking.

### What is not complete
- **Production CI/CD Deployments:** While the `.env` handling allows production routing, there is no scripted pipeline (e.g., GitHub Actions) set up.

### What I would improve with more time
1. **Audit Logs:** I would have created a dedicated `logs` table in Convex that tracks and timestamps role/plan upgrades explicitly to satisfy advanced enterprise administrative tracking instead of relying entirely on payment row existence.
2. **Retry-Safe Mechanisms:** Although Convex actions themselves have determinism, wrapping Stripe interaction workflows with a durable task queue like Convex CRON jobs would ensure failed network attempts dynamically heal themselves.
3. **Robust Auth Setup:** I would introduce SSO and Email verification limits (like OTP logic) rather than purely trusting password hashes.
