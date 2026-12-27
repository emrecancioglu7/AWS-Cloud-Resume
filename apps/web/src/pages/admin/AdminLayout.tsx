import type { MouseEvent, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import { focusRing } from "../../styles/focusRing";
import { useTheme } from "../../theme/ThemeContext";
import { Tooltip } from "./Tooltip";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { email, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-(--color-bg) px-6 py-10 text-(--color-text)">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--color-accent-soft) text-sm font-bold text-(--color-accent)">
              EÇ
            </span>
            <p className="text-sm text-(--color-text-muted)">{email}</p>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip label={theme === "dark" ? "Aydınlık moda geç" : "Karanlık moda geç"}>
              <button
                onClick={(e: MouseEvent<HTMLButtonElement>) => toggleTheme({ x: e.clientX, y: e.clientY })}
                aria-label={theme === "dark" ? "Aydınlık moda geç" : "Karanlık moda geç"}
                className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg text-(--color-text-muted) transition-colors hover:bg-(--color-surface) hover:text-(--color-text) ${focusRing}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {theme === "dark" ? (
                    <motion.span
                      key="sun"
                      initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Sun size={16} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Moon size={16} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </Tooltip>
            <button
              onClick={signOut}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-(--color-text-muted) transition-colors hover:text-(--color-text) ${focusRing}`}
            >
              <LogOut size={15} /> Çıkış yap
            </button>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
