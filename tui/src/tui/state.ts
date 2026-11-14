import type { TaskView } from "../core/entities/task.js";

export type Mode = "list" | "add";

export interface State {
  tasks: TaskView[];
  cursor: number;
  mode: Mode;
  draft: string;
  done: boolean;
}

export interface Key {
  name?: string;
  sequence?: string;
  ctrl?: boolean;
}

export type Command =
  | { type: "none" }
  | { type: "toggle"; id: number }
  | { type: "delete"; id: number }
  | { type: "add"; name: string }
  | { type: "quit" };

export function initialState(tasks: TaskView[]): State {
  return { tasks, cursor: 0, mode: "list", draft: "", done: false };
}

export function clampCursor(cursor: number, taskCount: number): number {
  if (taskCount === 0) return 0;
  return Math.min(Math.max(cursor, 0), taskCount - 1);
}

export function reduce(state: State, key: Key): State {
  if (state.mode === "add") {
    return reduceAdd(state, key);
  }

  if (key.name === "up" || key.sequence === "k") {
    return { ...state, cursor: clampCursor(state.cursor - 1, state.tasks.length) };
  }

  if (key.name === "down" || key.sequence === "j") {
    return { ...state, cursor: clampCursor(state.cursor + 1, state.tasks.length) };
  }

  if (key.sequence === "a") {
    return { ...state, mode: "add", draft: "" };
  }

  if (key.sequence === "q" || (key.ctrl && key.sequence === "\u0003")) {
    return { ...state, done: true };
  }

  return state;
}

function reduceAdd(state: State, key: Key): State {
  if (key.name === "escape" || key.name === "return") {
    return { ...state, mode: "list" };
  }

  if (key.name === "backspace") {
    return { ...state, draft: state.draft.slice(0, -1) };
  }

  const sequence = key.sequence ?? "";
  if (sequence.length === 1 && sequence >= " ") {
    return { ...state, draft: state.draft + sequence };
  }

  return state;
}

export function interpret(state: State, key: Key): Command {
  if (state.mode === "add") {
    if (key.name === "return" && state.draft.trim().length > 0) {
      return { type: "add", name: state.draft.trim() };
    }
    return { type: "none" };
  }

  const task = state.tasks[state.cursor];

  if ((key.name === "space" || key.name === "return") && task) {
    return { type: "toggle", id: task.id };
  }

  if (key.sequence === "d" && task) {
    return { type: "delete", id: task.id };
  }

  if (key.sequence === "q" || (key.ctrl && key.sequence === "\u0003")) {
    return { type: "quit" };
  }

  return { type: "none" };
}
