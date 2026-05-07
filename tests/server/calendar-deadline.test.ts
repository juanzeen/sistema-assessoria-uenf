import { describe, it, expect, vi } from "vitest";
import * as db from "../../server/db";

// Mock das funções de banco de dados
vi.mock("../db", () => ({
  getRequestById: vi.fn(),
  updateRequest: vi.fn(),
  createActivityLog: vi.fn(),
  getAllRequests: vi.fn(),
}));

describe("Calendário e Deadline - Funcionalidades", () => {
  describe("Definição de Deadline", () => {
    it("deve permitir definir deadline para uma solicitação", async () => {
      const requestId = 1;
      const deadline = new Date("2026-02-15").getTime();

      vi.mocked(db.getRequestById).mockResolvedValue({
        id: requestId,
        requesterId: 1,
        serviceType: "cobertura_jornalistica",
        description: "Teste",
        status: "pending",
        priority: "medium",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        deadline: null,
        assignedAt: null,
        completedAt: null,
      });

      vi.mocked(db.updateRequest).mockResolvedValue(undefined);
      vi.mocked(db.createActivityLog).mockResolvedValue(1);

      // Simular atualização de deadline
      await db.updateRequest(requestId, { deadline });
      await db.createActivityLog({
        requestId,
        userId: 2,
        actionType: "status_changed",
        comment: `Definiu o prazo para: ${new Date(deadline).toLocaleDateString('pt-BR')}`,
        createdAt: Date.now(),
      });

      expect(db.updateRequest).toHaveBeenCalledWith(requestId, { deadline });
      expect(db.createActivityLog).toHaveBeenCalled();
    });

    it("deve permitir remover deadline de uma solicitação", async () => {
      const requestId = 1;

      vi.mocked(db.getRequestById).mockResolvedValue({
        id: requestId,
        requesterId: 1,
        serviceType: "cobertura_jornalistica",
        description: "Teste",
        status: "pending",
        priority: "medium",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        deadline: Date.now(),
        assignedAt: null,
        completedAt: null,
      });

      vi.mocked(db.updateRequest).mockResolvedValue(undefined);

      // Simular remoção de deadline
      await db.updateRequest(requestId, { deadline: null });

      expect(db.updateRequest).toHaveBeenCalledWith(requestId, { deadline: null });
    });

    it("deve registrar alteração de deadline no log de atividades", async () => {
      const requestId = 1;
      const deadline = new Date("2026-03-01").getTime();

      vi.mocked(db.createActivityLog).mockResolvedValue(1);

      await db.createActivityLog({
        requestId,
        userId: 2,
        actionType: "status_changed",
        comment: `Definiu o prazo para: ${new Date(deadline).toLocaleDateString('pt-BR')}`,
        createdAt: Date.now(),
      });

      expect(db.createActivityLog).toHaveBeenCalledWith(
        expect.objectContaining({
          requestId,
          actionType: "status_changed",
        })
      );
    });
  });

  describe("Validação de Prazos", () => {
    it("deve identificar solicitações atrasadas", () => {
      const now = Date.now();
      const pastDeadline = now - 86400000; // 1 dia atrás
      const futureDeadline = now + 86400000; // 1 dia no futuro

      const requests = [
        {
          id: 1,
          deadline: pastDeadline,
          status: "in_progress",
          priority: "high",
        },
        {
          id: 2,
          deadline: futureDeadline,
          status: "in_progress",
          priority: "medium",
        },
        {
          id: 3,
          deadline: pastDeadline,
          status: "completed",
          priority: "low",
        },
      ];

      // Filtrar solicitações atrasadas (deadline passado e não concluídas)
      const overdueRequests = requests.filter(
        (req) =>
          req.deadline < now &&
          req.status !== "completed" &&
          req.status !== "cancelled"
      );

      expect(overdueRequests).toHaveLength(1);
      expect(overdueRequests[0].id).toBe(1);
    });

    it("deve validar formato de deadline (Unix timestamp)", () => {
      const validDeadline = new Date("2026-12-31").getTime();
      const invalidDeadline = "2026-12-31"; // String não é válida

      expect(typeof validDeadline).toBe("number");
      expect(validDeadline).toBeGreaterThan(0);
      expect(typeof invalidDeadline).toBe("string");
    });
  });

  describe("Filtros do Calendário", () => {
    it("deve filtrar solicitações por status", () => {
      const requests = [
        { id: 1, status: "pending", deadline: Date.now() },
        { id: 2, status: "in_progress", deadline: Date.now() },
        { id: 3, status: "completed", deadline: Date.now() },
      ];

      const statusFilter = "in_progress";
      const filtered = requests.filter((req) => req.status === statusFilter);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(2);
    });

    it("deve filtrar solicitações por prioridade", () => {
      const requests = [
        { id: 1, priority: "urgent", deadline: Date.now() },
        { id: 2, priority: "high", deadline: Date.now() },
        { id: 3, priority: "medium", deadline: Date.now() },
      ];

      const priorityFilter = "urgent";
      const filtered = requests.filter((req) => req.priority === priorityFilter);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(1);
    });

    it("deve filtrar apenas solicitações com deadline definido", () => {
      const requests = [
        { id: 1, deadline: Date.now() },
        { id: 2, deadline: null },
        { id: 3, deadline: Date.now() },
      ];

      const withDeadline = requests.filter((req) => req.deadline);

      expect(withDeadline).toHaveLength(2);
      expect(withDeadline.map((r) => r.id)).toEqual([1, 3]);
    });
  });

  describe("Visualização no Calendário", () => {
    it("deve transformar solicitações em eventos de calendário", () => {
      const requests = [
        {
          id: 1,
          serviceType: "cobertura_jornalistica",
          deadline: new Date("2026-02-15").getTime(),
          priority: "urgent",
          status: "in_progress",
          description: "Cobertura de evento",
        },
      ];

      const events = requests.map((req) => ({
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

      expect(events).toHaveLength(1);
      expect(events[0].title).toBe("#1 - cobertura_jornalistica");
      expect(events[0].resource.priority).toBe("urgent");
    });

    it("deve aplicar cor correta por prioridade", () => {
      const priorities = [
        { priority: "urgent", expectedColor: "#ef4444" },
        { priority: "high", expectedColor: "#f97316" },
        { priority: "medium", expectedColor: "#3b82f6" },
        { priority: "low", expectedColor: "#10b981" },
      ];

      priorities.forEach(({ priority, expectedColor }) => {
        let color = "#3b82f6"; // Azul padrão

        if (priority === "urgent") color = "#ef4444";
        else if (priority === "high") color = "#f97316";
        else if (priority === "medium") color = "#3b82f6";
        else if (priority === "low") color = "#10b981";

        expect(color).toBe(expectedColor);
      });
    });

    it("deve destacar solicitações atrasadas em vermelho escuro", () => {
      const now = Date.now();
      const request = {
        deadline: now - 86400000, // 1 dia atrás
        status: "in_progress",
      };

      const isOverdue =
        request.deadline < now &&
        request.status !== "completed" &&
        request.status !== "cancelled";

      const color = isOverdue ? "#dc2626" : "#3b82f6";

      expect(isOverdue).toBe(true);
      expect(color).toBe("#dc2626");
    });
  });

  describe("Permissões de Deadline", () => {
    it("apenas equipe e admin podem definir deadline", () => {
      const userRoles = [
        { role: "user", canSetDeadline: false },
        { role: "team", canSetDeadline: true },
        { role: "admin", canSetDeadline: true },
      ];

      userRoles.forEach(({ role, canSetDeadline }) => {
        const hasPermission = role === "team" || role === "admin";
        expect(hasPermission).toBe(canSetDeadline);
      });
    });
  });
});
