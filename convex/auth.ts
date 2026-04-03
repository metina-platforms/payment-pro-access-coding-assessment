import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import type { MutationCtx } from "./_generated/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async createOrUpdateUser(ctx: MutationCtx, args) {
      if (args.existingUserId) {
        // User already exists — no changes needed
        return args.existingUserId;
      }
      // New sign-up: insert with default plan and role
      return ctx.db.insert("users", {
        email: args.profile.email ?? "",
        plan: "FREE",
        role: "USER",
      });
    },
  },
});
