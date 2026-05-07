import { describe, it, expect, beforeAll } from 'vitest';
import * as db from '../../server/db';
import { users, requests } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Analytics Functions', () => {
  let testUserId: number;
  let testRequestIds: number[] = [];

  beforeAll(async () => {
    const dbInstance = await db.getDb();
    if (!dbInstance) throw new Error('Database not available');

    // Criar usuário de teste
    await db.upsertUser({
      openId: 'test-analytics-user',
      name: 'Analytics Test User',
      email: 'analytics@test.com',
      role: 'team',
    });

    const userResult = await dbInstance
      .select()
      .from(users)
      .where(eq(users.openId, 'test-analytics-user'))
      .limit(1);
    
    testUserId = userResult[0].id;

    // Criar solicitações de teste com diferentes status e tipos
    const now = Date.now();
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    const twoDaysAgo = now - (2 * 24 * 60 * 60 * 1000);
    const threeDaysAgo = now - (3 * 24 * 60 * 60 * 1000);

    // Solicitação concluída
    const req1Id = await db.createRequest({
      requesterId: testUserId,
      title: 'Test Request 1',
      description: 'Test',
      serviceType: 'cobertura_fotografica',
      priority: 'high',
      eventDate: now,
      createdAt: threeDaysAgo,
      updatedAt: threeDaysAgo,
    });
    await db.updateRequestStatus(req1Id, 'completed');
    await dbInstance
      .update(requests)
      .set({ completedAt: now })
      .where(eq(requests.id, req1Id));
    testRequestIds.push(req1Id);

    // Solicitação em andamento
    const req2Id = await db.createRequest({
      requesterId: testUserId,
      title: 'Test Request 2',
      description: 'Test',
      serviceType: 'cobertura_jornalistica',
      priority: 'medium',
      eventDate: now,
      createdAt: twoDaysAgo,
      updatedAt: twoDaysAgo,
    });
    await db.updateRequestStatus(req2Id, 'in_progress');
    testRequestIds.push(req2Id);

    // Solicitação pendente
    const req3Id = await db.createRequest({
      requesterId: testUserId,
      title: 'Test Request 3',
      description: 'Test',
      serviceType: 'divulgacao_redes_sociais',
      priority: 'low',
      eventDate: now,
      createdAt: oneDayAgo,
      updatedAt: oneDayAgo,
    });
    testRequestIds.push(req3Id);
  });

  it('deve calcular estatísticas gerais corretamente', async () => {
    const stats = await db.getAnalyticsStats();
    
    expect(stats).toBeDefined();
    expect(stats.total).toBeGreaterThanOrEqual(3);
    expect(stats.completed).toBeGreaterThanOrEqual(1);
    expect(stats.pending).toBeGreaterThanOrEqual(1);
    expect(stats.inProgress).toBeGreaterThanOrEqual(1);
    expect(stats.completionRate).toBeGreaterThanOrEqual(0);
    expect(stats.completionRate).toBeLessThanOrEqual(100);
    expect(stats.averageCompletionTime).toBeGreaterThanOrEqual(0);
  });

  it('deve retornar volume por período', async () => {
    const volume = await db.getVolumeByPeriod(undefined, undefined, 'day');
    
    expect(volume).toBeDefined();
    expect(Array.isArray(volume)).toBe(true);
    expect(volume.length).toBeGreaterThan(0);
    expect(volume[0]).toHaveProperty('period');
    expect(volume[0]).toHaveProperty('count');
  });

  it('deve retornar distribuição por tipo de serviço', async () => {
    const distribution = await db.getDistributionByServiceType();
    
    expect(distribution).toBeDefined();
    expect(Array.isArray(distribution)).toBe(true);
    expect(distribution.length).toBeGreaterThan(0);
    expect(distribution[0]).toHaveProperty('serviceType');
    expect(distribution[0]).toHaveProperty('count');
    
    // Verificar se contém os tipos que criamos
    const serviceTypes = distribution.map(d => d.serviceType);
    expect(serviceTypes).toContain('cobertura_fotografica');
    expect(serviceTypes).toContain('cobertura_jornalistica');
    expect(serviceTypes).toContain('divulgacao_redes_sociais');
  });

  it('deve retornar distribuição por status', async () => {
    const distribution = await db.getDistributionByStatus();
    
    expect(distribution).toBeDefined();
    expect(Array.isArray(distribution)).toBe(true);
    expect(distribution.length).toBe(5); // 5 status possíveis
    
    const statuses = distribution.map(d => d.status);
    expect(statuses).toContain('pending');
    expect(statuses).toContain('completed');
    expect(statuses).toContain('in_progress');
  });

  it('deve retornar distribuição por prioridade', async () => {
    const distribution = await db.getDistributionByPriority();
    
    expect(distribution).toBeDefined();
    expect(Array.isArray(distribution)).toBe(true);
    expect(distribution.length).toBe(4); // 4 prioridades possíveis
    
    const priorities = distribution.map(d => d.priority);
    expect(priorities).toContain('low');
    expect(priorities).toContain('medium');
    expect(priorities).toContain('high');
  });

  it('deve filtrar por período de data', async () => {
    const now = Date.now();
    const yesterday = now - (24 * 60 * 60 * 1000);
    
    const stats = await db.getAnalyticsStats(yesterday, now);
    
    expect(stats).toBeDefined();
    expect(stats.total).toBeGreaterThanOrEqual(1); // Pelo menos a solicitação de ontem
  });

  it('deve retornar desempenho da equipe', async () => {
    // Atribuir uma solicitação ao usuário de teste
    await db.createAssignment({
      requestId: testRequestIds[0],
      userId: testUserId,
      isPrimary: 1,
      assignedAt: Date.now(),
    });
    
    const performance = await db.getTeamPerformance();
    
    expect(performance).toBeDefined();
    expect(Array.isArray(performance)).toBe(true);
    
    if (performance.length > 0) {
      expect(performance[0]).toHaveProperty('userId');
      expect(performance[0]).toHaveProperty('userName');
      expect(performance[0]).toHaveProperty('total');
      expect(performance[0]).toHaveProperty('completed');
      expect(performance[0]).toHaveProperty('averageTime');
    }
  });
});
