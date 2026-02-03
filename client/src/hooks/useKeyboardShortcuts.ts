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
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;
        const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : !(event.ctrlKey || event.metaKey);
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
        
        if (
          event.key === shortcut.key &&
          altMatch &&
          ctrlMatch &&
          shiftMatch
        ) {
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
    }
  ];

  useKeyboardShortcuts(shortcuts);
}
