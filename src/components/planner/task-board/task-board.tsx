"use client";

import { useCallback, useMemo, useState } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { usePlanner } from "@/context/planner-context";
import { useToast } from "@/context/toast-context";
import { Task } from "@/services/api/model/task.model";
import { ICreateTaskRequest } from "@/services/api/request/task.request";
import { Button } from "@/components/ui/button/button";
import { SegmentedControl, SegmentOption } from "@/components/ui/segmented-control/segmented-control";
import { Spinner } from "@/components/ui/spinner/spinner";
import { AlertIcon, InboxIcon, LockIcon, PlusIcon, RefreshIcon } from "@/components/ui/icons";
import { StateView } from "@/components/common/state-view/state-view";
import { SPACE_LABELS, STATUS_LABELS, STATUS_ORDER } from "@/utils/constants";
import { ApiErrorCodeEnum, SpaceEnum, TaskStatusEnum } from "@/utils/enums";
import { getErrorMessage, isApiError } from "@/utils/errors";
import { TaskList } from "../task-list/task-list";
import { TaskSkeleton } from "../task-skeleton/task-skeleton";
import { TaskFormModal } from "../task-form-modal/task-form-modal";
import { UpgradeModal } from "../upgrade-modal/upgrade-modal";
import { ConfirmDeleteModal } from "../confirm-delete-modal/confirm-delete-modal";
import { UsageMeter } from "../usage-meter/usage-meter";
import styles from "./task-board.module.scss";

type Filter = "all" | TaskStatusEnum;
type FormState = { mode: "create" } | { mode: "edit"; task: Task } | null;

/**
 * Task area for the active space. Mounted with `key={space}` so switching
 * spaces starts from a clean slate – tasks from two spaces never coexist.
 */
export function TaskBoard() {
  const { space, role, permissions } = usePlanner();
  const toast = useToast();
  const { status, tasks, meta, error, isLimitReached, isPending, reload, createTask, updateTask, deleteTask } =
    useTasks(space, role);

  const [filter, setFilter] = useState<Filter>("all");
  const [form, setForm] = useState<FormState>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const spaceLabel = SPACE_LABELS[space];
  const hasData = status === "success" || tasks.length > 0;

  /** Central error policy for mutations. Returns true if handled specially. */
  const handleMutationError = useCallback(
    (err: unknown, retry?: () => void): boolean => {
      if (isApiError(err) && err.code === ApiErrorCodeEnum.LIMIT_REACHED) {
        setForm(null);
        setUpgradeOpen(true);
        reload(); // resync count – another teammate may have added tasks
        return true;
      }
      const retryable = isApiError(err) ? err.isRetryable : true;
      toast.error(getErrorMessage(err), retry && retryable ? { action: { label: "Retry", onClick: retry } } : undefined);
      return false;
    },
    [reload, toast],
  );

  // ---- actions ---------------------------------------------------------

  const openCreate = useCallback(() => {
    if (!permissions.canCreate) return;
    if (isLimitReached) setUpgradeOpen(true);
    else setForm({ mode: "create" });
  }, [permissions.canCreate, isLimitReached]);

  const submitForm = useCallback(
    async (values: Required<ICreateTaskRequest>) => {
      if (!form) return;
      try {
        if (form.mode === "create") {
          await createTask(values);
          toast.success("Task added");
        } else {
          await updateTask(form.task.id, values);
          toast.success("Task updated");
        }
        setForm(null);
      } catch (err) {
        if (isApiError(err) && err.code === ApiErrorCodeEnum.LIMIT_REACHED) {
          handleMutationError(err);
          return;
        }
        throw err; // form shows inline error + "Try again"
      }
    },
    [form, createTask, updateTask, toast, handleMutationError],
  );

  const changeStatus = useCallback(
    async function run(task: Task, next: TaskStatusEnum) {
      if (task.status === next) return;
      try {
        await updateTask(task.id, { status: next });
        if (next === TaskStatusEnum.DONE) toast.success("Nice — task completed");
      } catch (err) {
        handleMutationError(err, () => void run(task, next));
      }
    },
    [updateTask, toast, handleMutationError],
  );

  const toggleComplete = useCallback(
    (task: Task) => changeStatus(task, task.isDone ? TaskStatusEnum.TODO : TaskStatusEnum.DONE),
    [changeStatus],
  );

  const confirmDelete = useCallback(
    async (task: Task) => {
      await deleteTask(task.id); // throws → modal shows inline retry
      setDeleting(null);
      toast.success("Task deleted");
    },
    [deleteTask, toast],
  );

  const onEdit = useCallback((task: Task) => setForm({ mode: "edit", task }), []);
  const onDelete = useCallback((task: Task) => setDeleting(task), []);

  const onUpgrade = useCallback(() => {
    setUpgradeOpen(false);
    toast.info("Billing is coming soon — thanks for your interest!");
  }, [toast]);

  // ---- derived ---------------------------------------------------------

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: tasks.length, todo: 0, doing: 0, done: 0 };
    tasks.forEach((t) => c[t.status]++);
    return c;
  }, [tasks]);

  const filterOptions = useMemo<SegmentOption<Filter>[]>(
    () => [
      { value: "all", label: `All ${counts.all}` },
      ...STATUS_ORDER.map((s) => ({ value: s, label: `${STATUS_LABELS[s]} ${counts[s]}` })),
    ],
    [counts],
  );

  const visibleTasks = useMemo(
    () => (filter === "all" ? tasks : tasks.filter((t) => t.status === filter)),
    [tasks, filter],
  );

  // ---- render ----------------------------------------------------------

  const renderContent = () => {
    if (!hasData && (status === "loading" || status === "idle")) return <TaskSkeleton />;

    if (!hasData && status === "error") {
      return (
        <StateView
          role="alert"
          tone="danger"
          icon={<AlertIcon size={22} />}
          title="Couldn't load tasks"
          description={error ?? "Something went wrong."}
          action={
            <Button variant="primary" icon={<RefreshIcon size={16} />} onClick={reload}>
              Retry
            </Button>
          }
        />
      );
    }

    if (tasks.length === 0) {
      return (
        <StateView
          tone="accent"
          icon={<InboxIcon size={22} />}
          title={`No ${spaceLabel.toLowerCase()} tasks yet`}
          description={
            permissions.canCreate
              ? space === SpaceEnum.PERSONAL
                ? "Plan your day — add your first task. Only you can see this space."
                : "Get the team moving — add the first shared task."
              : "Nothing here yet. Tasks your team adds will show up here."
          }
          action={
            permissions.canCreate && (
              <Button variant="primary" icon={<PlusIcon size={16} />} onClick={openCreate}>
                Add first task
              </Button>
            )
          }
        />
      );
    }

    if (visibleTasks.length === 0) {
      return (
        <StateView
          compact
          title={`Nothing in “${STATUS_LABELS[filter as TaskStatusEnum]}”`}
          action={<Button variant="secondary" size="sm" onClick={() => setFilter("all")}>Show all tasks</Button>}
        />
      );
    }

    return (
      <TaskList
        tasks={visibleTasks}
        permissions={permissions}
        isPending={isPending}
        onToggleComplete={toggleComplete}
        onStatusChange={changeStatus}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
  };

  return (
    <section className={styles.board} aria-labelledby="board-title">
      <div className={styles.toolbar}>
        <div className={styles.titleRow}>
          <h2 id="board-title" className={styles.title}>
            Tasks
            {status === "loading" && hasData && <Spinner size={14} label="Refreshing" />}
          </h2>
          {permissions.canCreate ? (
            <Button className={styles.addInline} variant="primary" icon={<PlusIcon size={16} />} onClick={openCreate}>
              New task
            </Button>
          ) : (
            <span className={styles.readonly}>
              <LockIcon size={14} /> View only
            </span>
          )}
        </div>

        <UsageMeter count={meta.count} limit={meta.limit} onUpgrade={() => setUpgradeOpen(true)} />

        {tasks.length > 0 && (
          <div className={styles.filters}>
            <SegmentedControl ariaLabel="Filter by status" size="sm" options={filterOptions} value={filter} onChange={setFilter} />
          </div>
        )}
      </div>

      {hasData && status === "error" && (
        <div className={styles.inlineError} role="alert">
          <AlertIcon size={16} />
          <span>{error ?? "Couldn't refresh tasks."}</span>
          <Button size="sm" variant="secondary" onClick={reload}>Retry</Button>
        </div>
      )}

      <div className={styles.content}>{renderContent()}</div>

      {permissions.canCreate && (
        <div className={styles.fabBar}>
          <Button variant="primary" size="lg" block icon={<PlusIcon size={18} />} onClick={openCreate}>
            New task
          </Button>
        </div>
      )}

      <TaskFormModal
        open={!!form}
        task={form?.mode === "edit" ? form.task : null}
        onClose={() => setForm(null)}
        onSubmit={submitForm}
      />
      <ConfirmDeleteModal task={deleting} onClose={() => setDeleting(null)} onConfirm={confirmDelete} />
      <UpgradeModal
        open={upgradeOpen}
        limit={meta.limit}
        spaceLabel={spaceLabel}
        onClose={() => setUpgradeOpen(false)}
        onUpgrade={onUpgrade}
      />
    </section>
  );
}
