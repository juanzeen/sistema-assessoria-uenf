import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Correção Mobile: Cabeçalho", () => {
  const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
  const content = fs.readFileSync(headerPath, "utf-8");

  describe("Layout Responsivo", () => {
    it("deve ter justify-between para distribuir elementos em mobile", () => {
      expect(content).toContain('className="container flex h-16 items-center justify-between gap-2 md:gap-4"');
    });

    it("deve ter gap reduzido em mobile (gap-2) e normal em desktop (md:gap-4)", () => {
      expect(content).toContain("gap-2 md:gap-4");
    });

    it("deve ter flex-shrink-0 no container de logo para não comprimir", () => {
      expect(content).toContain('className="flex items-center gap-2 md:gap-4 flex-shrink-0"');
    });

    it("deve ter flex-shrink-0 no container de ações para não comprimir", () => {
      expect(content).toContain('className="flex items-center gap-1 md:gap-2 flex-shrink-0"');
    });
  });

  describe("Logo e Texto", () => {
    it("deve ter tamanho de fonte responsivo (text-base mobile, md:text-lg desktop)", () => {
      expect(content).toContain("text-base md:text-lg");
    });

    it("deve ter gap reduzido no logo em mobile (gap-1 md:gap-2)", () => {
      expect(content).toContain('className="flex items-center gap-1 md:gap-2 font-semibold text-base md:text-lg hover:opacity-80 transition-opacity"');
    });

    it("deve manter texto UENF e Assessoria", () => {
      expect(content).toContain("UENF");
      expect(content).toContain("Assessoria");
    });
  });

  describe("Ações do Usuário", () => {
    it("deve ter gap reduzido em mobile (gap-1 md:gap-2)", () => {
      expect(content).toContain('className="flex items-center gap-1 md:gap-2 flex-shrink-0"');
    });

    it("deve manter ThemeToggle visível", () => {
      expect(content).toContain("<ThemeToggle />");
    });

    it("deve manter NotificationBell visível", () => {
      expect(content).toContain("<NotificationBell />");
    });

    it("deve manter botão de perfil visível", () => {
      expect(content).toContain('href="/perfil"');
      expect(content).toContain("<User");
    });

    it("deve manter botão de logout visível", () => {
      expect(content).toContain("handleLogout");
      expect(content).toContain("<LogOut");
    });

    it("deve manter botão de menu mobile", () => {
      expect(content).toContain("Botão Menu Mobile");
      expect(content).toContain("md:hidden");
      expect(content).toContain("<Menu");
    });
  });

  describe("Navegação", () => {
    it("deve ocultar navegação desktop em mobile", () => {
      expect(content).toContain("hidden md:flex items-center gap-2");
    });

    it("deve ocultar busca em telas menores que lg", () => {
      expect(content).toContain("hidden lg:flex flex-1 justify-center px-4");
    });

    it("deve ter menu mobile expansível", () => {
      expect(content).toContain("Menu Mobile");
      expect(content).toContain("mobileMenuOpen");
    });
  });

  describe("Estrutura Geral", () => {
    it("deve manter header sticky", () => {
      expect(content).toContain("sticky top-0 z-50");
    });

    it("deve manter altura fixa de 16 (4rem)", () => {
      expect(content).toContain("h-16");
    });

    it("deve manter backdrop blur", () => {
      expect(content).toContain("backdrop-blur");
      expect(content).toContain("bg-background/95");
    });

    it("deve manter border bottom", () => {
      expect(content).toContain("border-b");
    });
  });

  describe("Todo.md Atualizado", () => {
    it("deve ter tarefas de correção mobile marcadas como concluídas", () => {
      const todoPath = path.join(process.cwd(), "todo.md");
      const todoContent = fs.readFileSync(todoPath, "utf-8");
      
      expect(todoContent).toContain("## Correção Mobile: Cabeçalho Não Aparece");
      expect(todoContent).toContain("[x] Investigar por que cabeçalho não aparece em mobile");
      expect(todoContent).toContain("[x] Corrigir layout responsivo do Header");
      expect(todoContent).toContain("[x] Garantir que logo, navegação e ações sejam visíveis");
    });
  });
});
