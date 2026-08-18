"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/store";

export function StoreProvider({ children }: { children: ReactNode }) {
  // Lazy initialiser: one store per client mount, created exactly once.
  const [store] = useState(makeStore);

  return <Provider store={store}>{children}</Provider>;
}
