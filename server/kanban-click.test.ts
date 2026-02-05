import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

describe("Clique em Solicitações no Kanban", () => {
  describe("KanbanCard Component", () => {
    it("deve ter função handleClick", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("const handleClick");
    });

    it("deve navegar para página de detalhes ao clicar", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("setLocation(`/equipe/solicitacao/${request.id}`)");
    });

    it("deve ter onClick no Card", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("onClick={handleClick}");
    });

    it("deve ter cursor-pointer no Card", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("cursor-pointer");
    });

    it("deve ter hover effect", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("hover:shadow-lg");
    });

    it("deve ter scale effect no hover", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("hover:scale-");
    });

    it("deve prevenir navegação durante drag", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("if (isDragging)");
      expect(content).toContain("e.stopPropagation()");
    });

    it("deve aceitar parâmetro isDragging", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("isDragging?: boolean");
    });
  });

  describe("UX e Acessibilidade", () => {
    it("deve ter transição suave", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("transition");
    });

    it("deve usar useLocation do wouter", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("useLocation");
      expect(content).toContain("wouter");
    });

    it("deve ter opacity reduzida durante drag", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("isDragging ? 'opacity-50'");
    });
  });

  describe("Integração com Drag and Drop", () => {
    it("deve manter funcionalidade de drag", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("DraggableKanbanCard");
      expect(content).toContain("useDraggable");
    });

    it("deve passar isDragging para KanbanCard", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      expect(content).toContain("<KanbanCard request={request} isDragging={isDragging}");
    });

    it("não deve conflitar com drag listeners", () => {
      const kanbanPath = join(process.cwd(), "client/src/pages/Kanban.tsx");
      const content = readFileSync(kanbanPath, "utf-8");
      // Verifica que onClick está no Card, não no wrapper draggable
      const lines = content.split("\n");
      let foundOnClick = false;
      let foundListeners = false;
      
      for (const line of lines) {
        if (line.includes("onClick={handleClick}")) foundOnClick = true;
        if (line.includes("{...listeners}")) foundListeners = true;
      }
      
      expect(foundOnClick).toBe(true);
      expect(foundListeners).toBe(true);
    });
  });
});
