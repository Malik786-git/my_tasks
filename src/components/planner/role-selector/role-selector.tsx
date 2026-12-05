"use client";

import { SegmentedControl, SegmentOption } from "@/components/ui/segmented-control/segmented-control";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/utils/constants";
import { TeamRoleEnum } from "@/utils/enums";
import styles from "./role-selector.module.scss";

const OPTIONS: readonly SegmentOption<TeamRoleEnum>[] = Object.values(TeamRoleEnum).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
  hint: ROLE_DESCRIPTIONS[role],
}));

interface RoleSelectorProps {
  value: TeamRoleEnum;
  onChange: (role: TeamRoleEnum) => void;
}

/** Demo control to test each team role. */
export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.labelRow}>
        <span className={styles.label} id="role-label">Viewing as</span>
        <span className={styles.hint}>{ROLE_DESCRIPTIONS[value]}</span>
      </div>
      <SegmentedControl ariaLabel="Team role" size="sm" options={OPTIONS} value={value} onChange={onChange} />
    </div>
  );
}
