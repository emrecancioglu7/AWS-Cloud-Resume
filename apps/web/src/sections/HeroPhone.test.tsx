import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { inWideWindow, renderWithProviders } from "../test/test-utils";
import { Hero } from "./Hero";

vi.mock("../three/support", async (original) => ({ ...(await original<object>()), canRender3D: () => true }));
vi.mock("../three/FactoryScene", () => ({ default: () => <div data-testid="factory" /> }));

const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));

describe("Hero on a phone", () => {
  it("builds the 3D factory only after the first touch", async () => {
    renderWithProviders(<Hero />);
    await wait(800);
    expect(screen.queryByTestId("factory")).toBeNull();
    fireEvent.pointerDown(window);
    expect(await screen.findByTestId("factory")).toBeInTheDocument();
  });
});

describe("Hero in a wide window", () => {
  inWideWindow(beforeEach, afterEach);

  it("builds the 3D factory by itself", async () => {
    renderWithProviders(<Hero />);
    expect(await screen.findByTestId("factory", undefined, { timeout: 2000 })).toBeInTheDocument();
  });
});
