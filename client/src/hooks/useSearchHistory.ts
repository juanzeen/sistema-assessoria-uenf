import { useState, useCallback, useEffect } from "react";

const SEARCH_HISTORY_KEY = "search_history";
const MAX_HISTORY_ITEMS = 5;

/**
 * Hook para gerenciar histórico de buscas no localStorage
 */
export function useSearchHistory() {
  const [history, setHistory] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(SEARCH_HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Salvar histórico no localStorage sempre que mudar
  useEffect(() => {
    try {
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.error("Erro ao salvar histórico de buscas:", error);
    }
  }, [history]);

  // Adicionar nova busca ao histórico
  const addToHistory = useCallback((query: string) => {
    const trimmedQuery = query.trim();
    
    // Não adicionar strings vazias ou muito curtas
    if (trimmedQuery.length < 2) {
      return;
    }

    setHistory((prev) => {
      // Remover duplicatas (case-insensitive)
      const filtered = prev.filter(
        (item) => item.toLowerCase() !== trimmedQuery.toLowerCase()
      );
      
      // Adicionar no início e limitar ao máximo
      const updated = [trimmedQuery, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      
      return updated;
    });
  }, []);

  // Limpar todo o histórico
  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch (error) {
      console.error("Erro ao limpar histórico de buscas:", error);
    }
  }, []);

  // Remover item específico do histórico
  const removeFromHistory = useCallback((query: string) => {
    setHistory((prev) => prev.filter((item) => item !== query));
  }, []);

  return {
    history,
    addToHistory,
    clearHistory,
    removeFromHistory,
  };
}
