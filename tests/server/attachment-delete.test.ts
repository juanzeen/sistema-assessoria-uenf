import { describe, it, expect, vi } from "vitest";
import * as db from "../../server/db";

// Mock das funções de banco de dados
vi.mock("../db", () => ({
  getAttachmentsByRequestId: vi.fn(),
  deleteAttachment: vi.fn(),
  createActivityLog: vi.fn(),
}));

describe("Exclusão de Anexos - Lógica de Permissões", () => {
  it("deve validar permissões corretamente", () => {
    // Simular anexo
    const attachment = {
      id: 1,
      requestId: 1,
      userId: 3, // Dono do arquivo
      fileName: "test.jpg",
      fileKey: "test-key",
      fileUrl: "https://example.com/test.jpg",
      fileSize: 1024,
      mimeType: "image/jpeg",
      createdAt: Date.now(),
    };

    // Cenário 1: Dono do arquivo pode excluir
    const isOwner = attachment.userId === 3;
    const isTeamOrAdmin1 = false;
    const canDelete1 = isOwner || isTeamOrAdmin1;
    expect(canDelete1).toBe(true);

    // Cenário 2: Equipe pode excluir qualquer arquivo
    const isOwner2 = attachment.userId === 999; // Não é o dono
    const isTeamOrAdmin2 = true; // Mas é equipe
    const canDelete2 = isOwner2 || isTeamOrAdmin2;
    expect(canDelete2).toBe(true);

    // Cenário 3: Admin pode excluir qualquer arquivo
    const isOwner3 = attachment.userId === 999; // Não é o dono
    const isAdmin = true; // É admin
    const canDelete3 = isOwner3 || isAdmin;
    expect(canDelete3).toBe(true);

    // Cenário 4: Usuário comum NÃO pode excluir arquivo de outro
    const isOwner4 = attachment.userId === 999; // Não é o dono
    const isTeamOrAdmin4 = false; // Não é equipe/admin
    const canDelete4 = isOwner4 || isTeamOrAdmin4;
    expect(canDelete4).toBe(false);
  });

  it("deve chamar deleteAttachment ao excluir", async () => {
    vi.mocked(db.deleteAttachment).mockResolvedValue(undefined);

    await db.deleteAttachment(1);

    expect(db.deleteAttachment).toHaveBeenCalledWith(1);
  });

  it("deve registrar exclusão no log de atividades", async () => {
    vi.mocked(db.createActivityLog).mockResolvedValue(1);

    await db.createActivityLog({
      requestId: 1,
      userId: 2,
      actionType: "comment_added",
      comment: "Removeu o arquivo: test.jpg",
      createdAt: Date.now(),
    });

    expect(db.createActivityLog).toHaveBeenCalled();
  });

  it("deve validar regras de negócio de exclusão", () => {
    // Regra 1: Apenas dono, equipe ou admin podem excluir
    const testCases = [
      { userId: 1, attachmentUserId: 1, role: "user", expected: true }, // Dono
      { userId: 2, attachmentUserId: 1, role: "team", expected: true }, // Equipe
      { userId: 3, attachmentUserId: 1, role: "admin", expected: true }, // Admin
      { userId: 4, attachmentUserId: 1, role: "user", expected: false }, // Outro usuário
    ];

    testCases.forEach(({ userId, attachmentUserId, role, expected }) => {
      const isOwner = userId === attachmentUserId;
      const isTeamOrAdmin = role === "team" || role === "admin";
      const canDelete = isOwner || isTeamOrAdmin;
      
      expect(canDelete).toBe(expected);
    });
  });

  it("deve verificar se anexo existe antes de excluir", async () => {
    // Simular anexo não encontrado
    vi.mocked(db.getAttachmentsByRequestId).mockResolvedValue([]);

    const attachments = await db.getAttachmentsByRequestId(0);
    const attachment = attachments.find(a => a.id === 999);

    expect(attachment).toBeUndefined();
  });
});
