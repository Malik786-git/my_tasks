"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import StorageService from "@/services/storage.service";
import { SpaceEnum, TeamRoleEnum } from "@/utils/enums";
import { effectiveRole, getPermissions, IPermissionSet } from "@/utils/permissions";

interface PlannerContextValue {
  /** False until persisted preferences are read on the client. */
  hydrated: boolean;
  space: SpaceEnum;
  teamRole: TeamRoleEnum;
  /** Role actually applied in the active space (owner in Personal). */
  role: TeamRoleEnum;
  permissions: IPermissionSet;
  setSpace: (space: SpaceEnum) => void;
  setTeamRole: (role: TeamRoleEnum) => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [space, setSpaceState] = useState<SpaceEnum>(SpaceEnum.PERSONAL);
  const [teamRole, setTeamRoleState] = useState<TeamRoleEnum>(TeamRoleEnum.OWNER);

  // Read persisted prefs after mount to avoid SSR hydration mismatches.
  useEffect(() => {
    StorageService.clientId.get(); // ensure identity exists
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from external storage
    setSpaceState(StorageService.activeSpace.get());
    setTeamRoleState(StorageService.teamRole.get());
    setHydrated(true);
  }, []);

  const setSpace = useCallback((next: SpaceEnum) => {
    setSpaceState(next);
    StorageService.activeSpace.set(next);
  }, []);

  const setTeamRole = useCallback((next: TeamRoleEnum) => {
    setTeamRoleState(next);
    StorageService.teamRole.set(next);
  }, []);

  const value = useMemo<PlannerContextValue>(() => {
    const role = effectiveRole(space, teamRole);
    return { hydrated, space, teamRole, role, permissions: getPermissions(role), setSpace, setTeamRole };
  }, [hydrated, space, teamRole, setSpace, setTeamRole]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error("usePlanner must be used inside <PlannerProvider>");
  return ctx;
}
