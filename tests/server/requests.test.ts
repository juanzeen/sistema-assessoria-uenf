import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";
import * as db from "../../server/db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createMockContext(user: AuthenticatedUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe.sequential("Sistema de Solicitações", () => {
  let testUserId: number;
  let testTeamUserId: number;
  let testRequestId: number;

  beforeAll(async () => {
    // Criar usuário de teste
    await db.upsertUser({
      openId: "test-user-123",
      name: "Usuário Teste",
      email: "usuario@test.com",
      role: "user",
    });
    
    const testUser = await db.getUserByOpenId("test-user-123");
    testUserId = testUser!.id;

    // Criar membro da equipe de teste
    await db.upsertUser({
      openId: "test-team-456",
      name: "Equipe Teste",
      email: "equipe@test.com",
      role: "team",
    });
    
    const testTeamUser = await db.getUserByOpenId("test-team-456");
    testTeamUserId = testTeamUser!.id;
  });

  describe("Criação de Solicitações", () => {
    it("deve criar uma nova solicitação com sucesso", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.requests.create({
        serviceType: "cobertura_jornalistica",
        description: "Teste de cobertura jornalística para evento importante",
      });

      expect(result).toHaveProperty("requestId");
      expect(typeof result.requestId).toBe("number");
      
      testRequestId = result.requestId;
    });

    it("deve rejeitar solicitação com descrição muito curta", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.requests.create({
          serviceType: "cobertura_jornalistica",
          description: "Curto",
        })
      ).rejects.toThrow();
    });
  });

  describe("Listagem de Solicitações", () => {
    it("deve listar solicitações do usuário", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      const requests = await caller.requests.myRequests();

      expect(Array.isArray(requests)).toBe(true);
      expect(requests.length).toBeGreaterThan(0);
    });

    it("deve permitir que equipe liste todas as solicitações", async () => {
      const teamUser: AuthenticatedUser = {
        id: testTeamUserId,
        openId: "test-team-456",
        name: "Equipe Teste",
        email: "equipe@test.com",
        loginMethod: "manus",
        role: "team",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(teamUser);
      const caller = appRouter.createCaller(ctx);

      const requests = await caller.requests.all();

      expect(Array.isArray(requests)).toBe(true);
    });

    it("deve rejeitar usuário comum tentando listar todas as solicitações", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.requests.all()).rejects.toThrow("FORBIDDEN");
    });
  });

  describe("Atribuição de Solicitações", () => {
    it("deve permitir que membro da equipe aceite solicitação", async () => {
      const teamUser: AuthenticatedUser = {
        id: testTeamUserId,
        openId: "test-team-456",
        name: "Equipe Teste",
        email: "equipe@test.com",
        loginMethod: "manus",
        role: "team",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(teamUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.requests.assign({
        requestId: testRequestId,
        isPrimary: true,
      });

      expect(result.success).toBe(true);
    });

    it("deve rejeitar usuário comum tentando atribuir solicitação", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.requests.assign({
          requestId: testRequestId,
          isPrimary: true,
        })
      ).rejects.toThrow("FORBIDDEN");
    });
  });

  describe("Atualização de Status", () => {
    it("deve permitir que equipe atualize status", async () => {
      const teamUser: AuthenticatedUser = {
        id: testTeamUserId,
        openId: "test-team-456",
        name: "Equipe Teste",
        email: "equipe@test.com",
        loginMethod: "manus",
        role: "team",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(teamUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.requests.updateStatus({
        requestId: testRequestId,
        status: "in_progress",
        comment: "Iniciando atendimento",
      });

      expect(result.success).toBe(true);
    });
  });

  describe("Comentários", () => {
    it("deve permitir adicionar comentário", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.requests.addComment({
        requestId: testRequestId,
        comment: "Este é um comentário de teste",
      });

      expect(result.success).toBe(true);
    });

    it("deve rejeitar comentário vazio", async () => {
      const user: AuthenticatedUser = {
        id: testUserId,
        openId: "test-user-123",
        name: "Usuário Teste",
        email: "usuario@test.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(user);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.requests.addComment({
          requestId: testRequestId,
          comment: "",
        })
      ).rejects.toThrow();
    });
  });

  describe("Estatísticas", () => {
    it("deve retornar estatísticas gerais", async () => {
      const teamUser: AuthenticatedUser = {
        id: testTeamUserId,
        openId: "test-team-456",
        name: "Equipe Teste",
        email: "equipe@test.com",
        loginMethod: "manus",
        role: "team",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createMockContext(teamUser);
      const caller = appRouter.createCaller(ctx);

      const stats = await caller.stats.overview();

      expect(stats).toHaveProperty("total");
      expect(stats).toHaveProperty("statusCounts");
      expect(stats).toHaveProperty("statsByServiceType");
      expect(typeof stats.total).toBe("number");
    });
  });
});
