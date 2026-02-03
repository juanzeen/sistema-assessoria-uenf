import { useState, useCallback, useRef, useEffect, memo } from "react";
import { Search, X, FileText, Loader2, Clock, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { SERVICE_TYPES } from "@shared/serviceTypes";

// Criar mapa de labels para acesso rápido
const SERVICE_TYPE_LABELS = SERVICE_TYPES.reduce((acc, type) => {
  acc[type.value] = type.label;
  return acc;
}, {} as Record<string, string>);

export const GlobalSearch = memo(() => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [, navigate] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { history, addToHistory, clearHistory } = useSearchHistory();

  // Query de busca com debounce automático do tRPC
  const { data: results, isLoading } = trpc.requests.search.useQuery(
    { query },
    { 
      enabled: query.length >= 2,
      staleTime: 30000, // Cache por 30 segundos
    }
  );

  // Atalho Ctrl+K ou Cmd+K para focar busca
  useKeyboardShortcuts([
    {
      key: "k",
      ctrl: true,
      action: () => {
        inputRef.current?.focus();
        setIsOpen(true);
      },
      description: "Focar busca global"
    }
  ]);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fechar dropdown ao pressionar Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length >= 2);
  }, []);

  const handleClear = useCallback(() => {
    setQuery("");
    setIsOpen(false);
    inputRef.current?.focus();
  }, []);

  const handleSelectResult = useCallback((requestId: number) => {
    // Adicionar busca ao histórico antes de navegar
    if (query.trim()) {
      addToHistory(query.trim());
    }
    
    navigate(`/solicitacao/${requestId}`);
    setQuery("");
    setIsOpen(false);
    inputRef.current?.blur();
  }, [navigate, query, addToHistory]);

  const handleFocus = useCallback(() => {
    // Abrir dropdown se houver query ou histórico
    if (query.length >= 2 || history.length > 0) {
      setIsOpen(true);
    }
  }, [query, history]);

  const handleSelectHistory = useCallback((historyQuery: string) => {
    setQuery(historyQuery);
    setIsOpen(true);
    inputRef.current?.focus();
  }, []);

  const handleClearHistory = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    clearHistory();
  }, [clearHistory]);

  return (
    <div className="relative w-full max-w-2xl">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Buscar solicitações... (Ctrl+K)"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          className="pl-10 pr-10"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Dropdown de resultados e histórico */}
      {isOpen && (query.length >= 2 || history.length > 0) && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 left-0 right-0 min-w-[500px] bg-background border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
        >
          {/* Histórico de buscas */}
          {query.length < 2 && history.length > 0 && (
            <div className="py-2">
              <div className="flex items-center justify-between px-4 py-2">
                <span className="text-xs font-medium text-muted-foreground uppercase">
                  Buscas Recentes
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearHistory}
                  className="h-6 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Limpar
                </Button>
              </div>
              {history.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectHistory(item)}
                  className="w-full px-4 py-2 hover:bg-accent text-left transition-colors flex items-center gap-3"
                >
                  <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm">{item}</span>
                </button>
              ))}
            </div>
          )}

          {/* Resultados da busca */}
          {query.length >= 2 && (
            isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : results && results.length > 0 ? (
              <div className="py-2">
                {results.map((request) => (
                  <button
                    key={request.id}
                    onClick={() => handleSelectResult(request.id)}
                    className="w-full px-4 py-3 hover:bg-accent text-left transition-colors flex items-start gap-3"
                  >
                    <FileText className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">
                          Solicitação #{request.id}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {SERVICE_TYPE_LABELS[request.serviceType as keyof typeof SERVICE_TYPE_LABELS]}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-1">
                        {request.description}
                      </p>
                      {request.requester && (
                        <p className="text-xs text-muted-foreground">
                          Solicitante: {request.requester.name || request.requester.email}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Nenhuma solicitação encontrada
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
});

GlobalSearch.displayName = "GlobalSearch";
