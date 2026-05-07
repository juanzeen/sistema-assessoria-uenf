import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

describe("Página de Busca Dedicada", () => {
  describe("Componente Search.tsx", () => {
    it("deve existir o arquivo Search.tsx", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      expect(() => readFileSync(searchPath, "utf-8")).not.toThrow();
    });

    it("deve importar useSearchHistory", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("useSearchHistory");
    });

    it("deve ter campo de input para busca", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("<Input");
      expect(content).toContain('placeholder="Digite para buscar..."');
    });

    it("deve exibir histórico de buscas", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("Buscas Recentes");
      expect(content).toContain("history.map");
    });

    it("deve ter botão de voltar", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("ArrowLeft");
      expect(content).toContain("handleBack");
    });

    it("deve usar tRPC para buscar resultados", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("trpc.requests.search.useQuery");
    });

    it("deve exibir loading state", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("isLoading");
      expect(content).toContain("Loader2");
    });

    it("deve exibir mensagem quando não há resultados", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("Nenhuma solicitação encontrada");
    });
  });

  describe("Header - Botão de Busca", () => {
    it("não deve ter GlobalSearch no Header", () => {
      const headerPath = join(process.cwd(), "client/src/components/Header.tsx");
      const content = readFileSync(headerPath, "utf-8");
      expect(content).not.toContain("<GlobalSearch");
    });

    it("deve ter botão de busca desktop", () => {
      const headerPath = join(process.cwd(), "client/src/components/Header.tsx");
      const content = readFileSync(headerPath, "utf-8");
      expect(content).toContain('href="/busca"');
      expect(content).toContain("Buscar solicitações");
    });

    it("deve ter ícone Search no botão", () => {
      const headerPath = join(process.cwd(), "client/src/components/Header.tsx");
      const content = readFileSync(headerPath, "utf-8");
      expect(content).toContain("Search");
      expect(content).toContain("lucide-react");
    });

    it("deve ter indicador de atalho Ctrl+K", () => {
      const headerPath = join(process.cwd(), "client/src/components/Header.tsx");
      const content = readFileSync(headerPath, "utf-8");
      expect(content).toContain("Ctrl+K");
      expect(content).toContain("<kbd");
    });

    it("deve ter botão de busca mobile", () => {
      const headerPath = join(process.cwd(), "client/src/components/Header.tsx");
      const content = readFileSync(headerPath, "utf-8");
      expect(content).toContain("Busca Mobile");
      expect(content).toContain('onClick={() => setMobileMenuOpen(false)}');
    });
  });

  describe("Roteamento", () => {
    it("deve ter rota /busca no App.tsx", () => {
      const appPath = join(process.cwd(), "client/src/App.tsx");
      const content = readFileSync(appPath, "utf-8");
      expect(content).toContain('path="/busca"');
      expect(content).toContain("component={Search}");
    });

    it("deve importar Search no App.tsx", () => {
      const appPath = join(process.cwd(), "client/src/App.tsx");
      const content = readFileSync(appPath, "utf-8");
      expect(content).toContain('import Search from "../pages/Search"');
    });
  });

  describe("Atalhos de Teclado", () => {
    it("deve ter atalho Ctrl+K no useKeyboardShortcuts", () => {
      const shortcutsPath = join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      const content = readFileSync(shortcutsPath, "utf-8");
      expect(content).toContain('key: "k"');
      expect(content).toContain("ctrl: true");
      expect(content).toContain('navigate("/busca")');
    });

    it("deve ter descrição do atalho", () => {
      const shortcutsPath = join(process.cwd(), "client/src/hooks/useKeyboardShortcuts.ts");
      const content = readFileSync(shortcutsPath, "utf-8");
      expect(content).toContain("Abrir Busca");
    });
  });

  describe("Integração e UX", () => {
    it("deve focar input ao montar componente", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("useEffect");
      expect(content).toContain("inputRef.current?.focus()");
    });

    it("deve adicionar busca ao histórico ao selecionar resultado", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("addToHistory");
      expect(content).toContain("handleSelectResult");
    });

    it("deve navegar para solicitação ao clicar em resultado", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain('navigate(`/solicitacao/${requestId}`)');
    });

    it("deve ter botão de limpar histórico", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("clearHistory");
      expect(content).toContain("Trash2");
      expect(content).toContain("Limpar");
    });

    it("deve ter contador de resultados", () => {
      const searchPath = join(process.cwd(), "client/src/pages/Search.tsx");
      const content = readFileSync(searchPath, "utf-8");
      expect(content).toContain("results.length");
      expect(content).toContain("resultado encontrado");
      expect(content).toContain("resultados encontrados");
    });
  });
});
