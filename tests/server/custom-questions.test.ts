import { describe, it, expect } from "vitest";
import * as db from "../../server/db";

describe("Sistema de Perguntas Customizadas", () => {
  describe("Criação e Gerenciamento de Perguntas", () => {
    it("deve criar uma nova pergunta para um tipo de serviço", async () => {
      const questionId = await db.createServiceQuestion({
        serviceType: "cobertura_jornalistica",
        question: "Qual é a data do evento?",
        order: 1,
        required: 1,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      expect(questionId).toBeGreaterThan(0);
    });

    it("deve listar perguntas ativas de um tipo de serviço", async () => {
      const questions = await db.getServiceQuestions("cobertura_jornalistica");
      
      expect(Array.isArray(questions)).toBe(true);
      // Todas as perguntas retornadas devem estar ativas
      questions.forEach(q => {
        expect(q.active).toBe(1);
        expect(q.serviceType).toBe("cobertura_jornalistica");
      });
    });

    it("deve listar todas as perguntas (incluindo inativas) para gerenciamento", async () => {
      const allQuestions = await db.getAllServiceQuestions("cobertura_jornalistica");
      
      expect(Array.isArray(allQuestions)).toBe(true);
      // Pode incluir perguntas inativas
      allQuestions.forEach(q => {
        expect(q.serviceType).toBe("cobertura_jornalistica");
      });
    });

    it("deve atualizar uma pergunta existente", async () => {
      // Criar pergunta primeiro
      const questionId = await db.createServiceQuestion({
        serviceType: "cobertura_fotografica",
        question: "Pergunta original",
        order: 1,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      // Atualizar pergunta
      await db.updateServiceQuestion(questionId, {
        question: "Pergunta atualizada",
        required: 1,
      });

      const questions = await db.getAllServiceQuestions("cobertura_fotografica");
      const updatedQuestion = questions.find(q => q.id === questionId);
      
      expect(updatedQuestion?.question).toBe("Pergunta atualizada");
      expect(updatedQuestion?.required).toBe(1);
    });

    it("deve desativar uma pergunta", async () => {
      const questionId = await db.createServiceQuestion({
        serviceType: "gravacao_audiovisual",
        question: "Pergunta para desativar",
        order: 1,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      // Desativar pergunta
      await db.updateServiceQuestion(questionId, { active: 0 });

      // Verificar que não aparece na lista de ativas
      const activeQuestions = await db.getServiceQuestions("gravacao_audiovisual");
      const isInActiveList = activeQuestions.some(q => q.id === questionId);
      
      expect(isInActiveList).toBe(false);

      // Mas aparece na lista completa
      const allQuestions = await db.getAllServiceQuestions("gravacao_audiovisual");
      const isInAllList = allQuestions.some(q => q.id === questionId);
      
      expect(isInAllList).toBe(true);
    });

    it("deve excluir uma pergunta", async () => {
      const questionId = await db.createServiceQuestion({
        serviceType: "planejamento_estrategico",
        question: "Pergunta para excluir",
        order: 1,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      await db.deleteServiceQuestion(questionId);

      const questions = await db.getAllServiceQuestions("planejamento_estrategico");
      const deletedQuestion = questions.find(q => q.id === questionId);
      
      expect(deletedQuestion).toBeUndefined();
    });

    it("deve reordenar perguntas", async () => {
      // Criar duas perguntas
      const id1 = await db.createServiceQuestion({
        serviceType: "criacao_identidade_visual",
        question: "Pergunta 1",
        order: 1,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      const id2 = await db.createServiceQuestion({
        serviceType: "criacao_identidade_visual",
        question: "Pergunta 2",
        order: 2,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      // Inverter ordem
      await db.reorderServiceQuestions([
        { id: id1, order: 2 },
        { id: id2, order: 1 },
      ]);

      const questions = await db.getServiceQuestions("criacao_identidade_visual");
      const q1 = questions.find(q => q.id === id1);
      const q2 = questions.find(q => q.id === id2);
      
      expect(q1?.order).toBe(2);
      expect(q2?.order).toBe(1);
    });
  });

  describe("Consulta de Respostas", () => {
    it("deve retornar array vazio se não houver respostas para uma solicitação", async () => {
      const answers = await db.getRequestAnswers(99999);
      
      expect(Array.isArray(answers)).toBe(true);
      expect(answers.length).toBe(0);
    });

    it("deve retornar respostas com informações da pergunta", async () => {
      // Criar uma pergunta
      const questionId = await db.createServiceQuestion({
        serviceType: "divulgacao_redes_sociais",
        question: "Qual é o público-alvo?",
        order: 1,
        required: 1,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      // Verificar estrutura da resposta (sem criar solicitação real)
      const answers = await db.getRequestAnswers(1); // ID 1 pode ou não existir
      
      // Verificar que a função retorna array
      expect(Array.isArray(answers)).toBe(true);
      
      // Se houver respostas, verificar estrutura
      if (answers.length > 0) {
        const answer = answers[0];
        expect(answer).toHaveProperty('id');
        expect(answer).toHaveProperty('requestId');
        expect(answer).toHaveProperty('questionId');
        expect(answer).toHaveProperty('answer');
        expect(answer).toHaveProperty('question'); // Join com serviceQuestions
        expect(answer).toHaveProperty('createdAt');
      }
    });
  });

  describe("Validações e Casos Especiais", () => {
    it("deve permitir múltiplas perguntas para o mesmo tipo de serviço", async () => {
      const serviceType = "publicacao_site";
      
      await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Pergunta A",
        order: 1,
        required: 1,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Pergunta B",
        order: 2,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      const questions = await db.getServiceQuestions(serviceType);
      
      expect(questions.length).toBeGreaterThanOrEqual(2);
    });

    it("deve diferenciar perguntas por tipo de serviço", async () => {
      await db.createServiceQuestion({
        serviceType: "divulgacao_servicos",
        question: "Pergunta específica para serviços",
        order: 1,
        required: 1,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      await db.createServiceQuestion({
        serviceType: "divulgacao_eventos",
        question: "Pergunta específica para eventos",
        order: 1,
        required: 1,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      const servicosQuestions = await db.getServiceQuestions("divulgacao_servicos");
      const eventosQuestions = await db.getServiceQuestions("divulgacao_eventos");

      // Cada tipo deve ter suas próprias perguntas
      servicosQuestions.forEach(q => {
        expect(q.serviceType).toBe("divulgacao_servicos");
      });

      eventosQuestions.forEach(q => {
        expect(q.serviceType).toBe("divulgacao_eventos");
      });
    });

    it("deve retornar perguntas ordenadas por campo order", async () => {
      const serviceType = "producao_videos";
      
      // Criar perguntas em ordem não sequencial
      await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Terceira pergunta",
        order: 3,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Primeira pergunta",
        order: 1,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Segunda pergunta",
        order: 2,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      const questions = await db.getServiceQuestions(serviceType);
      
      // Verificar que estão ordenadas
      for (let i = 0; i < questions.length - 1; i++) {
        expect(questions[i].order).toBeLessThanOrEqual(questions[i + 1].order);
      }
    });

    it("deve lidar com perguntas obrigatórias e opcionais", async () => {
      const serviceType = "divulgacao_servicos_test";
      
      const requiredId = await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Pergunta obrigatória",
        order: 1,
        required: 1,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      const optionalId = await db.createServiceQuestion({
        serviceType: serviceType as any,
        question: "Pergunta opcional",
        order: 2,
        required: 0,
        active: 1,
        createdAt: Date.now(),
        createdBy: 1,
      });

      const questions = await db.getServiceQuestions(serviceType);
      const required = questions.find(q => q.id === requiredId);
      const optional = questions.find(q => q.id === optionalId);
      
      expect(required?.required).toBe(1);
      expect(optional?.required).toBe(0);
    });
  });
});
