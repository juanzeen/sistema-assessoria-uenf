import { ENV } from "./_core/env";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import * as emailService from "./email";
import { sendEmail } from "./_core/email";
import { deleteStorageFile, getSignedStorageUrl } from "./storage";
import { nanoid } from "nanoid";
import { PRIORITY_LABELS } from "@shared/priorities";
import * as authService from "./auth";

// Procedure para verificar se o usuário é da equipe
const teamProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "team" && ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Acesso restrito à equipe da Assessoria de Comunicação",
    });
  }
  return next({ ctx });
});

// Procedure para verificar se o usuário é administrador
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Acesso restrito a administradores",
    });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(async opts => {
      if (!opts.ctx.user) return null;
      // Buscar dados completos do perfil incluindo novos campos
      const database = await db.getDb();
      if (!database) {
        return opts.ctx.user;
      }
      const userRows = await database
        .select()
        .from(users)
        .where(eq(users.id, opts.ctx.user.id))
        .limit(1);
      if (!userRows || userRows.length === 0) {
        return opts.ctx.user;
      }
      const u = userRows[0];
      return {
        ...opts.ctx.user,
        whatsapp: u.whatsapp,
        funcao: u.funcao,
        setor: u.setor,
        chefiaImediataName: u.chefiaImediataName,
        chefiaImediataEmail: u.chefiaImediataEmail,
        profileCompleted: u.profileCompleted,
        approved: u.approved,
      };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),

    // Cadastro de solicitante
    register: publicProcedure
      .input(
        z.object({
          name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
          email: z.email({pattern: /@uenf\.br$/, message: "Somente emails @uenf.br são aceitos" }),
          password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
          department: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {

        const passwordValidation = authService.validatePasswordStrength(
          input.password
        );
        if (!passwordValidation.valid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: passwordValidation.message,
          });
        }

        // Verificar se e-mail já existe
        const existingUser = await db.getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Este e-mail já está cadastrado",
          });
        }

        // Criar hash da senha
        const passwordHash = await authService.hashPassword(input.password);

        // Gerar token de verificação de e-mail
        const verificationToken = authService.generateVerificationToken(
          input.email
        );

        // Criar solicitante
        await db.createRequestor({
          name: input.name,
          email: input.email,
          passwordHash,
          department: input.department,
          verificationToken,
        });

        // Enviar e-mail de verificação ao solicitante
        // Usar o domínio publicado do sistema (domínio primário configurado)
        const appBaseUrl = process.env.APP_BASE_URL || "http://localhost:3000";
        const verificationUrl = `${appBaseUrl}/verificar-email?token=${verificationToken}`;
        await sendEmail({
          to: input.email,
          subject: "Verifique seu e-mail - Sistema de Solicitações UENF",
          html: `
            <h2>Bem-vindo ao Sistema de Solicitações!</h2>
            <p>Olá, ${input.name}!</p>
            <p>Para concluir seu cadastro, por favor verifique seu e-mail clicando no link abaixo:</p>
            <p><a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px;">Verificar E-mail</a></p>
            <p>Ou copie e cole este link no seu navegador:</p>
            <p>${verificationUrl}</p>
            <p>Este link é válido por 24 horas.</p>
            <p>Após a verificação, faça login e complete seus dados de perfil para ter acesso imediato ao sistema.</p>
          `,
        });

        return {
          success: true,
          message:
            "Cadastro realizado! Verifique seu e-mail para confirmar o endereço.",
        };
      }),

    // Login de solicitante
    login: publicProcedure
      .input(
        z.object({
          email: z.email({pattern: /@uenf\.br$/, message: "Somente emails @uenf.br são aceitos" }),
          password: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Buscar usuário por e-mail
        const user = await db.getUserByEmail(input.email);
        if (!user || !user.passwordHash) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "E-mail ou senha inválidos",
          });
        }

        // Verificar senha
        const passwordValid = await authService.verifyPassword(
          input.password,
          user.passwordHash
        );
        if (!passwordValid) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "E-mail ou senha inválidos",
          });
        }

        // Verificar se e-mail foi verificado
        if (user.emailVerified === 0) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "Por favor, verifique seu e-mail antes de fazer login. Verifique sua caixa de entrada.",
          });
        }

        // Verificar se perfil foi completado (nova segunda etapa)
        // Se emailVerified=1 mas profileCompleted=0, permitir login para completar perfil
        const needsProfileCompletion =
          user.emailVerified === 1 &&
          (user.profileCompleted === 0 || user.profileCompleted === null);

        // Verificar se está bloqueado
        if (user.blocked === 1) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "Sua conta foi bloqueada. Entre em contato com o administrador.",
          });
        }

        // Gerar token JWT
        const token = authService.generateToken(user.id, user.email!);

        // Armazenar token em cookie
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, cookieOptions);

        // Atualizar último login
        const database = await db.getDb();
        if (database) {
          await database
            .update(users)
            .set({ lastSignedIn: new Date() })
            .where(eq(users.id, user.id));
        }

        return {
          success: true,
          needsProfileCompletion,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            profileCompleted: user.profileCompleted,
          },
        };
      }),
    // Verificar e-mail
    verifyEmail: publicProcedure
      .input(
        z.object({
          token: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        // Verificar token
        const decoded = authService.verifyVerificationToken(input.token);
        if (!decoded) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Token de verificação inválido ou expirado",
          });
        }

        // Buscar usuário pelo e-mail
        const user = await db.getUserByEmail(decoded.email);
        if (!user) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado",
          });
        }

        // Verificar se já foi verificado
        if (user.emailVerified === 1) {
          return {
            success: true,
            message: "E-mail já foi verificado anteriormente",
          };
        }

        // Atualizar status de verificação
        const database = await db.getDb();
        if (database) {
          await database
            .update(users)
            .set({
              emailVerified: 1,
              verificationToken: null,
            })
            .where(eq(users.id, user.id));
        }

        return {
          success: true,
          message:
            "E-mail verificado com sucesso! Faça login para completar seu cadastro.",
        };
      }),

    // Reenviar e-mail de verificação
    resendVerification: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
        })
      )
      .mutation(async ({ input }) => {
        // Buscar usuário
        const user = await db.getUserByEmail(input.email);
        if (!user) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "E-mail não encontrado",
          });
        }

        // Verificar se já foi verificado
        if (user.emailVerified === 1) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "E-mail já foi verificado",
          });
        }

        // Gerar novo token
        const verificationToken = authService.generateVerificationToken(
          input.email
        );

        // Atualizar token no banco
        const database = await db.getDb();
        if (database) {
          await database
            .update(users)
            .set({ verificationToken })
            .where(eq(users.id, user.id));
        }

        // Enviar e-mail
        const appBaseUrl2 = process.env.APP_BASE_URL || "http://localhost:3000";
        const verificationLink = `${appBaseUrl2}/verificar-email?token=${verificationToken}`;
        await sendEmail({
          to: input.email,
          subject: "Verifique seu e-mail - Assessoria UENF",
          html: `
            <h2>Verificação de E-mail</h2>
            <p>Olá, ${user.name}!</p>
            <p>Clique no link abaixo para verificar seu e-mail:</p>
            <p><a href="${verificationLink}">${verificationLink}</a></p>
            <p>Este link é válido por 24 horas.</p>
          `,
        });

        return {
          success: true,
          message: "E-mail de verificação reenviado com sucesso",
        };
      }),

    // Solicitar recuperação de senha
    forgotPassword: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
        })
      )
      .mutation(async ({ input }) => {
        // Buscar usuário
        const user = await db.getUserByEmail(input.email);
        if (!user) {
          // Não revelar se o e-mail existe ou não (segurança)
          return {
            success: true,
            message:
              "Se o e-mail existir, você receberá um link de recuperação",
          };
        }

        // Verificar se é usuário de e-mail/senha
        if (user.loginMethod !== "email") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "Este e-mail usa login OAuth. Não é possível recuperar senha.",
          });
        }

        // Gerar token de reset
        const resetToken = authService.generateResetToken(input.email);

        // Salvar token no banco
        const database = await db.getDb();
        if (database) {
          await database
            .update(users)
            .set({
              resetToken,
              resetTokenExpiry: new Date(Date.now() + 60 * 60 * 1000), // 1 hora
            })
            .where(eq(users.id, user.id));
        }

        // Enviar e-mail
        const resetLink = `${process.env.APP_BASE_URL || "https://localhost:3000"}/redefinir-senha?token=${resetToken}`;
        await sendEmail({
          to: input.email,
          subject: "Recuperação de Senha - Assessoria UENF",
          html: `
            <h2>Recuperação de Senha</h2>
            <p>Olá, ${user.name}!</p>
            <p>Recebemos uma solicitação de recuperação de senha para sua conta.</p>
            <p>Clique no link abaixo para redefinir sua senha:</p>
            <p><a href="${resetLink}">${resetLink}</a></p>
            <p>Este link é válido por 1 hora.</p>
            <p>Se você não solicitou esta recuperação, ignore este e-mail.</p>
          `,
        });

        return {
          success: true,
          message: "Se o e-mail existir, você receberá um link de recuperação",
        };
      }),

    // Redefinir senha
    resetPassword: publicProcedure
      .input(
        z.object({
          token: z.string(),
          newPassword: z.string().min(8),
        })
      )
      .mutation(async ({ input }) => {
        // Verificar token
        const decoded = authService.verifyResetToken(input.token);
        if (!decoded) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Token de recuperação inválido ou expirado",
          });
        }

        // Validar força da senha
        const passwordValidation = authService.validatePasswordStrength(
          input.newPassword
        );
        if (!passwordValidation.valid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: passwordValidation.message || "Senha inválida",
          });
        }

        // Buscar usuário
        const user = await db.getUserByEmail(decoded.email);
        if (!user) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado",
          });
        }

        // Gerar novo hash de senha
        const newPasswordHash = await authService.hashPassword(
          input.newPassword
        );

        // Atualizar senha no banco
        const database = await db.getDb();
        if (database) {
          await database
            .update(users)
            .set({
              passwordHash: newPasswordHash,
              resetToken: null,
              resetTokenExpiry: null,
            })
            .where(eq(users.id, user.id));
        }

        // Enviar e-mail de confirmação
        await sendEmail({
          to: decoded.email,
          subject: "Senha Redefinida - Assessoria UENF",
          html: `
            <h2>Senha Redefinida com Sucesso</h2>
            <p>Olá, ${user.name}!</p>
            <p>Sua senha foi redefinida com sucesso.</p>
            <p>Você já pode fazer login com sua nova senha.</p>
            <p>Se você não realizou esta ação, entre em contato com o administrador imediatamente.</p>
          `,
        });

        return {
          success: true,
          message: "Senha redefinida com sucesso! Você já pode fazer login.",
        };
      }),

    // Atualizar perfil do usuário
    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).optional(),
          department: z.string().optional(),
          whatsapp: z.string().min(10, "WhatsApp inválido").max(20).optional(),
          funcao: z
            .enum([
              "docente",
              "servidor",
              "funcionario",
              "bolsista",
              "estagiario",
            ])
            .optional(),
          setor: z.string().min(2, "Setor é obrigatório").optional(),
          chefiaImediataName: z
            .string()
            .min(3, "Nome da chefia é obrigatório")
            .optional(),
          chefiaImediataEmail: z
            .string()
            .email("E-mail da chefia inválido")
            .optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const database = await db.getDb();
        if (!database) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Banco de dados não disponível",
          });
        }

        const updateData: Record<string, unknown> = {};
        if (input.name !== undefined) updateData.name = input.name;
        if (input.department !== undefined)
          updateData.department = input.department;
        if (input.whatsapp !== undefined) updateData.whatsapp = input.whatsapp;
        if (input.funcao !== undefined) updateData.funcao = input.funcao;
        if (input.setor !== undefined) updateData.setor = input.setor;
        if (input.chefiaImediataName !== undefined)
          updateData.chefiaImediataName = input.chefiaImediataName;
        if (input.chefiaImediataEmail !== undefined)
          updateData.chefiaImediataEmail = input.chefiaImediataEmail;

        if (Object.keys(updateData).length === 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Nenhum dado para atualizar",
          });
        }

        await database
          .update(users)
          .set(updateData)
          .where(eq(users.id, ctx.user.id));

        return {
          success: true,
          message: "Perfil atualizado com sucesso",
        };
      }),

    // Completar perfil da segunda etapa de cadastro (aprova automaticamente com todos os serviços)
    completeProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
          whatsapp: z.string().min(10, "WhatsApp inválido").max(20),
          funcao: z.enum([
            "docente",
            "servidor",
            "funcionario",
            "bolsista",
            "estagiario",
          ]),
          setor: z.string().min(2, "Setor é obrigatório"),
          chefiaImediataName: z.string().min(3, "Nome da chefia é obrigatório"),
          chefiaImediataEmail: z.string().email("E-mail da chefia inválido"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const database = await db.getDb();
        if (!database) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Banco de dados não disponível",
          });
        }
        // Atualizar perfil e marcar como completo + aprovado
        await database
          .update(users)
          .set({
            name: input.name,
            whatsapp: input.whatsapp,
            funcao: input.funcao,
            setor: input.setor,
            chefiaImediataName: input.chefiaImediataName,
            chefiaImediataEmail: input.chefiaImediataEmail,
            profileCompleted: 1,
            approved: 1,
          })
          .where(eq(users.id, ctx.user.id));
        // Conceder permissão para todos os serviços automaticamente
        const allServiceTypes = [
          "cobertura_jornalistica",
          "cobertura_fotografica",
          "gravacao_audiovisual",
          "planejamento_estrategico",
          "criacao_identidade_visual",
          "divulgacao_redes_sociais",
          "producao_videos",
          "publicacao_site",
          "divulgacao_servicos",
          "divulgacao_eventos",
        ];
        await db.setUserServicePermissions(
          ctx.user.id,
          allServiceTypes,
          ctx.user.id
        );
        return {
          success: true,
          message:
            "Perfil completado com sucesso! Você já pode solicitar serviços.",
        };
      }),

    // Alterar senha do usuário
    changePassword: protectedProcedure
      .input(
        z.object({
          currentPassword: z.string(),
          newPassword: z.string().min(8),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verificar se é usuário de e-mail/senha
        if (ctx.user.loginMethod !== "email") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Usuários OAuth não podem alterar senha pelo sistema",
          });
        }

        // Verificar senha atual
        if (!ctx.user.passwordHash) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Hash de senha não encontrado",
          });
        }

        const isValidPassword = await authService.verifyPassword(
          input.currentPassword,
          ctx.user.passwordHash
        );

        if (!isValidPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Senha atual incorreta",
          });
        }

        // Validar força da nova senha
        const passwordValidation = authService.validatePasswordStrength(
          input.newPassword
        );
        if (!passwordValidation.valid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: passwordValidation.message || "Senha inválida",
          });
        }

        // Gerar novo hash
        const newPasswordHash = await authService.hashPassword(
          input.newPassword
        );

        // Atualizar no banco
        const database = await db.getDb();
        if (database) {
          await database
            .update(users)
            .set({ passwordHash: newPasswordHash })
            .where(eq(users.id, ctx.user.id));
        }

        // Enviar e-mail de confirmação
        if (ctx.user.email) {
          await sendEmail({
            to: ctx.user.email,
            subject: "Senha Alterada - Assessoria UENF",
            html: `
              <h2>Senha Alterada com Sucesso</h2>
              <p>Olá, ${ctx.user.name}!</p>
              <p>Sua senha foi alterada com sucesso.</p>
              <p>Se você não realizou esta ação, entre em contato com o administrador imediatamente.</p>
            `,
          });
        }

        return {
          success: true,
          message: "Senha alterada com sucesso",
        };
      }),
  }),

  requests: router({
    // Criar nova solicitação
    create: protectedProcedure
      .input(
        z.object({
          serviceType: z.enum([
            "cobertura_jornalistica",
            "cobertura_fotografica",
            "gravacao_audiovisual",
            "planejamento_estrategico",
            "criacao_identidade_visual",
            "divulgacao_redes_sociais",
            "producao_videos",
            "publicacao_site",
            "divulgacao_servicos",
            "divulgacao_eventos",
          ]),
          description: z.string().min(10),
          answers: z
            .array(
              z.object({
                questionId: z.number(),
                answer: z.string(),
              })
            )
            .optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Validar permissões de serviço (apenas para usuários comuns)
        if (ctx.user.role === "user") {
          const hasPermission = await db.hasServicePermission(
            ctx.user.id,
            input.serviceType
          );
          if (!hasPermission) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message:
                "Você não tem permissão para solicitar este tipo de serviço. Entre em contato com a administração.",
            });
          }
        }

        // Criar solicitação
        const requestId = await db.createRequest({
          requesterId: ctx.user.id,
          serviceType: input.serviceType,
          description: input.description,
          status: "pending",
          priority: "medium", // Prioridade padrão, apenas equipe pode alterar
          createdAt: now,
          updatedAt: now,
        });

        // Registrar no log de atividades
        await db.createActivityLog({
          requestId: Number(requestId),
          userId: ctx.user.id,
          actionType: "created",
          createdAt: now,
        });

        // Enviar e-mail de notificação
        await emailService.sendNewRequestEmail(Number(requestId));

        // Criar notificação in-app para a equipe
        await db.notifyTeamNewRequest(
          Number(requestId),
          ctx.user.name || ctx.user.email || "Usuário",
          input.serviceType
        );

        // Salvar respostas às perguntas customizadas
        if (input.answers && input.answers.length > 0) {
          await db.saveRequestAnswers(
            input.answers.map(answer => ({
              requestId: Number(requestId),
              questionId: answer.questionId,
              answer: answer.answer,
              createdAt: now,
            }))
          );
        }

        return { requestId: Number(requestId) };
      }),

    // Busca global de solicitações
    search: protectedProcedure
      .input(
        z.object({
          query: z.string().min(1),
        })
      )
      .query(async ({ ctx, input }) => {
        const searchTerm = input.query.toLowerCase();

        // Buscar todas as solicitações acessíveis ao usuário
        const requests =
          ctx.user.role === "user"
            ? await db.getRequestsByRequesterId(ctx.user.id)
            : await db.getAllRequests();

        // Filtrar por número, descrição ou solicitante
        const filtered = await Promise.all(
          requests.map(async request => {
            const requester = await db.getUserById(request.requesterId);
            const matchesId = request.id.toString().includes(searchTerm);
            const matchesDescription = request.description
              .toLowerCase()
              .includes(searchTerm);
            const matchesRequester =
              requester?.name?.toLowerCase().includes(searchTerm) ||
              requester?.email?.toLowerCase().includes(searchTerm);

            if (matchesId || matchesDescription || matchesRequester) {
              return {
                ...request,
                requester,
              };
            }
            return null;
          })
        );

        // Remover nulls e limitar a 10 resultados
        return filtered.filter(r => r !== null).slice(0, 10);
      }),

    // Listar solicitações do usuário logado
    myRequests: protectedProcedure.query(async ({ ctx }) => {
      // Solicitantes (user) veem apenas suas próprias solicitações
      // Equipe e admin veem todas
      const requests =
        ctx.user.role === "user"
          ? await db.getRequestsByRequesterId(ctx.user.id)
          : await db.getAllRequests();

      // Para cada solicitação, buscar informações adicionais
      const enrichedRequests = await Promise.all(
        requests.map(async request => {
          const assignments = await db.getAssignmentsByRequestId(request.id);
          const assignedUsers = await Promise.all(
            assignments.map(async assignment => {
              const user = await db.getUserById(assignment.userId);
              return {
                ...assignment,
                user,
              };
            })
          );

          return {
            ...request,
            assignments: assignedUsers,
          };
        })
      );

      return enrichedRequests;
    }),

    // Listar todas as solicitações (para equipe)
    all: teamProcedure.query(async () => {
      const requests = await db.getAllRequests();

      const enrichedRequests = await Promise.all(
        requests.map(async request => {
          const requester = await db.getUserById(request.requesterId);
          const assignments = await db.getAssignmentsByRequestId(request.id);
          const assignedUsers = await Promise.all(
            assignments.map(async assignment => {
              const user = await db.getUserById(assignment.userId);
              return {
                ...assignment,
                user,
              };
            })
          );

          return {
            ...request,
            requester,
            assignments: assignedUsers,
          };
        })
      );

      return enrichedRequests;
    }),

    // Listar solicitações atribuídas ao usuário da equipe
    myAssignments: teamProcedure.query(async ({ ctx }) => {
      const result = await db.getRequestsByAssignedUserId(ctx.user.id);

      const enrichedRequests = await Promise.all(
        result.map(async item => {
          const requester = await db.getUserById(item.request.requesterId);
          const allAssignments = await db.getAssignmentsByRequestId(
            item.request.id
          );
          const assignedUsers = await Promise.all(
            allAssignments.map(async assignment => {
              const user = await db.getUserById(assignment.userId);
              return {
                ...assignment,
                user,
              };
            })
          );

          return {
            ...item.request,
            requester,
            assignments: assignedUsers,
            myAssignment: item.assignment,
          };
        })
      );

      return enrichedRequests;
    }),

    // Detalhes de uma solicitação
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const request = await db.getRequestById(input.id);
        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        // Solicitantes (user) só podem ver suas próprias solicitações
        if (ctx.user.role === "user" && request.requesterId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para visualizar esta solicitação",
          });
        }

        const requester = await db.getUserById(request.requesterId);
        const assignments = await db.getAssignmentsByRequestId(request.id);
        const assignedUsers = await Promise.all(
          assignments.map(async assignment => {
            const user = await db.getUserById(assignment.userId);
            return {
              ...assignment,
              user,
            };
          })
        );
        const activityLog = await db.getActivityLogByRequestId(request.id);
        const activityLogWithUsers = await Promise.all(
          activityLog.map(async log => {
            const user = await db.getUserById(log.userId);
            return {
              ...log,
              user,
            };
          })
        );

        return {
          ...request,
          requester,
          assignments: assignedUsers,
          activityLog: activityLogWithUsers,
        };
      }),

    // Obter respostas às perguntas customizadas
    getAnswers: protectedProcedure
      .input(
        z.object({
          requestId: z.number(),
        })
      )
      .query(async ({ input }) => {
        return db.getRequestAnswers(input.requestId);
      }),

    // Aceitar/atribuir solicitação (equipe)
    assign: teamProcedure
      .input(
        z.object({
          requestId: z.number(),
          isPrimary: z.boolean().default(true),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Verificar se já existe um responsável principal
        const existingAssignments = await db.getAssignmentsByRequestId(
          input.requestId
        );
        const hasPrimary = existingAssignments.some(a => a.isPrimary === 1);

        if (input.isPrimary && hasPrimary) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Esta solicitação já possui um responsável principal",
          });
        }

        // Criar atribuição
        await db.createAssignment({
          requestId: input.requestId,
          userId: ctx.user.id,
          isPrimary: input.isPrimary ? 1 : 0,
          assignedAt: now,
        });

        // Atualizar status da solicitação
        const newStatus = input.isPrimary ? "assigned" : undefined;
        if (newStatus) {
          await db.updateRequestStatus(input.requestId, newStatus);
          await db.updateRequestAssignedAt(input.requestId, now);
        }

        // Registrar no log
        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType: input.isPrimary ? "assigned" : "co_assigned",
          createdAt: now,
        });

        // Enviar e-mail de notificação
        await emailService.sendAssignmentEmail(
          input.requestId,
          input.isPrimary
        );

        // Criar notificação in-app para o responsável
        const request = await db.getRequestById(input.requestId);
        if (request) {
          await db.notifyUserAssignment(
            ctx.user.id,
            input.requestId,
            request.serviceType
          );
        }

        return { success: true };
      }),

    // Adicionar co-responsável (equipe)
    addCoResponsible: teamProcedure
      .input(
        z.object({
          requestId: z.number(),
          userId: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Criar atribuição
        await db.createAssignment({
          requestId: input.requestId,
          userId: input.userId,
          isPrimary: 0,
          assignedAt: now,
        });

        // Registrar no log
        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType: "co_assigned",
          comment: `Adicionou ${(await db.getUserById(input.userId))?.name} como co-responsável`,
          createdAt: now,
        });

        // Enviar e-mail de notificação
        await emailService.sendAssignmentEmail(input.requestId, false);

        // Criar notificação in-app para o co-responsável
        const request = await db.getRequestById(input.requestId);
        if (request) {
          await db.notifyUserAssignment(
            input.userId,
            input.requestId,
            request.serviceType
          );
        }

        return { success: true };
      }),

    // Atualizar prioridade (apenas equipe)
    updatePriority: teamProcedure
      .input(
        z.object({
          requestId: z.number(),
          priority: z.enum(["low", "medium", "high", "urgent"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Buscar solicitação atual
        const request = await db.getRequestById(input.requestId);
        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        const previousPriority = request.priority;

        // Atualizar prioridade no banco
        await db.updateRequest(input.requestId, { priority: input.priority });

        // Registrar no log
        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType: "status_changed",
          comment: `Alterou a prioridade de "${PRIORITY_LABELS[previousPriority]}" para "${PRIORITY_LABELS[input.priority]}"`,
          createdAt: now,
        });

        // Criar notificação in-app para o solicitante
        await db.notifyRequesterPriorityChange(
          request.requesterId,
          input.requestId,
          input.priority
        );

        return { success: true };
      }),

    // Atualizar deadline/prazo (apenas equipe)
    updateDeadline: teamProcedure
      .input(
        z.object({
          requestId: z.number(),
          deadline: z.number().nullable(), // Unix timestamp em ms ou null para remover
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Buscar solicitação atual
        const request = await db.getRequestById(input.requestId);
        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        // Atualizar deadline no banco
        await db.updateRequest(input.requestId, { deadline: input.deadline });

        // Registrar no log
        const deadlineText = input.deadline
          ? new Date(input.deadline).toLocaleDateString("pt-BR")
          : "removido";

        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType: "status_changed",
          comment: `Definiu o prazo para: ${deadlineText}`,
          createdAt: now,
        });

        return { success: true };
      }),

    // Atualizar status
    updateStatus: teamProcedure
      .input(
        z.object({
          requestId: z.number(),
          status: z.enum([
            "pending",
            "assigned",
            "in_progress",
            "completed",
            "cancelled",
          ]),
          comment: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();
        const request = await db.getRequestById(input.requestId);

        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        const previousStatus = request.status;

        // Atualizar status
        const completedAt = input.status === "completed" ? now : undefined;
        await db.updateRequestStatus(
          input.requestId,
          input.status,
          completedAt
        );

        // Registrar no log
        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType:
            input.status === "completed" ? "completed" : "status_changed",
          comment: input.comment,
          previousStatus: previousStatus as any,
          newStatus: input.status as any,
          createdAt: now,
        });

        // Enviar e-mail de notificação
        await emailService.sendStatusUpdateEmail(
          input.requestId,
          input.comment
        );

        // Criar notificação in-app para o solicitante
        await db.notifyRequesterStatusChange(
          request.requesterId,
          input.requestId,
          input.status
        );

        return { success: true };
      }),

    // Adicionar comentário
    addComment: protectedProcedure
      .input(
        z.object({
          requestId: z.number(),
          comment: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verificar se o usuário tem permissão
        const request = await db.getRequestById(input.requestId);
        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        // Solicitantes (user) só podem comentar em suas próprias solicitações
        if (ctx.user.role === "user" && request.requesterId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para comentar nesta solicitação",
          });
        }
        const now = Date.now();

        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType: "comment_added",
          comment: input.comment,
          createdAt: now,
        });

        // Enviar e-mail de notificação
        await emailService.sendCommentEmail(
          input.requestId,
          ctx.user.id,
          input.comment
        );

        // Criar notificações in-app
        const commenterName = ctx.user.name || ctx.user.email || "Usuário";

        if (ctx.user.role === "user") {
          // Solicitante comentou -> notificar equipe atribuída
          await db.notifyTeamNewComment(input.requestId, commenterName);
        } else {
          // Equipe comentou -> notificar solicitante
          await db.notifyRequesterNewComment(
            request.requesterId,
            input.requestId,
            commenterName
          );
        }

        return { success: true };
      }),
  }),

  team: router({
    // Listar membros da equipe
    members: teamProcedure.query(async () => {
      return db.getAllTeamMembers();
    }),
  }),

  stats: router({
    // Estatísticas gerais
    overview: teamProcedure.query(async () => {
      const allRequests = await db.getAllRequests();
      const statsByServiceType = await db.getRequestStatsByServiceType();
      const avgCompletionTime = await db.getAverageCompletionTime();

      const statusCounts = {
        pending: 0,
        assigned: 0,
        in_progress: 0,
        completed: 0,
        cancelled: 0,
      };

      allRequests.forEach(req => {
        if (req.status in statusCounts) {
          statusCounts[req.status as keyof typeof statusCounts]++;
        }
      });

      return {
        total: allRequests.length,
        statusCounts,
        statsByServiceType,
        avgCompletionTime,
      };
    }),

    // Estatísticas por responsável
    byUser: teamProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getRequestStatsByUser(input.userId);
      }),

    // Estatísticas de anexos
    attachmentStats: teamProcedure.query(async () => {
      const allRequests = await db.getAllRequests();
      let totalAttachments = 0;
      let totalSize = 0;

      for (const request of allRequests) {
        const attachments = await db.getAttachmentsByRequestId(request.id);
        totalAttachments += attachments.length;
        totalSize += attachments.reduce((sum, att) => sum + att.fileSize, 0);
      }

      return {
        totalAttachments,
        totalSize,
        avgSizePerRequest:
          allRequests.length > 0 ? totalSize / allRequests.length : 0,
      };
    }),
  }),

  comments: router({
    // Adicionar comentário em uma solicitação
    add: protectedProcedure
      .input(
        z.object({
          requestId: z.number(),
          content: z.string().min(1).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verificar se a solicitação existe
        const request = await db.getRequestById(input.requestId);
        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        // Solicitantes (user) só podem comentar em suas próprias solicitações
        if (ctx.user.role === "user" && request.requesterId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para comentar nesta solicitação",
          });
        }

        const now = Date.now();

        // Criar comentário
        await db.createComment({
          requestId: input.requestId,
          userId: ctx.user.id,
          content: input.content,
          createdAt: now,
        });

        // Enviar notificação por e-mail
        // Se quem comentou é da equipe, notificar o solicitante
        // Se quem comentou é o solicitante, notificar a equipe
        if (ctx.user.role === "team" || ctx.user.role === "admin") {
          // Equipe comentou, notificar solicitante
          const requester = await db.getUserById(request.requesterId);
          if (requester && requester.email) {
            await sendEmail({
              to: requester.email,
              subject: `Novo comentário na solicitação #${request.id}`,
              html: `
                <h2>Novo Comentário</h2>
                <p>A equipe da Assessoria de Comunicação adicionou um comentário na sua solicitação #${request.id}:</p>
                <blockquote style="border-left: 4px solid #2563eb; padding-left: 16px; margin: 16px 0;">
                  ${input.content}
                </blockquote>
                <p><a href="${process.env.APP_BASE_URL || "http://localhost:3000"}/solicitacoes/${request.id}" style="color: #2563eb;">Ver solicitação completa</a></p>
              `,
            });
          }
        } else {
          // Solicitante comentou, notificar equipe atribuída
          const assignments = await db.getAssignmentsByRequestId(request.id);
          for (const assignment of assignments) {
            const teamMember = await db.getUserById(assignment.userId);
            if (teamMember && teamMember.email) {
              await sendEmail({
                to: teamMember.email,
                subject: `Novo comentário na solicitação #${request.id}`,
                html: `
                  <h2>Novo Comentário</h2>
                  <p>O solicitante adicionou um comentário na solicitação #${request.id}:</p>
                  <blockquote style="border-left: 4px solid #2563eb; padding-left: 16px; margin: 16px 0;">
                    ${input.content}
                  </blockquote>
                  <p><a href="${process.env.APP_BASE_URL || "http://localhost:3000"}/equipe/solicitacoes/${request.id}" style="color: #2563eb;">Ver solicitação completa</a></p>
                `,
              });
            }
          }
        }

        return { success: true };
      }),

    // Listar timeline de uma solicitação (comentários + histórico)
    getTimeline: protectedProcedure
      .input(z.object({ requestId: z.number() }))
      .query(async ({ ctx, input }) => {
        // Verificar se a solicitação existe
        const request = await db.getRequestById(input.requestId);
        if (!request) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Solicitação não encontrada",
          });
        }

        // Solicitantes (user) só podem ver timeline de suas próprias solicitações
        if (ctx.user.role === "user" && request.requesterId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para visualizar esta solicitação",
          });
        }

        const timeline = await db.getRequestTimeline(input.requestId);
        return timeline;
      }),
  }),

  analytics: router({
    // Estatísticas gerais
    stats: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getAnalyticsStats(input.startDate, input.endDate);
      }),

    // Volume por período
    volumeByPeriod: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
          groupBy: z.enum(["day", "week", "month"]).default("day"),
        })
      )
      .query(async ({ input }) => {
        return await db.getVolumeByPeriod(
          input.startDate,
          input.endDate,
          input.groupBy
        );
      }),

    // Distribuição por tipo de serviço
    distributionByServiceType: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getDistributionByServiceType(
          input.startDate,
          input.endDate
        );
      }),

    // Distribuição por status
    distributionByStatus: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getDistributionByStatus(input.startDate, input.endDate);
      }),

    // Distribuição por prioridade
    distributionByPriority: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getDistributionByPriority(
          input.startDate,
          input.endDate
        );
      }),

    // Desempenho da equipe
    teamPerformance: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getTeamPerformance(input.startDate, input.endDate);
      }),

    // Métricas por departamento
    departmentMetrics: teamProcedure
      .input(
        z.object({
          startDate: z.number().optional(),
          endDate: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getDepartmentMetrics(input.startDate, input.endDate);
      }),
  }),

  templates: router({
    // Criar template (apenas equipe)
    create: teamProcedure
      .input(
        z.object({
          name: z.string().min(3).max(100),
          subject: z.string().min(5).max(200),
          body: z.string().min(10),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        const templateId = await db.createEmailTemplate({
          name: input.name,
          subject: input.subject,
          body: input.body,
          createdBy: ctx.user.id,
          createdAt: now,
          updatedAt: now,
        });

        return { templateId };
      }),

    // Listar todos os templates
    list: protectedProcedure.query(async () => {
      return await db.getAllEmailTemplates();
    }),

    // Buscar template por ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getEmailTemplateById(input.id);
      }),

    // Atualizar template (apenas equipe)
    update: teamProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(3).max(100).optional(),
          subject: z.string().min(5).max(200).optional(),
          body: z.string().min(10).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateEmailTemplate(id, data);
        return { success: true };
      }),

    // Excluir template (apenas equipe)
    delete: teamProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteEmailTemplate(input.id);
        return { success: true };
      }),
  }),

  users: router({
    // Listar todos os usuários (apenas admin)
    list: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),

    // Listar cadastros pendentes (apenas admin)
    listPending: adminProcedure.query(async () => {
      return await db.getPendingRequestors();
    }),

    // Aprovar cadastro de solicitante (apenas admin)
    approveRegistration: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          serviceTypes: z.array(z.string()).optional().default([]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.approveRequestor(input.userId);

        // Definir permissões de serviços se fornecidas
        if (input.serviceTypes && input.serviceTypes.length > 0) {
          await db.setUserServicePermissions(
            input.userId,
            input.serviceTypes,
            ctx.user.id
          );
        }

        // Buscar informações do usuário para notificação
        const user = await db.getUserById(input.userId);
        if (user && user.email) {
          await sendEmail({
            to: user.email,
            subject: "Cadastro Aprovado - Assessoria UENF",
            html: `
              <h2>Cadastro Aprovado!</h2>
              <p>Olá <strong>${user.name}</strong>,</p>
              <p>Seu cadastro no Sistema de Solicitações da Assessoria de Comunicação da UENF foi aprovado.</p>
              <p>Você já pode fazer login e criar suas solicitações.</p>
              <p>Acesse: <a href="${process.env.APP_BASE_URL}/login">Fazer Login</a></p>
              <p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>
            `,
          });
        }

        // Criar notificação in-app para o usuário aprovado
        await db.notifyUserApproval(input.userId);

        return { success: true };
      }),

    // Rejeitar cadastro de solicitante (apenas admin)
    rejectRegistration: adminProcedure
      .input(z.object({ userId: z.number(), reason: z.string().optional() }))
      .mutation(async ({ input }) => {
        // Buscar informações do usuário antes de excluir
        const user = await db.getUserById(input.userId);

        // Excluir cadastro
        await db.rejectRequestor(input.userId);

        // Enviar e-mail informando rejeição
        if (user && user.email) {
          await sendEmail({
            to: user.email,
            subject: "Cadastro Não Aprovado - Assessoria UENF",
            html: `
              <h2>Cadastro Não Aprovado</h2>
              <p>Olá <strong>${user.name}</strong>,</p>
              <p>Infelizmente seu cadastro no Sistema de Solicitações da Assessoria de Comunicação da UENF não foi aprovado.</p>
              ${input.reason ? `<p><strong>Motivo:</strong> ${input.reason}</p>` : ""}
              <p>Para mais informações, entre em contato com a Assessoria de Comunicação.</p>
              <p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>
            `,
          });
        }

        return { success: true };
      }),

    // Buscar usuário por ID (apenas admin)
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getUserById(input.id);
      }),

    // Promover usuário para membro de equipe (apenas admin)
    promoteToTeam: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, "team");

        // Buscar informações do usuário para notificação
        const user = await db.getUserById(input.userId);
        if (user && user.email) {
          await sendEmail({
            to: user.email,
            subject: "Promoção para Membro de Equipe - Assessoria UENF",
            html: `<p>Olá <strong>${user.name || user.email}</strong>,</p><p>Você foi promovido a <strong>Membro de Equipe</strong> da Assessoria de Comunicação da UENF.</p><p>Agora você tem acesso a todas as funcionalidades de gerenciamento de solicitações.</p><p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>`,
          });
        }

        return { success: true };
      }),

    // Rebaixar membro de equipe para usuário comum (apenas admin)
    demoteToUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, "user");

        // Buscar informações do usuário para notificação
        const user = await db.getUserById(input.userId);
        if (user && user.email) {
          await sendEmail({
            to: user.email,
            subject: "Alteração de Permissões - Assessoria UENF",
            html: `<p>Olá <strong>${user.name || user.email}</strong>,</p><p>Suas permissões foram alteradas para <strong>Solicitante</strong> na Assessoria de Comunicação da UENF.</p><p>Você ainda pode criar e acompanhar suas solicitações normalmente.</p><p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>`,
          });
        }

        return { success: true };
      }),

    // Atualizar departamento do usuário (apenas admin)
    updateDepartment: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          department: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateUserDepartment(input.userId, input.department);
        return { success: true };
      }),

    // Bloquear usuário (apenas admin)
    blockUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado",
          });

        await db.blockUser(input.userId);

        // Enviar e-mail de notificação
        if (user.email) {
          await sendEmail({
            to: user.email,
            subject: "Conta Bloqueada - Sistema de Solicitações UENF",
            html: `<p>Olá <strong>${user.name || user.email}</strong>,</p><p>Sua conta foi <strong>bloqueada</strong> pelo administrador.</p><p>Entre em contato com a Assessoria de Comunicação para mais informações.</p><p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>`,
          });
        }

        return { success: true };
      }),

    // Desbloquear usuário (apenas admin)
    unblockUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado",
          });

        await db.unblockUser(input.userId);

        // Enviar e-mail de notificação
        if (user.email) {
          await sendEmail({
            to: user.email,
            subject: "Conta Desbloqueada - Sistema de Solicitações UENF",
            html: `<p>Olá <strong>${user.name || user.email}</strong>,</p><p>Sua conta foi <strong>desbloqueada</strong>.</p><p>Você já pode acessar o sistema normalmente.</p><p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>`,
          });
        }

        return { success: true };
      }),

    // Excluir usuário (apenas admin)
    deleteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado",
          });

        // Enviar e-mail de notificação antes de excluir
        if (user.email) {
          await sendEmail({
            to: user.email,
            subject: "Conta Excluída - Sistema de Solicitações UENF",
            html: `<p>Olá <strong>${user.name || user.email}</strong>,</p><p>Sua conta foi <strong>excluída</strong> do sistema.</p><p>Entre em contato com a Assessoria de Comunicação para mais informações.</p><p>Atenciosamente,<br>Assessoria de Comunicação UENF</p>`,
          });
        }

        await db.deleteUser(input.userId);
        return { success: true };
      }),

    // Definir permissões de serviços de um usuário (apenas admin)
    setServicePermissions: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          serviceTypes: z.array(z.string()),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.setUserServicePermissions(
          input.userId,
          input.serviceTypes,
          ctx.user.id
        );
        return { success: true };
      }),

    // Obter permissões de serviços de um usuário
    getServicePermissions: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        const permissions = await db.getUserServicePermissions(input.userId);
        return permissions.map(p => p.serviceType);
      }),

    // Adicionar permissão de serviço individual (apenas admin)
    addServicePermission: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          serviceType: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.addUserServicePermission(
          input.userId,
          input.serviceType,
          ctx.user.id
        );
        return { success: true };
      }),

    // Remover permissão de serviço individual (apenas admin)
    removeServicePermission: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          serviceType: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.removeUserServicePermission(input.userId, input.serviceType);
        return { success: true };
      }),
  }),

  attachments: router({
    // Upload de arquivo
    getUploadUrl: protectedProcedure
      .input(
        z.object({
          requestId: z.number(),
          fileName: z.string(),
          mimeType: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        // Gerar a chave única estruturada por requisição
        const ext = input.fileName.split(".").pop() || "";
        const fileKey = `requests/${input.requestId}/${nanoid()}.${ext}`;

        // Gerar a URL assinada de escrita (PUT) para o Google Cloud
        const uploadUrl = await getSignedStorageUrl({
          fileKey,
          action: "write",
          mimeType: input.mimeType,
        });

        // Retorna a chave e a URL para o frontend executar o upload pesado
        return {
          fileKey,
          uploadUrl,
        };
      }),

    // PASSO 2: Registrar o sucesso no banco de dados após o upload terminar
    registerAttachment: protectedProcedure
      .input(
        z.object({
          requestId: z.number(),
          fileName: z.string(),
          fileKey: z.string(),
          fileSize: z.number(), // O front diz o tamanho real em bytes
          mimeType: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Montamos a URL pública de retorno baseada no padrão do GCP
        // Ela serve como referência visual, mas lembre-se: acessos serão via Signed URL de leitura!
        const fileUrl = `https://storage.googleapis.com/${ENV.gcpBucketname}/${input.fileKey}`;

        const attachmentId = await db.createAttachment({
          requestId: input.requestId,
          userId: ctx.user.id,
          fileName: input.fileName,
          fileKey: input.fileKey,
          fileUrl: fileUrl,
          fileSize: input.fileSize,
          mimeType: input.mimeType,
          createdAt: now,
        });

        // Registrar a ação no histórico da solicitação
        await db.createActivityLog({
          requestId: input.requestId,
          userId: ctx.user.id,
          actionType: "comment_added",
          comment: `Anexou o arquivo: ${input.fileName}`,
          createdAt: now,
        });

        return {
          attachmentId: Number(attachmentId),
          success: true,
        };
      }),
    // Listar anexos de uma solicitação
    list: protectedProcedure
      .input(z.object({ requestId: z.number() }))
      .query(async ({ input }) => {
        const attachedFiles = await db.getAttachmentsByRequestId(
          input.requestId
        );
        const attachedFilesWithSignedUrl = await Promise.all(
          attachedFiles.map(async a => {
            const signedUrl = await getSignedStorageUrl({
              fileKey: a.fileKey,
              action: "read",
            });
            return { ...a, fileUrl: signedUrl };
          })
        );
        return attachedFilesWithSignedUrl;
      }),

    // Deletar anexo
    delete: protectedProcedure
      .input(z.object({ id: z.number(), fileKey: z.string() }))
      .mutation(async ({ ctx, input }) => {
        // Buscar anexo para verificar permissões
        const attachment = await db.getAttachmentById(input.id)

        if (!attachment) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Anexo não encontrado",
          });
        }

        // Verificar permissão: apenas quem fez upload, equipe ou admin podem excluir
        const isOwner = attachment.userId === ctx.user.id;
        const isTeamOrAdmin =
          ctx.user.role === "team" || ctx.user.role === "admin";

        if (!isOwner && !isTeamOrAdmin) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para excluir este anexo",
          });
        }

        await deleteStorageFile(input.fileKey)

        // Excluir anexo
        await db.deleteAttachment(input.id);

        // Registrar no log
        await db.createActivityLog({
          requestId: attachment.requestId,
          userId: ctx.user.id,
          actionType: "comment_added",
          comment: `Removeu o arquivo: ${attachment.fileName}`,
          createdAt: Date.now(),
        });

        return { success: true };
      }),
  }),

  massMessages: router({
    // Enviar mensagem em massa (apenas admin)
    send: adminProcedure
      .input(
        z.object({
          subject: z.string().min(1, "Assunto é obrigatório"),
          body: z.string().min(1, "Mensagem é obrigatória"),
          recipientType: z.enum(["all", "team", "user", "specific"]),
          recipientIds: z.array(z.number()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const now = Date.now();

        // Buscar destinatários baseado no tipo
        let recipients: any[] = [];

        if (input.recipientType === "all") {
          recipients = await db.getAllUsers();
        } else if (input.recipientType === "team") {
          recipients = await db.getAllUsers();
          recipients = recipients.filter(
            u => u.role === "team" || u.role === "admin"
          );
        } else if (input.recipientType === "user") {
          recipients = await db.getAllUsers();
          recipients = recipients.filter(u => u.role === "user");
        } else if (input.recipientType === "specific" && input.recipientIds) {
          recipients = await Promise.all(
            input.recipientIds.map(id => db.getUserById(id))
          );
          recipients = recipients.filter(Boolean);
        }

        // Filtrar apenas usuários com e-mail
        recipients = recipients.filter(u => u.email);

        if (recipients.length === 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Nenhum destinatário válido encontrado",
          });
        }

        // Salvar mensagem no banco
        const messageId = await db.createMassMessage({
          subject: input.subject,
          body: input.body,
          recipientType: input.recipientType,
          recipientIds: input.recipientIds
            ? JSON.stringify(input.recipientIds)
            : null,
          recipientCount: recipients.length,
          sentBy: ctx.user.id,
          sentAt: now,
        });

        // Criar notificações no sistema para cada destinatário (garante que todos vejam no sino)
        const notificationPromises = recipients.map(recipient =>
          db
            .createNotification({
              userId: recipient.id,
              title: input.subject,
              message:
                input.body.length > 300
                  ? input.body.substring(0, 297) + "..."
                  : input.body,
              type: "info",
              read: 0,
              createdAt: now,
            })
            .catch(err => {
              console.error(
                `Erro ao criar notificação para usuário ${recipient.id}:`,
                err
              );
              return null;
            })
        );
        await Promise.all(notificationPromises);

        // Enviar e-mails em lote
        const emailPromises = recipients.map(recipient =>
          sendEmail({
            to: recipient.email!,
            subject: input.subject,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #1e40af;">${input.subject}</h2>
                <div style="white-space: pre-wrap; line-height: 1.6;">${input.body}</div>
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 14px;">
                  Esta é uma mensagem da Assessoria de Comunicação da UENF.<br>
                  Enviada por: ${ctx.user.name || ctx.user.email}
                </p>
              </div>
            `,
          }).catch(err => {
            console.error(
              `Erro ao enviar e-mail para ${recipient.email}:`,
              err
            );
            return null;
          })
        );

        await Promise.all(emailPromises);

        return {
          success: true,
          messageId: Number(messageId),
          recipientCount: recipients.length,
        };
      }),

    // Listar histórico de mensagens (apenas admin)
    list: adminProcedure
      .input(
        z.object({
          limit: z.number().optional().default(50),
        })
      )
      .query(async ({ input }) => {
        return db.getMassMessages(input.limit);
      }),

    // Obter detalhes de uma mensagem (apenas admin)
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const message = await db.getMassMessageById(input.id);
        if (!message) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Mensagem não encontrada",
          });
        }
        return message;
      }),
  }),

  notifications: router({
    // Listar notificações do usuário autenticado
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().optional().default(50),
        })
      )
      .query(async ({ ctx, input }) => {
        return db.getNotificationsByUserId(ctx.user.id, input.limit);
      }),

    // Contar notificações não lidas
    countUnread: protectedProcedure.query(async ({ ctx }) => {
      return db.countUnreadNotifications(ctx.user.id);
    }),

    // Marcar notificação como lida
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Verificar se a notificação pertence ao usuário
        const notifications = await db.getNotificationsByUserId(ctx.user.id);
        const notification = notifications.find(n => n.id === input.id);

        if (!notification) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Notificação não encontrada",
          });
        }

        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),

    // Marcar todas as notificações como lidas
    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsAsRead(ctx.user.id);
      return { success: true };
    }),

    // Excluir notificação
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Verificar se a notificação pertence ao usuário
        const notifications = await db.getNotificationsByUserId(ctx.user.id);
        const notification = notifications.find(n => n.id === input.id);

        if (!notification) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Notificação não encontrada",
          });
        }

        await db.deleteNotification(input.id);
        return { success: true };
      }),
  }),

  serviceQuestions: router({
    // Listar perguntas de um tipo de serviço (apenas ativas)
    list: publicProcedure
      .input(
        z.object({
          serviceType: z.enum([
            "cobertura_jornalistica",
            "cobertura_fotografica",
            "gravacao_audiovisual",
            "planejamento_estrategico",
            "criacao_identidade_visual",
            "divulgacao_redes_sociais",
            "producao_videos",
            "publicacao_site",
            "divulgacao_servicos",
            "divulgacao_eventos",
          ]),
        })
      )
      .query(async ({ input }) => {
        return db.getServiceQuestions(input.serviceType);
      }),

    // Listar todas as perguntas de um tipo de serviço (incluindo inativas, para gerenciamento)
    listAll: teamProcedure
      .input(
        z.object({
          serviceType: z.enum([
            "cobertura_jornalistica",
            "cobertura_fotografica",
            "gravacao_audiovisual",
            "planejamento_estrategico",
            "criacao_identidade_visual",
            "divulgacao_redes_sociais",
            "producao_videos",
            "publicacao_site",
            "divulgacao_servicos",
            "divulgacao_eventos",
          ]),
        })
      )
      .query(async ({ input }) => {
        return db.getAllServiceQuestions(input.serviceType);
      }),

    // Criar nova pergunta
    create: teamProcedure
      .input(
        z.object({
          serviceType: z.enum([
            "cobertura_jornalistica",
            "cobertura_fotografica",
            "gravacao_audiovisual",
            "planejamento_estrategico",
            "criacao_identidade_visual",
            "divulgacao_redes_sociais",
            "producao_videos",
            "publicacao_site",
            "divulgacao_servicos",
            "divulgacao_eventos",
          ]),
          question: z.string().min(1),
          order: z.number().default(0),
          required: z.number().default(0),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const id = await db.createServiceQuestion({
          ...input,
          active: 1,
          createdAt: Date.now(),
          createdBy: ctx.user.id,
        });
        return { id, success: true };
      }),

    // Atualizar pergunta
    update: teamProcedure
      .input(
        z.object({
          id: z.number(),
          question: z.string().min(1).optional(),
          order: z.number().optional(),
          required: z.number().optional(),
          active: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateServiceQuestion(id, data);
        return { success: true };
      }),

    // Excluir pergunta
    delete: teamProcedure
      .input(
        z.object({
          id: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        await db.deleteServiceQuestion(input.id);
        return { success: true };
      }),

    // Reordenar perguntas
    reorder: teamProcedure
      .input(
        z.object({
          updates: z.array(
            z.object({
              id: z.number(),
              order: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ input }) => {
        await db.reorderServiceQuestions(input.updates);
        return { success: true };
      }),
  }),

  emailConfig: router({
    // Listar configurações de e-mail
    list: teamProcedure.query(async () => {
      return db.getAllEmailConfigs();
    }),

    // Atualizar configuração de e-mail
    upsert: teamProcedure
      .input(
        z.object({
          serviceType: z.enum([
            "cobertura_jornalistica",
            "cobertura_fotografica",
            "gravacao_audiovisual",
            "planejamento_estrategico",
            "criacao_identidade_visual",
            "divulgacao_redes_sociais",
            "producao_videos",
            "publicacao_site",
            "divulgacao_servicos",
            "divulgacao_eventos",
          ]),
          email: z.string().email(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.upsertEmailConfig(input);
        return { success: true };
      }),
  }),

  // ============================================
  // DEPARTMENTS (Departamentos)
  // ============================================
  departments: router({
    // Listar todos os departamentos (público - para formulários)
    list: publicProcedure
      .input(
        z.object({
          activeOnly: z.boolean().optional().default(true),
        })
      )
      .query(async ({ input }) => {
        return await db.listDepartments(input.activeOnly);
      }),

    // Criar departamento (apenas admin)
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1, "Nome é obrigatório"),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const id = await db.createDepartment({
          name: input.name,
          description: input.description,
          active: 1,
          createdAt: Date.now(),
          createdBy: ctx.user.id,
        });
        return { id };
      }),

    // Atualizar departamento (apenas admin)
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1, "Nome é obrigatório").optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateDepartment(id, data);
        return { success: true };
      }),

    // Alternar status (apenas admin)
    toggleStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        await db.toggleDepartmentStatus(input.id);
        return { success: true };
      }),

    // Excluir departamento (apenas admin)
    delete: adminProcedure
      .input(
        z.object({
          id: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        await db.deleteDepartment(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
