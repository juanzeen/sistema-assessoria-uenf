import { useState } from "react";
import { Header } from "@/components/Header";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable
} from "@dnd-kit/core";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/_core/hooks/useAuth";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Loader2, LayoutGrid, Calendar, User, Search } from "lucide-react";
import { useLocation } from "wouter";
import { PRIORITY_COLORS, PRIORITY_LABELS } from "@shared/priorities";
import { SERVICE_TYPES, STATUS_LABELS, STATUS_COLORS } from "@shared/serviceTypes";
import { toast } from "sonner";

interface KanbanRequest {
  id: number;
  serviceType: string;
  description: string;
  priority: string;
  status: string;
  createdAt: number;
  deadline?: number | null;
  requester?: { name?: string | null; email: string | null };
  assignments?: Array<{ user?: { name?: string | null; email: string | null }; isPrimary?: number }>;
}

const COLUMNS = [
  { id: "pending", title: "Pendente", color: "bg-gray-100 dark:bg-gray-800" },
  { id: "assigned", title: "Atribuída", color: "bg-blue-100 dark:bg-blue-900" },
  { id: "in_progress", title: "Em Andamento", color: "bg-yellow-100 dark:bg-yellow-900" },
  { id: "completed", title: "Concluída", color: "bg-green-100 dark:bg-green-900" },
  { id: "cancelled", title: "Cancelada", color: "bg-red-100 dark:bg-red-900" },
];

function KanbanCard({ request, isDragging }: { request: KanbanRequest; isDragging?: boolean }) {
  const [, setLocation] = useLocation();
  const serviceLabel = SERVICE_TYPES.find(t => t.value === request.serviceType)?.label || request.serviceType;
  const primaryAssignment = request.assignments?.find(a => a.isPrimary === 1);

  const isOverdue = request.deadline && request.deadline < Date.now() &&
    request.status !== 'completed' && request.status !== 'cancelled';

  const handleClick = (e: React.MouseEvent) => {
    // Prevenir navegação durante drag
    if (isDragging) {
      e.stopPropagation();
      return;
    }
    setLocation(`/equipe/solicitacao/${request.id}`);
  };

  return (
    <Card
      onClick={handleClick}
      className={`cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all ${isDragging ? 'opacity-50' : ''}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-semibold">#{request.id}</CardTitle>
          <Badge className={PRIORITY_COLORS[request.priority as keyof typeof PRIORITY_COLORS]}>
            {PRIORITY_LABELS[request.priority as keyof typeof PRIORITY_LABELS]}
          </Badge>
        </div>
        <CardDescription className="text-xs">{serviceLabel}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm line-clamp-2">{request.description}</p>

        {primaryAssignment && (
          <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
            <User className="h-3 w-3" />
            <span className="truncate">{primaryAssignment.user?.name || primaryAssignment.user?.email}</span>
          </div>
        )}

        {request.deadline && (
          <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>
            <Calendar className="h-3 w-3" />
            <span>{new Date(request.deadline).toLocaleDateString('pt-BR')}</span>
            {isOverdue && <Badge variant="destructive" className="ml-1 text-xs py-0">Atrasado</Badge>}
          </div>
        )}

        <div className="text-xs text-gray-500 dark:text-gray-500">
          {new Date(request.createdAt).toLocaleDateString('pt-BR')}
        </div>
      </CardContent>
    </Card>
  );
}

function DraggableKanbanCard({ request }: { request: KanbanRequest }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: request.id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <KanbanCard request={request} isDragging={isDragging} />
    </div>
  );
}

function DroppableKanbanColumn({
  column,
  requests
}: {
  column: typeof COLUMNS[0];
  requests: KanbanRequest[];
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col min-w-[280px] max-w-[320px] ${column.color} rounded-lg p-4 transition-all ${
        isOver ? 'ring-2 ring-blue-500 ring-offset-2' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm">{column.title}</h3>
        <Badge variant="outline" className="text-xs">{requests.length}</Badge>
      </div>
      <div className="space-y-3 overflow-y-auto flex-1 min-h-[200px]">
        {requests.map((request) => (
          <DraggableKanbanCard key={request.id} request={request} />
        ))}
        {requests.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-8">
            Nenhuma solicitação
          </div>
        )}
      </div>
    </div>
  );
}

export default function Kanban() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);

  const { data: requests, isLoading, refetch } = trpc.requests.all.useQuery();

  const updateStatusMutation = trpc.requests.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status atualizado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar status");
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Filtrar solicitações
  const filteredRequests = (requests || []).filter((req: any) => {
    const matchesPriority = priorityFilter === "all" || req.priority === priorityFilter;
    const matchesSearch = !searchQuery ||
      req.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.id.toString().includes(searchQuery);
    return matchesPriority && matchesSearch;
  });

  // Agrupar por status
  const requestsByStatus = COLUMNS.reduce((acc, column) => {
    acc[column.id] = filteredRequests.filter((req: any) => req.status === column.id);
    return acc;
  }, {} as Record<string, KanbanRequest[]>);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const requestId = active.id as number;
    const newStatus = over.id as string;

    // Encontrar a solicitação
    const request = filteredRequests.find((r: any) => r.id === requestId);

    if (request && request.status !== newStatus) {
      // Atualizar status
      updateStatusMutation.mutate({
        requestId,
        status: newStatus as any,
      });
    }

    setActiveId(null);
  };

  const activeRequest = activeId ? filteredRequests.find((r: any) => r.id === activeId) : null;

      if (!user || (user.role !== 'team' && user.role !== 'admin')) {
        return (
          <div className="min-h-screen flex flex-col items-center justify-center">
          <Header />
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Acesso Restrito</CardTitle>
                <CardDescription>
                  Esta área é restrita aos membros da equipe da Assessoria de Comunicação.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        );
      }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quadro Kanban</h1>
          <p className="text-gray-500">Visualize e gerencie solicitações por status</p>
        </div>
        <LayoutGrid className="h-8 w-8 text-blue-500" />
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Filtre solicitações por prioridade ou busque por texto</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por ID ou descrição..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filtro de Prioridade */}
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as prioridades</SelectItem>
                <SelectItem value="urgent">Urgente</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="low">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((column) => (
            <DroppableKanbanColumn
              key={column.id}
              column={column}
              requests={requestsByStatus[column.id] || []}
            />
          ))}
        </div>

        <DragOverlay>
          {activeRequest ? <KanbanCard request={activeRequest as KanbanRequest} isDragging /> : null}
        </DragOverlay>
      </DndContext>

      {/* Estatísticas */}
      <Card>
        <CardHeader>
          <CardTitle>Estatísticas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {COLUMNS.map((column) => {
              const count = requestsByStatus[column.id]?.length || 0;
              return (
                <div key={column.id} className="text-center">
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm text-gray-500">{column.title}</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
