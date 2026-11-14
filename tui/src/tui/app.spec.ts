import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { describe, expect, it, vi } from "vitest";
import { run } from "./app.js";
import type { TaskService } from "../core/services/task.service.js";
import type { Key } from "./state.js";

function fakeService(tasks: { id: number; name: string; isCompleted: boolean }[] = []) {
  return {
    getTasks: vi.fn().mockImplementation(async () => [...tasks]),
    createTask: vi.fn().mockImplementation(async (input: { name: string }) => {
      const task = { id: tasks.length + 1, name: input.name, isCompleted: false };
      tasks.unshift(task);
      return task;
    }),
    toggleTask: vi.fn().mockImplementation(async (id: number) => {
      const task = tasks.find((t) => t.id === id);
      if (task) task.isCompleted = !task.isCompleted;
    }),
    deleteTask: vi.fn().mockImplementation(async (id: number) => {
      const index = tasks.findIndex((t) => t.id === id);
      if (index >= 0) tasks.splice(index, 1);
    }),
  } satisfies TaskService;
}

class FakeInput extends EventEmitter {
  isTTY = false;
  rawMode: boolean | null = null;
  paused = false;
  setRawMode(mode: boolean) {
    this.rawMode = mode;
  }
  pause() {
    this.paused = true;
    return this;
  }
}

function setup(service: TaskService) {
  const input = new FakeInput();
  const output = new PassThrough();
  const chunks: string[] = [];
  output.on("data", (chunk) => chunks.push(String(chunk)));

  const done = run(service, {
    input: input as unknown as NodeJS.ReadStream,
    output,
  });

  const send = (sequence: string, key: Partial<Key> = {}) =>
    input.emit("keypress", sequence, key);

  return {
    input,
    done,
    text: () => chunks.join(""),
    send,
  };
}

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 5));
}

const char = (value: string) => ({ name: value, sequence: value });

describe("run", () => {
  it("renderiza lista inicial", async () => {
    const session = setup(fakeService([{ id: 1, name: "pão", isCompleted: false }]));
    await settle();

    expect(session.text()).toContain("dot-tui — tarefas");
    expect(session.text()).toContain("> [ ] pão");

    session.send("q", char("q"));
    await session.done;
  });

  it("cria tarefa pelo modo adicionar", async () => {
    const service = fakeService();
    const session = setup(service);
    await settle();

    session.send("a", char("a"));
    await settle();
    expect(session.text()).toContain("nova tarefa: _");

    session.send("p", char("p"));
    session.send("\x7f", { name: "backspace" });
    for (const letter of ["p", "ã", "o"]) {
      session.send(letter, char(letter));
    }
    await settle();

    session.send("\r", { name: "return" });
    await settle();

    expect(service.createTask).toHaveBeenCalledWith({ name: "pão" });
    expect(session.text()).toContain("> [ ] pão");

    session.send("q", char("q"));
    await session.done;
  });

  it("cancela adição com escape", async () => {
    const service = fakeService();
    const session = setup(service);
    await settle();

    session.send("a", char("a"));
    session.send("\x1b", { name: "escape" });
    await settle();

    expect(service.createTask).not.toHaveBeenCalled();
    expect(session.text()).toContain("[↑/k] subir");

    session.send("q", char("q"));
    await session.done;
  });

  it("ignora enter com rascunho vazio", async () => {
    const service = fakeService();
    const session = setup(service);
    await settle();

    session.send("a", char("a"));
    session.send("\r", { name: "return" });
    await settle();

    expect(service.createTask).not.toHaveBeenCalled();

    session.send("q", char("q"));
    await session.done;
  });

  it("alterna conclusão com espaço", async () => {
    const service = fakeService([{ id: 3, name: "pão", isCompleted: false }]);
    const session = setup(service);
    await settle();

    session.send(" ", { name: "space" });
    await settle();

    expect(service.toggleTask).toHaveBeenCalledWith(3);
    expect(session.text()).toContain("> [x] pão");

    session.send("q", char("q"));
    await session.done;
  });

  it("exclui tarefa com d e ajusta cursor", async () => {
    const service = fakeService([{ id: 1, name: "pão", isCompleted: false }]);
    const session = setup(service);
    await settle();

    session.send("d", char("d"));
    await settle();

    expect(service.deleteTask).toHaveBeenCalledWith(1);
    expect(session.text()).toContain("Nenhuma tarefa");

    session.send("q", char("q"));
    await session.done;
  });

  it("navega entre tarefas", async () => {
    const service = fakeService([
      { id: 1, name: "a", isCompleted: false },
      { id: 2, name: "b", isCompleted: false },
    ]);
    const session = setup(service);
    await settle();

    session.send("\x1b[B", { name: "down" });
    await settle();
    expect(session.text()).toContain("> [ ] b");

    session.send("\x1b[A", { name: "up" });
    await settle();
    expect(session.text()).toContain("> [ ] a");

    session.send("q", char("q"));
    await session.done;
  });

  it("sai com ctrl+c", async () => {
    const session = setup(fakeService());
    await settle();

    session.send("\x03", { name: "c", ctrl: true });
    await session.done;

    expect(session.text()).toContain("Até logo!");
  });

  it("restaura cursor ao remover última tarefa da lista", async () => {
    const service = fakeService([
      { id: 1, name: "a", isCompleted: false },
      { id: 2, name: "b", isCompleted: false },
    ]);
    const session = setup(service);
    await settle();

    session.send("\x1b[B", { name: "down" });
    session.send("d", char("d"));
    await settle();

    expect(service.deleteTask).toHaveBeenCalledWith(2);
    expect(session.text()).toContain("> [ ] a");

    session.send("q", char("q"));
    await session.done;
    expect(session.text()).toContain("Até logo!");
  });
});
