CREATE TYPE "public"."actionType" AS ENUM('created', 'assigned', 'co_assigned', 'status_changed', 'comment_added', 'completed');--> statement-breakpoint
CREATE TYPE "public"."logStatus" AS ENUM('pending', 'assigned', 'in_progress', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."notificationType" AS ENUM('info', 'success', 'warning', 'error');--> statement-breakpoint
CREATE TYPE "public"."priorityLevel" AS ENUM('low', 'medium', 'high', 'urgent');--> statement-breakpoint
CREATE TYPE "public"."recipientType" AS ENUM('all', 'team', 'user', 'specific');--> statement-breakpoint
CREATE TYPE "public"."requestStatus" AS ENUM('pending', 'assigned', 'in_progress', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."serviceType" AS ENUM('cobertura_jornalistica', 'cobertura_fotografica', 'gravacao_audiovisual', 'planejamento_estrategico', 'criacao_identidade_visual', 'divulgacao_redes_sociais', 'producao_videos', 'publicacao_site', 'divulgacao_servicos', 'divulgacao_eventos');--> statement-breakpoint
CREATE TYPE "public"."funcao" AS ENUM('docente', 'servidor', 'funcionario', 'bolsista', 'estagiario');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('user', 'admin', 'team');--> statement-breakpoint
CREATE TABLE "activityLog" (
	"id" serial PRIMARY KEY NOT NULL,
	"requestId" integer NOT NULL,
	"userId" integer NOT NULL,
	"actionType" "actionType" NOT NULL,
	"comment" text,
	"previousStatus" "logStatus",
	"newStatus" "logStatus",
	"createdAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"requestId" integer NOT NULL,
	"userId" integer NOT NULL,
	"isPrimary" integer DEFAULT 0 NOT NULL,
	"assignedAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attachments" (
	"id" serial PRIMARY KEY NOT NULL,
	"requestId" integer NOT NULL,
	"userId" integer NOT NULL,
	"fileName" varchar(255) NOT NULL,
	"fileKey" varchar(500) NOT NULL,
	"fileUrl" varchar(1000) NOT NULL,
	"fileSize" integer NOT NULL,
	"mimeType" varchar(100) NOT NULL,
	"createdAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" serial PRIMARY KEY NOT NULL,
	"requestId" integer NOT NULL,
	"userId" integer NOT NULL,
	"content" text NOT NULL,
	"createdAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"active" integer DEFAULT 1 NOT NULL,
	"createdAt" bigint NOT NULL,
	"createdBy" integer NOT NULL,
	CONSTRAINT "departments_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "emailConfig" (
	"id" serial PRIMARY KEY NOT NULL,
	"serviceType" "serviceType" NOT NULL,
	"email" varchar(320) NOT NULL,
	"description" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "emailConfig_serviceType_unique" UNIQUE("serviceType")
);
--> statement-breakpoint
CREATE TABLE "emailTemplates" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"subject" varchar(200) NOT NULL,
	"body" text NOT NULL,
	"createdBy" integer NOT NULL,
	"createdAt" bigint NOT NULL,
	"updatedAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "massMessages" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject" varchar(255) NOT NULL,
	"body" text NOT NULL,
	"recipientType" "recipientType" NOT NULL,
	"recipientIds" text,
	"recipientCount" integer NOT NULL,
	"sentBy" integer NOT NULL,
	"sentAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"message" text NOT NULL,
	"type" "notificationType" DEFAULT 'info' NOT NULL,
	"read" integer DEFAULT 0 NOT NULL,
	"requestId" integer,
	"createdAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requestAnswers" (
	"id" serial PRIMARY KEY NOT NULL,
	"requestId" integer NOT NULL,
	"questionId" integer NOT NULL,
	"answer" text NOT NULL,
	"createdAt" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"requesterId" integer NOT NULL,
	"serviceType" "serviceType" NOT NULL,
	"description" text NOT NULL,
	"priority" "priorityLevel" DEFAULT 'medium' NOT NULL,
	"status" "requestStatus" DEFAULT 'pending' NOT NULL,
	"deadline" bigint,
	"createdAt" bigint NOT NULL,
	"updatedAt" bigint NOT NULL,
	"assignedAt" bigint,
	"completedAt" bigint
);
--> statement-breakpoint
CREATE TABLE "serviceQuestions" (
	"id" serial PRIMARY KEY NOT NULL,
	"serviceType" "serviceType" NOT NULL,
	"question" text NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"required" integer DEFAULT 0 NOT NULL,
	"active" integer DEFAULT 1 NOT NULL,
	"createdAt" bigint NOT NULL,
	"createdBy" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "userServicePermissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"serviceType" "serviceType" NOT NULL,
	"grantedAt" bigint NOT NULL,
	"grantedBy" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64),
	"name" text,
	"email" varchar(320),
	"passwordHash" text,
	"loginMethod" varchar(64) DEFAULT 'email',
	"role" "role" DEFAULT 'user' NOT NULL,
	"department" text,
	"whatsapp" varchar(20),
	"funcao" "funcao",
	"setor" text,
	"chefiaImediataName" text,
	"chefiaImediataEmail" varchar(320),
	"profileCompleted" integer DEFAULT 0 NOT NULL,
	"blocked" integer DEFAULT 0 NOT NULL,
	"approved" integer DEFAULT 1 NOT NULL,
	"emailVerified" integer DEFAULT 0 NOT NULL,
	"verificationToken" varchar(255),
	"resetToken" varchar(255),
	"resetTokenExpiry" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_createdBy_users_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emailTemplates" ADD CONSTRAINT "emailTemplates_createdBy_users_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "massMessages" ADD CONSTRAINT "massMessages_sentBy_users_id_fk" FOREIGN KEY ("sentBy") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requestAnswers" ADD CONSTRAINT "requestAnswers_requestId_requests_id_fk" FOREIGN KEY ("requestId") REFERENCES "public"."requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requestAnswers" ADD CONSTRAINT "requestAnswers_questionId_serviceQuestions_id_fk" FOREIGN KEY ("questionId") REFERENCES "public"."serviceQuestions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serviceQuestions" ADD CONSTRAINT "serviceQuestions_createdBy_users_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "userServicePermissions" ADD CONSTRAINT "userServicePermissions_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "userServicePermissions" ADD CONSTRAINT "userServicePermissions_grantedBy_users_id_fk" FOREIGN KEY ("grantedBy") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "departments_name_idx" ON "departments" USING btree ("name");--> statement-breakpoint
CREATE INDEX "notifications_userId_idx" ON "notifications" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "notifications_read_idx" ON "notifications" USING btree ("read");--> statement-breakpoint
CREATE INDEX "notifications_userId_read_idx" ON "notifications" USING btree ("userId","read");--> statement-breakpoint
CREATE INDEX "requestAnswers_requestId_idx" ON "requestAnswers" USING btree ("requestId");--> statement-breakpoint
CREATE INDEX "requestAnswers_questionId_idx" ON "requestAnswers" USING btree ("questionId");--> statement-breakpoint
CREATE INDEX "serviceQuestions_serviceType_idx" ON "serviceQuestions" USING btree ("serviceType");--> statement-breakpoint
CREATE INDEX "serviceQuestions_serviceType_order_idx" ON "serviceQuestions" USING btree ("serviceType","order");--> statement-breakpoint
CREATE INDEX "userServicePermissions_userId_idx" ON "userServicePermissions" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "userServicePermissions_userId_serviceType_idx" ON "userServicePermissions" USING btree ("userId","serviceType");