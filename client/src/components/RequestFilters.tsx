import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { SERVICE_TYPES, STATUS_LABELS } from "@shared/serviceTypes";
import { PRIORITY_LABELS } from "@shared/priorities";
import { Search, X, Filter } from "lucide-react";

export interface RequestFiltersState {
  searchTerm: string;
  status: string;
  serviceType: string;
  priority: string;
  dateFrom: string;
  dateTo: string;
  assignedTo: string;
}

interface RequestFiltersProps {
  filters: RequestFiltersState;
  onFiltersChange: (filters: RequestFiltersState) => void;
  showAssignedFilter?: boolean;
  teamMembers?: Array<{ id: number; name: string | null }>;
}

export function RequestFilters({ 
  filters, 
  onFiltersChange, 
  showAssignedFilter = false,
  teamMembers = []
}: RequestFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (key: keyof RequestFiltersState, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleClearFilters = () => {
    onFiltersChange({
      searchTerm: "",
      status: "",
      serviceType: "",
      priority: "",
      dateFrom: "",
      dateTo: "",
      assignedTo: "",
    });
  };

  const hasActiveFilters = 
    filters.searchTerm ||
    (filters.status && filters.status !== "all") ||
    (filters.serviceType && filters.serviceType !== "all") ||
    (filters.priority && filters.priority !== "all") ||
    filters.dateFrom ||
    filters.dateTo ||
    (filters.assignedTo && filters.assignedTo !== "all");

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Barra de Busca - Sempre Visível */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por número, descrição ou solicitante..."
                value={filters.searchTerm}
                onChange={(e) => handleChange("searchTerm", e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Filtros
              {hasActiveFilters && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {[
                    filters.status && filters.status !== "all" ? filters.status : null,
                    filters.serviceType && filters.serviceType !== "all" ? filters.serviceType : null,
                    filters.priority && filters.priority !== "all" ? filters.priority : null,
                    filters.dateFrom,
                    filters.dateTo,
                    filters.assignedTo && filters.assignedTo !== "all" ? filters.assignedTo : null,
                  ].filter(Boolean).length}
                </span>
              )}
            </Button>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClearFilters}
                title="Limpar filtros"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Filtros Avançados - Expansível */}
          {isExpanded && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t">
              {/* Filtro de Status */}
              <div className="space-y-2">
                <Label htmlFor="status-filter">Status</Label>
                <Select
                  value={filters.status}
                  onValueChange={(value) => handleChange("status", value)}
                >
                  <SelectTrigger id="status-filter">
                    <SelectValue placeholder="Todos os status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os status</SelectItem>
                    <SelectItem value="pending">{STATUS_LABELS.pending}</SelectItem>
                    <SelectItem value="assigned">{STATUS_LABELS.assigned}</SelectItem>
                    <SelectItem value="in_progress">{STATUS_LABELS.in_progress}</SelectItem>
                    <SelectItem value="completed">{STATUS_LABELS.completed}</SelectItem>
                    <SelectItem value="cancelled">{STATUS_LABELS.cancelled}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filtro de Tipo de Serviço */}
              <div className="space-y-2">
                <Label htmlFor="service-filter">Tipo de Serviço</Label>
                <Select
                  value={filters.serviceType}
                  onValueChange={(value) => handleChange("serviceType", value)}
                >
                  <SelectTrigger id="service-filter">
                    <SelectValue placeholder="Todos os serviços" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os serviços</SelectItem>
                    {SERVICE_TYPES.map((service) => (
                      <SelectItem key={service.value} value={service.value}>
                        {service.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtro de Prioridade */}
              <div className="space-y-2">
                <Label htmlFor="priority-filter">Prioridade</Label>
                <Select
                  value={filters.priority}
                  onValueChange={(value) => handleChange("priority", value)}
                >
                  <SelectTrigger id="priority-filter">
                    <SelectValue placeholder="Todas as prioridades" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as prioridades</SelectItem>
                    <SelectItem value="low">{PRIORITY_LABELS.low}</SelectItem>
                    <SelectItem value="medium">{PRIORITY_LABELS.medium}</SelectItem>
                    <SelectItem value="high">{PRIORITY_LABELS.high}</SelectItem>
                    <SelectItem value="urgent">{PRIORITY_LABELS.urgent}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filtro de Data (De) */}
              <div className="space-y-2">
                <Label htmlFor="date-from">Data Inicial</Label>
                <Input
                  id="date-from"
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleChange("dateFrom", e.target.value)}
                />
              </div>

              {/* Filtro de Data (Até) */}
              <div className="space-y-2">
                <Label htmlFor="date-to">Data Final</Label>
                <Input
                  id="date-to"
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleChange("dateTo", e.target.value)}
                />
              </div>

              {/* Filtro de Responsável (apenas para equipe) */}
              {showAssignedFilter && (
                <div className="space-y-2">
                  <Label htmlFor="assigned-filter">Responsável</Label>
                  <Select
                    value={filters.assignedTo}
                    onValueChange={(value) => handleChange("assignedTo", value)}
                  >
                    <SelectTrigger id="assigned-filter">
                      <SelectValue placeholder="Todos os responsáveis" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os responsáveis</SelectItem>
                      <SelectItem value="unassigned">Não atribuído</SelectItem>
                      {teamMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id.toString()}>
                          {member.name || "Sem nome"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Função auxiliar para aplicar filtros em uma lista de solicitações
export function applyFilters<T extends {
  id: number;
  description: string;
  status: string;
  serviceType: string;
  priority: string;
  createdAt: number;
  requester?: { name: string | null; email: string | null };
  assignments?: Array<{ isPrimary: number; user?: { id: number; name: string | null } }>;
}>(requests: T[], filters: RequestFiltersState): T[] {
  return requests.filter((request) => {
    // Filtro de busca
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesId = request.id.toString().includes(searchLower);
      const matchesDescription = request.description.toLowerCase().includes(searchLower);
      const matchesRequester = request.requester?.name?.toLowerCase().includes(searchLower) ||
                               request.requester?.email?.toLowerCase().includes(searchLower);
      
      if (!matchesId && !matchesDescription && !matchesRequester) {
        return false;
      }
    }

    // Filtro de status
    if (filters.status && filters.status !== "all" && request.status !== filters.status) {
      return false;
    }

    // Filtro de tipo de serviço
    if (filters.serviceType && filters.serviceType !== "all" && request.serviceType !== filters.serviceType) {
      return false;
    }

    // Filtro de prioridade
    if (filters.priority && filters.priority !== "all" && request.priority !== filters.priority) {
      return false;
    }

    // Filtro de data inicial
    if (filters.dateFrom) {
      const dateFrom = new Date(filters.dateFrom).getTime();
      if (request.createdAt < dateFrom) {
        return false;
      }
    }

    // Filtro de data final
    if (filters.dateTo) {
      const dateTo = new Date(filters.dateTo).getTime() + 86400000; // +1 dia para incluir o dia todo
      if (request.createdAt > dateTo) {
        return false;
      }
    }

    // Filtro de responsável
    if (filters.assignedTo && filters.assignedTo !== "all") {
      if (filters.assignedTo === "unassigned") {
        if (request.assignments && request.assignments.length > 0) {
          return false;
        }
      } else {
        const assignedUserId = parseInt(filters.assignedTo);
        const hasAssignment = request.assignments?.some(
          (a) => a.isPrimary === 1 && a.user?.id === assignedUserId
        );
        if (!hasAssignment) {
          return false;
        }
      }
    }

    return true;
  });
}
