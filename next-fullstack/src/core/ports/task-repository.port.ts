import type {
  CreateTaskInput,
  Task,
  TaskProgressByColor,
  TaskView,
  UpdateTaskInput,
} from "@/core/entities/task";

export interface TaskRepository {
  findById(id: number, userId: string): Promise<TaskView | null>;

  findAllByUser(userId: string): Promise<TaskView[]>;

  findProgressByColor(userId: string): Promise<TaskProgressByColor[]>;

  create(input: CreateTaskInput, userId: string): Promise<Task>;

  update(id: number, userId: string, input: UpdateTaskInput): Promise<void>;
}
