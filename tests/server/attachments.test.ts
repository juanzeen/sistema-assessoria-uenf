import { describe, expect, it } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@uenf.br",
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

describe("Sistema de Anexos", () => {
  it("deve criar uma solicitação e fazer upload de arquivo", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Criar solicitação
    const request = await caller.requests.create({
      serviceType: "cobertura_jornalistica",
      description: "Teste de solicitação com anexo",
      priority: "medium",
    });

    expect(request.requestId).toBeGreaterThan(0);

    // Simular upload de arquivo (pequeno arquivo de teste em base64)
    const testFileData = Buffer.from("Test file content").toString("base64");
    
    const uploadResult = await caller.attachments.upload({
      requestId: request.requestId,
      fileName: "test-document.txt",
      fileData: testFileData,
      mimeType: "text/plain",
    });

    expect(uploadResult.attachmentId).toBeGreaterThan(0);
    expect(uploadResult.url).toContain("http");
  }, 30000);

  it("deve listar anexos de uma solicitação", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Criar solicitação
    const request = await caller.requests.create({
      serviceType: "cobertura_fotografica",
      description: "Teste para listar anexos",
      priority: "high",
    });

    // Upload de arquivo
    const testFileData = Buffer.from("Test content").toString("base64");
    await caller.attachments.upload({
      requestId: request.requestId,
      fileName: "photo.jpg",
      fileData: testFileData,
      mimeType: "image/jpeg",
    });

    // Listar anexos
    const attachments = await caller.attachments.list({
      requestId: request.requestId,
    });

    expect(attachments.length).toBeGreaterThan(0);
    expect(attachments[0]?.fileName).toBe("photo.jpg");
    expect(attachments[0]?.mimeType).toBe("image/jpeg");
  }, 30000);

  it("deve rejeitar arquivo muito grande", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Criar solicitação
    const request = await caller.requests.create({
      serviceType: "gravacao_audiovisual",
      description: "Teste de limite de tamanho",
      priority: "low",
    });

    // Tentar fazer upload de arquivo grande (11MB)
    const largeFileData = Buffer.alloc(11 * 1024 * 1024).toString("base64");

    await expect(
      caller.attachments.upload({
        requestId: request.requestId,
        fileName: "large-file.mp4",
        fileData: largeFileData,
        mimeType: "video/mp4",
      })
    ).rejects.toThrow(/muito grande/i);
  }, 30000);

  it("deve registrar upload no histórico de atividades", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Criar solicitação
    const request = await caller.requests.create({
      serviceType: "planejamento_estrategico",
      description: "Teste de registro de atividade",
      priority: "medium",
    });

    // Upload de arquivo
    const testFileData = Buffer.from("Document content").toString("base64");
    await caller.attachments.upload({
      requestId: request.requestId,
      fileName: "briefing.pdf",
      fileData: testFileData,
      mimeType: "application/pdf",
    });

    // Buscar solicitação com histórico
    const requestDetails = await caller.requests.getById({
      id: request.requestId,
    });

    const uploadActivity = requestDetails?.activityLog?.find(
      (log) => log.comment?.includes("briefing.pdf")
    );

    expect(uploadActivity).toBeDefined();
    expect(uploadActivity?.actionType).toBe("comment_added");
  }, 30000);
});
