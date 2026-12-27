import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../theme/ThemeContext";
import { LanguageProvider } from "../i18n/LanguageContext";
import { AuthProvider } from "../auth/AuthContext";

export function renderWithProviders(ui: ReactElement, { route = "/" } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>
        <ThemeProvider>
          <AuthProvider>{ui}</AuthProvider>
        </ThemeProvider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

/** Makes `min-width` media queries match, for layouts that phones don't get. Call it inside a `describe`. */
export function inWideWindow(before: (run: () => void) => void, after: (run: () => void) => void) {
  const original = window.matchMedia;
  before(() => {
    window.matchMedia = (query) => ({ ...original(query), matches: query.includes("min-width") });
  });
  after(() => {
    window.matchMedia = original;
  });
}
