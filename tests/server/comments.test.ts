import { describe, it, expect, beforeAll } from "vitest";
import * as db from "../../server/db";
import { users } from "../../drizzle/schema";

describe("Comments System", () => {
  let testUserId: number;
  let testRequestId: number;

  beforeAll(async () => {
    // Criar usuário de teste
    const database = await db.getDb();
    if (!database) throw new Error("Database not available");

    const userResult = await database
      .insert(users)
      .values({
        email: `test-comments-${Date.now()}@example.com`,
        name: "Test User Comments",
        loginMethod: "email",
        role: "user",
        approved: 1,
        blocked: 0,
        emailVerified: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });
    testUserId = Number(userResult[0].insertId);

    // Criar solicitação de teste
    testRequestId = await db.createRequest({
      requesterId: testUserId,
      serviceType: "cobertura_jornalistica",
      description: "Solicitação de teste para comentários",
      status: "pending",
      priority: "medium",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  });

  describe("Comment Creation", () => {
    it("should create a comment successfully", async () => {
      const now = Date.now();
      await db.createComment({
        requestId: testRequestId,
        userId: testUserId,
        content: "Este é um comentário de teste",
        createdAt: now,
      });

      const comments = await db.getCommentsByRequestId(testRequestId);
      expect(comments.length).toBeGreaterThan(0);
      expect(comments[0].content).toBe("Este é um comentário de teste");
      expect(comments[0].userId).toBe(testUserId);
    });

    it("should include user information in comments", async () => {
      const comments = await db.getCommentsByRequestId(testRequestId);
      expect(comments[0].user).toBeDefined();
      expect(comments[0].user?.name).toBe("Test User Comments");
    });
  });

  describe("Timeline Retrieval", () => {
    it("should retrieve combined timeline with comments and activities", async () => {
      const timeline = await db.getRequestTimeline(testRequestId);
      
      expect(timeline).toHaveProperty("comments");
      expect(timeline).toHaveProperty("activities");
      expect(Array.isArray(timeline.comments)).toBe(true);
      expect(Array.isArray(timeline.activities)).toBe(true);
    });

    it("should include comments in timeline", async () => {
      const timeline = await db.getRequestTimeline(testRequestId);
      expect(timeline.comments.length).toBeGreaterThan(0);
      expect(timeline.comments[0].content).toBe("Este é um comentário de teste");
    });

    it("should include activities in timeline", async () => {
      const timeline = await db.getRequestTimeline(testRequestId);
      // Timeline deve ter a propriedade activities (pode estar vazia)
      expect(timeline.activities).toBeDefined();
      expect(Array.isArray(timeline.activities)).toBe(true);
    });

    it("should order timeline items by creation date (desc)", async () => {
      // Adicionar mais comentários
      await db.createComment({
        requestId: testRequestId,
        userId: testUserId,
        content: "Segundo comentário",
        createdAt: Date.now() + 1000,
      });

      await db.createComment({
        requestId: testRequestId,
        userId: testUserId,
        content: "Terceiro comentário",
        createdAt: Date.now() + 2000,
      });

      const comments = await db.getCommentsByRequestId(testRequestId);
      // Deve estar ordenado do mais recente para o mais antigo
      expect(comments[0].content).toBe("Terceiro comentário");
      expect(comments[1].content).toBe("Segundo comentário");
    });
  });

  describe("Multiple Comments", () => {
    it("should handle multiple comments from different users", async () => {
      // Criar outro usuário
      const database = await db.getDb();
      if (!database) throw new Error("Database not available");

      const user2Result = await database
        .insert(users)
        .values({
          email: `test-comments-user2-${Date.now()}@example.com`,
          name: "Test User 2",
          loginMethod: "email",
          role: "team",
          approved: 1,
          blocked: 0,
          emailVerified: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        });
      const user2Id = Number(user2Result[0].insertId);

      // Adicionar comentário do segundo usuário
      await db.createComment({
        requestId: testRequestId,
        userId: user2Id,
        content: "Comentário da equipe",
        createdAt: Date.now() + 3000,
      });

      const comments = await db.getCommentsByRequestId(testRequestId);
      const teamComment = comments.find((c) => c.userId === user2Id);
      expect(teamComment).toBeDefined();
      expect(teamComment?.content).toBe("Comentário da equipe");
      expect(teamComment?.user?.role).toBe("team");
    });
  });

  describe("Empty Timeline", () => {
    it("should return empty arrays for request with no comments", async () => {
      // Criar nova solicitação sem comentários
      const emptyRequestId = await db.createRequest({
        requesterId: testUserId,
        serviceType: "cobertura_fotografica",
        description: "Solicitação sem comentários",
        status: "pending",
        priority: "low",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      const comments = await db.getCommentsByRequestId(emptyRequestId);
      expect(comments.length).toBe(0);
    });
  });

  describe("Comment Content Validation", () => {
    it("should handle long comments", async () => {
      const longContent = "A".repeat(1500);
      await db.createComment({
        requestId: testRequestId,
        userId: testUserId,
        content: longContent,
        createdAt: Date.now() + 4000,
      });

      const comments = await db.getCommentsByRequestId(testRequestId);
      const longComment = comments.find((c) => c.content === longContent);
      expect(longComment).toBeDefined();
      expect(longComment?.content.length).toBe(1500);
    });

    it("should handle comments with special characters", async () => {
      const specialContent = "Teste com caracteres especiais: @#$%&*()_+-=[]{}|;':\",./<>?";
      await db.createComment({
        requestId: testRequestId,
        userId: testUserId,
        content: specialContent,
        createdAt: Date.now() + 5000,
      });

      const comments = await db.getCommentsByRequestId(testRequestId);
      const specialComment = comments.find((c) => c.content === specialContent);
      expect(specialComment).toBeDefined();
    });

    it("should handle comments with line breaks", async () => {
      const multilineContent = "Linha 1\nLinha 2\nLinha 3";
      await db.createComment({
        requestId: testRequestId,
        userId: testUserId,
        content: multilineContent,
        createdAt: Date.now() + 6000,
      });

      const comments = await db.getCommentsByRequestId(testRequestId);
      const multilineComment = comments.find((c) => c.content === multilineContent);
      expect(multilineComment).toBeDefined();
      expect(multilineComment?.content).toContain("\n");
    });
  });
});
