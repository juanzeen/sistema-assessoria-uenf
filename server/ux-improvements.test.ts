import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("UX Improvements: Atalhos, Busca e Tema", () => {
  describe("Atalhos de Teclado", () => {
    it("deve ter hook useKeyboardShortcuts criado", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      expect(fs.existsSync(hookPath)).toBe(true);
      
      const content = fs.readFileSync(hookPath, "utf-8");
      expect(content).toContain("useKeyboardShortcuts");
      expect(content).toContain("useNavigationShortcuts");
    });

    it("deve ter atalhos Alt+1 a Alt+6 configurados", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      const content = fs.readFileSync(hookPath, "utf-8");
      
      // Verificar que os atalhos estão definidos
      expect(content).toContain('key: "1"');
      expect(content).toContain('key: "2"');
      expect(content).toContain('key: "3"');
      expect(content).toContain('key: "4"');
      expect(content).toContain('key: "5"');
      expect(content).toContain('key: "6"');
      expect(content).toContain("alt: true");
    });

    it("deve ter indicadores visuais de atalhos no Header", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que há badges com atalhos
      expect(content).toContain("shortcut");
      expect(content).toContain("Alt+1");
      expect(content).toContain("Alt+2");
      expect(content).toContain("<kbd");
    });

    it("deve usar hook de atalhos no Header", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("useNavigationShortcuts");
    });
  });

  describe("Busca Global", () => {
    it("deve ter componente GlobalSearch criado", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      expect(fs.existsSync(searchPath)).toBe(true);
      
      const content = fs.readFileSync(searchPath, "utf-8");
      expect(content).toContain("GlobalSearch");
      expect(content).toContain("memo");
    });

    it("deve ter rota de busca no backend", () => {
      const routersPath = path.join(process.cwd(), "server/routers.ts");
      const content = fs.readFileSync(routersPath, "utf-8");
      
      expect(content).toContain("search: protectedProcedure");
      expect(content).toContain("query: z.string()");
    });

    it("deve buscar por número, descrição e solicitante", () => {
      const routersPath = path.join(process.cwd(), "server/routers.ts");
      const content = fs.readFileSync(routersPath, "utf-8");
      
      expect(content).toContain("matchesId");
      expect(content).toContain("matchesDescription");
      expect(content).toContain("matchesRequester");
    });

    it("deve ter atalho Ctrl+K para focar busca", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain('key: "k"');
      expect(content).toContain("ctrl: true");
    });

    it("deve estar integrado no Header", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("GlobalSearch");
      expect(content).toContain("<GlobalSearch />");
    });

    it("deve usar tRPC para busca", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("trpc.requests.search.useQuery");
    });

    it("deve limitar resultados a 10", () => {
      const routersPath = path.join(process.cwd(), "server/routers.ts");
      const content = fs.readFileSync(routersPath, "utf-8");
      
      expect(content).toContain("slice(0, 10)");
    });
  });

  describe("Toggle de Tema", () => {
    it("deve ter componente ThemeToggle criado", () => {
      const togglePath = path.join(process.cwd(), "client/src/components/ThemeToggle.tsx");
      expect(fs.existsSync(togglePath)).toBe(true);
      
      const content = fs.readFileSync(togglePath, "utf-8");
      expect(content).toContain("ThemeToggle");
      expect(content).toContain("memo");
    });

    it("deve ter ícones de lua e sol", () => {
      const togglePath = path.join(process.cwd(), "client/src/components/ThemeToggle.tsx");
      const content = fs.readFileSync(togglePath, "utf-8");
      
      expect(content).toContain("Moon");
      expect(content).toContain("Sun");
    });

    it("deve usar hook useTheme", () => {
      const togglePath = path.join(process.cwd(), "client/src/components/ThemeToggle.tsx");
      const content = fs.readFileSync(togglePath, "utf-8");
      
      expect(content).toContain("useTheme");
      expect(content).toContain("toggleTheme");
    });

    it("deve estar integrado no Header", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("ThemeToggle");
      expect(content).toContain("<ThemeToggle />");
    });

    it("deve ter ThemeProvider com switchable ativado", () => {
      const appPath = path.join(process.cwd(), "client/src/App.tsx");
      const content = fs.readFileSync(appPath, "utf-8");
      
      expect(content).toContain("switchable");
    });

    it("deve ter tema escuro configurado no CSS", () => {
      const cssPath = path.join(process.cwd(), "client/src/index.css");
      const content = fs.readFileSync(cssPath, "utf-8");
      
      expect(content).toContain(".dark");
      expect(content).toContain("--background:");
      expect(content).toContain("--foreground:");
    });

    it("deve persistir tema no localStorage", () => {
      const contextPath = path.join(process.cwd(), "client/src/contexts/ThemeContext.tsx");
      const content = fs.readFileSync(contextPath, "utf-8");
      
      expect(content).toContain("localStorage");
      expect(content).toContain('localStorage.getItem("theme")');
      expect(content).toContain('localStorage.setItem("theme"');
    });
  });

  describe("Integração Geral", () => {
    it("deve ter todas as melhorias no Header", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar imports
      expect(content).toContain("useNavigationShortcuts");
      expect(content).toContain("GlobalSearch");
      expect(content).toContain("ThemeToggle");
      
      // Verificar uso
      expect(content).toContain("useNavigationShortcuts()");
      expect(content).toContain("<GlobalSearch />");
      expect(content).toContain("<ThemeToggle />");
    });

    it("deve ter todo.md atualizado com tarefas concluídas", () => {
      const todoPath = path.join(process.cwd(), "todo.md");
      const content = fs.readFileSync(todoPath, "utf-8");
      
      expect(content).toContain("## Melhorias de UX: Atalhos, Busca e Tema");
      expect(content).toContain("[x] Criar hook useKeyboardShortcuts");
      expect(content).toContain("[x] Criar componente GlobalSearch");
      expect(content).toContain("[x] Adicionar botão de toggle de tema");
    });

    it("deve manter Header memoizado", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("export const Header = memo(");
      expect(content).toContain('Header.displayName = "Header"');
    });

    it("deve manter otimizações de performance", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("useCallback");
      expect(content).toContain("useMemo");
      expect(content).toContain("memo(");
    });
  });
});
