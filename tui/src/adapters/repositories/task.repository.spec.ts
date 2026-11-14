import { describe, expect, it } from "vitest";
import { createDatabase } from "../db/database.js";
import { createTaskRepository } from "./task.repository.js";

function setup() {
  const db = createDatabase(":memory:");
  return createTaskRepository(db);
}

describe("taskRepository", () => {
  it("cria e encontra tarefa por id", async () => {
    const repository = setup();
    const task = await repository.create({ name: "pão" });

    expect(task).toMatchObject({
      id: 1,
      name: "pão",
      isCompleted: false,
      deletedAt: null,
    });
    expect(task.createdAt).toBeInstanceOf(Date);

    expect(await repository.findById(1)).toEqual({
      id: 1,
      name: "pão",
      isCompleted: false,
    });
  });

  it("retorna null para id inexistente", async () => {
    const repository = setup();
    expect(await repository.findById(42)).toBeNull();
  });

  it("lista tarefas mais recentes primeiro", async () => {
    const repository = setup();
    await repository.create({ name: "primeira" });
    await repository.create({ name: "segunda" });

    expect((await repository.findAll()).map((t) => t.name)).toEqual([
      "segunda",
      "primeira",
    ]);
  });

  it("atualiza nome", async () => {
    const repository = setup();
    await repository.create({ name: "pão" });
    await repository.update(1, { name: "leite" });

    expect((await repository.findById(1))?.name).toBe("leite");
  });

  it("atualiza conclusão", async () => {
    const repository = setup();
    await repository.create({ name: "pão" });
    await repository.update(1, { isCompleted: true });

    expect((await repository.findById(1))?.isCompleted).toBe(true);
  });

  it("soft delete oculta tarefa das listagens", async () => {
    const repository = setup();
    await repository.create({ name: "pão" });
    await repository.update(1, { deletedAt: new Date() });

    expect(await repository.findAll()).toEqual([]);
    expect(await repository.findById(1)).toBeNull();
  });

  it("update vazio não altera a tarefa", async () => {
    const repository = setup();
    await repository.create({ name: "pão" });
    await repository.update(1, {});

    expect((await repository.findById(1))?.name).toBe("pão");
  });

  it("interpreta linha com deleted_at preenchido", async () => {
    const db = createDatabase(":memory:");
    const repository = createTaskRepository(db);
    await repository.create({ name: "pão" });
    db.prepare("UPDATE tasks SET deleted_at = unixepoch(), is_completed = 1 WHERE id = 1").run();

    expect(await repository.findAll()).toEqual([]);
    const deleted = db.prepare("SELECT * FROM tasks WHERE id = 1").get() as {
      deleted_at: number;
    };
    expect(deleted.deleted_at).toBeGreaterThan(0);
  });
});
