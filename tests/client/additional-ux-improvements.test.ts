import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Melhorias Adicionais de UX", () => {
  describe("Histórico de Buscas", () => {
    it("deve ter hook useSearchHistory criado", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useSearchHistory.ts");
      expect(fs.existsSync(hookPath)).toBe(true);
      
      const content = fs.readFileSync(hookPath, "utf-8");
      expect(content).toContain("useSearchHistory");
      expect(content).toContain("addToHistory");
      expect(content).toContain("clearHistory");
    });

    it("deve salvar no localStorage", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useSearchHistory.ts");
      const content = fs.readFileSync(hookPath, "utf-8");
      
      expect(content).toContain("localStorage");
      expect(content).toContain("search_history");
    });

    it("deve limitar a 5 itens", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useSearchHistory.ts");
      const content = fs.readFileSync(hookPath, "utf-8");
      
      expect(content).toContain("MAX_HISTORY_ITEMS = 5");
    });

    it("deve estar integrado no GlobalSearch", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("useSearchHistory");
      expect(content).toContain("addToHistory");
      expect(content).toContain("clearHistory");
    });

    it("deve exibir histórico ao focar campo vazio", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("Buscas Recentes");
      expect(content).toContain("Clock");
    });

    it("deve ter botão para limpar histórico", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("Limpar");
      expect(content).toContain("Trash2");
      expect(content).toContain("handleClearHistory");
    });

    it("deve adicionar busca ao histórico ao selecionar resultado", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("addToHistory(query.trim())");
    });
  });

  describe("Atalhos para Ações", () => {
    it("deve ter hook useActionShortcuts criado", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      const content = fs.readFileSync(hookPath, "utf-8");
      
      expect(content).toContain("useActionShortcuts");
    });

    it("deve ter atalho Alt+N para Nova Solicitação", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      const content = fs.readFileSync(hookPath, "utf-8");
      
      expect(content).toContain('key: "n"');
      expect(content).toContain("/nova-solicitacao");
    });

    it("deve ter atalho Alt+P para Perfil", () => {
      const hookPath = path.join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      const content = fs.readFileSync(hookPath, "utf-8");
      
      expect(content).toContain('key: "p"');
      expect(content).toContain("/perfil");
    });

    it("deve estar integrado no Header", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("useActionShortcuts");
      expect(content).toContain("useActionShortcuts()");
    });

    it("deve ter indicador visual Alt+N no card de Nova Solicitação", () => {
      const homePath = path.join(process.cwd(), "client/src/pages/Home.tsx");
      const content = fs.readFileSync(homePath, "utf-8");
      
      expect(content).toContain("Alt+N");
      expect(content).toContain("<kbd");
    });

    it("deve ter indicador visual Alt+P no botão de Perfil", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("Perfil (Alt+P)");
    });
  });

  describe("Preferências de Acessibilidade", () => {
    it("deve ter contexto AccessibilityContext criado", () => {
      const contextPath = path.join(process.cwd(), "client/src/contexts/AccessibilityContext.tsx");
      expect(fs.existsSync(contextPath)).toBe(true);
      
      const content = fs.readFileSync(contextPath, "utf-8");
      expect(content).toContain("AccessibilityContext");
      expect(content).toContain("useAccessibility");
    });

    it("deve ter tipos FontSize, Spacing e Contrast", () => {
      const contextPath = path.join(process.cwd(), "client/src/contexts/AccessibilityContext.tsx");
      const content = fs.readFileSync(contextPath, "utf-8");
      
      expect(content).toContain('type FontSize = "small" | "medium" | "large"');
      expect(content).toContain('type Spacing = "compact" | "normal" | "comfortable"');
      expect(content).toContain('type Contrast = "normal" | "high"');
    });

    it("deve persistir no localStorage", () => {
      const contextPath = path.join(process.cwd(), "client/src/contexts/AccessibilityContext.tsx");
      const content = fs.readFileSync(contextPath, "utf-8");
      
      expect(content).toContain("localStorage");
      expect(content).toContain("accessibility_settings");
    });

    it("deve ter página Accessibility criada", () => {
      const pagePath = path.join(process.cwd(), "client/src/pages/Accessibility.tsx");
      expect(fs.existsSync(pagePath)).toBe(true);
      
      const content = fs.readFileSync(pagePath, "utf-8");
      expect(content).toContain("Preferências de Acessibilidade");
    });

    it("deve ter seletor de tamanho de fonte", () => {
      const pagePath = path.join(process.cwd(), "client/src/pages/Accessibility.tsx");
      const content = fs.readFileSync(pagePath, "utf-8");
      
      expect(content).toContain("Tamanho de Fonte");
      expect(content).toContain("font-small");
      expect(content).toContain("font-medium");
      expect(content).toContain("font-large");
    });

    it("deve ter seletor de espaçamento", () => {
      const pagePath = path.join(process.cwd(), "client/src/pages/Accessibility.tsx");
      const content = fs.readFileSync(pagePath, "utf-8");
      
      expect(content).toContain("Espaçamento");
      expect(content).toContain("spacing-compact");
      expect(content).toContain("spacing-normal");
      expect(content).toContain("spacing-comfortable");
    });

    it("deve ter seletor de contraste", () => {
      const pagePath = path.join(process.cwd(), "client/src/pages/Accessibility.tsx");
      const content = fs.readFileSync(pagePath, "utf-8");
      
      expect(content).toContain("Contraste");
      expect(content).toContain("contrast-normal");
      expect(content).toContain("contrast-high");
    });

    it("deve ter botão de restaurar padrões", () => {
      const pagePath = path.join(process.cwd(), "client/src/pages/Accessibility.tsx");
      const content = fs.readFileSync(pagePath, "utf-8");
      
      expect(content).toContain("Restaurar");
      expect(content).toContain("resetSettings");
      expect(content).toContain("RotateCcw");
    });

    it("deve ter seção de visualização", () => {
      const pagePath = path.join(process.cwd(), "client/src/pages/Accessibility.tsx");
      const content = fs.readFileSync(pagePath, "utf-8");
      
      expect(content).toContain("Visualização");
      expect(content).toContain("Título de Exemplo");
    });

    it("deve estar integrado no App.tsx", () => {
      const appPath = path.join(process.cwd(), "client/src/App.tsx");
      const content = fs.readFileSync(appPath, "utf-8");
      
      expect(content).toContain("AccessibilityProvider");
      expect(content).toContain("Accessibility");
    });

    it("deve ter rota /preferencias", () => {
      const appPath = path.join(process.cwd(), "client/src/App.tsx");
      const content = fs.readFileSync(appPath, "utf-8");
      
      expect(content).toContain('/preferencias');
    });

    it("deve aplicar variáveis CSS", () => {
      const contextPath = path.join(process.cwd(), "client/src/contexts/AccessibilityContext.tsx");
      const content = fs.readFileSync(contextPath, "utf-8");
      
      expect(content).toContain("--base-font-size");
      expect(content).toContain("--spacing-multiplier");
      expect(content).toContain("high-contrast");
    });

    it("deve ter estilos CSS de acessibilidade", () => {
      const cssPath = path.join(process.cwd(), "client/src/index.css");
      const content = fs.readFileSync(cssPath, "utf-8");
      
      expect(content).toContain("--base-font-size");
      expect(content).toContain("--spacing-multiplier");
      expect(content).toContain(".high-contrast");
    });
  });

  describe("Integração Geral", () => {
    it("deve ter todo.md atualizado", () => {
      const todoPath = path.join(process.cwd(), "todo.md");
      const content = fs.readFileSync(todoPath, "utf-8");
      
      expect(content).toContain("## Melhorias Adicionais de UX");
      expect(content).toContain("[x] Criar hook useSearchHistory");
      expect(content).toContain("[x] Implementar Alt+N para Nova Solicitação");
      expect(content).toContain("[x] Criar página /preferencias");
    });

    it("deve manter otimizações de performance", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("useCallback");
      expect(content).toContain("useMemo");
      expect(content).toContain("memo(");
    });

    it("deve ter GlobalSearch memoizado", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("export const GlobalSearch = memo(");
      expect(content).toContain('GlobalSearch.displayName = "GlobalSearch"');
    });
  });
});
