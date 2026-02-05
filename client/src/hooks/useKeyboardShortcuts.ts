import { useEffect } from "react";
import { useLocation } from "wouter";

interface ShortcutConfig {
  key: string;
  alt?: boolean;
  ctrl?: boolean;
  shift?: boolean;
  action: () => void;
  description: string;
}

/**
 * Hook para gerenciar atalhos de teclado globais
 */
export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        // Verificar se as teclas modificadoras correspondem
        const altMatch = shortcut.alt === true ? event.altKey : true;
        const ctrlMatch = shortcut.ctrl === true ? (event.ctrlKey || event.metaKey) : true;
        const shiftMatch = shortcut.shift === true ? event.shiftKey : true;
        
        // Verificar se a tecla corresponde (case insensitive)
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        
        if (keyMatch && altMatch && ctrlMatch && shiftMatch) {
          event.preventDefault();
          shortcut.action();
          break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}

/**
 * Hook específico para atalhos de navegação do sistema
 */
export function useNavigationShortcuts() {
  const [, navigate] = useLocation();

  // Importar useAuth dinamicamente para evitar dependência circular
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const useAuth = (window as any).__useAuth;

  const shortcuts: ShortcutConfig[] = [
    {
      key: "1",
      alt: true,
      action: () => navigate("/"),
      description: "Ir para Início"
    },
    {
      key: "2",
      alt: true,
      action: () => {
        // Detectar se é equipe/admin ou usuário comum
        const path = window.location.pathname;
        if (path.includes("/equipe/")) {
          navigate("/equipe/solicitacoes");
        } else {
          navigate("/minhas-solicitacoes");
        }
      },
      description: "Ir para Solicitações"
    },
    {
      key: "3",
      alt: true,
      action: () => navigate("/equipe/calendario"),
      description: "Ir para Calendário"
    },
    {
      key: "4",
      alt: true,
      action: () => navigate("/equipe/kanban"),
      description: "Ir para Kanban"
    },
    {
      key: "5",
      alt: true,
      action: () => navigate("/equipe/relatorios"),
      description: "Ir para Relatórios"
    },
    {
      key: "6",
      alt: true,
      action: () => navigate("/equipe/configuracoes"),
      description: "Ir para Configurações"
    },
    {
      key: "k",
      ctrl: true,
      action: () => navigate("/busca"),
      description: "Abrir Busca"
    }
  ];

  useKeyboardShortcuts(shortcuts);
}

/**
 * Hook para atalhos de ações (Nova Solicitação, Perfil, Logout)
 */
export function useActionShortcuts() {
  const [, navigate] = useLocation();

  const shortcuts: ShortcutConfig[] = [
    {
      key: "n",
      alt: true,
      action: () => navigate("/nova-solicitacao"),
      description: "Nova Solicitação"
    },
    {
      key: "p",
      alt: true,
      action: () => navigate("/perfil"),
      description: "Perfil"
    },
  ];

  useKeyboardShortcuts(shortcuts);
}
