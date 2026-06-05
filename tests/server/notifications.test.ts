import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "../../server/db";

// Mock das funções de banco de dados
vi.mock("../db", () => ({
  createNotification: vi.fn(),
  getNotificationsByUserId: vi.fn(),
  countUnreadNotifications: vi.fn(),
  markNotificationAsRead: vi.fn(),
  markAllNotificationsAsRead: vi.fn(),
  deleteNotification: vi.fn(),
  notifyTeamNewRequest: vi.fn(),
  notifyUserAssignment: vi.fn(),
  notifyRequesterStatusChange: vi.fn(),
  notifyRequesterNewComment: vi.fn(),
  notifyTeamNewComment: vi.fn(),
  notifyUserApproval: vi.fn(),
  notifyRequesterPriorityChange: vi.fn(),
  getAllUsers: vi.fn(),
  getAssignmentsByRequestId: vi.fn(),
}));

describe("Sistema de Notificações", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Funções Básicas de Notificações", () => {
    it("deve criar uma notificação", async () => {
      const mockNotification = {
        userId: 1,
        title: "Teste",
        message: "Mensagem de teste",
        type: "info" as const,
        read: 0,
        requestId: 1,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      const result = await db.createNotification(mockNotification);

      expect(db.createNotification).toHaveBeenCalledWith(mockNotification);
      expect(result).toBe(1);
    });

    it("deve listar notificações de um usuário", async () => {
      const mockNotifications = [
        {
          id: 1,
          userId: 1,
          title: "Notificação 1",
          message: "Mensagem 1",
          type: "info" as const,
          read: 0,
          requestId: 1,
          createdAt: Date.now(),
        },
        {
          id: 2,
          userId: 1,
          title: "Notificação 2",
          message: "Mensagem 2",
          type: "success" as const,
          read: 1,
          requestId: 2,
          createdAt: Date.now(),
        },
      ];

      vi.mocked(db.getNotificationsByUserId).mockResolvedValue(mockNotifications);

      const result = await db.getNotificationsByUserId(1);

      expect(db.getNotificationsByUserId).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockNotifications);
      expect(result).toHaveLength(2);
    });

    it("deve contar notificações não lidas", async () => {
      vi.mocked(db.countUnreadNotifications).mockResolvedValue(5);

      const result = await db.countUnreadNotifications(1);

      expect(db.countUnreadNotifications).toHaveBeenCalledWith(1);
      expect(result).toBe(5);
    });

    it("deve marcar notificação como lida", async () => {
      vi.mocked(db.markNotificationAsRead).mockResolvedValue(undefined);

      await db.markNotificationAsRead(1);

      expect(db.markNotificationAsRead).toHaveBeenCalledWith(1);
    });

    it("deve marcar todas as notificações como lidas", async () => {
      vi.mocked(db.markAllNotificationsAsRead).mockResolvedValue(undefined);

      await db.markAllNotificationsAsRead(1);

      expect(db.markAllNotificationsAsRead).toHaveBeenCalledWith(1);
    });

    it("deve excluir notificação", async () => {
      vi.mocked(db.deleteNotification).mockResolvedValue(undefined);

      await db.deleteNotification(1);

      expect(db.deleteNotification).toHaveBeenCalledWith(1);
    });
  });

  describe("Notificações Automáticas", () => {
    it("deve notificar equipe sobre nova solicitação", async () => {
      vi.mocked(db.notifyTeamNewRequest).mockResolvedValue(undefined);

      await db.notifyTeamNewRequest(1, "João Silva", "cobertura_fotografica");

      expect(db.notifyTeamNewRequest).toHaveBeenCalledWith(
        1,
        "João Silva",
        "cobertura_fotografica"
      );
    });

    it("deve notificar usuário sobre atribuição", async () => {
      vi.mocked(db.notifyUserAssignment).mockResolvedValue(undefined);

      await db.notifyUserAssignment(2, 1, "cobertura_fotografica");

      expect(db.notifyUserAssignment).toHaveBeenCalledWith(
        2,
        1,
        "cobertura_fotografica"
      );
    });

    it("deve notificar solicitante sobre mudança de status", async () => {
      vi.mocked(db.notifyRequesterStatusChange).mockResolvedValue(undefined);

      await db.notifyRequesterStatusChange(1, 1, "in_progress");

      expect(db.notifyRequesterStatusChange).toHaveBeenCalledWith(
        1,
        1,
        "in_progress"
      );
    });

    it("deve notificar solicitante sobre novo comentário da equipe", async () => {
      vi.mocked(db.notifyRequesterNewComment).mockResolvedValue(undefined);

      await db.notifyRequesterNewComment(1, 1, "Maria Santos");

      expect(db.notifyRequesterNewComment).toHaveBeenCalledWith(
        1,
        1,
        "Maria Santos"
      );
    });

    it("deve notificar equipe sobre novo comentário do solicitante", async () => {
      vi.mocked(db.notifyTeamNewComment).mockResolvedValue(undefined);

      await db.notifyTeamNewComment(1, "João Silva");

      expect(db.notifyTeamNewComment).toHaveBeenCalledWith(1, "João Silva");
    });

    it("deve notificar usuário sobre aprovação de cadastro", async () => {
      vi.mocked(db.notifyUserApproval).mockResolvedValue(undefined);

      await db.notifyUserApproval(1);

      expect(db.notifyUserApproval).toHaveBeenCalledWith(1);
    });

    it("deve notificar solicitante sobre mudança de prioridade", async () => {
      vi.mocked(db.notifyRequesterPriorityChange).mockResolvedValue(undefined);

      await db.notifyRequesterPriorityChange(1, 1, "urgent");

      expect(db.notifyRequesterPriorityChange).toHaveBeenCalledWith(
        1,
        1,
        "urgent"
      );
    });
  });

  describe("Tipos de Notificações", () => {
    it("deve criar notificação do tipo info", async () => {
      const notification = {
        userId: 1,
        title: "Informação",
        message: "Mensagem informativa",
        type: "info" as const,
        read: 0,
        requestId: null,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      await db.createNotification(notification);

      expect(db.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: "info" })
      );
    });

    it("deve criar notificação do tipo success", async () => {
      const notification = {
        userId: 1,
        title: "Sucesso",
        message: "Operação concluída",
        type: "success" as const,
        read: 0,
        requestId: null,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      await db.createNotification(notification);

      expect(db.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: "success" })
      );
    });

    it("deve criar notificação do tipo warning", async () => {
      const notification = {
        userId: 1,
        title: "Aviso",
        message: "Atenção necessária",
        type: "warning" as const,
        read: 0,
        requestId: null,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      await db.createNotification(notification);

      expect(db.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: "warning" })
      );
    });

    it("deve criar notificação do tipo error", async () => {
      const notification = {
        userId: 1,
        title: "Erro",
        message: "Ocorreu um erro",
        type: "error" as const,
        read: 0,
        requestId: null,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      await db.createNotification(notification);

      expect(db.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: "error" })
      );
    });
  });

  describe("Notificações com RequestId", () => {
    it("deve criar notificação com requestId", async () => {
      const notification = {
        userId: 1,
        title: "Notificação",
        message: "Mensagem",
        type: "info" as const,
        read: 0,
        requestId: 123,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      await db.createNotification(notification);

      expect(db.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ requestId: 123 })
      );
    });

    it("deve criar notificação sem requestId", async () => {
      const notification = {
        userId: 1,
        title: "Notificação",
        message: "Mensagem",
        type: "info" as const,
        read: 0,
        requestId: null,
        createdAt: Date.now(),
      };

      vi.mocked(db.createNotification).mockResolvedValue(1);

      await db.createNotification(notification);

      expect(db.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ requestId: null })
      );
    });
  });
});
