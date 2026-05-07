import { describe, expect, it } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "user@uenf.br",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    department: "Test Department",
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
    res: {} as TrpcContext["res"],
  };
}

function createTeamContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "test-team",
    email: "team@uenf.br",
    name: "Team Member",
    loginMethod: "manus",
    role: "team",
    department: "Assessoria",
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
    res: {} as TrpcContext["res"],
  };
}

describe("Controle de Prioridade pela Equipe", () => {
  it("deve criar solicitação com prioridade padrão medium", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const request = await caller.requests.create({
      serviceType: "cobertura_jornalistica",
      description: "Teste de prioridade padrão",
    });

    expect(request.requestId).toBeGreaterThan(0);

    // Verificar que a prioridade foi definida como medium
    const requestDetails = await caller.requests.getById({
      id: request.requestId,
    });

    expect(requestDetails?.priority).toBe("medium");
  }, 30000);

  it("equipe deve conseguir alterar prioridade", async () => {
    const userCtx = createUserContext();
    const teamCtx = createTeamContext();
    const userCaller = appRouter.createCaller(userCtx);
    const teamCaller = appRouter.createCaller(teamCtx);

    // Usuário cria solicitação
    const request = await userCaller.requests.create({
      serviceType: "cobertura_fotografica",
      description: "Teste de alteração de prioridade",
    });

    // Equipe altera prioridade
    await teamCaller.requests.updatePriority({
      requestId: request.requestId,
      priority: "urgent",
    });

    // Verificar que a prioridade foi alterada
    const requestDetails = await userCaller.requests.getById({
      id: request.requestId,
    });

    expect(requestDetails?.priority).toBe("urgent");
  }, 30000);

  it("deve registrar alteração de prioridade no histórico", async () => {
    const userCtx = createUserContext();
    const teamCtx = createTeamContext();
    const userCaller = appRouter.createCaller(userCtx);
    const teamCaller = appRouter.createCaller(teamCtx);

    // Usuário cria solicitação
    const request = await userCaller.requests.create({
      serviceType: "gravacao_audiovisual",
      description: "Teste de registro de alteração",
    });

    // Equipe altera prioridade
    await teamCaller.requests.updatePriority({
      requestId: request.requestId,
      priority: "high",
    });

    // Verificar histórico
    const requestDetails = await userCaller.requests.getById({
      id: request.requestId,
    });

    const priorityLog = requestDetails?.activityLog?.find(
      (log) => log.comment?.includes("prioridade")
    );

    expect(priorityLog).toBeDefined();
    expect(priorityLog?.comment).toContain("Média");
    expect(priorityLog?.comment).toContain("Alta");
  }, 30000);

  it("usuário comum NÃO deve conseguir alterar prioridade", async () => {
    const userCtx = createUserContext();
    const caller = appRouter.createCaller(userCtx);

    // Usuário cria solicitação
    const request = await caller.requests.create({
      serviceType: "planejamento_estrategico",
      description: "Teste de restrição de acesso",
    });

    // Tentar alterar prioridade como usuário comum
    await expect(
      caller.requests.updatePriority({
        requestId: request.requestId,
        priority: "urgent",
      })
    ).rejects.toThrow(/acesso|forbidden/i);
  }, 30000);
});
