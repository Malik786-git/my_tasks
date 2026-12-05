import { PermissionEnum, SpaceEnum, TeamRoleEnum } from "./enums";

/**
 * Single source of truth for role permissions.
 * Used by the UI (to hide/disable actions) and the API (to enforce them).
 */
const ROLE_PERMISSIONS: Record<TeamRoleEnum, ReadonlySet<PermissionEnum>> = {
  [TeamRoleEnum.OWNER]: new Set([
    PermissionEnum.VIEW,
    PermissionEnum.CREATE,
    PermissionEnum.EDIT,
    PermissionEnum.DELETE,
  ]),
  [TeamRoleEnum.MEMBER]: new Set([PermissionEnum.VIEW, PermissionEnum.CREATE, PermissionEnum.EDIT]),
  [TeamRoleEnum.GUEST]: new Set([PermissionEnum.VIEW]),
};

/** In the personal space the user always owns their tasks. */
export function effectiveRole(space: SpaceEnum, teamRole: TeamRoleEnum): TeamRoleEnum {
  return space === SpaceEnum.PERSONAL ? TeamRoleEnum.OWNER : teamRole;
}

export function can(role: TeamRoleEnum, permission: PermissionEnum): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

export interface IPermissionSet {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export function getPermissions(role: TeamRoleEnum): IPermissionSet {
  return {
    canView: can(role, PermissionEnum.VIEW),
    canCreate: can(role, PermissionEnum.CREATE),
    canEdit: can(role, PermissionEnum.EDIT),
    canDelete: can(role, PermissionEnum.DELETE),
  };
}
