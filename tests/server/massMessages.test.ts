import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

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

describe("Mass Messages", () => {
  const adminUser: AuthenticatedUser = {
    id: 1,
    openId: "admin-test",
    email: "admin@test.com",
    name: "Admin Test",
    loginMethod: "email",
    role: "admin",
    department: "ASCOM",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const teamUser: AuthenticatedUser = {
    id: 2,
    openId: "team-test",
    email: "team@test.com",
    name: "Team Test",
    loginMethod: "email",
    role: "team",
    department: "ASCOM",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const regularUser: AuthenticatedUser = {
    id: 3,
    openId: "user-test",
    email: "user@test.com",
    name: "User Test",
    loginMethod: "email",
    role: "user",
    department: "Departamento",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  it("deve permitir admin enviar mensagem para todos", { timeout: 15000 }, async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.massMessages.send({
      subject: "Teste para todos",
      body: "Esta é uma mensagem de teste para todos os usuários",
      recipientType: "all",
    });

    expect(result.success).toBe(true);
    expect(result.recipientCount).toBeGreaterThan(0);
    expect(result.messageId).toBeTypeOf("number");
  });

  it("deve permitir admin enviar mensagem apenas para equipe", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.massMessages.send({
      subject: "Teste para equipe",
      body: "Esta é uma mensagem de teste apenas para equipe",
      recipientType: "team",
    });

    expect(result.success).toBe(true);
    expect(result.recipientCount).toBeGreaterThan(0);
  });

  it("deve permitir admin enviar mensagem apenas para solicitantes", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.massMessages.send({
      subject: "Teste para solicitantes",
      body: "Esta é uma mensagem de teste apenas para solicitantes",
      recipientType: "user",
    });

    expect(result.success).toBe(true);
    expect(result.recipientCount).toBeGreaterThan(0);
  });

  it("deve listar histórico de mensagens enviadas", { timeout: 15000 }, async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    // Enviar uma mensagem primeiro
    await caller.massMessages.send({
      subject: "Teste histórico",
      body: "Mensagem para testar histórico",
      recipientType: "all",
    });

    // Listar mensagens
    const messages = await caller.massMessages.list({ limit: 10 });

    expect(messages.length).toBeGreaterThan(0);
    expect(messages[0].subject).toBe("Teste histórico");
    expect(messages[0].sentBy).toBe(adminUser.id);
  });

  it("deve obter detalhes de uma mensagem específica", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    // Enviar uma mensagem primeiro
    const sendResult = await caller.massMessages.send({
      subject: "Teste detalhes",
      body: "Mensagem para testar detalhes",
      recipientType: "team",
    });

    // Obter detalhes
    const message = await caller.massMessages.getById({ id: sendResult.messageId });

    expect(message).toBeDefined();
    expect(message.subject).toBe("Teste detalhes");
    expect(message.recipientType).toBe("team");
  });

  it("deve bloquear usuário não-admin de enviar mensagens", async () => {
    const ctx = createMockContext(regularUser);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.massMessages.send({
        subject: "Tentativa não autorizada",
        body: "Esta mensagem não deveria ser enviada",
        recipientType: "all",
      })
    ).rejects.toThrow();
  });

  it("deve bloquear membro de equipe de enviar mensagens", async () => {
    const ctx = createMockContext(teamUser);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.massMessages.send({
        subject: "Tentativa não autorizada",
        body: "Esta mensagem não deveria ser enviada",
        recipientType: "all",
      })
    ).rejects.toThrow();
  });

  it("deve validar campos obrigatórios", async () => {
    const ctx = createMockContext(adminUser);
    const caller = appRouter.createCaller(ctx);

    // Assunto vazio
    await expect(
      caller.massMessages.send({
        subject: "",
        body: "Corpo da mensagem",
        recipientType: "all",
      })
    ).rejects.toThrow();

    // Corpo vazio
    await expect(
      caller.massMessages.send({
        subject: "Assunto",
        body: "",
        recipientType: "all",
      })
    ).rejects.toThrow();
  });
});
