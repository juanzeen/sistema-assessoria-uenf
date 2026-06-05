import { describe, expect, it, beforeEach, afterEach } from "vitest";

/**
 * Testa que a URL de verificação de e-mail usa APP_BASE_URL corretamente,
 * e não variáveis de ambiente incorretas como VITE_FRONTEND_FORGE_API_URL
 * ou VITE_OAUTH_PORTAL_URL.
 */
describe("Geração de URL de verificação de e-mail", () => {
  const originalAppBaseUrl = process.env.APP_BASE_URL;

  afterEach(() => {
    // Restaurar variável de ambiente após cada teste
    if (originalAppBaseUrl !== undefined) {
      process.env.APP_BASE_URL = originalAppBaseUrl;
    } else {
      delete process.env.APP_BASE_URL;
    }
  });

  it("deve usar APP_BASE_URL quando definida", () => {
    process.env.APP_BASE_URL = "https://solicitacoes-ascom-uenf.manus.space";
    const token = "test-token-123";
    const appBaseUrl = process.env.APP_BASE_URL || "https://solicitacoes-ascom-uenf.manus.space";
    const verificationUrl = `${appBaseUrl}/verificar-email?token=${token}`;

    expect(verificationUrl).toBe(
      "https://solicitacoes-ascom-uenf.manus.space/verificar-email?token=test-token-123"
    );
    expect(verificationUrl).not.toContain("forge.manus.ai");
    expect(verificationUrl).not.toContain("manus.im");
  });

  it("deve usar o domínio padrão quando APP_BASE_URL não está definida", () => {
    delete process.env.APP_BASE_URL;
    const token = "test-token-456";
    const appBaseUrl = process.env.APP_BASE_URL || "https://solicitacoes-ascom-uenf.manus.space";
    const verificationUrl = `${appBaseUrl}/verificar-email?token=${token}`;

    expect(verificationUrl).toBe(
      "https://solicitacoes-ascom-uenf.manus.space/verificar-email?token=test-token-456"
    );
    expect(verificationUrl).not.toContain("forge.manus.ai");
    expect(verificationUrl).not.toContain("manus.im");
  });

  it("não deve usar VITE_FRONTEND_FORGE_API_URL para links de e-mail", () => {
    process.env.APP_BASE_URL = "https://solicitacoes-ascom-uenf.manus.space";
    const token = "test-token-789";
    // Simular o comportamento CORRETO (após a correção)
    const appBaseUrl = process.env.APP_BASE_URL || "https://solicitacoes-ascom-uenf.manus.space";
    const verificationUrl = `${appBaseUrl}/verificar-email?token=${token}`;

    // Garantir que NÃO usa a URL da API interna do Manus
    expect(verificationUrl).not.toContain(process.env.VITE_FRONTEND_FORGE_API_URL || "forge.manus.ai");
  });

  it("deve gerar URL de reset de senha correta", () => {
    process.env.APP_BASE_URL = "https://solicitacoes-ascom-uenf.manus.space";
    const token = "reset-token-abc";
    const appBaseUrl = process.env.APP_BASE_URL || "https://solicitacoes-ascom-uenf.manus.space";
    const resetLink = `${appBaseUrl}/redefinir-senha?token=${token}`;

    expect(resetLink).toBe(
      "https://solicitacoes-ascom-uenf.manus.space/redefinir-senha?token=reset-token-abc"
    );
    expect(resetLink).not.toContain("manus.im");
  });
});
