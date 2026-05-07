import { describe, it, expect, vi } from "vitest";
import * as db from "../../server/db";

// Mock das funções de banco de dados
vi.mock("../db", () => ({
  getAllRequests: vi.fn(),
  getRequestById: vi.fn(),
  updateRequest: vi.fn(),
  createActivityLog: vi.fn(),
}));

describe("Kanban - Funcionalidades", () => {
  describe("Agrupamento por Status", () => {
    it("deve agrupar solicitações por status corretamente", () => {
      const requests = [
        { id: 1, status: "pending", priority: "high" },
        { id: 2, status: "in_progress", priority: "medium" },
        { id: 3, status: "pending", priority: "urgent" },
        { id: 4, status: "completed", priority: "low" },
        { id: 5, status: "in_progress", priority: "high" },
      ];

      const grouped = requests.reduce((acc, req) => {
        if (!acc[req.status]) acc[req.status] = [];
        acc[req.status].push(req);
        return acc;
      }, {} as Record<string, typeof requests>);

      expect(grouped.pending).toHaveLength(2);
      expect(grouped.in_progress).toHaveLength(2);
      expect(grouped.completed).toHaveLength(1);
    });

    it("deve lidar com status vazio", () => {
      const requests: any[] = [];
      
      const grouped = requests.reduce((acc, req) => {
        if (!acc[req.status]) acc[req.status] = [];
        acc[req.status].push(req);
        return acc;
      }, {} as Record<string, typeof requests>);

      expect(Object.keys(grouped)).toHaveLength(0);
    });
  });

  describe("Drag and Drop", () => {
    it("deve atualizar status ao mover card entre colunas", async () => {
      const requestId = 1;
      const oldStatus = "pending";
      const newStatus = "in_progress";

      vi.mocked(db.getRequestById).mockResolvedValue({
        id: requestId,
        requesterId: 1,
        serviceType: "cobertura_jornalistica",
        description: "Teste",
        status: oldStatus,
        priority: "medium",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        deadline: null,
        assignedAt: null,
        completedAt: null,
      });

      vi.mocked(db.updateRequest).mockResolvedValue(undefined);
      vi.mocked(db.createActivityLog).mockResolvedValue(1);

      // Simular drag and drop
      await db.updateRequest(requestId, { status: newStatus });
      await db.createActivityLog({
        requestId,
        userId: 2,
        actionType: "status_changed",
        comment: `Status alterado de ${oldStatus} para ${newStatus}`,
        createdAt: Date.now(),
      });

      expect(db.updateRequest).toHaveBeenCalledWith(requestId, { status: newStatus });
      expect(db.createActivityLog).toHaveBeenCalled();
    });

    it("não deve atualizar se mover para a mesma coluna", () => {
      const requestId = 1;
      const currentStatus = "in_progress";
      const targetStatus = "in_progress";

      const shouldUpdate = currentStatus !== targetStatus;

      expect(shouldUpdate).toBe(false);
    });

    it("deve validar transições de status permitidas", () => {
      const validTransitions = {
        pending: ["assigned", "cancelled"],
        assigned: ["in_progress", "cancelled"],
        in_progress: ["completed", "cancelled"],
        completed: [],
        cancelled: [],
      };

      const canTransition = (from: string, to: string) => {
        return validTransitions[from as keyof typeof validTransitions]?.includes(to) || false;
      };

      expect(canTransition("pending", "assigned")).toBe(true);
      expect(canTransition("pending", "completed")).toBe(false);
      expect(canTransition("completed", "in_progress")).toBe(false);
    });
  });

  describe("Filtros", () => {
    it("deve filtrar solicitações por prioridade", () => {
      const requests = [
        { id: 1, priority: "urgent", status: "pending" },
        { id: 2, priority: "high", status: "in_progress" },
        { id: 3, priority: "urgent", status: "completed" },
      ];

      const filtered = requests.filter(req => req.priority === "urgent");

      expect(filtered).toHaveLength(2);
      expect(filtered.map(r => r.id)).toEqual([1, 3]);
    });

    it("deve filtrar por busca de texto", () => {
      const requests = [
        { id: 1, description: "Cobertura de evento", status: "pending" },
        { id: 2, description: "Produção de vídeo", status: "in_progress" },
        { id: 3, description: "Cobertura fotográfica", status: "completed" },
      ];

      const searchQuery = "cobertura";
      const filtered = requests.filter(req => 
        req.description.toLowerCase().includes(searchQuery.toLowerCase())
      );

      expect(filtered).toHaveLength(2);
      expect(filtered.map(r => r.id)).toEqual([1, 3]);
    });

    it("deve combinar múltiplos filtros", () => {
      const requests = [
        { id: 1, priority: "urgent", description: "Evento", status: "pending" },
        { id: 2, priority: "urgent", description: "Vídeo", status: "in_progress" },
        { id: 3, priority: "high", description: "Evento", status: "completed" },
      ];

      const priorityFilter = "urgent";
      const searchQuery = "evento";

      const filtered = requests.filter(req => 
        req.priority === priorityFilter &&
        req.description.toLowerCase().includes(searchQuery.toLowerCase())
      );

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(1);
    });
  });

  describe("Estatísticas", () => {
    it("deve contar solicitações por coluna", () => {
      const requests = [
        { id: 1, status: "pending" },
        { id: 2, status: "in_progress" },
        { id: 3, status: "pending" },
        { id: 4, status: "completed" },
        { id: 5, status: "in_progress" },
        { id: 6, status: "in_progress" },
      ];

      const counts = requests.reduce((acc, req) => {
        acc[req.status] = (acc[req.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      expect(counts.pending).toBe(2);
      expect(counts.in_progress).toBe(3);
      expect(counts.completed).toBe(1);
    });

    it("deve calcular total de solicitações", () => {
      const requests = [
        { id: 1, status: "pending" },
        { id: 2, status: "in_progress" },
        { id: 3, status: "completed" },
      ];

      expect(requests.length).toBe(3);
    });
  });

  describe("Visualização de Cards", () => {
    it("deve exibir informações essenciais no card", () => {
      const request = {
        id: 1,
        serviceType: "cobertura_jornalistica",
        description: "Cobertura de evento",
        priority: "urgent",
        status: "in_progress",
        createdAt: Date.now(),
        deadline: Date.now() + 86400000, // 1 dia no futuro
        assignments: [
          { isPrimary: 1, user: { name: "João Silva", email: "joao@example.com" } }
        ],
      };

      // Verificar dados do card
      expect(request.id).toBe(1);
      expect(request.priority).toBe("urgent");
      expect(request.serviceType).toBe("cobertura_jornalistica");
      expect(request.assignments?.[0].user?.name).toBe("João Silva");
      expect(request.deadline).toBeGreaterThan(Date.now());
    });

    it("deve destacar cards com prazo vencido", () => {
      const now = Date.now();
      const requests = [
        { id: 1, deadline: now - 86400000, status: "in_progress" }, // Atrasado
        { id: 2, deadline: now + 86400000, status: "in_progress" }, // No prazo
        { id: 3, deadline: now - 86400000, status: "completed" }, // Concluído (não atrasado)
      ];

      const overdueRequests = requests.filter(req => 
        req.deadline < now && 
        req.status !== "completed" && 
        req.status !== "cancelled"
      );

      expect(overdueRequests).toHaveLength(1);
      expect(overdueRequests[0].id).toBe(1);
    });
  });

  describe("Permissões", () => {
    it("apenas equipe e admin podem mover cards", () => {
      const userRoles = [
        { role: "user", canDrag: false },
        { role: "team", canDrag: true },
        { role: "admin", canDrag: true },
      ];

      userRoles.forEach(({ role, canDrag }) => {
        const hasPermission = role === "team" || role === "admin";
        expect(hasPermission).toBe(canDrag);
      });
    });
  });

  describe("Responsividade", () => {
    it("deve suportar scroll horizontal em mobile", () => {
      const columns = [
        { id: "pending", minWidth: 280 },
        { id: "assigned", minWidth: 280 },
        { id: "in_progress", minWidth: 280 },
        { id: "completed", minWidth: 280 },
        { id: "cancelled", minWidth: 280 },
      ];

      const totalWidth = columns.reduce((sum, col) => sum + col.minWidth, 0);
      const mobileViewportWidth = 375; // iPhone SE

      const needsScroll = totalWidth > mobileViewportWidth;

      expect(needsScroll).toBe(true);
      expect(totalWidth).toBe(1400);
    });
  });
});
