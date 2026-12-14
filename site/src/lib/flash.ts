import { useSyncExternalStore } from "react";

export type FlashKind = "success" | "error" | "warning" | "info";
export interface Flash {
  kind: FlashKind;
  text: string;
  /** True while the message waits for the page it was written for. */
  keep: boolean;
}

let current: Flash | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Show a message on the current page; it goes away when the user leaves the page (FR-G-2). */
export function flash(kind: FlashKind, text: string) {
  current = { kind, text, keep: false };
  emit();
}

/** Show a message on the page the user is being sent to. */
export function flashNext(kind: FlashKind, text: string) {
  current = { kind, text, keep: true };
  emit();
}

export function clearFlash() {
  if (current) {
    current = null;
    emit();
  }
}

/** Called on every page change. */
export function expireFlash() {
  if (!current) return;
  if (current.keep) current = { ...current, keep: false };
  else clearFlash();
}

export function useFlash(): Flash | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}
