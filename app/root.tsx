import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";

import type { Route } from "./+types/root";
import "./app.css";
import { AppProvider } from "../lib/AppContext";
import { Layout as AppLayout } from "../components/Layout";
import { MotionProvider } from "../components/motion";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Manrope:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-coal-bg">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f6efe5" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <ConvexAuthProvider client={convex}>
      <AppProvider>
        <MotionProvider>
          <AppLayout>
            <Outlet />
          </AppLayout>
        </MotionProvider>
      </AppProvider>
    </ConvexAuthProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4 py-16 sm:px-6">
      <div className="panel-surface w-full rounded-[32px] p-8 sm:p-10">
        <p className="section-kicker">Application Error</p>
        <h1 className="mt-4 text-4xl font-semibold text-coal-ink sm:text-5xl">
          {message}
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-coal-muted">
          {details}
        </p>
        {stack && (
          <pre className="mt-6 overflow-x-auto rounded-[24px] bg-coal-ink px-4 py-4 text-xs leading-6 text-white/80">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
