import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, bigint, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(), // Para OAuth (opcional)
  name: text("name"), // Opcional para OAuth, obrigatório para e-mail/senha
  email: varchar("email", { length: 320 }).unique(), // Opcional para OAuth, obrigatório para e-mail/senha
  passwordHash: text("passwordHash"), // Hash da senha (apenas para login e-mail/senha)
  loginMethod: varchar("loginMethod", { length: 64 }).default("email"), // "email" ou "oauth"
  role: mysqlEnum("role", ["user", "admin", "team"]).default("user").notNull(),
  department: text("department"), // Departamento/setor do usuário
  // Campos de perfil da segunda etapa de cadastro
  whatsapp: varchar("whatsapp", { length: 20 }), // Número do WhatsApp
  funcao: mysqlEnum("funcao", ["docente", "servidor", "funcionario", "bolsista", "estagiario"]), // Função na instituição
  setor: text("setor"), // Laboratório, Núcleo, Unidade Administrativa, Projeto etc.
  chefiaImediataName: text("chefiaImediataName"), // Nome da chefia imediata
  chefiaImediataEmail: varchar("chefiaImediataEmail", { length: 320 }), // E-mail da chefia imediata
  profileCompleted: int("profileCompleted").default(0).notNull(), // 0 = perfil incompleto, 1 = perfil completo
  blocked: int("blocked").default(0).notNull(), // 0 = ativo, 1 = bloqueado
  approved: int("approved").default(1).notNull(), // 0 = pendente, 1 = aprovado (OAuth aprovado automaticamente)
  emailVerified: int("emailVerified").default(0).notNull(), // 0 = não verificado, 1 = verificado
  verificationToken: varchar("verificationToken", { length: 255 }), // Token para verificação de e-mail
  resetToken: varchar("resetToken", { length: 255 }), // Token para recuperação de senha
  resetTokenExpiry: timestamp("resetTokenExpiry"), // Expiração do token
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tipos de serviços oferecidos pela Assessoria de Comunicação
 */
export const serviceTypes = mysqlEnum("serviceType", [
  "cobertura_jornalistica",
  "cobertura_fotografica",
  "gravacao_audiovisual",
  "planejamento_estrategico",
  "criacao_identidade_visual",
  "divulgacao_redes_sociais",
  "producao_videos",
  "publicacao_site",
  "divulgacao_servicos",
  "divulgacao_eventos"
]);

/**
 * Status das solicitações
 */
export const requestStatus = mysqlEnum("requestStatus", [
  "pending",      // Aguardando atribuição
  "assigned",     // Atribuída a um responsável
  "in_progress",  // Em andamento
  "completed",    // Concluída
  "cancelled"     // Cancelada
]);

/**
 * Níveis de prioridade das solicitações
 */
export const priorityLevel = mysqlEnum("priorityLevel", [
  "low",      // Baixa
  "medium",   // Média
  "high",     // Alta
  "urgent"    // Urgente
]);

/**
 * Solicitações de serviços
 */
export const requests = mysqlTable("requests", {
  id: int("id").autoincrement().primaryKey(),
  requesterId: int("requesterId").notNull(), // ID do solicitante
  serviceType: serviceTypes.notNull(),
  description: text("description").notNull(), // Observações do solicitante
  priority: priorityLevel.default("medium").notNull(), // Nível de urgência
  status: requestStatus.default("pending").notNull(),
  deadline: bigint("deadline", { mode: "number" }), // Prazo/deadline em Unix timestamp ms
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
  updatedAt: bigint("updatedAt", { mode: "number" }).notNull(), // Unix timestamp em ms
  assignedAt: bigint("assignedAt", { mode: "number" }), // Quando foi atribuída
  completedAt: bigint("completedAt", { mode: "number" }), // Quando foi concluída
});

export type Request = typeof requests.$inferSelect;
export type InsertRequest = typeof requests.$inferInsert;

/**
 * Atribuições de responsáveis às solicitações
 */
export const assignments = mysqlTable("assignments", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(),
  userId: int("userId").notNull(), // Membro da equipe
  isPrimary: int("isPrimary").default(0).notNull(), // Responsável principal (1) ou co-responsável (0)
  assignedAt: bigint("assignedAt", { mode: "number" }).notNull(), // Unix timestamp em ms
});

export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = typeof assignments.$inferInsert;

/**
 * Histórico de ações e comentários nas solicitações
 */
export const activityLog = mysqlTable("activityLog", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(),
  userId: int("userId").notNull(), // Quem realizou a ação
  actionType: mysqlEnum("actionType", [
    "created",           // Solicitação criada
    "assigned",          // Atribuída a responsável
    "co_assigned",       // Co-responsável adicionado
    "status_changed",    // Status alterado
    "comment_added",     // Comentário adicionado
    "completed"          // Concluída
  ]).notNull(),
  comment: text("comment"), // Comentário opcional
  previousStatus: mysqlEnum("previousStatus", ["pending", "assigned", "in_progress", "completed", "cancelled"]), // Status anterior
  newStatus: mysqlEnum("newStatus", ["pending", "assigned", "in_progress", "completed", "cancelled"]), // Novo status
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
});

export type ActivityLog = typeof activityLog.$inferSelect;
export type InsertActivityLog = typeof activityLog.$inferInsert;

/**
 * Comentários nas solicitações
 * Separado do activityLog para facilitar consultas e permissões
 */
export const comments = mysqlTable("comments", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(),
  userId: int("userId").notNull(), // Quem escreveu o comentário
  content: text("content").notNull(), // Conteúdo do comentário
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
});

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

/**
 * Configurações de e-mail para membros da equipe
 * Mapeia especialidades para e-mails dos responsáveis
 */
export const emailConfig = mysqlTable("emailConfig", {
  id: int("id").autoincrement().primaryKey(),
  serviceType: serviceTypes.notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  description: text("description"), // Descrição da especialidade
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailConfig = typeof emailConfig.$inferSelect;
export type InsertEmailConfig = typeof emailConfig.$inferInsert;

/**
 * Anexos de arquivos nas solicitações
 */
export const attachments = mysqlTable("attachments", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(), // ID da solicitação
  userId: int("userId").notNull(), // Quem fez o upload
  fileName: varchar("fileName", { length: 255 }).notNull(), // Nome original do arquivo
  fileKey: varchar("fileKey", { length: 500 }).notNull(), // Chave no S3
  fileUrl: varchar("fileUrl", { length: 1000 }).notNull(), // URL pública do arquivo
  fileSize: int("fileSize").notNull(), // Tamanho em bytes
  mimeType: varchar("mimeType", { length: 100 }).notNull(), // Tipo MIME
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
});

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = typeof attachments.$inferInsert;

/**
 * Templates de e-mail para comunicação rápida com solicitantes
 */
export const emailTemplates = mysqlTable("emailTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  body: text("body").notNull(),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(),
  updatedAt: bigint("updatedAt", { mode: "number" }).notNull(),
});

export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = typeof emailTemplates.$inferInsert;

/**
 * Mensagens em massa enviadas por administradores
 */
export const massMessages = mysqlTable("massMessages", {
  id: int("id").autoincrement().primaryKey(),
  subject: varchar("subject", { length: 255 }).notNull(), // Assunto da mensagem
  body: text("body").notNull(), // Corpo da mensagem
  recipientType: mysqlEnum("recipientType", ["all", "team", "user", "specific"]).notNull(), // Tipo de destinatários
  recipientIds: text("recipientIds"), // IDs dos destinatários específicos (JSON array)
  recipientCount: int("recipientCount").notNull(), // Número de destinatários
  sentBy: int("sentBy").notNull().references(() => users.id), // Admin que enviou
  sentAt: bigint("sentAt", { mode: "number" }).notNull(), // Unix timestamp em ms
});

export type MassMessage = typeof massMessages.$inferSelect;
export type InsertMassMessage = typeof massMessages.$inferInsert;

/**
 * Permissões de serviços por usuário
 * Define quais tipos de serviço cada usuário pode solicitar
 */
export const userServicePermissions = mysqlTable("userServicePermissions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }), // Usuário
  serviceType: mysqlEnum("serviceType", [
    "cobertura_jornalistica",
    "cobertura_fotografica",
    "gravacao_audiovisual",
    "planejamento_estrategico",
    "criacao_identidade_visual",
    "divulgacao_redes_sociais",
    "producao_videos",
    "publicacao_site",
    "divulgacao_servicos",
    "divulgacao_eventos"
  ]).notNull(), // Tipo de serviço permitido
  grantedAt: bigint("grantedAt", { mode: "number" }).notNull(), // Unix timestamp em ms
  grantedBy: int("grantedBy").notNull().references(() => users.id), // Admin que concedeu
}, (table) => ({
  userIdIdx: index("userServicePermissions_userId_idx").on(table.userId),
  userServiceIdx: index("userServicePermissions_userId_serviceType_idx").on(table.userId, table.serviceType),
}));

export type UserServicePermission = typeof userServicePermissions.$inferSelect;
export type InsertUserServicePermission = typeof userServicePermissions.$inferInsert;

/**
 * Notificações in-app para usuários
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }), // Usuário que receberá a notificação
  title: varchar("title", { length: 255 }).notNull(), // Título da notificação
  message: text("message").notNull(), // Mensagem da notificação
  type: mysqlEnum("type", ["info", "success", "warning", "error"]).default("info").notNull(), // Tipo de notificação
  read: int("read").default(0).notNull(), // 0 = não lida, 1 = lida
  requestId: int("requestId"), // ID da solicitação relacionada (opcional)
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
}, (table) => ({
  userIdIdx: index("notifications_userId_idx").on(table.userId),
  readIdx: index("notifications_read_idx").on(table.read),
  userReadIdx: index("notifications_userId_read_idx").on(table.userId, table.read),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Perguntas customizadas por tipo de serviço
 * Permite que a equipe configure perguntas específicas para cada tipo de solicitação
 */
export const serviceQuestions = mysqlTable("serviceQuestions", {
  id: int("id").autoincrement().primaryKey(),
  serviceType: mysqlEnum("serviceType", [
    "cobertura_jornalistica",
    "cobertura_fotografica",
    "gravacao_audiovisual",
    "planejamento_estrategico",
    "criacao_identidade_visual",
    "divulgacao_redes_sociais",
    "producao_videos",
    "publicacao_site",
    "divulgacao_servicos",
    "divulgacao_eventos"
  ]).notNull(), // Tipo de serviço ao qual a pergunta pertence
  question: text("question").notNull(), // Texto da pergunta
  order: int("order").default(0).notNull(), // Ordem de exibição
  required: int("required").default(0).notNull(), // 0 = opcional, 1 = obrigatória
  active: int("active").default(1).notNull(), // 0 = inativa, 1 = ativa
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
  createdBy: int("createdBy").notNull().references(() => users.id), // Membro da equipe que criou
}, (table) => ({
  serviceTypeIdx: index("serviceQuestions_serviceType_idx").on(table.serviceType),
  serviceTypeOrderIdx: index("serviceQuestions_serviceType_order_idx").on(table.serviceType, table.order),
}));

export type ServiceQuestion = typeof serviceQuestions.$inferSelect;
export type InsertServiceQuestion = typeof serviceQuestions.$inferInsert;

/**
 * Respostas às perguntas customizadas
 * Armazena as respostas do solicitante para cada pergunta
 */
export const requestAnswers = mysqlTable("requestAnswers", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull().references(() => requests.id, { onDelete: "cascade" }), // Solicitação relacionada
  questionId: int("questionId").notNull().references(() => serviceQuestions.id, { onDelete: "cascade" }), // Pergunta respondida
  answer: text("answer").notNull(), // Resposta do solicitante
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
}, (table) => ({
  requestIdIdx: index("requestAnswers_requestId_idx").on(table.requestId),
  questionIdIdx: index("requestAnswers_questionId_idx").on(table.questionId),
}));

export type RequestAnswer = typeof requestAnswers.$inferSelect;
export type InsertRequestAnswer = typeof requestAnswers.$inferInsert;

/**
 * Departamentos/Setores da instituição
 * Permite gerenciamento centralizado de departamentos
 */
export const departments = mysqlTable("departments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(), // Nome do departamento
  description: text("description"), // Descrição opcional
  active: int("active").default(1).notNull(), // 0 = inativo, 1 = ativo
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // Unix timestamp em ms
  createdBy: int("createdBy").notNull().references(() => users.id), // Admin que criou
}, (table) => ({
  nameIdx: index("departments_name_idx").on(table.name),
}));

export type Department = typeof departments.$inferSelect;
export type InsertDepartment = typeof departments.$inferInsert;
