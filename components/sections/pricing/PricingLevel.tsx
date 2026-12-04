"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { BASE_LEVEL, CREDIT_LEVELS, type CreditLevel } from "@/lib/pricing";

/**
 * /pricing — the level picked in the plan card. Until 2026-12-01 it was shared
 * with the closing band's Start free so both opened the app on it; both
 * buttons are Book a demo now (founders: new customers start with a demo).
 * The state starts on the first level, so the server HTML of every reader is
 * the first level's price before hydration and without JavaScript.
 */
type LevelKey = CreditLevel["key"];
type LevelState = { level: LevelKey; setLevel: Dispatch<SetStateAction<LevelKey>> };

const PricingLevelContext = createContext<LevelState | null>(null);

export const isLevelKey = (value: string): value is LevelKey =>
  CREDIT_LEVELS.some((level) => level.key === value);

export function PricingLevelProvider({ children }: { children: ReactNode }) {
  const [level, setLevel] = useState<LevelKey>(BASE_LEVEL.key);
  const state = useMemo(() => ({ level, setLevel }), [level]);
  return <PricingLevelContext.Provider value={state}>{children}</PricingLevelContext.Provider>;
}

/** The picked level and its setter. Outside a provider the level is local to the caller. */
export function usePricingLevel(): LevelState {
  const shared = useContext(PricingLevelContext);
  const [level, setLevel] = useState<LevelKey>(BASE_LEVEL.key);
  return shared ?? { level, setLevel };
}
