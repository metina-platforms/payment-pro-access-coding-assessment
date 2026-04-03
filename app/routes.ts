import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-up", "routes/sign-up.tsx"),
  route("billing", "routes/billing.tsx"),
  route("admin", "routes/admin.tsx"),
  route("pro", "routes/pro.tsx"),
] satisfies RouteConfig;
