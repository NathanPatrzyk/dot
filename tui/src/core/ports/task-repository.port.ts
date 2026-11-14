import type {
  CreateTaskInput,
  Task,
  TaskView,
  UpdateTaskInput,
} from "../entities/task.js";

export interface TaskRepository {
  findById(id: number): Promise<TaskView | null>;

  findAll(): Promise<TaskView[]>;

  create(input: CreateTaskInput): Promise<Task>;

  update(id: number, input: UpdateTaskInput): Promise<void>;
}
