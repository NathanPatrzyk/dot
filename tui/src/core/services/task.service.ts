import { createTaskInputSchema } from "../entities/task.js";
import type { CreateTaskInput } from "../entities/task.js";
import type { TaskRepository } from "../ports/task-repository.port.js";

export function createTaskService(taskRepository: TaskRepository) {
  async function getTasks() {
    return taskRepository.findAll();
  }

  async function createTask(input: CreateTaskInput) {
    const parsed = createTaskInputSchema.parse(input);
    return taskRepository.create(parsed);
  }

  async function toggleTask(id: number) {
    const task = await taskRepository.findById(id);

    if (!task) {
      throw new Error("Tarefa não encontrada.");
    }

    await taskRepository.update(id, { isCompleted: !task.isCompleted });
  }

  async function deleteTask(id: number) {
    await taskRepository.update(id, { deletedAt: new Date() });
  }

  return { getTasks, createTask, toggleTask, deleteTask };
}

export type TaskService = ReturnType<typeof createTaskService>;
