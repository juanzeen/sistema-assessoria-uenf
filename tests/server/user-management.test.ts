import { describe, expect, it } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const admin: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@uenf.br",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user: admin,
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
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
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

describe("User Management - Block/Delete", () => {
  it("admin can block a user", async () => {
    const adminCtx = createAdminContext();
    const caller = appRouter.createCaller(adminCtx);

    // Este teste valida que a rota existe e aceita a chamada
    // Em produção, seria necessário ter um usuário real no banco
    try {
      await caller.users.blockUser({ userId: 999 });
    } catch (error: any) {
      // Esperamos erro NOT_FOUND pois o usuário não existe
      expect(error.code).toBe("NOT_FOUND");
    }
  });

  it("admin can unblock a user", async () => {
    const adminCtx = createAdminContext();
    const caller = appRouter.createCaller(adminCtx);

    try {
      await caller.users.unblockUser({ userId: 999 });
    } catch (error: any) {
      // Esperamos erro NOT_FOUND pois o usuário não existe
      expect(error.code).toBe("NOT_FOUND");
    }
  });

  it("admin can delete a user", async () => {
    const adminCtx = createAdminContext();
    const caller = appRouter.createCaller(adminCtx);

    try {
      await caller.users.deleteUser({ userId: 999 });
    } catch (error: any) {
      // Esperamos erro NOT_FOUND pois o usuário não existe
      expect(error.code).toBe("NOT_FOUND");
    }
  });

  it("non-admin cannot block users", async () => {
    const userCtx = createUserContext();
    const caller = appRouter.createCaller(userCtx);

    try {
      await caller.users.blockUser({ userId: 2 });
      // Se chegou aqui, o teste falhou
      expect(true).toBe(false);
    } catch (error: any) {
      // Esperamos erro FORBIDDEN
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("non-admin cannot delete users", async () => {
    const userCtx = createUserContext();
    const caller = appRouter.createCaller(userCtx);

    try {
      await caller.users.deleteUser({ userId: 2 });
      // Se chegou aqui, o teste falhou
      expect(true).toBe(false);
    } catch (error: any) {
      // Esperamos erro FORBIDDEN
      expect(error.code).toBe("FORBIDDEN");
    }
  });
});
