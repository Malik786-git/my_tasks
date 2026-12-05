import { SpaceEnum, TeamRoleEnum } from "@/utils/enums";
import { StorageKeys } from "@/utils/constants";
import { isSpace, isTeamRole } from "@/utils/type-guards";
import { generateId } from "@/utils/id";

/**
 * Safe wrapper around localStorage. Never throws (private mode, quota,
 * SSR, disabled storage) – falls back to in-memory values instead.
 */
export default class StorageService {
  private static memory = new Map<string, string>();

  public static clientId = {
    /** Anonymous, persistent identity used to scope the personal space. */
    get: (): string => {
      const existing = StorageService.get<string>(StorageKeys.CLIENT_ID);
      if (existing) return existing;
      const id = generateId();
      StorageService.set(StorageKeys.CLIENT_ID, id);
      return id;
    },
  };

  public static activeSpace = {
    get: (): SpaceEnum => {
      const v = StorageService.get<string>(StorageKeys.ACTIVE_SPACE);
      return isSpace(v) ? v : SpaceEnum.PERSONAL;
    },
    set: (space: SpaceEnum) => StorageService.set(StorageKeys.ACTIVE_SPACE, space),
  };

  public static teamRole = {
    get: (): TeamRoleEnum => {
      const v = StorageService.get<string>(StorageKeys.TEAM_ROLE);
      return isTeamRole(v) ? v : TeamRoleEnum.OWNER;
    },
    set: (role: TeamRoleEnum) => StorageService.set(StorageKeys.TEAM_ROLE, role),
  };

  private static storage(): Storage | null {
    try {
      return typeof window !== "undefined" ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  static get<T>(key: string): T | null {
    try {
      const raw = this.storage()?.getItem(key) ?? this.memory.get(key) ?? null;
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  static set(key: string, value: unknown): void {
    const raw = JSON.stringify(value);
    this.memory.set(key, raw);
    try {
      this.storage()?.setItem(key, raw);
    } catch {
      // storage unavailable – in-memory value still works for this session
    }
  }

  static remove(key: string): void {
    this.memory.delete(key);
    try {
      this.storage()?.removeItem(key);
    } catch {
      /* noop */
    }
  }
}
