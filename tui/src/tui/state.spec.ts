import { describe, expect, it } from "vitest";
import {
  clampCursor,
  initialState,
  interpret,
  reduce,
} from "./state.js";
import type { TaskView } from "../core/entities/task.js";
import type { State } from "./state.js";

const tasks: TaskView[] = [
  { id: 1, name: "a", isCompleted: false },
  { id: 2, name: "b", isCompleted: true },
];

describe("clampCursor", () => {
  it("zera cursor sem tarefas", () => {
    expect(clampCursor(5, 0)).toBe(0);
  });

  it("limita dentro do intervalo", () => {
    expect(clampCursor(-1, 2)).toBe(0);
    expect(clampCursor(2, 2)).toBe(1);
    expect(clampCursor(1, 2)).toBe(1);
  });
});

describe("reduce — modo lista", () => {
  it("navega para baixo e para cima com setas e j/k", () => {
    let state = initialState(tasks);
    state = reduce(state, { name: "down" });
    expect(state.cursor).toBe(1);

    state = reduce(state, { sequence: "j" });
    expect(state.cursor).toBe(1);

    state = reduce(state, { name: "up" });
    expect(state.cursor).toBe(0);

    state = reduce(state, { sequence: "k" });
    expect(state.cursor).toBe(0);
  });

  it("entra no modo adicionar", () => {
    const state = reduce({ ...initialState(tasks), draft: "xyz" }, { sequence: "a" });
    expect(state.mode).toBe("add");
    expect(state.draft).toBe("");
  });

  it("sai com q", () => {
    expect(reduce(initialState(tasks), { sequence: "q" }).done).toBe(true);
  });

  it("sai com ctrl+c", () => {
    expect(
      reduce(initialState(tasks), { sequence: "", ctrl: true }).done,
    ).toBe(true);
  });

  it("ignora teclas desconhecidas", () => {
    const state = initialState(tasks);
    expect(reduce(state, { sequence: "x" })).toBe(state);
  });
});

describe("reduce — modo adicionar", () => {
  const adding = { ...initialState(tasks), mode: "add" as const };

  it("acumula caracteres", () => {
    let state: State = adding;
    state = reduce(state, { name: "a", sequence: "a" });
    state = reduce(state, { sequence: "b" });
    expect(state.draft).toBe("ab");
  });

  it("apaga com backspace", () => {
    const state = reduce({ ...adding, draft: "ab" }, { name: "backspace" });
    expect(state.draft).toBe("a");
  });

  it("cancela com escape", () => {
    const state = reduce({ ...adding, draft: "ab" }, { name: "escape" });
    expect(state.mode).toBe("list");
    expect(state.draft).toBe("ab");
  });

  it("confirma com enter", () => {
    const state = reduce({ ...adding, draft: "ab" }, { name: "return" });
    expect(state.mode).toBe("list");
  });

  it("ignora teclas de controle multi-caractere", () => {
    const state = reduce(adding, { name: "f1", sequence: "\x1b[11~" });
    expect(state.draft).toBe("");
    expect(state).toEqual(adding);
  });
});

describe("interpret", () => {
  it("alterna tarefa com espaço ou enter", () => {
    const state = initialState(tasks);
    expect(interpret(state, { name: "space" })).toEqual({
      type: "toggle",
      id: 1,
    });
    expect(interpret(state, { name: "return" })).toEqual({
      type: "toggle",
      id: 1,
    });
  });

  it("não alterna sem tarefa sob o cursor", () => {
    expect(interpret(initialState([]), { name: "space" })).toEqual({
      type: "none",
    });
  });

  it("exclui tarefa com d", () => {
    const state = { ...initialState(tasks), cursor: 1 };
    expect(interpret(state, { sequence: "d" })).toEqual({
      type: "delete",
      id: 2,
    });
  });

  it("não exclui sem tarefa sob o cursor", () => {
    expect(interpret(initialState([]), { sequence: "d" })).toEqual({
      type: "none",
    });
  });

  it("sai com q ou ctrl+c", () => {
    const state = initialState(tasks);
    expect(interpret(state, { sequence: "q" })).toEqual({ type: "quit" });
    expect(interpret(state, { sequence: "", ctrl: true })).toEqual({
      type: "quit",
    });
  });

  it("adiciona tarefa ao confirmar no modo adicionar", () => {
    const state = { ...initialState(tasks), mode: "add" as const, draft: " pão " };
    expect(interpret(state, { name: "return" })).toEqual({
      type: "add",
      name: "pão",
    });
  });

  it("não adiciona com rascunho vazio", () => {
    const state = { ...initialState(tasks), mode: "add" as const, draft: "  " };
    expect(interpret(state, { name: "return" })).toEqual({ type: "none" });
    expect(interpret(state, { sequence: "a" })).toEqual({ type: "none" });
  });

  it("ignora teclas comuns no modo lista", () => {
    expect(interpret(initialState(tasks), { sequence: "x" })).toEqual({
      type: "none",
    });
  });
});
