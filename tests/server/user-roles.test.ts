import { describe, expect, it } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@uenf.br",
    name: "Administrador",
    loginMethod: "manus",
    role: "admin",
    department: "Assessoria de Comunicação",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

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

function createTeamContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "team-member",
    email: "team@uenf.br",
    name: "Membro da Equipe",
    loginMethod: "manus",
    role: "team",
    department: "Assessoria de Comunicação",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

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

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 3,
    openId: "regular-user",
    email: "user@uenf.br",
    name: "Solicitante",
    loginMethod: "manus",
    role: "user",
    department: "Departamento X",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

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

describe("Sistema de Três Níveis de Usuário", () => {
  describe("Gestão de Usuários - Apenas Admin", () => {
    it("admin deve conseguir listar todos os usuários", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const users = await caller.users.list();

      expect(Array.isArray(users)).toBe(true);
    }, 30000);

    it("membro de equipe NÃO deve conseguir listar usuários", async () => {
      const ctx = createTeamContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.users.list()).rejects.toThrow(/admin|forbidden/i);
    }, 30000);

    it("solicitante NÃO deve conseguir listar usuários", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.users.list()).rejects.toThrow(/admin|forbidden/i);
    }, 30000);

    it("admin deve conseguir promover usuário para equipe", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Assumindo que existe um usuário com ID 3
      const result = await caller.users.promoteToTeam({ userId: 3 });

      expect(result.success).toBe(true);
    }, 30000);

    it("membro de equipe NÃO deve conseguir promover usuário", async () => {
      const ctx = createTeamContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.users.promoteToTeam({ userId: 3 })
      ).rejects.toThrow(/admin|forbidden/i);
    }, 30000);
  });

  describe("Controles de Acesso em Solicitações", () => {
    let requestId: number;

    it("solicitante deve conseguir criar solicitação", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.requests.create({
        serviceType: "cobertura_jornalistica",
        description: "Teste de solicitação por usuário comum",
      });

      expect(result).toHaveProperty("requestId");
      expect(typeof result.requestId).toBe("number");
      requestId = result.requestId;
    }, 30000);

    it("solicitante deve ver apenas suas próprias solicitações", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const requests = await caller.requests.myRequests();

      expect(Array.isArray(requests)).toBe(true);
      // Todas as solicitações devem ser do próprio usuário
      requests.forEach((req) => {
        expect(req.requesterId).toBe(ctx.user.id);
      });
    }, 30000);

    it("equipe deve ver todas as solicitações", async () => {
      const ctx = createTeamContext();
      const caller = appRouter.createCaller(ctx);

      const requests = await caller.requests.myRequests();

      expect(Array.isArray(requests)).toBe(true);
      // Equipe pode ver solicitações de diferentes usuários
    }, 30000);

    it("admin deve ver todas as solicitações", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const requests = await caller.requests.myRequests();

      expect(Array.isArray(requests)).toBe(true);
    }, 30000);

    it("solicitante NÃO deve ver solicitação de outro usuário", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      // Tentar acessar uma solicitação que não é dele
      // Assumindo que existe uma solicitação com ID 1 de outro usuário
      await expect(
        caller.requests.getById({ id: 1 })
      ).rejects.toThrow(/permiss|forbidden/i);
    }, 30000);

    it("equipe deve conseguir aceitar solicitações", async () => {
      const ctx = createTeamContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.requests.acceptRequest({
        requestId,
        isPrimary: true,
      });

      expect(result.success).toBe(true);
    }, 30000);

    it("solicitante NÃO deve conseguir aceitar solicitações", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.requests.acceptRequest({
          requestId,
          isPrimary: true,
        })
      ).rejects.toThrow(/equipe|forbidden/i);
    }, 30000);
  });

  describe("Controles de Acesso em Templates", () => {
    it("equipe deve conseguir criar templates", async () => {
      const ctx = createTeamContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.templates.create({
        name: "Template de Teste",
        subject: "Assunto de Teste",
        body: "Corpo do template de teste",
      });

      expect(result).toHaveProperty("templateId");
    }, 30000);

    it("admin deve conseguir criar templates", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.templates.create({
        name: "Template Admin",
        subject: "Assunto Admin",
        body: "Corpo do template admin",
      });

      expect(result).toHaveProperty("templateId");
    }, 30000);

    it("solicitante NÃO deve conseguir criar templates", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.templates.create({
          name: "Template Não Autorizado",
          subject: "Teste",
          body: "Teste de criação não autorizada",
        })
      ).rejects.toThrow(/equipe|forbidden/i);
    }, 30000);

    it("solicitante deve conseguir listar templates", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const templates = await caller.templates.list();

      expect(Array.isArray(templates)).toBe(true);
    }, 30000);
  });
});
