import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Stats, toBars, type StatsData } from "./Stats";

const { apiFetch } = vi.hoisted(() => ({ apiFetch: vi.fn() }));
vi.mock("../../auth/api", () => ({ apiFetch }));
vi.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ email: "admin@example.com", signOut: vi.fn(), getIdToken: vi.fn() }) }));
vi.mock("../../theme/ThemeContext", () => ({ useTheme: () => ({ theme: "dark", toggleTheme: vi.fn() }) }));

const data: StatsData = {
  from: "2026-12-01",
  to: "2026-12-30",
  days: [{ date: "2026-12-02", visits: 1234, views: 2000 }],
  pages: [{ path: "/tr", count: 2000 }],
  sources: [{ source: "google", count: 1234 }],
  clicks: [{ event: "contact", path: "/tr", count: 7 }],
};

beforeEach(() => void apiFetch.mockReset().mockResolvedValue(data));

describe("Stats", () => {
  it("shows totals, pages, sources and clicks", async () => {
    render(<Stats />);
    expect(await screen.findByText("Google")).toBeInTheDocument();
    expect(screen.getByText("E-posta tıklaması").nextSibling).toHaveTextContent("7");
    expect(screen.getByText("Ziyaret", { selector: "dt" }).nextSibling).toHaveTextContent("1.234");
    expect(screen.getAllByText("Ana sayfa").length).toBeGreaterThan(0);
  });

  it("asks for the chosen period", async () => {
    render(<Stats />);
    await userEvent.click(screen.getByRole("button", { name: "7 gün" }));
    expect(apiFetch).toHaveBeenLastCalledWith(expect.anything(), "/stats?days=7");
  });

  it("offers another try after an error", async () => {
    apiFetch.mockRejectedValueOnce(new Error("Not Found"));
    render(<Stats />);
    await userEvent.click(await screen.findByRole("button", { name: "Yeniden dene" }));
    expect(await screen.findByText("Google")).toBeInTheDocument();
  });
});

describe("toBars", () => {
  it("has a bar for days without visits", () => {
    const bars = toBars(data);
    expect(bars).toHaveLength(30);
    expect(bars[1].visits).toBe(1234);
    expect(bars[2].visits).toBe(0);
  });

  it("groups a year into weeks without losing visits", () => {
    const bars = toBars({ ...data, from: "2025-12-31" });
    expect(bars).toHaveLength(53);
    expect(bars.reduce((sum, bar) => sum + bar.visits, 0)).toBe(1234);
  });
});
