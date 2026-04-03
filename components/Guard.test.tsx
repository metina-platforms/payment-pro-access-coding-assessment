import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

// Mock dependencies
vi.mock("convex/react", () => ({
  useConvexAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock("../lib/AppContext", () => ({
  useApp: () => ({
    currentUser: { plan: "FREE", role: "USER" },
  }),
  isPro: (u: any) => u?.plan === "PRO" || u?.role === "ADMIN",
  isAdmin: (u: any) => u?.role === "ADMIN",
}));

import { Guard } from "./Layout";

describe("Guard component access control", () => {
  it("blocks non-PRO users from PRO page", () => {
    // Render the Guard checking for PRO requirement
    render(
      <MemoryRouter>
        <Guard requiresPro>
          <div data-testid="protected-content">Secret PRO content</div>
        </Guard>
      </MemoryRouter>
    );

    // It should NOT render the protected content
    expect(screen.queryByTestId("protected-content")).not.toBeInTheDocument();

    // It SHOULD render the specific blocked message UI
    expect(screen.getByText("PRO Plan Required")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Upgrade this account to unlock the protected modules and advanced payment workflows."
      )
    ).toBeInTheDocument();
  });
});
