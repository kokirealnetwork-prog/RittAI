"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { loadSolids, saveSolids } from "@/lib/storage";
import type { SolidDocument } from "@/lib/types";

const EVENT = "rittai-solids-changed";
let memory: SolidDocument[] | null = null;

function read(): SolidDocument[] {
  if (memory) return memory;
  memory = loadSolids();
  return memory;
}

function write(next: SolidDocument[]) {
  memory = next;
  saveSolids(next);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

type SolidsContextValue = {
  solids: SolidDocument[];
  hydrated: boolean;
  upsert: (solid: SolidDocument) => void;
  replaceAll: (solids: SolidDocument[]) => void;
  remove: (id: string) => void;
  get: (id: string) => SolidDocument | undefined;
};

const SolidsContext = createContext<SolidsContextValue | null>(null);

export function SolidsProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const solids = useSyncExternalStore(subscribe, read, () => []);

  const upsert = useCallback((solid: SolidDocument) => {
    write([solid, ...read().filter((s) => s.id !== solid.id)]);
  }, []);

  const replaceAll = useCallback((next: SolidDocument[]) => {
    write(next);
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((s) => s.id !== id));
  }, []);

  const get = useCallback(
    (id: string) => solids.find((s) => s.id === id),
    [solids],
  );

  const value = useMemo(
    () => ({ solids, hydrated, upsert, replaceAll, remove, get }),
    [solids, hydrated, upsert, replaceAll, remove, get],
  );

  return <SolidsContext.Provider value={value}>{children}</SolidsContext.Provider>;
}

export function useSolids() {
  const ctx = useContext(SolidsContext);
  if (!ctx) throw new Error("useSolids must be used within SolidsProvider");
  return ctx;
}
