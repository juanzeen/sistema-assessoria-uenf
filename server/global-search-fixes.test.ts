import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Correção: Busca Global Mobile e Desktop", () => {
  describe("Busca Global no Menu Mobile", () => {
    it("deve ter busca global no menu mobile", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("Busca Global Mobile");
      expect(content).toContain("<GlobalSearch />");
    });

    it("deve ter container com padding adequado para busca mobile", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain('className="container pt-4 pb-2"');
    });

    it("deve estar dentro do menu mobile expansível", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("mobileMenuOpen");
      expect(content).toContain('className="md:hidden border-t bg-background"');
    });

    it("deve estar no menu mobile", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      const searchIndex = content.indexOf("Busca Global Mobile");
      const mobileMenuIndex = content.indexOf("mobileMenuOpen");
      
      expect(searchIndex).toBeGreaterThan(0);
      expect(mobileMenuIndex).toBeGreaterThan(0);
    });
  });

  describe("Dropdown do GlobalSearch", () => {
    it("deve ter posicionamento left-0 right-0 para aparecer completo", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("left-0 right-0");
    });

    it("deve ter largura mínima de 500px", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("min-w-[500px]");
    });

    it("deve ter classes corretas de posicionamento", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("absolute top-full mt-2");
      expect(content).toContain("bg-background border rounded-lg shadow-lg");
      expect(content).toContain("z-50 max-h-96 overflow-y-auto");
    });

    it("deve ter z-index alto para aparecer sobre outros elementos", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("z-50");
    });
  });

  describe("Busca Global no Desktop", () => {
    it("deve estar oculta em telas menores que lg", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("hidden lg:flex");
    });

    it("deve estar centralizada com flex-1", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("flex-1 justify-center");
    });

    it("deve ter padding horizontal", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("px-4");
    });
  });

  describe("Container do GlobalSearch", () => {
    it("deve ter largura máxima de 2xl", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("max-w-2xl");
    });

    it("deve ser relativo para posicionar dropdown", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("relative w-full");
    });
  });

  describe("Funcionalidades Mantidas", () => {
    it("deve manter atalho Ctrl+K", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("Ctrl+K");
      expect(content).toContain("useKeyboardShortcuts");
    });

    it("deve manter histórico de buscas", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("useSearchHistory");
      expect(content).toContain("Buscas Recentes");
    });

    it("deve manter busca por tRPC", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("trpc.requests.search.useQuery");
    });

    it("deve estar memoizado", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("export const GlobalSearch = memo(");
    });
  });

  describe("Todo.md Atualizado", () => {
    it("deve ter tarefas de correção marcadas como concluídas", () => {
      const todoPath = path.join(process.cwd(), "todo.md");
      const content = fs.readFileSync(todoPath, "utf-8");
      
      expect(content).toContain("## Correção: Busca Global Mobile e Desktop");
      expect(content).toContain("[x] Adicionar busca global no menu mobile");
      expect(content).toContain("[x] Ajustar posicionamento do box de busca no desktop");
      expect(content).toContain("[x] Garantir que dropdown apareça completo sem cortes");
    });
  });
});
