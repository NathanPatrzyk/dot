import { createDatabase } from "./adapters/db/database.js";
import { createTaskRepository } from "./adapters/repositories/task.repository.js";
import { createTaskService } from "./core/services/task.service.js";
import { run } from "./tui/app.js";

const dbPath = process.env.DOT_TUI_DB ?? "tasks.db";

const db = createDatabase(dbPath);
const service = createTaskService(createTaskRepository(db));

await run(service, { input: process.stdin, output: process.stdout });
