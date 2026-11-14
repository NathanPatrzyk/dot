import { CreateTaskInput } from "@/core/entities/task";
import { TaskRepository } from "@/core/ports/task-repository.port";

export function createTaskService(taskRepository: TaskRepository) {
  async function getTasks(userId: string) {
    return taskRepository.findAllByUser(userId);
  }

  async function getProgressByColor(userId: string) {
    return taskRepository.findProgressByColor(userId);
  }

  async function toggleTask(id: number, userId: string) {
    const task = await taskRepository.findById(id, userId);

    if (!task) {
      throw new Error("Tarefa não encontrada.");
    }

    await taskRepository.update(id, userId, { isCompleted: !task.isCompleted });
  }

  async function deleteTask(id: number, userId: string) {
    await taskRepository.update(id, userId, { deletedAt: new Date() });
  }

  async function createTask(input: CreateTaskInput, userId: string) {
    return taskRepository.create(input, userId);
  }

  return { getTasks, getProgressByColor, toggleTask, deleteTask, createTask };
}
