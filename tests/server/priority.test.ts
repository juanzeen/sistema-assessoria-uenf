import { describe, expect, it } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(role: "user" | "team" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("Sistema de Priorização", () => {
  it("deve criar solicitação com prioridade padrão (medium)", async () => {
    const ctx = createTestContext("user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.create({
      serviceType: "cobertura_jornalistica",
      description: "Teste de solicitação com prioridade padrão",
      // Não especifica priority, deve usar default "medium"
    });

    expect(result).toHaveProperty("requestId");
    expect(typeof result.requestId).toBe("number");
  });

  it("deve criar solicitação com prioridade alta", async () => {
    const ctx = createTestContext("user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.create({
      serviceType: "cobertura_fotografica",
      description: "Teste de solicitação com prioridade alta",
      priority: "high",
    });

    expect(result).toHaveProperty("requestId");
    expect(typeof result.requestId).toBe("number");
  });

  it("deve criar solicitação com prioridade urgente", async () => {
    const ctx = createTestContext("user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.create({
      serviceType: "gravacao_audiovisual",
      description: "Teste de solicitação urgente para evento hoje",
      priority: "urgent",
    });

    expect(result).toHaveProperty("requestId");
    expect(typeof result.requestId).toBe("number");
  });

  it("deve criar solicitação com prioridade baixa", async () => {
    const ctx = createTestContext("user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.create({
      serviceType: "planejamento_estrategico",
      description: "Teste de solicitação com prioridade baixa para planejamento futuro",
      priority: "low",
    });

    expect(result).toHaveProperty("requestId");
    expect(typeof result.requestId).toBe("number");
  });

  it("deve listar solicitações do usuário incluindo campo priority", async () => {
    const ctx = createTestContext("user");
    const caller = appRouter.createCaller(ctx);

    // Criar uma solicitação primeiro
    await caller.requests.create({
      serviceType: "divulgacao_redes_sociais",
      description: "Teste para verificar listagem com prioridade",
      priority: "high",
    });

    const requests = await caller.requests.myRequests();

    expect(Array.isArray(requests)).toBe(true);
    if (requests.length > 0) {
      expect(requests[0]).toHaveProperty("priority");
      expect(["low", "medium", "high", "urgent"]).toContain(requests[0].priority);
    }
  });

  it("equipe deve visualizar prioridade nas solicitações", async () => {
    const userCtx = createTestContext("user");
    const userCaller = appRouter.createCaller(userCtx);

    // Criar solicitação como usuário
    await userCaller.requests.create({
      serviceType: "producao_videos",
      description: "Teste de visualização de prioridade pela equipe",
      priority: "urgent",
    });

    // Visualizar como equipe
    const teamCtx = createTestContext("team");
    const teamCaller = appRouter.createCaller(teamCtx);

    const allRequests = await teamCaller.requests.all();

    expect(Array.isArray(allRequests)).toBe(true);
    if (allRequests.length > 0) {
      expect(allRequests[0]).toHaveProperty("priority");
      expect(["low", "medium", "high", "urgent"]).toContain(allRequests[0].priority);
    }
  });
});
