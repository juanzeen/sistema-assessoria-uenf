import { useState, useCallback, useRef, useEffect } from "react";
import { Search as SearchIcon, X, FileText, Loader2, Clock, Trash2, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { SERVICE_TYPES } from "@shared/serviceTypes";

// Criar mapa de labels para acesso rápido
const SERVICE_TYPE_LABELS = SERVICE_TYPES.reduce((acc, type) => {
  acc[type.value] = type.label;
  return acc;
}, {} as Record<string, string>);

export default function Search() {
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const { history, addToHistory, clearHistory } = useSearchHistory();

  // Focar input ao montar componente
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Query de busca com debounce automático do tRPC
  const { data: results, isLoading } = trpc.requests.search.useQuery(
    { query },
    { 
      enabled: query.length >= 2,
      staleTime: 30000, // Cache por 30 segundos
    }
  );

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  }, []);

  const handleClear = useCallback(() => {
    setQuery("");
    inputRef.current?.focus();
  }, []);

  const handleSelectResult = useCallback((requestId: number) => {
    // Adicionar busca ao histórico antes de navegar
    if (query.trim()) {
      addToHistory(query.trim());
    }
    
    navigate(`/solicitacao/${requestId}`);
  }, [navigate, query, addToHistory]);

  const handleSelectHistory = useCallback((historyQuery: string) => {
    setQuery(historyQuery);
    inputRef.current?.focus();
  }, []);

  const handleClearHistory = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    clearHistory();
  }, [clearHistory]);

  const handleBack = useCallback(() => {
    navigate("/");
  }, [navigate]);

  return (
    <div className="container max-w-4xl py-8">
      {/* Header da página */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleBack}
          className="h-10 w-10"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Buscar Solicitações</h1>
          <p className="text-muted-foreground mt-1">
            Encontre solicitações por número, descrição ou solicitante
          </p>
        </div>
      </div>

      {/* Campo de busca */}
      <div className="relative mb-8">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Digite para buscar..."
          value={query}
          onChange={handleInputChange}
          className="pl-12 pr-12 h-14 text-lg"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Histórico de buscas */}
      {query.length < 2 && history.length > 0 && (
        <div className="bg-card border rounded-lg p-4 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-muted-foreground uppercase">
              Buscas Recentes
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearHistory}
              className="h-8 text-xs text-muted-foreground hover:text-foreground"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Limpar
            </Button>
          </div>
          <div className="space-y-2">
            {history.map((item, index) => (
              <button
                key={index}
                onClick={() => handleSelectHistory(item)}
                className="w-full px-4 py-3 hover:bg-accent rounded-lg text-left transition-colors flex items-center gap-3"
              >
                <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <span className="text-base">{item}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Resultados da busca */}
      {query.length >= 2 && (
        <div className="bg-card border rounded-lg overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : results && results.length > 0 ? (
            <div>
              <div className="px-6 py-4 border-b bg-muted/50">
                <p className="text-sm text-muted-foreground">
                  {results.length} {results.length === 1 ? "resultado encontrado" : "resultados encontrados"}
                </p>
              </div>
              <div className="divide-y">
                {results.map((request) => (
                  <button
                    key={request.id}
                    onClick={() => handleSelectResult(request.id)}
                    className="w-full px-6 py-5 hover:bg-accent text-left transition-colors flex items-start gap-4"
                  >
                    <FileText className="h-6 w-6 text-muted-foreground mt-1 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold text-lg">
                          Solicitação #{request.id}
                        </span>
                        <span className="text-sm px-2 py-1 bg-primary/10 text-primary rounded">
                          {SERVICE_TYPE_LABELS[request.serviceType as keyof typeof SERVICE_TYPE_LABELS]}
                        </span>
                      </div>
                      <p className="text-base text-muted-foreground line-clamp-2 mb-2">
                        {request.description}
                      </p>
                      {request.requester && (
                        <p className="text-sm text-muted-foreground">
                          Solicitante: {request.requester.name || request.requester.email}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-16 text-center">
              <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                Nenhuma solicitação encontrada
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Tente usar termos diferentes
              </p>
            </div>
          )}
        </div>
      )}

      {/* Estado vazio */}
      {query.length < 2 && history.length === 0 && (
        <div className="text-center py-16">
          <SearchIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">
            Digite no campo acima para começar a buscar
          </p>
        </div>
      )}
    </div>
  );
}
