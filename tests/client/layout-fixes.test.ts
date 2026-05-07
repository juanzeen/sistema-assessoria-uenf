import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Correções de Layout: Cabeçalho e Busca", () => {
  describe("GlobalSearch - Largura e Dropdown", () => {
    it("deve ter largura aumentada para max-w-2xl", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain('className="relative w-full max-w-2xl"');
    });

    it("deve ter dropdown com largura mínima de 500px", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("min-w-[500px]");
    });

    it("deve ter dropdown com classes corretas", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("absolute top-full mt-2");
      expect(content).toContain("bg-background border rounded-lg shadow-lg");
      expect(content).toContain("z-50 max-h-96 overflow-y-auto");
    });
  });

  describe("Header - Layout e Distribuição", () => {
    it("deve ter flex com gap-4 no container principal", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain('className="container flex h-16 items-center gap-4"');
    });

    it("deve ter busca centralizada com flex-1", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain('className="hidden lg:flex flex-1 justify-center px-4"');
    });

    it("deve manter estrutura de logo e botão voltar", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("Logo e Botão Voltar");
      expect(content).toContain("UENF");
      expect(content).toContain("Assessoria");
    });

    it("deve manter navegação desktop", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("Desktop Navigation");
      expect(content).toContain("hidden md:flex items-center gap-2");
    });

    it("deve manter ações do usuário", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("Ações do Usuário");
      expect(content).toContain("ThemeToggle");
      expect(content).toContain("NotificationBell");
    });
  });

  describe("Responsividade", () => {
    it("deve ocultar busca em telas menores que lg", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("hidden lg:flex");
    });

    it("deve ocultar navegação em telas menores que md", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("hidden md:flex");
    });

    it("deve ter menu mobile", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("Botão Menu Mobile");
      expect(content).toContain("md:hidden");
    });
  });

  describe("Integração e Consistência", () => {
    it("deve manter otimizações de performance", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("useCallback");
      expect(content).toContain("useMemo");
      expect(content).toContain("memo(");
    });

    it("deve manter atalhos de teclado", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("useNavigationShortcuts");
      expect(content).toContain("useActionShortcuts");
    });

    it("deve manter GlobalSearch memoizado", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("export const GlobalSearch = memo(");
    });

    it("deve ter todo.md atualizado", () => {
      const todoPath = path.join(process.cwd(), "todo.md");
      const content = fs.readFileSync(todoPath, "utf-8");
      
      expect(content).toContain("## Correções de Layout: Cabeçalho e Busca");
      expect(content).toContain("[x] Aumentar largura da caixa de busca");
      expect(content).toContain("[x] Ajustar largura do dropdown");
    });
  });

  describe("Acessibilidade Visual", () => {
    it("deve ter texto completo visível no histórico", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      // Verifica estrutura que permite texto completo
      expect(content).toContain("flex items-center gap-3");
      expect(content).toContain("flex-shrink-0");
    });

    it("deve ter texto completo visível nos resultados", () => {
      const searchPath = path.join(process.cwd(), "client/src/components/GlobalSearch.tsx");
      const content = fs.readFileSync(searchPath, "utf-8");
      
      expect(content).toContain("flex-1 min-w-0");
      expect(content).toContain("flex items-start gap-3");
    });

    it("deve ter espaçamento adequado entre elementos", () => {
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("gap-4");
      expect(content).toContain("gap-2");
    });
  });
});
