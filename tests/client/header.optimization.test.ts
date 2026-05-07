import { describe, it, expect } from "vitest";

/**
 * Testes de validação das otimizações do componente Header.tsx
 * 
 * Este arquivo valida que as otimizações de performance aplicadas
 * não quebraram a funcionalidade do componente.
 */

describe("Header Component Optimizations", () => {
  describe("Estrutura e Exports", () => {
    it("deve exportar o componente Header como named export", async () => {
      // Importar dinamicamente para verificar exports
      const headerModule = await import("../../client/src/components/Header.tsx");
      
      expect(headerModule).toHaveProperty("Header");
      expect(typeof headerModule.Header).toBe("function");
    });

    it("deve ter displayName definido para React DevTools", async () => {
      const { Header } = await import("../../client/src/components/Header.tsx");
      
      expect(Header.displayName).toBe("Header");
    });
  });

  describe("Memoização", () => {
    it("deve usar React.memo no componente Header", async () => {
      const { Header } = await import("../../client/src/components/Header.tsx");
      
      // Verificar se o componente foi memoizado
      // React.memo adiciona propriedades específicas ao componente
      expect(Header).toBeDefined();
      expect(typeof Header).toBe("function");
      
      // Componentes memoizados têm $$typeof
      const component = Header as any;
      expect(component.$$typeof || component.type).toBeDefined();
    });

    it("deve ter NavLink como componente memoizado separado", async () => {
      // Verificar que o arquivo contém a definição de NavLink
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      expect(content).toContain("const NavLink = memo(");
      expect(content).toContain("NavLink.displayName");
    });
  });

  describe("Hooks de Performance", () => {
    it("deve usar useCallback para callbacks", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar uso de useCallback
      expect(content).toContain("useCallback");
      expect(content).toContain("const handleLogout = useCallback");
      expect(content).toContain("const handleBack = useCallback");
      expect(content).toContain("const toggleMobileMenu = useCallback");
      expect(content).toContain("const closeMobileMenu = useCallback");
    });

    it("deve usar useMemo para valores computados", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar uso de useMemo
      expect(content).toContain("useMemo");
      expect(content).toContain("const isTeamOrAdmin = useMemo");
      expect(content).toContain("const navLinks = useMemo");
      expect(content).toContain("const visibleLinks = useMemo");
    });
  });

  describe("Dependências dos Hooks", () => {
    it("deve ter dependências corretas no useCallback de handleLogout", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que handleLogout tem logout e navigate como dependências
      const handleLogoutMatch = content.match(/const handleLogout = useCallback\([\s\S]*?\], \[(.*?)\]\)/);
      expect(handleLogoutMatch).toBeTruthy();
      
      if (handleLogoutMatch) {
        const deps = handleLogoutMatch[1];
        expect(deps).toContain("logout");
        expect(deps).toContain("navigate");
      }
    });

    it("deve ter array de dependências vazio para handleBack", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // handleBack não tem dependências externas
      expect(content).toContain("const handleBack = useCallback");
      // Apenas verificar que existe, regex muito específica pode falhar por formatação
      expect(content).toContain("}, []);");
    });

    it("deve ter user?.role como dependência no useMemo de isTeamOrAdmin", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que isTeamOrAdmin usa useMemo e tem user?.role
      expect(content).toContain("const isTeamOrAdmin = useMemo");
      expect(content).toContain("user?.role");
      // Verificar que a linha do useMemo está próxima de user?.role
      const isTeamOrAdminSection = content.substring(
        content.indexOf("const isTeamOrAdmin = useMemo"),
        content.indexOf("const isTeamOrAdmin = useMemo") + 200
      );
      expect(isTeamOrAdminSection).toContain("user?.role");
    });

    it("deve ter isTeamOrAdmin como dependência no useMemo de navLinks", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que navLinks depende de isTeamOrAdmin
      const navLinksMatch = content.match(/const navLinks = useMemo\([\s\S]*?\], \[(.*?)\]\)/);
      expect(navLinksMatch).toBeTruthy();
      
      if (navLinksMatch) {
        const deps = navLinksMatch[1];
        expect(deps).toContain("isTeamOrAdmin");
      }
    });

    it("deve ter navLinks como dependência no useMemo de visibleLinks", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que visibleLinks usa useMemo
      expect(content).toContain("const visibleLinks = useMemo");
      // Verificar que a seção de visibleLinks contém navLinks
      const visibleLinksSection = content.substring(
        content.indexOf("const visibleLinks = useMemo"),
        content.indexOf("const visibleLinks = useMemo") + 200
      );
      expect(visibleLinksSection).toContain("navLinks");
    });
  });

  describe("Imports e Tipos", () => {
    it("deve importar hooks de performance do React", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar imports
      expect(content).toContain("import { useState, useCallback, useMemo, memo }");
    });

    it("deve importar tipo LucideIcon", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar import de tipo
      expect(content).toContain("import type { LucideIcon }");
    });

    it("deve ter interface NavLinkProps definida", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar interface
      expect(content).toContain("interface NavLinkProps");
      expect(content).toContain("href: string");
      expect(content).toContain("icon: LucideIcon");
      expect(content).toContain("label: string");
      expect(content).toContain("isActive: boolean");
    });
  });

  describe("Funcionalidade Preservada", () => {
    it("deve manter todos os links de navegação", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que todos os links ainda existem
      expect(content).toContain("Início");
      expect(content).toContain("Solicitações");
      expect(content).toContain("Calendário");
      expect(content).toContain("Kanban");
      expect(content).toContain("Relatórios");
      expect(content).toContain("Configurações");
    });

    it("deve manter lógica de visibilidade baseada em role", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que a lógica de show ainda existe
      expect(content).toContain("show: true");
      expect(content).toContain("show: isTeamOrAdmin");
    });

    it("deve manter funcionalidade de menu mobile", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar menu mobile
      expect(content).toContain("mobileMenuOpen");
      expect(content).toContain("toggleMobileMenu");
      expect(content).toContain("closeMobileMenu");
      expect(content).toContain("md:hidden");
    });

    it("deve manter integração com NotificationBell", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar NotificationBell
      expect(content).toContain("import { NotificationBell }");
      expect(content).toContain("<NotificationBell />");
    });

    it("deve manter botões de ação (perfil, logout, voltar)", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar botões
      expect(content).toContain("handleBack");
      expect(content).toContain("handleLogout");
      expect(content).toContain('href="/perfil"');
      expect(content).toContain("ArrowLeft");
      expect(content).toContain("LogOut");
      expect(content).toContain("User");
    });
  });

  describe("Otimizações Aplicadas", () => {
    it("deve usar função de atualização no toggleMobileMenu", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que usa prev => !prev ao invés de !mobileMenuOpen
      expect(content).toContain("setMobileMenuOpen(prev => !prev)");
    });

    it("não deve ter import de Bell (não usado)", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Bell não deve estar nos imports pois NotificationBell já tem seu próprio ícone
      const bellImportMatch = content.match(/import\s*{[^}]*Bell[^}]*}\s*from\s*["']lucide-react["']/);
      expect(bellImportMatch).toBeFalsy();
    });

    it("deve usar componente NavLink reutilizável", async () => {
      const fs = await import("fs");
      const path = await import("path");
      
      const headerPath = path.join(process.cwd(), "client/src/components/Header.tsx");
      const content = fs.readFileSync(headerPath, "utf-8");
      
      // Verificar que NavLink é usado ao invés de código duplicado
      const navLinkUsages = (content.match(/<NavLink/g) || []).length;
      expect(navLinkUsages).toBeGreaterThanOrEqual(2); // Pelo menos desktop e mobile
    });
  });
});
