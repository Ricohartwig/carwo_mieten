"use client";

import type { RenterDashboardData } from "@/lib/data/renter";
import { createContext, useContext } from "react";

const RenterDataContext = createContext<RenterDashboardData | null>(null);

export function RenterDataProvider({
  data,
  children,
}: {
  data: RenterDashboardData;
  children: React.ReactNode;
}) {
  return (
    <RenterDataContext.Provider value={data}>
      {children}
    </RenterDataContext.Provider>
  );
}

export function useRenterData(): RenterDashboardData {
  const data = useContext(RenterDataContext);
  if (!data) {
    throw new Error("useRenterData muss innerhalb von RenterDataProvider verwendet werden.");
  }
  return data;
}
