"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import ApiServices, { ISpaceContext } from "@/services/api.service";
import { Task } from "@/services/api/model/task.model";
import { ICreateTaskRequest, IUpdateTaskRequest } from "@/services/api/request/task.request";
import { ITaskListMeta } from "@/services/api/response/task.response";
import { AppConstants } from "@/utils/constants";
import { SpaceEnum, TeamRoleEnum } from "@/utils/enums";
import { ApiError, getErrorMessage } from "@/utils/errors";

export type LoadStatus = "idle" | "loading" | "success" | "error";

interface State {
  status: LoadStatus;
  tasks: Task[];
  meta: ITaskListMeta;
  error: ApiError | Error | null;
  pendingIds: ReadonlySet<string>;
}

type Action =
  | { type: "LOAD_START" }
  | { type: "LOAD_SUCCESS"; tasks: Task[]; meta: ITaskListMeta }
  | { type: "LOAD_ERROR"; error: Error }
  | { type: "PENDING"; id: string; pending: boolean }
  | { type: "UPSERT"; task: Task }
  | { type: "REMOVE"; id: string };

const initialMeta: ITaskListMeta = { count: 0, limit: AppConstants.DEFAULT_TASK_LIMIT };

const initialState: State = {
  status: "idle",
  tasks: [],
  meta: initialMeta,
  error: null,
  pendingIds: new Set(),
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOAD_START":
      return { ...state, status: "loading", error: null };
    case "LOAD_SUCCESS":
      return { ...state, status: "success", tasks: action.tasks, meta: action.meta, error: null };
    case "LOAD_ERROR":
      return { ...state, status: "error", error: action.error };
    case "PENDING": {
      const pendingIds = new Set(state.pendingIds);
      if (action.pending) pendingIds.add(action.id);
      else pendingIds.delete(action.id);
      return { ...state, pendingIds };
    }
    case "UPSERT": {
      const exists = state.tasks.some((t) => t.id === action.task.id);
      const tasks = exists
        ? state.tasks.map((t) => (t.id === action.task.id ? action.task : t))
        : [action.task, ...state.tasks];
      return { ...state, tasks, meta: { ...state.meta, count: tasks.length } };
    }
    case "REMOVE": {
      const tasks = state.tasks.filter((t) => t.id !== action.id);
      return { ...state, tasks, meta: { ...state.meta, count: tasks.length } };
    }
  }
}

export interface UseTasksResult {
  status: LoadStatus;
  tasks: Task[];
  meta: ITaskListMeta;
  error: string | null;
  isLimitReached: boolean;
  isPending: (id: string) => boolean;
  reload: () => void;
  createTask: (input: ICreateTaskRequest) => Promise<Task>;
  updateTask: (id: string, input: IUpdateTaskRequest) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
}

/**
 * Task data for one space. Mutations are confirmed by the server before the
 * UI changes (no optimistic writes) and throw `ApiError` so callers can offer
 * a retry. Loads are abortable and stale responses are ignored.
 */
export function useTasks(space: SpaceEnum, role: TeamRoleEnum, enabled = true): UseTasksResult {
  const [state, dispatch] = useReducer(reducer, initialState);
  const ctx = useMemo<ISpaceContext>(() => ({ space, role }), [space, role]);
  const ctxRef = useRef(ctx);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    ctxRef.current = ctx;
  }, [ctx]);

  const load = useCallback(async (target: ISpaceContext) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    dispatch({ type: "LOAD_START" });
    try {
      const { tasks, meta } = await ApiServices.tasks.list(target, controller.signal);
      if (!controller.signal.aborted) dispatch({ type: "LOAD_SUCCESS", tasks, meta });
    } catch (error) {
      if (controller.signal.aborted) return;
      dispatch({ type: "LOAD_ERROR", error: error instanceof Error ? error : new Error(getErrorMessage(error)) });
    }
  }, []);

  // Reload whenever the space changes. Role is read at request time via ref so
  // switching role in the same space doesn't force a refetch.
  useEffect(() => {
    if (!enabled) return;
    void load(ctxRef.current);
    return () => controllerRef.current?.abort();
  }, [space, enabled, load]);

  const reload = useCallback(() => void load(ctxRef.current), [load]);

  /** Guards against applying a result to a space the user has since left. */
  const runMutation = useCallback(async <T,>(id: string, fn: (c: ISpaceContext) => Promise<T>): Promise<T> => {
    const issuedFor = ctxRef.current;
    dispatch({ type: "PENDING", id, pending: true });
    try {
      const result = await fn(issuedFor);
      return result;
    } finally {
      dispatch({ type: "PENDING", id, pending: false });
    }
  }, []);

  const sameSpace = (c: ISpaceContext) => c.space === ctxRef.current.space;

  const createTask = useCallback<UseTasksResult["createTask"]>(
    (input) =>
      runMutation("__create__", async (c) => {
        const task = await ApiServices.tasks.create(c, input);
        if (sameSpace(c)) dispatch({ type: "UPSERT", task });
        return task;
      }),
    [runMutation],
  );

  const updateTask = useCallback<UseTasksResult["updateTask"]>(
    (id, input) =>
      runMutation(id, async (c) => {
        const task = await ApiServices.tasks.update(c, id, input);
        if (sameSpace(c)) dispatch({ type: "UPSERT", task });
        return task;
      }),
    [runMutation],
  );

  const deleteTask = useCallback<UseTasksResult["deleteTask"]>(
    (id) =>
      runMutation(id, async (c) => {
        await ApiServices.tasks.remove(c, id);
        if (sameSpace(c)) dispatch({ type: "REMOVE", id });
      }),
    [runMutation],
  );

  const sortedTasks = useMemo(() => [...state.tasks].sort(Task.compare), [state.tasks]);
  const { pendingIds } = state;
  const isPending = useCallback((id: string) => pendingIds.has(id), [pendingIds]);

  return {
    status: state.status,
    tasks: sortedTasks,
    meta: state.meta,
    error: state.error ? getErrorMessage(state.error) : null,
    isLimitReached: state.meta.count >= state.meta.limit,
    isPending,
    reload,
    createTask,
    updateTask,
    deleteTask,
  };
}
