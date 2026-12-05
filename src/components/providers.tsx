"use client";

import { ReactNode } from "react";
import { PlannerProvider } from "@/context/planner-context";
import { ToastProvider } from "@/context/toast-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <PlannerProvider>{children}</PlannerProvider>
    </ToastProvider>
  );
}
