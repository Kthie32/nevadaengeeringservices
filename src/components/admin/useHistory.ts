"use client";

import { useCallback, useState } from "react";

/** Undo/redo stack for an editor's state (max 100 steps). */
export function useHistory<T>(initial: T) {
  const [stack, setStack] = useState<{ list: T[]; i: number }>({ list: [initial], i: 0 });
  const value = stack.list[stack.i];
  const set = useCallback((next: T | ((prev: T) => T)) => {
    setStack((s) => {
      const cur = s.list[s.i];
      const v = typeof next === "function" ? (next as (p: T) => T)(cur) : next;
      const list = [...s.list.slice(0, s.i + 1), v].slice(-100);
      return { list, i: list.length - 1 };
    });
  }, []);
  const undo = useCallback(() => setStack((s) => ({ ...s, i: Math.max(0, s.i - 1) })), []);
  const redo = useCallback(() => setStack((s) => ({ ...s, i: Math.min(s.list.length - 1, s.i + 1) })), []);
  const reset = useCallback((v: T) => setStack({ list: [v], i: 0 }), []);
  return { value, set, undo, redo, reset, canUndo: stack.i > 0, canRedo: stack.i < stack.list.length - 1 };
}
