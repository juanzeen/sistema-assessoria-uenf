import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Calendar as BigCalendar, dateFnsLocalizer, View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay, addMonths, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { PRIORITY_COLORS, PRIORITY_LABELS } from "@shared/priorities";
import { STATUS_COLORS, STATUS_LABELS } from "@shared/serviceTypes";

const locales = {
  "pt-BR": ptBR,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: ptBR }),
  getDay,
  locales,
});

interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  resource: {
    requestId: number;
    priority: string;
    status: string;
    description: string;
  };
}

export default function Calendar() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<View>("month");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  // Buscar solicitações com deadline
  const { data: requests, isLoading } = trpc.requests.all.useQuery();

  // Filtrar e transformar solicitações em eventos do calendário
  const events: CalendarEvent[] = (requests || [])
    .filter((req: any) => req.deadline) // Apenas com deadline
    .filter((req: any) => statusFilter === "all" || req.status === statusFilter)
    .filter((req: any) => priorityFilter === "all" || req.priority === priorityFilter)
    .map((req: any) => ({
      id: req.id,
      title: `#${req.id} - ${req.serviceType}`,
      start: new Date(req.deadline),
      end: new Date(req.deadline),
      resource: {
        requestId: req.id,
        priority: req.priority,
        status: req.status,
        description: req.description,
      },
    }));

  const handleNavigate = (action: "PREV" | "NEXT" | "TODAY") => {
    if (action === "PREV") {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (action === "NEXT") {
      setCurrentDate(addMonths(currentDate, 1));
    } else {
      setCurrentDate(new Date());
    }
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const priority = event.resource.priority;
    const status = event.resource.status;

    let backgroundColor = "#3b82f6"; // Azul padrão

    // Cor por prioridade
    if (priority === "urgent") backgroundColor = "#ef4444"; // Vermelho
    else if (priority === "high") backgroundColor = "#f97316"; // Laranja
    else if (priority === "medium") backgroundColor = "#3b82f6"; // Azul
    else if (priority === "low") backgroundColor = "#10b981"; // Verde

    // Opacidade por status
    let opacity = 1;
    if (status === "completed") opacity = 0.5;
    else if (status === "cancelled") opacity = 0.3;

    // Verificar se está atrasado
    const isOverdue = event.start < new Date() && status !== "completed" && status !== "cancelled";
    if (isOverdue) {
      backgroundColor = "#dc2626"; // Vermelho escuro para atrasados
    }

    return {
      style: {
        backgroundColor,
        opacity,
        color: "white",
        border: "none",
        borderRadius: "4px",
        fontSize: "0.875rem",
        padding: "2px 4px",
      },
    };
  };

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
          <h1 className="text-3xl font-bold">Calendário de Prazos</h1>
          <p className="text-gray-500">Visualize deadlines e organize suas solicitações</p>
        </div>
        <CalendarIcon className="h-8 w-8 text-blue-500" />
      </div>

      {/* Filtros e Controles */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Filtre solicitações por status e prioridade</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Navegação de Mês */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => handleNavigate("PREV")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={() => handleNavigate("TODAY")} className="flex-1">
                Hoje
              </Button>
              <Button variant="outline" size="icon" onClick={() => handleNavigate("NEXT")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Filtro de Status */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="assigned">Atribuída</SelectItem>
                <SelectItem value="in_progress">Em Andamento</SelectItem>
                <SelectItem value="completed">Concluída</SelectItem>
                <SelectItem value="cancelled">Cancelada</SelectItem>
              </SelectContent>
            </Select>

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

          {/* Legenda */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-sm font-medium mb-3">Legenda de Cores</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-red-500"></div>
                <span className="text-sm">Urgente / Atrasado</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-orange-500"></div>
                <span className="text-sm">Alta Prioridade</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-500"></div>
                <span className="text-sm">Média Prioridade</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-500"></div>
                <span className="text-sm">Baixa Prioridade</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendário */}
      <Card>
        <CardContent className="p-6">
          <div style={{ height: "600px" }}>
            <BigCalendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              date={currentDate}
              onNavigate={(date: Date) => setCurrentDate(date)}
              view={view}
              onView={(newView: View) => setView(newView)}
              onSelectEvent={handleSelectEvent}
              eventPropGetter={eventStyleGetter}
              culture="pt-BR"
              messages={{
                next: "Próximo",
                previous: "Anterior",
                today: "Hoje",
                month: "Mês",
                week: "Semana",
                day: "Dia",
                agenda: "Agenda",
                date: "Data",
                time: "Hora",
                event: "Evento",
                noEventsInRange: "Nenhuma solicitação com prazo neste período",
                showMore: (total: number) => `+ ${total} mais`,
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Dialog de Detalhes */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detalhes da Solicitação #{selectedEvent?.resource.requestId}</DialogTitle>
            <DialogDescription>
              Prazo: {selectedEvent?.start && format(selectedEvent.start, "dd/MM/yyyy", { locale: ptBR })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Descrição:</p>
              <p className="text-sm text-gray-600">{selectedEvent?.resource.description}</p>
            </div>
            <div className="flex gap-4">
              <div>
                <p className="text-sm font-medium mb-1">Prioridade:</p>
                <Badge className={PRIORITY_COLORS[selectedEvent?.resource.priority as keyof typeof PRIORITY_COLORS]}>
                  {PRIORITY_LABELS[selectedEvent?.resource.priority as keyof typeof PRIORITY_LABELS]}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Status:</p>
                <Badge className={STATUS_COLORS[selectedEvent?.resource.status as keyof typeof STATUS_COLORS]}>
                  {STATUS_LABELS[selectedEvent?.resource.status as keyof typeof STATUS_LABELS]}
                </Badge>
              </div>
            </div>
            <Button
              onClick={() => setLocation(`/equipe/solicitacao/${selectedEvent?.resource.requestId}`)}
              className="w-full"
            >
              Ver Solicitação Completa
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
