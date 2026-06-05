import { eq, desc, and, sql, gte, lte, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import {
  InsertUser,
  users,
  requests,
  InsertRequest,
  assignments,
  InsertAssignment,
  activityLog,
  InsertActivityLog,
  emailConfig,
  InsertEmailConfig,
  attachments,
  InsertAttachment,
  emailTemplates,
  InsertEmailTemplate,
  comments,
  InsertComment,
  massMessages,
  InsertMassMessage,
  userServicePermissions,
  InsertUserServicePermission,
  notifications,
  InsertNotification,
  serviceQuestions,
  InsertServiceQuestion,
  requestAnswers,
  InsertRequestAnswer,
  departments,
  InsertDepartment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "department"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    // Garantir valores padrão para campos obrigatórios no insert
    if (!values.name) {
      values.name = "Usuário OAuth";
    }
    if (!values.email) {
      values.email = `${user.openId}@oauth.placeholder`;
    }
    if (!values.loginMethod) {
      values.loginMethod = "oauth";
    }

    // Para OAuth, marcar como aprovado e e-mail verificado
    values.approved = 1;
    values.emailVerified = 1;

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllTeamMembers() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(users).where(eq(users.role, "team"));
}

// ============ Requests ============

export async function createRequest(data: InsertRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(requests).values(data).returning({ id: requests.id });
  return result[0].id;
}

export async function getRequestById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(requests).where(eq(requests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getRequestsByRequesterId(requesterId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(requests)
    .where(eq(requests.requesterId, requesterId))
    .orderBy(desc(requests.createdAt));
}

export async function getAllRequests() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(requests).orderBy(desc(requests.createdAt));
}

export async function updateRequestStatus(id: number, status: string, completedAt?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {
    status,
    updatedAt: Date.now()
  };

  if (completedAt !== undefined) {
    updateData.completedAt = completedAt;
  }

  await db.update(requests).set(updateData).where(eq(requests.id, id));
}

export async function updateRequestAssignedAt(id: number, assignedAt: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(requests).set({
    assignedAt,
    updatedAt: Date.now()
  }).where(eq(requests.id, id));
}

export async function updateRequest(id: number, data: Partial<{status: string, priority: string, completedAt: number, deadline: number | null}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {
    ...data,
    updatedAt: Date.now()
  };

  await db.update(requests).set(updateData).where(eq(requests.id, id));
}

// ============ Assignments ============

export async function createAssignment(data: InsertAssignment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(assignments).values(data).returning({ id: assignments.id });
  return result[0].id;
}

export async function getAssignmentsByRequestId(requestId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(assignments).where(eq(assignments.requestId, requestId));
}

export async function getRequestsByAssignedUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      request: requests,
      assignment: assignments
    })
    .from(assignments)
    .innerJoin(requests, eq(assignments.requestId, requests.id))
    .where(eq(assignments.userId, userId))
    .orderBy(desc(requests.createdAt));

  return result;
}

// ============ Activity Log ============

export async function createActivityLog(data: InsertActivityLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(activityLog).values(data).returning({ id: activityLog.id });
  return result[0].id;
}

export async function getActivityLogByRequestId(requestId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(activityLog)
    .where(eq(activityLog.requestId, requestId))
    .orderBy(desc(activityLog.createdAt));
}
// ============ Email Config ============

export async function getEmailConfigByServiceType(serviceType: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(emailConfig)
    .where(eq(emailConfig.serviceType, serviceType as any))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllEmailConfigs() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(emailConfig);
}

export async function upsertEmailConfig(data: InsertEmailConfig) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(emailConfig).values(data).onConflictDoUpdate({
    target: emailConfig.serviceType,
    set: {
      email: data.email,
      description: data.description,
      updatedAt: new Date()
    }
  }
  );
}

// ============ Statistics ============

export async function getRequestStatsByServiceType() {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      serviceType: requests.serviceType,
      count: sql<number>`count(*)`,
    })
    .from(requests)
    .groupBy(requests.serviceType);

  return result;
}

export async function getRequestStatsByUser(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, completed: 0, inProgress: 0, pending: 0 };

  const result = await db
    .select({
      status: requests.status,
      count: sql<number>`count(*)`,
    })
    .from(assignments)
    .innerJoin(requests, eq(assignments.requestId, requests.id))
    .where(eq(assignments.userId, userId))
    .groupBy(requests.status);

  const stats = { total: 0, completed: 0, inProgress: 0, pending: 0 };

  for (const row of result) {
    const count = Number(row.count);
    stats.total += count;

    if (row.status === 'completed') stats.completed += count;
    else if (row.status === 'in_progress') stats.inProgress += count;
    else if (row.status === 'pending' || row.status === 'assigned') stats.pending += count;
  }

  return stats;
}

export async function getAverageCompletionTime() {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      avgTime: sql<number>`AVG("completedAt" - "createdAt")`,
    })
    .from(requests)
    .where(and(
      eq(requests.status, 'completed'),
      sql`"completedAt" IS NOT NULL`
    ));

  return result[0]?.avgTime ? Number(result[0].avgTime) : null;
}

// ============ Attachments ============

export async function createAttachment(data: InsertAttachment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(attachments).values(data).returning({ id: attachments.id });
  return result[0].id;
}

export async function getAttachmentsByRequestId(requestId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(attachments)
    .where(eq(attachments.requestId, requestId))
    .orderBy(desc(attachments.createdAt));
}

export async function deleteAttachment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(attachments).where(eq(attachments.id, id));
}

export async function getAttachmentById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(attachments).where(eq(attachments.id, id)).limit(1)

  return result.length > 0 ? result[0] : undefined
}

// ============ Email Templates ============

export async function createEmailTemplate(data: InsertEmailTemplate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(emailTemplates).values(data).returning({ id: emailTemplates.id });
  return Number(result[0].id);
}

export async function getAllEmailTemplates() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(emailTemplates).orderBy(emailTemplates.name);
}

export async function getEmailTemplateById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(emailTemplates).where(eq(emailTemplates.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateEmailTemplate(id: number, data: Partial<{name: string, subject: string, body: string}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {
    ...data,
    updatedAt: Date.now()
  };

  await db.update(emailTemplates).set(updateData).where(eq(emailTemplates.id, id));
}

export async function deleteEmailTemplate(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(emailTemplates).where(eq(emailTemplates.id, id));
}

// ============ User Management ============

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).orderBy(users.name);
}

export async function updateUserRole(userId: number, newRole: "user" | "team" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ role: newRole, updatedAt: new Date() }).where(eq(users.id, userId));
}

export async function updateUserDepartment(userId: number, department: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ department, updatedAt: new Date() }).where(eq(users.id, userId));
}

export async function blockUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ blocked: 1, updatedAt: new Date() }).where(eq(users.id, userId));
}

export async function unblockUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ blocked: 0, updatedAt: new Date() }).where(eq(users.id, userId));
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Excluir usuário (cuidado: isso pode quebrar referências)
  await db.delete(users).where(eq(users.id, userId));
}


/**
 * Cria novo solicitante com e-mail e senha
 */
export async function createRequestor(data: {
  name: string;
  email: string;
  passwordHash: string;
  department?: string;
  verificationToken?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(users).values({
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    loginMethod: "email",
    role: "user",
    department: data.department,
    verificationToken: data.verificationToken,
    emailVerified: 0,
    approved: 0, // Pendente de aprovação
    blocked: 0,
  });

  return result;
}

/**
 * Lista solicitantes pendentes de aprovação
 */
export async function getPendingRequestors() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(users)
    .where(and(eq(users.approved, 0), eq(users.loginMethod, "email")));
}

/**
 * Aprova cadastro de solicitante
 */
export async function approveRequestor(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ approved: 1 }).where(eq(users.id, userId));
}

/**
 * Rejeita e exclui cadastro de solicitante
 */
export async function rejectRequestor(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(users).where(eq(users.id, userId));
}

/**
 * Atualiza token de recuperação de senha
 */
export async function setResetToken(userId: number, token: string, expiry: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ resetToken: token, resetTokenExpiry: expiry })
    .where(eq(users.id, userId));
}

/**
 * Limpa token de recuperação de senha
 */
export async function clearResetToken(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ resetToken: null, resetTokenExpiry: null })
    .where(eq(users.id, userId));
}

/**
 * Atualiza senha do usuário
 */
export async function updatePassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

/**
 * Busca usuário por token de recuperação
 */
export async function getUserByResetToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.resetToken, token))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Cria um novo comentário em uma solicitação
 */
export async function createComment(data: InsertComment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(comments).values(data);
}

/**
 * Busca todos os comentários de uma solicitação
 */
export async function getCommentsByRequestId(requestId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      id: comments.id,
      requestId: comments.requestId,
      userId: comments.userId,
      content: comments.content,
      createdAt: comments.createdAt,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      },
    })
    .from(comments)
    .leftJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.requestId, requestId))
    .orderBy(desc(comments.createdAt));

  return result;
}

/**
 * Busca timeline completa de uma solicitação (comentários + atividades)
 */
export async function getRequestTimeline(requestId: number) {
  const db = await getDb();
  if (!db) return { comments: [], activities: [] };

  // Buscar comentários
  const commentsResult = await db
    .select({
      id: comments.id,
      requestId: comments.requestId,
      userId: comments.userId,
      content: comments.content,
      createdAt: comments.createdAt,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      },
    })
    .from(comments)
    .leftJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.requestId, requestId))
    .orderBy(desc(comments.createdAt));

  // Buscar atividades
  const activitiesResult = await db
    .select({
      id: activityLog.id,
      requestId: activityLog.requestId,
      userId: activityLog.userId,
      actionType: activityLog.actionType,
      comment: activityLog.comment,
      previousStatus: activityLog.previousStatus,
      newStatus: activityLog.newStatus,
      createdAt: activityLog.createdAt,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      },
    })
    .from(activityLog)
    .leftJoin(users, eq(activityLog.userId, users.id))
    .where(eq(activityLog.requestId, requestId))
    .orderBy(desc(activityLog.createdAt));

  return {
    comments: commentsResult,
    activities: activitiesResult,
  };
}

// ============================================================================
// Analytics Functions
// ============================================================================

export async function getAnalyticsStats(startDate?: number, endDate?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [];
  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  const allRequests = conditions.length > 0
    ? await db.select().from(requests).where(and(...conditions))
    : await db.select().from(requests);

  const total = allRequests.length;
  const completed = allRequests.filter(r => r.status === 'completed').length;
  const pending = allRequests.filter(r => r.status === 'pending').length;
  const inProgress = allRequests.filter(r => r.status === 'in_progress').length;

  // Calcular tempo médio de conclusão (em dias)
  const completedRequests = allRequests.filter(r => r.status === 'completed' && r.completedAt);
  let averageCompletionTime = 0;

  if (completedRequests.length > 0) {
    const totalTime = completedRequests.reduce((sum, req) => {
      if (req.completedAt) {
        const created = new Date(req.createdAt).getTime();
        const completed = new Date(req.completedAt).getTime();
        return sum + (completed - created);
      }
      return sum;
    }, 0);

    averageCompletionTime = totalTime / completedRequests.length / (1000 * 60 * 60 * 24); // Converter para dias
  }

  return {
    total,
    completed,
    pending,
    inProgress,
    averageCompletionTime: Math.round(averageCompletionTime * 10) / 10, // Arredondar para 1 casa decimal
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

export async function getVolumeByPeriod(startDate?: number, endDate?: number, groupBy: 'day' | 'week' | 'month' = 'day') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [];
  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  const allRequests = conditions.length > 0
    ? await db.select().from(requests).where(and(...conditions))
    : await db.select().from(requests);

  // Agrupar por período
  const grouped: Record<string, number> = {};

  allRequests.forEach(req => {
    const date = new Date(req.createdAt);
    let key: string;

    if (groupBy === 'day') {
      key = date.toISOString().split('T')[0]; // YYYY-MM-DD
    } else if (groupBy === 'week') {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay()); // Início da semana (domingo)
      key = weekStart.toISOString().split('T')[0];
    } else { // month
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
    }

    grouped[key] = (grouped[key] || 0) + 1;
  });

  return Object.entries(grouped)
    .map(([period, count]) => ({ period, count }))
    .sort((a, b) => a.period.localeCompare(b.period));
}

export async function getDistributionByServiceType(startDate?: number, endDate?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [];
  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  const allRequests = conditions.length > 0
    ? await db.select().from(requests).where(and(...conditions))
    : await db.select().from(requests);

  const distribution: Record<string, number> = {};

  allRequests.forEach(req => {
    distribution[req.serviceType] = (distribution[req.serviceType] || 0) + 1;
  });

  return Object.entries(distribution)
    .map(([serviceType, count]) => ({ serviceType, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getDistributionByStatus(startDate?: number, endDate?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [];
  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  const allRequests = conditions.length > 0
    ? await db.select().from(requests).where(and(...conditions))
    : await db.select().from(requests);

  const distribution: Record<string, number> = {
    pending: 0,
    assigned: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };

  allRequests.forEach(req => {
    distribution[req.status] = (distribution[req.status] || 0) + 1;
  });

  return Object.entries(distribution)
    .map(([status, count]) => ({ status, count }));
}

export async function getDistributionByPriority(startDate?: number, endDate?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [];
  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  const allRequests = conditions.length > 0
    ? await db.select().from(requests).where(and(...conditions))
    : await db.select().from(requests);

  const distribution: Record<string, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };

  allRequests.forEach(req => {
    distribution[req.priority] = (distribution[req.priority] || 0) + 1;
  });

  return Object.entries(distribution)
    .map(([priority, count]) => ({ priority, count }));
}

export async function getTeamPerformance(startDate?: number, endDate?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [eq(assignments.isPrimary, 1)];
  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  const assignedRequests = await db
    .select({
      requestId: requests.id,
      status: requests.status,
      createdAt: requests.createdAt,
      completedAt: requests.completedAt,
      userId: assignments.userId,
      isPrimary: assignments.isPrimary,
      userName: users.name,
      userEmail: users.email,
    })
    .from(assignments)
    .leftJoin(requests, eq(assignments.requestId, requests.id))
    .leftJoin(users, eq(assignments.userId, users.id))
    .where(and(...conditions));

  // Agrupar por usuário
  const performance: Record<number, {
    userId: number;
    userName: string;
    userEmail: string;
    total: number;
    completed: number;
    averageTime: number;
  }> = {};

  assignedRequests.forEach(assignment => {
    if (!assignment.userId) return;

    if (!performance[assignment.userId]) {
      performance[assignment.userId] = {
        userId: assignment.userId,
        userName: assignment.userName || assignment.userEmail || 'Desconhecido',
        userEmail: assignment.userEmail || '',
        total: 0,
        completed: 0,
        averageTime: 0,
      };
    }

    performance[assignment.userId].total++;

    if (assignment.status === 'completed' && assignment.completedAt) {
      performance[assignment.userId].completed++;
    }
  });

  // Calcular tempo médio de conclusão para cada membro
  for (const userId in performance) {
    const userAssignments = assignedRequests.filter(
      a => a.userId === Number(userId) && a.status === 'completed' && a.completedAt
    );

    if (userAssignments.length > 0) {
      const totalTime = userAssignments.reduce((sum, assignment) => {
        if (assignment.completedAt && assignment.createdAt) {
          const created = new Date(assignment.createdAt).getTime();
          const completed = new Date(assignment.completedAt).getTime();
          return sum + (completed - created);
        }
        return sum;
      }, 0);

      performance[userId].averageTime = Math.round(
        (totalTime / userAssignments.length / (1000 * 60 * 60 * 24)) * 10
      ) / 10; // Dias, 1 casa decimal
    }
  }

  return Object.values(performance).sort((a, b) => b.total - a.total);
}


// ============================================================================
// MASS MESSAGES
// ============================================================================

export async function createMassMessage(data: InsertMassMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(massMessages).values(data).returning({ id: massMessages.id });
  return Number(result[0].id);
}

export async function getMassMessages(limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(massMessages)
    .orderBy(desc(massMessages.sentAt))
    .limit(limit);
}

export async function getMassMessageById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(massMessages)
    .where(eq(massMessages.id, id))
    .limit(1);

  return result[0] || null;
}


// ========================================
// User Service Permissions Functions
// ========================================

/**
 * Define permissões de serviços para um usuário (substitui todas as permissões existentes)
 */
export async function setUserServicePermissions(
  userId: number,
  serviceTypes: string[],
  grantedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Remover permissões existentes
  await db.delete(userServicePermissions).where(eq(userServicePermissions.userId, userId));

  // Adicionar novas permissões
  if (serviceTypes.length > 0) {
    const permissions: InsertUserServicePermission[] = serviceTypes.map(serviceType => ({
      userId,
      serviceType: serviceType as any,
      grantedAt: Date.now(),
      grantedBy
    }));

    await db.insert(userServicePermissions).values(permissions);
  }

  return true;
}

/**
 * Obter permissões de serviços de um usuário
 */
export async function getUserServicePermissions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(userServicePermissions)
    .where(eq(userServicePermissions.userId, userId));
}

/**
 * Adicionar permissão de serviço individual
 */
export async function addUserServicePermission(
  userId: number,
  serviceType: string,
  grantedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verificar se já existe
  const existing = await db
    .select()
    .from(userServicePermissions)
    .where(
      and(
        eq(userServicePermissions.userId, userId),
        eq(userServicePermissions.serviceType, serviceType as any)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const result = await db.insert(userServicePermissions).values({
    userId,
    serviceType: serviceType as any,
    grantedAt: Date.now(),
    grantedBy
  });

  return result;
}

/**
 * Remover permissão de serviço individual
 */
export async function removeUserServicePermission(userId: number, serviceType: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(userServicePermissions)
    .where(
      and(
        eq(userServicePermissions.userId, userId),
        eq(userServicePermissions.serviceType, serviceType as any)
      )
    );

  return true;
}

/**
 * Verificar se usuário tem permissão para um serviço
 */
export async function hasServicePermission(userId: number, serviceType: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(userServicePermissions)
    .where(
      and(
        eq(userServicePermissions.userId, userId),
        eq(userServicePermissions.serviceType, serviceType as any)
      )
    )
    .limit(1);

  return result.length > 0;
}

// ============ Notifications ============

/**
 * Criar nova notificação
 */
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(notifications).values(data).returning({ id: notifications.id });
  return result[0].id;
}

/**
 * Listar notificações de um usuário (mais recentes primeiro)
 */
export async function getNotificationsByUserId(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

/**
 * Contar notificações não lidas de um usuário
 */
export async function countUnreadNotifications(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.read, 0)
      )
    );

  return result[0]?.count || 0;
}

/**
 * Marcar notificação como lida
 */
export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(notifications)
    .set({ read: 1 })
    .where(eq(notifications.id, id));
}

/**
 * Marcar todas as notificações de um usuário como lidas
 */
export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(notifications)
    .set({ read: 1 })
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.read, 0)
      )
    );
}

/**
 * Excluir notificação
 */
export async function deleteNotification(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(notifications).where(eq(notifications.id, id));
}

/**
 * Funções auxiliares para criar notificações automáticas
 */

// Notificar equipe sobre nova solicitação
export async function notifyTeamNewRequest(requestId: number, requesterName: string, serviceType: string) {
  const db = await getDb();
  if (!db) return;

  // Buscar todos os membros da equipe
  const teamMembers = await getAllUsers();
  const team = teamMembers.filter(u => u.role === "team" || u.role === "admin");

  const now = Date.now();

  for (const member of team) {
    await createNotification({
      userId: member.id,
      title: "Nova Solicitação",
      message: `${requesterName} criou uma nova solicitação de ${serviceType}`,
      type: "info",
      read: 0,
      requestId,
      createdAt: now,
    });
  }
}

// Notificar responsável sobre atribuição
export async function notifyUserAssignment(userId: number, requestId: number, serviceType: string) {
  const now = Date.now();

  await createNotification({
    userId,
    title: "Solicitação Atribuída",
    message: `Você foi atribuído a uma solicitação de ${serviceType}`,
    type: "info",
    read: 0,
    requestId,
    createdAt: now,
  });
}

// Notificar solicitante sobre mudança de status
export async function notifyRequesterStatusChange(userId: number, requestId: number, newStatus: string) {
  const now = Date.now();

  const statusMessages: Record<string, string> = {
    assigned: "Sua solicitação foi atribuída a um responsável",
    in_progress: "Sua solicitação está em andamento",
    completed: "Sua solicitação foi concluída",
    cancelled: "Sua solicitação foi cancelada",
  };

  const message = statusMessages[newStatus] || `Status da sua solicitação alterado para ${newStatus}`;

  await createNotification({
    userId,
    title: "Status Atualizado",
    message,
    type: newStatus === "completed" ? "success" : "info",
    read: 0,
    requestId,
    createdAt: now,
  });
}

// Notificar solicitante sobre novo comentário da equipe
export async function notifyRequesterNewComment(userId: number, requestId: number, commenterName: string) {
  const now = Date.now();

  await createNotification({
    userId,
    title: "Novo Comentário",
    message: `${commenterName} adicionou um comentário na sua solicitação`,
    type: "info",
    read: 0,
    requestId,
    createdAt: now,
  });
}

// Notificar equipe atribuída sobre novo comentário do solicitante
export async function notifyTeamNewComment(requestId: number, requesterName: string) {
  const db = await getDb();
  if (!db) return;

  // Buscar responsáveis atribuídos
  const assignments = await getAssignmentsByRequestId(requestId);

  const now = Date.now();

  for (const assignment of assignments) {
    await createNotification({
      userId: assignment.userId,
      title: "Novo Comentário",
      message: `${requesterName} adicionou um comentário na solicitação`,
      type: "info",
      read: 0,
      requestId,
      createdAt: now,
    });
  }
}

// Notificar solicitante sobre aprovação de cadastro
export async function notifyUserApproval(userId: number) {
  const now = Date.now();

  await createNotification({
    userId,
    title: "Cadastro Aprovado",
    message: "Seu cadastro foi aprovado! Você já pode criar solicitações.",
    type: "success",
    read: 0,
    requestId: null,
    createdAt: now,
  });
}

// Notificar solicitante sobre mudança de prioridade
export async function notifyRequesterPriorityChange(userId: number, requestId: number, newPriority: string) {
  const now = Date.now();

  const priorityMessages: Record<string, string> = {
    low: "baixa",
    medium: "média",
    high: "alta",
    urgent: "urgente",
  };

  const priorityText = priorityMessages[newPriority] || newPriority;

  await createNotification({
    userId,
    title: "Prioridade Alterada",
    message: `A prioridade da sua solicitação foi alterada para ${priorityText}`,
    type: newPriority === "urgent" ? "warning" : "info",
    read: 0,
    requestId,
    createdAt: now,
  });
}


// ============================================
// SERVICE QUESTIONS (Perguntas Customizadas)
// ============================================

/**
 * Criar nova pergunta para um tipo de serviço
 */
export async function createServiceQuestion(data: InsertServiceQuestion) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(serviceQuestions).values(data).returning({ id: serviceQuestions.id });
  return result.id;
}

/**
 * Listar perguntas de um tipo de serviço (apenas ativas, ordenadas)
 */
export async function getServiceQuestions(serviceType: string) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(serviceQuestions)
    .where(and(
      eq(serviceQuestions.serviceType, serviceType as any),
      eq(serviceQuestions.active, 1)
    ))
    .orderBy(asc(serviceQuestions.order));
}

/**
 * Listar todas as perguntas de um tipo de serviço (incluindo inativas, para gerenciamento)
 */
export async function getAllServiceQuestions(serviceType: string) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(serviceQuestions)
    .where(eq(serviceQuestions.serviceType, serviceType as any))
    .orderBy(asc(serviceQuestions.order));
}

/**
 * Atualizar pergunta
 */
export async function updateServiceQuestion(id: number, data: Partial<InsertServiceQuestion>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(serviceQuestions).set(data).where(eq(serviceQuestions.id, id));
}

/**
 * Excluir pergunta
 */
export async function deleteServiceQuestion(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(serviceQuestions).where(eq(serviceQuestions.id, id));
}

/**
 * Reordenar perguntas
 */
export async function reorderServiceQuestions(updates: { id: number; order: number }[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (const update of updates) {
    await db.update(serviceQuestions)
      .set({ order: update.order })
      .where(eq(serviceQuestions.id, update.id));
  }
}

// ============================================
// REQUEST ANSWERS (Respostas às Perguntas)
// ============================================

/**
 * Salvar respostas de uma solicitação
 */
export async function saveRequestAnswers(answers: InsertRequestAnswer[]) {
  const db = await getDb();
  if (!db || answers.length === 0) return;
  await db.insert(requestAnswers).values(answers);
}

/**
 * Obter respostas de uma solicitação com as perguntas
 */
export async function getRequestAnswers(requestId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      id: requestAnswers.id,
      questionId: requestAnswers.questionId,
      answer: requestAnswers.answer,
      question: serviceQuestions.question,
      order: serviceQuestions.order,
    })
    .from(requestAnswers)
    .leftJoin(serviceQuestions, eq(requestAnswers.questionId, serviceQuestions.id))
    .where(eq(requestAnswers.requestId, requestId))
    .orderBy(asc(serviceQuestions.order));
}

// ============================================
// DEPARTMENTS (Departamentos)
// ============================================

/**
 * Listar todos os departamentos
 */
export async function listDepartments(activeOnly: boolean = false) {
  const db = await getDb();
  if (!db) return [];

  if (activeOnly) {
    return await db.select().from(departments).where(eq(departments.active, 1)).orderBy(asc(departments.name));
  }

  return await db.select().from(departments).orderBy(asc(departments.name));
}

/**
 * Obter departamento por ID
 */
export async function getDepartmentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(departments).where(eq(departments.id, id)).limit(1);
  return result[0] || null;
}

/**
 * Criar novo departamento
 */
export async function createDepartment(department: InsertDepartment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(departments).values(department).returning({ id: departments.id });
  return result[0].id;
}

/**
 * Atualizar departamento
 */
export async function updateDepartment(id: number, data: Partial<InsertDepartment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(departments).set(data).where(eq(departments.id, id));
}

/**
 * Alternar status ativo/inativo do departamento
 */
export async function toggleDepartmentStatus(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const dept = await getDepartmentById(id);
  if (!dept) throw new Error("Department not found");

  await db.update(departments).set({ active: dept.active === 1 ? 0 : 1 }).where(eq(departments.id, id));
}

/**
 * Excluir departamento
 */
export async function deleteDepartment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(departments).where(eq(departments.id, id));
}


// ============================================================================
// DEPARTMENT METRICS
// ============================================================================

/**
 * Obter métricas de solicitações por departamento
 */
export async function getDepartmentMetrics(startDate?: number, endDate?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions = [];

  if (startDate) {
    conditions.push(gte(requests.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(requests.createdAt, endDate));
  }

  // Buscar todas as solicitações com informações do usuário criador
  const allRequests = await db
    .select({
      id: requests.id,
      status: requests.status,
      createdAt: requests.createdAt,
      completedAt: requests.completedAt,
      requesterId: requests.requesterId,
      userDepartment: users.department,
    })
    .from(requests)
    .leftJoin(users, eq(requests.requesterId, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  // Buscar todos os departamentos
  const allDepartments = await db
    .select()
    .from(departments)
    .where(eq(departments.active, 1));

  // Agrupar por departamento
  const metrics: Record<string, {
    departmentName: string;
    total: number;
    pending: number;
    assigned: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    averageCompletionTime: number; // em dias
    completionRate: number; // percentual
  }> = {};

  // Inicializar métricas para todos os departamentos
  allDepartments.forEach(dept => {
    metrics[dept.name] = {
      departmentName: dept.name,
      total: 0,
      pending: 0,
      assigned: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
      averageCompletionTime: 0,
      completionRate: 0,
    };
  });

  // Adicionar categoria "Sem Departamento" para usuários sem departamento
  metrics['Sem Departamento'] = {
    departmentName: 'Sem Departamento',
    total: 0,
    pending: 0,
    assigned: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0,
    averageCompletionTime: 0,
    completionRate: 0,
  };

  // Processar solicitações
  allRequests.forEach(request => {
    const deptName = request.userDepartment || 'Sem Departamento';

    if (!metrics[deptName]) {
      metrics[deptName] = {
        departmentName: deptName,
        total: 0,
        pending: 0,
        assigned: 0,
        inProgress: 0,
        completed: 0,
        cancelled: 0,
        averageCompletionTime: 0,
        completionRate: 0,
      };
    }

    metrics[deptName].total++;

    switch (request.status) {
      case 'pending':
        metrics[deptName].pending++;
        break;
      case 'assigned':
        metrics[deptName].assigned++;
        break;
      case 'in_progress':
        metrics[deptName].inProgress++;
        break;
      case 'completed':
        metrics[deptName].completed++;
        break;
      case 'cancelled':
        metrics[deptName].cancelled++;
        break;
    }
  });

  // Calcular tempo médio de conclusão e taxa de conclusão para cada departamento
  for (const deptName in metrics) {
    const deptRequests = allRequests.filter(
      r => (r.userDepartment || 'Sem Departamento') === deptName
    );

    const completedRequests = deptRequests.filter(
      r => r.status === 'completed' && r.completedAt
    );

    if (completedRequests.length > 0) {
      const totalTime = completedRequests.reduce((sum, request) => {
        if (request.completedAt && request.createdAt) {
          const created = new Date(request.createdAt).getTime();
          const completed = new Date(request.completedAt).getTime();
          return sum + (completed - created);
        }
        return sum;
      }, 0);

      metrics[deptName].averageCompletionTime = Math.round(
        (totalTime / completedRequests.length / (1000 * 60 * 60 * 24)) * 10
      ) / 10; // Dias, 1 casa decimal
    }

    if (metrics[deptName].total > 0) {
      metrics[deptName].completionRate = Math.round(
        (metrics[deptName].completed / metrics[deptName].total) * 100
      );
    }
  }

  // Filtrar departamentos sem solicitações e ordenar por total
  return Object.values(metrics)
    .filter(m => m.total > 0)
    .sort((a, b) => b.total - a.total);
}
