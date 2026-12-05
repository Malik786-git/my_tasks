"use client";

import { usePlanner } from "@/context/planner-context";
import { ErrorBoundary } from "@/components/common/error-boundary/error-boundary";
import { Toaster } from "@/components/ui/toaster/toaster";
import { AppHeader } from "../app-header/app-header";
import { SpaceSwitcher } from "../space-switcher/space-switcher";
import { RoleSelector } from "../role-selector/role-selector";
import { TaskBoard } from "../task-board/task-board";
import { TaskSkeleton } from "../task-skeleton/task-skeleton";
import { SpaceEnum } from "@/utils/enums";
import styles from "./planner-page.module.scss";

const SPACE_COPY: Record<SpaceEnum, { title: string; subtitle: string }> = {
  [SpaceEnum.PERSONAL]: { title: "Personal", subtitle: "Private to you on this device." },
  [SpaceEnum.TEAM]: { title: "Team", subtitle: "Shared with everyone on the team." },
};

export function PlannerPage() {
  const { hydrated, space, setSpace, teamRole, setTeamRole } = usePlanner();
  const copy = SPACE_COPY[space];

  return (
    <div className={styles.shell}>
      <AppHeader />

      <main className={styles.main}>
        <ErrorBoundary name="Controls" compact>
          <section className={styles.controls} aria-label="Workspace settings">
            <div className={styles.heading}>
              <h1 className={styles.h1}>{copy.title}</h1>
              <p className={styles.subtitle}>{copy.subtitle}</p>
            </div>
            <SpaceSwitcher value={space} onChange={setSpace} />
            {space === SpaceEnum.TEAM && (
              <div className={styles.roleCard}>
                <RoleSelector value={teamRole} onChange={setTeamRole} />
              </div>
            )}
          </section>
        </ErrorBoundary>

        <ErrorBoundary name="Tasks" resetKeys={[space]}>
          {hydrated ? <TaskBoard key={space} /> : <TaskSkeleton />}
        </ErrorBoundary>
      </main>

      <Toaster />
    </div>
  );
}
