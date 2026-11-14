"use client";

import { CATEGORY_COLORS, type CategoryColor } from "@/core/entities/category";
import { DotItem } from "./dot-item";
import { TaskProgressByColor } from "@/core/entities/task";

const DOT_COLOR_CLASSES: Record<CategoryColor, string> = {
  red: "bg-red-500",
  orange: "bg-orange-500",
  yellow: "bg-yellow-500",
  lime: "bg-lime-500",
  green: "bg-green-500",
  cyan: "bg-cyan-500",
  blue: "bg-blue-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500",
};

type DotContainerProps =
  | {
      scope: "category";
      color: CategoryColor;
      completed: number;
      pending: number;
    }
  | {
      scope: "global";
      groups: TaskProgressByColor[];
    };

function getProgressLabel(completed: number, pending: number) {
  return `${completed} de ${completed + pending} tarefas concluídas.`;
}

export function DotContainer(props: Readonly<DotContainerProps>) {
  if (props.scope === "global") {
    const groups = [...props.groups].sort(
      (a, b) =>
        CATEGORY_COLORS.indexOf(a.color) - CATEGORY_COLORS.indexOf(b.color),
    );
    const completed = groups.reduce(
      (total, group) => total + group.completed,
      0,
    );
    const pending = groups.reduce((total, group) => total + group.pending, 0);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: completed }, (_, i) => (
        <DotItem key={`completed-${i}`} className={DOT_COLOR_CLASSES[color]} />
      ))}
      {Array.from({ length: pending }, (_, i) => (
        <DotItem key={`pending-${i}`} className="bg-input" />
      ))}
    </div>
  );
}
