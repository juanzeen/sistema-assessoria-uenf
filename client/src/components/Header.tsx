import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "./ui/button";
import {
  Home,
  FileText,
  Calendar,
  LayoutGrid,
  BarChart3,
  Settings,
  LogOut,
  User,
  ArrowLeft,
  Menu,
  X,
  Search,
} from "lucide-react";
import { NotificationBell } from "./NotificationBell";

import { ThemeToggle } from "./ThemeToggle";
import { useState, useCallback, useMemo, memo, useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import { useNavigationShortcuts, useActionShortcuts } from "@/hooks/useKeyboardShortcuts";

// Componente NavLink memoizado para evitar re-renderizações desnecessárias
interface NavLinkProps {
  href: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
  onClick?: () => void;
  className?: string;
  shortcut?: string;
}

const NavLink = memo(({ href, icon: Icon, label, isActive, onClick, className, shortcut }: NavLinkProps) => {
  return (
    <Link href={href} onClick={onClick}>
      <Button
        variant={isActive ? "secondary" : "ghost"}
        size="sm"
        className={className || "gap-2"}
        title={shortcut ? `${label} (${shortcut})` : label}
      >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
        {shortcut && (
          <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground ml-auto">
            {shortcut}
          </kbd>
        )}
      </Button>
    </Link>
  );
});

NavLink.displayName = "NavLink";

// Componente Header principal memoizado
export const Header = memo(() => {
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Ativar atalhos de teclado
  useNavigationShortcuts();
  useActionShortcuts();

  // Callbacks estáveis com useCallback
  const handleLogout = useCallback(async () => {
    await logout();
    navigate("/login");
  }, [logout, navigate]);

  const handleBack = useCallback(() => {
    window.history.back();
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen(prev => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  // Memoizar isTeamOrAdmin para evitar recálculos
  const isTeamOrAdmin = useMemo(() => {
    return user?.role === "team" || user?.role === "admin";
  }, [user?.role]);

  // Memoizar array de navLinks para evitar recriação a cada render
  const navLinks = useMemo(() => [
    { href: "/", icon: Home, label: "Início", show: true, shortcut: "Alt+1" },
    {
      href: isTeamOrAdmin ? "/equipe/solicitacoes" : "/minhas-solicitacoes",
      icon: FileText,
      label: "Solicitações",
      show: true,
      shortcut: "Alt+2"
    },
    {
      href: "/equipe/calendario",
      icon: Calendar,
      label: "Calendário",
      show: isTeamOrAdmin,
      shortcut: "Alt+3"
    },
    {
      href: "/equipe/kanban",
      icon: LayoutGrid,
      label: "Kanban",
      show: isTeamOrAdmin,
      shortcut: "Alt+4"
    },
    {
      href: "/equipe/relatorios",
      icon: BarChart3,
      label: "Relatórios",
      show: isTeamOrAdmin,
      shortcut: "Alt+5"
    },
    {
      href: "/equipe/configuracoes",
      icon: Settings,
      label: "Configurações",
      show: isTeamOrAdmin,
      shortcut: "Alt+6"
    },
  ], [isTeamOrAdmin]);

  // Memoizar links visíveis para evitar filtrar a cada render
  const visibleLinks = useMemo(() => {
    return navLinks.filter((link) => link.show);
  }, [navLinks]);

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-2 md:gap-4 overflow-visible">
        {/* Logo e Botão Voltar */}
        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="h-9 w-9"
            title="Voltar"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <Link href="/" className="flex items-center gap-1 md:gap-2 font-semibold text-base md:text-lg hover:opacity-80 transition-opacity">
            <span className="text-primary">UENF</span>
            <span className="text-muted-foreground">Assessoria</span>
          </Link>
        </div>
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              icon={link.icon}
              label={link.label}
              isActive={location === link.href}
              shortcut={link.shortcut}
            />
          ))}
        </nav>

        {/* Botão de Busca */}
        <div className="hidden lg:flex flex-1 justify-center">
          <Link href="/busca">
            <Button variant="outline" size="sm" className="gap-2">
              <Search className="h-4 w-4" />
              <span>Buscar solicitações</span>
              <kbd className="hidden xl:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground ml-2">
                Ctrl+K
              </kbd>
            </Button>
          </Link>
        </div>

        {/* Ações do Usuário */}
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <ThemeToggle />
          <NotificationBell />

          <Link href="/perfil">
            <Button variant="ghost" size="icon" className="h-9 w-9" title="Perfil (Alt+P)">
              <User className="h-5 w-5" />
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="h-9 w-9"
            title="Sair"
          >
            <LogOut className="h-5 w-5" />
          </Button>

          {/* Botão Menu Mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9"
            onClick={toggleMobileMenu}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          {/* Busca Mobile */}
          <div className="container pt-4 pb-2">
            <Link href="/busca" onClick={() => setMobileMenuOpen(false)} className="block">
              <Button variant="outline" size="lg" className="w-full gap-2 justify-start">
                <Search className="h-5 w-5" />
                <span>Buscar solicitações</span>
              </Button>
            </Link>
          </div>
          <nav className="container py-4 flex flex-col gap-2">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                icon={link.icon}
                label={link.label}
                isActive={location === link.href}
                onClick={closeMobileMenu}
                className="w-full justify-start gap-2"
              />
            ))}
          </nav>
        </div>
      )}
    </header>
  );
});

Header.displayName = "Header";
