import type { DatabaseSync } from "node:sqlite";
import type { TaskRepository } from "../../core/ports/task-repository.port.js";
import type {
  CreateTaskInput,
  Task,
  TaskView,
  UpdateTaskInput,
} from "../../core/entities/task.js";

type TaskRow = {
  id: number;
  name: string;
  is_completed: number;
  created_at: number;
  deleted_at: number | null;
};

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    name: row.name,
    isCompleted: row.is_completed === 1,
    createdAt: new Date(row.created_at * 1000),
    deletedAt: row.deleted_at === null ? null : new Date(row.deleted_at * 1000),
  };
}

function toView(task: Task): TaskView {
  return { id: task.id, name: task.name, isCompleted: task.isCompleted };
}

export function createTaskRepository(db: DatabaseSync): TaskRepository {
  async function findById(id: number): Promise<TaskView | null> {
    const row = db
      .prepare(
        "SELECT * FROM tasks WHERE id = ? AND deleted_at IS NULL",
      )
      .get(id) as TaskRow | undefined;

    return row ? toView(toTask(row)) : null;
  }

  async function findAll(): Promise<TaskView[]> {
    const rows = db
      .prepare("SELECT * FROM tasks WHERE deleted_at IS NULL ORDER BY id DESC")
      .all() as TaskRow[];

    return rows.map((row) => toView(toTask(row)));
  }

  async function create(input: CreateTaskInput): Promise<Task> {
    const { lastInsertRowid } = db
      .prepare("INSERT INTO tasks (name) VALUES (?)")
      .run(input.name);

    const row = db
      .prepare("SELECT * FROM tasks WHERE id = ?")
      .get(Number(lastInsertRowid)) as TaskRow;

    return toTask(row);
  }

  async function update(id: number, input: UpdateTaskInput): Promise<void> {
    if (input.name !== undefined) {
      db.prepare("UPDATE tasks SET name = ? WHERE id = ?").run(input.name, id);
    }

    if (input.isCompleted !== undefined) {
      db.prepare("UPDATE tasks SET is_completed = ? WHERE id = ?").run(
        input.isCompleted ? 1 : 0,
        id,
      );
    }

    if (input.deletedAt) {
      db.prepare("UPDATE tasks SET deleted_at = ? WHERE id = ?").run(
        Math.floor(input.deletedAt.getTime() / 1000),
        id,
      );
    }
  }

  return { findById, findAll, create, update };
}
