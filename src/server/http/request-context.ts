import "server-only";
import { NextRequest } from "next/server";
import { AppConstants, HeaderKeys } from "@/utils/constants";
import { SpaceEnum, TeamRoleEnum } from "@/utils/enums";
import { effectiveRole } from "@/utils/permissions";
import { clientIdSchema, spaceSchema, teamRoleSchema } from "@/validators/task.schema";
import { HttpError } from "./http-error";

export interface RequestContext {
  clientId: string;
  space: SpaceEnum;
  role: TeamRoleEnum;
  workspaceKey: string;
}

/**
 * Resolves who is calling and which space they act in.
 * NOTE: MVP has no auth – identity is an anonymous client id and the team
 * role is asserted by the client (for role testing). Replace with session
 * claims once authentication is added.
 */
export function getRequestContext(req: NextRequest): RequestContext {
  const clientId = clientIdSchema.safeParse(req.headers.get(HeaderKeys.CLIENT_ID));
  if (!clientId.success) throw HttpError.unauthorized();

  const space = spaceSchema.safeParse(req.nextUrl.searchParams.get("space"));
  if (!space.success) throw HttpError.badRequest("Query param `space` must be 'personal' or 'team'");

  const rawRole = req.headers.get(HeaderKeys.TEAM_ROLE) ?? TeamRoleEnum.GUEST;
  const role = teamRoleSchema.safeParse(rawRole);
  if (!role.success) throw HttpError.badRequest("Invalid team role");

  const workspaceKey =
    space.data === SpaceEnum.PERSONAL
      ? `personal:${clientId.data}`
      : `team:${AppConstants.DEFAULT_TEAM_ID}`;

  return {
    clientId: clientId.data,
    space: space.data,
    role: effectiveRole(space.data, role.data),
    workspaceKey,
  };
}
