import { formatTaskLine, taskProgress } from "../core/entities/task.js";
import type { State } from "./state.js";

const HELP =
  "[↑/k] subir  [↓/j] descer  [space] concluir  [a] adicionar  [d] excluir  [q] sair";

export function render(state: State): string {
  const { completed, pending } = taskProgress(state.tasks);

  const lines = [
    "dot-tui — tarefas",
    `concluídas: ${completed}  pendentes: ${pending}`,
    "",
  ];

  if (state.tasks.length === 0) {
    lines.push("  Nenhuma tarefa. Pressione [a] para adicionar.");
  }

  state.tasks.forEach((task, index) => {
    const cursor = index === state.cursor ? ">" : " ";
    lines.push(`${cursor} ${formatTaskLine(task)}`);
  });

  lines.push("");

  if (state.mode === "add") {
    lines.push(`nova tarefa: ${state.draft}_`);
    lines.push("[enter] salvar  [esc] cancelar");
  } else {
    lines.push(HELP);
  }

  return `${lines.join("\n")}\n`;
}
