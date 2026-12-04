"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getDark = () => document.documentElement.classList.contains("dark");
const getServerDark = () => false;

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getDark, getServerDark);
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("bugtrack-theme", next ? "dark" : "light");
  }
  return <button type="button" onClick={toggle} aria-label={`Switch to ${dark ? "light" : "dark"} mode`} title={`Switch to ${dark ? "light" : "dark"} mode`} className="grid size-10 place-items-center rounded-lg border border-[var(--border)] text-[var(--foreground)] transition hover:bg-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>;
}
