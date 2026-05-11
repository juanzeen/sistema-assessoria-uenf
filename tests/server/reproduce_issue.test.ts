import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "../../server/routers";
import type { TrpcContext } from "../../server/_core/context";
import * as db from "../../server/db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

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

describe("Reproduction: completeProfile", () => {
  let testUserId: number;

  beforeAll(async () => {
    // Criar um usuário inicial (como se tivesse acabado de registrar e verificar e-mail)
    const email = `test-profile-${Date.now()}@test.com`;
    await db.createRequestor({
      name: "User Incomplete",
      email: email,
      passwordHash: "hash",
    });
    
    const user = await db.getUserByEmail(email);
    testUserId = user!.id;
    
    // Simular verificação de e-mail
    const database = await db.getDb();
    if (database) {
      await database.update(users).set({ emailVerified: 1 }).where(eq(users.id, testUserId));
    }
  });

  it("should complete profile and update all fields", async () => {
    const database = await db.getDb();
    if (!database) throw new Error("DB not available");

    const userBefore = await db.getUserById(testUserId);
    expect(userBefore?.profileCompleted).toBe(0);

    const ctx = createMockContext(userBefore as AuthenticatedUser);
    const caller = appRouter.createCaller(ctx);

    const input = {
      name: "User Complete",
      whatsapp: "22999999999",
      funcao: "servidor" as const,
      setor: "CTCE",
      chefiaImediataName: "Chefe Teste",
      chefiaImediataEmail: "chefe@test.com",
    };

    const result = await caller.auth.completeProfile(input);
    expect(result.success).toBe(true);

    const userAfter = await db.getUserById(testUserId);
    expect(userAfter?.name).toBe(input.name);
    expect(userAfter?.whatsapp).toBe(input.whatsapp);
    expect(userAfter?.funcao).toBe(input.funcao);
    expect(userAfter?.setor).toBe(input.setor);
    expect(userAfter?.chefiaImediataName).toBe(input.chefiaImediataName);
    expect(userAfter?.chefiaImediataEmail).toBe(input.chefiaImediataEmail);
    expect(userAfter?.profileCompleted).toBe(1);
    expect(userAfter?.approved).toBe(1);
  });
});
