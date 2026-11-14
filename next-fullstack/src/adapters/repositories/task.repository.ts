import { TaskRepository } from "@/core/ports/task-repository.port";
import { GetDb } from "./database.type";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { categories, tasks } from "@/adapters/db/schema";
import { CreateTaskInput, UpdateTaskInput } from "@/core/entities/task";
import {
  CategoryColor,
  DEFAULT_CATEGORY_COLOR,
} from "@/core/entities/category";

export function createTaskRepository(getDb: GetDb): TaskRepository {
  async function findById(id: number, userId: string) {
    const db = getDb();

    const task = await db.query.tasks.findFirst({
      where: and(eq(tasks.id, id), eq(tasks.userId, userId)),
      columns: { id: true, name: true, isCompleted: true, categoryId: true },
    });

    return task ?? null;
  }

  async function findAllByUser(userId: string) {
    const db = getDb();

    return db.query.tasks.findMany({
      where: and(eq(tasks.userId, userId), isNull(tasks.deletedAt)),
      columns: { id: true, name: true, isCompleted: true, categoryId: true },
      orderBy: desc(tasks.id),
    });
  }

  async function findProgressByColor(userId: string) {
    const db = getDb();

    const rows = await db
      .select({
        color: categories.color,
        completed:
          sql<number>`sum(case when ${tasks.isCompleted} then 1 else 0 end)`.mapWith(
            Number,
          ),
        pending:
          sql<number>`sum(case when ${tasks.isCompleted} then 0 else 1 end)`.mapWith(
            Number,
          ),
      })
      .from(tasks)
      .leftJoin(categories, eq(tasks.categoryId, categories.id))
      .where(and(eq(tasks.userId, userId), isNull(tasks.deletedAt)))
      .groupBy(categories.color);

    return rows.map((row) => ({
      color: (row.color ?? DEFAULT_CATEGORY_COLOR) as CategoryColor,
      completed: row.completed,
      pending: row.pending,
    }));
  }

  async function create(input: CreateTaskInput, userId: string) {
    const db = getDb();

    const [task] = await db
      .insert(tasks)
      .values({ ...input, userId })
      .returning();

    return task;
  }

  async function update(id: number, userId: string, input: UpdateTaskInput) {
    const db = getDb();

    await db
      .update(tasks)
      .set(input)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
  }

  return { findById, findAllByUser, findProgressByColor, create, update };
}
