import { describe, expect, it } from "vitest";
import { initialState } from "./state.js";
import { render } from "./render.js";

describe("render", () => {
  it("mostra estado vazio", () => {
    const output = render(initialState([]));

    expect(output).toContain("dot-tui — tarefas");
    expect(output).toContain("concluídas: 0  pendentes: 0");
    expect(output).toContain("Nenhuma tarefa. Pressione [a] para adicionar.");
    expect(output).toContain("[↑/k] subir");
  });

  it("marca tarefa selecionada e resumo de progresso", () => {
    const output = render(
      initialState([
        { id: 1, name: "pão", isCompleted: false },
        { id: 2, name: "leite", isCompleted: true },
      ]),
    );

    expect(output).toContain("concluídas: 1  pendentes: 1");
    expect(output).toContain("> [ ] pão");
    expect(output).toContain("  [x] leite");
  });

  it("mostra prompt no modo adicionar", () => {
    const output = render({
      ...initialState([]),
      mode: "add",
      draft: "comprar",
    });

    expect(output).toContain("nova tarefa: comprar_");
    expect(output).toContain("[enter] salvar  [esc] cancelar");
    expect(output).not.toContain("[↑/k] subir");
  });
});
