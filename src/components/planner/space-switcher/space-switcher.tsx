"use client";

import { SegmentedControl, SegmentOption } from "@/components/ui/segmented-control/segmented-control";
import { UserIcon, UsersIcon } from "@/components/ui/icons";
import { SPACE_LABELS } from "@/utils/constants";
import { SpaceEnum } from "@/utils/enums";

const OPTIONS: readonly SegmentOption<SpaceEnum>[] = [
  { value: SpaceEnum.PERSONAL, label: SPACE_LABELS[SpaceEnum.PERSONAL], icon: <UserIcon size={16} /> },
  { value: SpaceEnum.TEAM, label: SPACE_LABELS[SpaceEnum.TEAM], icon: <UsersIcon size={16} /> },
];

interface SpaceSwitcherProps {
  value: SpaceEnum;
  onChange: (space: SpaceEnum) => void;
}

export function SpaceSwitcher({ value, onChange }: SpaceSwitcherProps) {
  return <SegmentedControl ariaLabel="Space" options={OPTIONS} value={value} onChange={onChange} />;
}
