import { describe, expect, it } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTeamContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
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
    id: 2,
    openId: "regular-user",
    email: "user@uenf.br",
    name: "Usuário Comum",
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

describe("Sistema de Templates de E-mail", () => {
  let templateId: number;

  it("equipe deve conseguir criar template", async () => {
    const ctx = createTeamContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.templates.create({
      name: "Confirmação de Recebimento",
      subject: "Solicitação Recebida - Assessoria de Comunicação UENF",
      body: "Olá {{nome}},\n\nSua solicitação #{{numero}} foi recebida pela Assessoria de Comunicação.\n\nAtenciosamente,\nEquipe de Comunicação",
    });

    expect(result).toHaveProperty("templateId");
    expect(typeof result.templateId).toBe("number");
    templateId = result.templateId;
  }, 30000);

  it("deve listar templates criados", async () => {
    const ctx = createTeamContext();
    const caller = appRouter.createCaller(ctx);

    const templates = await caller.templates.list();

    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);
    
    const template = templates.find(t => t.id === templateId);
    expect(template).toBeDefined();
    expect(template?.name).toBe("Confirmação de Recebimento");
  }, 30000);

  it("deve buscar template por ID", async () => {
    const ctx = createTeamContext();
    const caller = appRouter.createCaller(ctx);

    const template = await caller.templates.getById({ id: templateId });

    expect(template).toBeDefined();
    expect(template?.id).toBe(templateId);
    expect(template?.name).toBe("Confirmação de Recebimento");
    expect(template?.body).toContain("{{nome}}");
  }, 30000);

  it("equipe deve conseguir atualizar template", async () => {
    const ctx = createTeamContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.templates.update({
      id: templateId,
      name: "Confirmação Atualizada",
      body: "Mensagem atualizada com {{nome}}",
    });

    expect(result.success).toBe(true);

    const updated = await caller.templates.getById({ id: templateId });
    expect(updated?.name).toBe("Confirmação Atualizada");
    expect(updated?.body).toBe("Mensagem atualizada com {{nome}}");
  }, 30000);

  it("usuário comum NÃO deve conseguir criar template", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.templates.create({
        name: "Template Não Autorizado",
        subject: "Teste",
        body: "Teste de criação não autorizada",
      })
    ).rejects.toThrow(/acesso|forbidden/i);
  }, 30000);

  it("usuário comum deve conseguir listar templates", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const templates = await caller.templates.list();

    expect(Array.isArray(templates)).toBe(true);
    // Usuários podem ver templates para usar em comentários
  }, 30000);

  it("equipe deve conseguir excluir template", async () => {
    const ctx = createTeamContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.templates.delete({ id: templateId });

    expect(result.success).toBe(true);

    const deleted = await caller.templates.getById({ id: templateId });
    expect(deleted).toBeUndefined();
  }, 30000);
});
