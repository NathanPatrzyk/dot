import { describe, expect, it, vi } from "vitest";
import { createTaskService } from "./task.service.js";
import type { TaskRepository } from "../ports/task-repository.port.js";
import type { Task, TaskView } from "../entities/task.js";

function mockRepository(overrides: Partial<TaskRepository> = {}): TaskRepository {
  return {
    findById: vi.fn().mockResolvedValue(null),
    findAll: vi.fn().mockResolvedValue([]),
    create: vi.fn(),
    update: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

const taskView: TaskView = { id: 7, name: "pão", isCompleted: false };

describe("taskService", () => {
  it("lista tarefas", async () => {
    const repository = mockRepository({
      findAll: vi.fn().mockResolvedValue([taskView]),
    });
    const service = createTaskService(repository);

    expect(await service.getTasks()).toEqual([taskView]);
    expect(repository.findAll).toHaveBeenCalledOnce();
  });

  it("cria tarefa válida", async () => {
    const created: Task = {
      id: 1,
      name: "pão",
      isCompleted: false,
      createdAt: new Date(0),
      deletedAt: null,
    };
    const repository = mockRepository({
      create: vi.fn().mockResolvedValue(created),
    });
    const service = createTaskService(repository);

    expect(await service.createTask({ name: "pão" })).toEqual(created);
    expect(repository.create).toHaveBeenCalledWith({ name: "pão" });
  });

  it("rejeita nome inválido sem chamar o repositório", async () => {
    const repository = mockRepository();
    const service = createTaskService(repository);

    await expect(service.createTask({ name: "" })).rejects.toThrow();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("alterna tarefa pendente para concluída", async () => {
    const repository = mockRepository({
      findById: vi.fn().mockResolvedValue(taskView),
    });
    const service = createTaskService(repository);

    await service.toggleTask(7);

    expect(repository.update).toHaveBeenCalledWith(7, { isCompleted: true });
  });

  it("alterna tarefa concluída para pendente", async () => {
    const repository = mockRepository({
      findById: vi.fn().mockResolvedValue({ ...taskView, isCompleted: true }),
    });
    const service = createTaskService(repository);

    await service.toggleTask(7);

    expect(repository.update).toHaveBeenCalledWith(7, { isCompleted: false });
  });

  it("lança erro ao alternar tarefa inexistente", async () => {
    const repository = mockRepository();
    const service = createTaskService(repository);

    await expect(service.toggleTask(99)).rejects.toThrow(
      "Tarefa não encontrada.",
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("exclui tarefa com soft delete", async () => {
    const repository = mockRepository();
    const service = createTaskService(repository);

    await service.deleteTask(7);

    const [id, input] = (repository.update as ReturnType<typeof vi.fn>).mock
      .calls[0]!;
    expect(id).toBe(7);
    expect(input.deletedAt).toBeInstanceOf(Date);
  });
});
