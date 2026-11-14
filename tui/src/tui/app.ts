import { emitKeypressEvents } from "node:readline";
import type { TaskService } from "../core/services/task.service.js";
import { initialState, interpret, reduce, clampCursor } from "./state.js";
import type { Key } from "./state.js";
import { render } from "./render.js";

interface IO {
  input: NodeJS.ReadStream;
  output: NodeJS.WritableStream;
}

export async function run(service: TaskService, io: IO): Promise<void> {
  const { input, output } = io;
  emitKeypressEvents(input);

  const isTTY = input.isTTY === true;
  if (isTTY) {
    input.setRawMode(true);
    output.write("\x1b[?25l");
  }

  let state = initialState(await service.getTasks());

  const queue: Key[] = [];
  let resolveNext: ((key: Key) => void) | null = null;
  input.on("keypress", (sequence: string, key: Key) => {
    const pressed = { ...key, sequence };
    if (resolveNext) {
      const resolve = resolveNext;
      resolveNext = null;
      resolve(pressed);
    } else {
      queue.push(pressed);
    }
  });

  const nextKey = (): Promise<Key> => {
    const queued = queue.shift();
    if (queued) return Promise.resolve(queued);
    return new Promise((resolve) => (resolveNext = resolve));
  };


  const paint = () => {
    output.write("\x1b[2J\x1b[H");
    output.write(render(state));
  };

  const reload = async () => {
    state = { ...state, tasks: await service.getTasks() };
    state = { ...state, cursor: clampCursor(state.cursor, state.tasks.length) };
  };

  try {
    paint();
    while (!state.done) {
      const key = await nextKey();

      const command = interpret(state, key);
      state = reduce(state, key);

      if (command.type === "toggle") {
        await service.toggleTask(command.id);
        await reload();
      } else if (command.type === "delete") {
        await service.deleteTask(command.id);
        await reload();
      } else if (command.type === "add") {
        await service.createTask({ name: command.name });
        await reload();
      } else if (command.type === "quit") {
        state = { ...state, done: true };
      }

      if (!state.done) {
        paint();
      }
    }
  } finally {
    if (isTTY) {
      output.write("\x1b[?25h");
      input.setRawMode(false);
    }
    output.write("\x1b[2J\x1b[HAté logo!\n");
    input.pause();
  }
}
