import { describe, expect, it } from "vitest";
import {
  createTaskInputSchema,
  formatTaskLine,
  taskProgress,
  updateTaskInputSchema,
} from "./task.js";

describe("task entity", () => {
  it("formata tarefa pendente", () => {
    expect(formatTaskLine({ id: 1, name: "comprar pão", isCompleted: false })).toBe(
      "[ ] comprar pão",
    );
  });

  it("formata tarefa concluída", () => {
    expect(formatTaskLine({ id: 1, name: "comprar pão", isCompleted: true })).toBe(
      "[x] comprar pão",
    );
  });

  it("calcula progresso", () => {
    const tasks = [
      { id: 1, name: "a", isCompleted: true },
      { id: 2, name: "b", isCompleted: false },
      { id: 3, name: "c", isCompleted: false },
    ];
    expect(taskProgress(tasks)).toEqual({ completed: 1, pending: 2 });
    expect(taskProgress([])).toEqual({ completed: 0, pending: 0 });
  });

  it("valida nome obrigatório", () => {
    expect(createTaskInputSchema.safeParse({ name: "" }).success).toBe(false);
  });

  it("valida tamanho máximo do nome", () => {
    expect(createTaskInputSchema.safeParse({ name: "x".repeat(256) }).success).toBe(
      false,
    );
    expect(createTaskInputSchema.safeParse({ name: "x".repeat(255) }).success).toBe(
      true,
    );
  });

  it("rejeita data de exclusão no futuro", () => {
    const future = new Date(Date.now() + 60_000);
    expect(updateTaskInputSchema.safeParse({ deletedAt: future }).success).toBe(
      false,
    );
    expect(
      updateTaskInputSchema.safeParse({ deletedAt: new Date() }).success,
    ).toBe(true);
    expect(updateTaskInputSchema.safeParse({ deletedAt: null }).success).toBe(
      true,
    );
  });
});
