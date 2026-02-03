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
  Bell,
} from "lucide-react";
import { NotificationBell } from "./NotificationBell";
import { useState } from "react";

export function Header() {
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  const isTeamOrAdmin = user.role === "team" || user.role === "admin";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleBack = () => {
    window.history.back();
  };

  const navLinks = [
    { href: "/", icon: Home, label: "Início", show: true },
    {
      href: isTeamOrAdmin ? "/equipe/solicitacoes" : "/minhas-solicitacoes",
      icon: FileText,
      label: "Solicitações",
      show: true,
    },
    {
      href: "/equipe/calendario",
      icon: Calendar,
      label: "Calendário",
      show: isTeamOrAdmin,
    },
    {
      href: "/equipe/kanban",
      icon: LayoutGrid,
      label: "Kanban",
      show: isTeamOrAdmin,
    },
    {
      href: "/equipe/relatorios",
      icon: BarChart3,
      label: "Relatórios",
      show: isTeamOrAdmin,
    },
    {
      href: "/equipe/configuracoes",
      icon: Settings,
      label: "Configurações",
      show: isTeamOrAdmin,
    },
  ];

  const visibleLinks = navLinks.filter((link) => link.show);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo e Botão Voltar */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="h-9 w-9"
            title="Voltar"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <Link href="/">
            <a className="flex items-center gap-2 font-semibold text-lg hover:opacity-80 transition-opacity">
              <span className="text-primary">UENF</span>
              <span className="text-muted-foreground">Assessoria</span>
            </a>
          </Link>
        </div>

        {/* Navegação Desktop */}
        <nav className="hidden md:flex items-center gap-1">
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href;
            return (
              <Link key={link.href} href={link.href}>
                <a>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    className="gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Button>
                </a>
              </Link>
            );
          })}
        </nav>

        {/* Ações do Usuário */}
        <div className="flex items-center gap-2">
          <NotificationBell />

          <Link href="/perfil">
            <a>
              <Button variant="ghost" size="icon" className="h-9 w-9" title="Perfil">
                <User className="h-5 w-5" />
              </Button>
            </a>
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
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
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
          <nav className="container py-4 flex flex-col gap-2">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <a onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className="w-full justify-start gap-2"
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Button>
                  </a>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
