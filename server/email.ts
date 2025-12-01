import { sendEmail } from "./_core/email";
import * as db from "./db";

// E-mail geral da assessoria (todas as solicitações)
const ASSESSORIA_EMAIL = "assessoria@uenf.br";

// Mapeamento de tipos de serviço para nomes legíveis
const SERVICE_TYPE_NAMES: Record<string, string> = {
  cobertura_jornalistica: "Cobertura Jornalística",
  cobertura_fotografica: "Cobertura Fotográfica",
  gravacao_audiovisual: "Gravação Audiovisual",
  planejamento_estrategico: "Planejamento Estratégico em Comunicação e Marketing",
  criacao_identidade_visual: "Criação de Logotipos e Identidade Visual",
  divulgacao_redes_sociais: "Divulgação em Redes Sociais",
  producao_videos: "Produção de Vídeos Institucionais",
  publicacao_site: "Publicação de Chamados, Editais e Notas no Site",
  divulgacao_servicos: "Divulgação de Serviços Prestados na UENF",
  divulgacao_eventos: "Divulgação de Eventos com Apoio Institucional",
};

// Mapeamento de status para nomes legíveis
const STATUS_NAMES: Record<string, string> = {
  pending: "Pendente",
  assigned: "Atribuída",
  in_progress: "Em Andamento",
  completed: "Concluída",
  cancelled: "Cancelada",
};

/**
 * Envia e-mail quando uma nova solicitação é criada
 */
export async function sendNewRequestEmail(requestId: number) {
  try {
    const request = await db.getRequestById(requestId);
    if (!request) return;

    const requester = await db.getUserById(request.requesterId);
    if (!requester) return;

    const serviceTypeName = SERVICE_TYPE_NAMES[request.serviceType] || request.serviceType;

    // Buscar e-mail do especialista para este tipo de serviço
    const emailConfig = await db.getEmailConfigByServiceType(request.serviceType);
    
    const recipients = [ASSESSORIA_EMAIL];
    if (emailConfig?.email) {
      recipients.push(emailConfig.email);
    }

    const subject = `Nova Solicitação #${requestId}: ${serviceTypeName}`;
    const html = `
      <h2>Nova Solicitação de Serviço</h2>
      <p><strong>Número:</strong> #${requestId}</p>
      <p><strong>Tipo de Serviço:</strong> ${serviceTypeName}</p>
      <p><strong>Solicitante:</strong> ${requester.name || requester.email}</p>
      <p><strong>E-mail:</strong> ${requester.email}</p>
      ${requester.department ? `<p><strong>Departamento:</strong> ${requester.department}</p>` : ''}
      <p><strong>Data:</strong> ${new Date(request.createdAt).toLocaleString('pt-BR')}</p>
      <hr>
      <h3>Descrição:</h3>
      <p>${request.description.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><em>Esta solicitação aguarda atribuição de um responsável.</em></p>
    `;

    for (const email of recipients) {
      await sendEmail({
        to: email,
        subject,
        html,
      });
    }
  } catch (error) {
    console.error("[Email] Failed to send new request email:", error);
  }
}

/**
 * Envia e-mail quando uma solicitação é atribuída
 */
export async function sendAssignmentEmail(requestId: number, isPrimary: boolean) {
  try {
    const request = await db.getRequestById(requestId);
    if (!request) return;

    const requester = await db.getUserById(request.requesterId);
    if (!requester?.email) return;

    const assignments = await db.getAssignmentsByRequestId(requestId);
    const assignedUsers = await Promise.all(
      assignments.map(a => db.getUserById(a.userId))
    );
    const primaryUser = assignedUsers.find((_, i) => assignments[i]?.isPrimary === 1);

    const serviceTypeName = SERVICE_TYPE_NAMES[request.serviceType] || request.serviceType;

    const subject = isPrimary 
      ? `Solicitação #${requestId} Atribuída`
      : `Co-responsável Adicionado - Solicitação #${requestId}`;
    
    const html = `
      <h2>${isPrimary ? 'Solicitação Atribuída' : 'Co-responsável Adicionado'}</h2>
      <p>Sua solicitação foi ${isPrimary ? 'atribuída a um responsável' : 'atualizada com um co-responsável'}.</p>
      <p><strong>Número:</strong> #${requestId}</p>
      <p><strong>Tipo de Serviço:</strong> ${serviceTypeName}</p>
      <p><strong>Responsável Principal:</strong> ${primaryUser?.name || 'Não atribuído'}</p>
      ${assignments.length > 1 ? `<p><strong>Co-responsáveis:</strong> ${assignedUsers.filter((_, i) => assignments[i]?.isPrimary === 0).map(u => u?.name).join(', ')}</p>` : ''}
      <hr>
      <h3>Descrição da Solicitação:</h3>
      <p>${request.description.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><em>Você receberá atualizações sobre o andamento desta solicitação.</em></p>
    `;

    await sendEmail({
      to: requester.email,
      subject,
      html,
    });

    // Notificar também a equipe
    const teamEmails = assignedUsers.map(u => u?.email).filter(Boolean) as string[];
    for (const email of teamEmails) {
      await sendEmail({
        to: email,
        subject: `Você foi ${isPrimary ? 'atribuído' : 'adicionado como co-responsável'} - Solicitação #${requestId}`,
        html: `
          <h2>Nova Atribuição</h2>
          <p>Você foi ${isPrimary ? 'atribuído como responsável principal' : 'adicionado como co-responsável'} para a solicitação #${requestId}.</p>
          <p><strong>Tipo de Serviço:</strong> ${serviceTypeName}</p>
          <p><strong>Solicitante:</strong> ${requester.name || requester.email}</p>
          <hr>
          <h3>Descrição:</h3>
          <p>${request.description.replace(/\n/g, '<br>')}</p>
        `,
      });
    }
  } catch (error) {
    console.error("[Email] Failed to send assignment email:", error);
  }
}

/**
 * Envia e-mail quando o status da solicitação é atualizado
 */
export async function sendStatusUpdateEmail(requestId: number, comment?: string) {
  try {
    const request = await db.getRequestById(requestId);
    if (!request) return;

    const requester = await db.getUserById(request.requesterId);
    const assignments = await db.getAssignmentsByRequestId(requestId);
    const assignedUsers = await Promise.all(
      assignments.map(a => db.getUserById(a.userId))
    );

    const serviceTypeName = SERVICE_TYPE_NAMES[request.serviceType] || request.serviceType;
    const statusName = STATUS_NAMES[request.status] || request.status;

    const recipients: string[] = [];
    if (requester?.email) recipients.push(requester.email);
    assignedUsers.forEach(u => {
      if (u?.email && !recipients.includes(u.email)) {
        recipients.push(u.email);
      }
    });

    const subject = `Atualização - Solicitação #${requestId}: ${statusName}`;
    const html = `
      <h2>Atualização de Status</h2>
      <p><strong>Número:</strong> #${requestId}</p>
      <p><strong>Tipo de Serviço:</strong> ${serviceTypeName}</p>
      <p><strong>Novo Status:</strong> ${statusName}</p>
      ${comment ? `<p><strong>Observação:</strong> ${comment}</p>` : ''}
      <hr>
      <h3>Descrição da Solicitação:</h3>
      <p>${request.description.replace(/\n/g, '<br>')}</p>
      ${request.status === 'completed' ? '<hr><p><strong>Esta solicitação foi concluída.</strong></p>' : ''}
    `;

    for (const email of recipients) {
      await sendEmail({
        to: email,
        subject,
        html,
      });
    }
  } catch (error) {
    console.error("[Email] Failed to send status update email:", error);
  }
}

/**
 * Envia e-mail quando um comentário é adicionado
 */
export async function sendCommentEmail(requestId: number, userId: number, comment: string) {
  try {
    const request = await db.getRequestById(requestId);
    if (!request) return;

    const commenter = await db.getUserById(userId);
    const requester = await db.getUserById(request.requesterId);
    const assignments = await db.getAssignmentsByRequestId(requestId);
    const assignedUsers = await Promise.all(
      assignments.map(a => db.getUserById(a.userId))
    );

    const serviceTypeName = SERVICE_TYPE_NAMES[request.serviceType] || request.serviceType;

    const recipients: string[] = [];
    if (requester?.email) recipients.push(requester.email);
    assignedUsers.forEach(u => {
      if (u?.email && !recipients.includes(u.email) && u.email !== commenter?.email) {
        recipients.push(u.email);
      }
    });

    const subject = `Novo Comentário - Solicitação #${requestId}`;
    const html = `
      <h2>Novo Comentário</h2>
      <p><strong>Número:</strong> #${requestId}</p>
      <p><strong>Tipo de Serviço:</strong> ${serviceTypeName}</p>
      <p><strong>Comentário de:</strong> ${commenter?.name || commenter?.email || 'Usuário'}</p>
      <hr>
      <h3>Comentário:</h3>
      <p>${comment.replace(/\n/g, '<br>')}</p>
      <hr>
      <h3>Descrição da Solicitação:</h3>
      <p>${request.description.replace(/\n/g, '<br>')}</p>
    `;

    for (const email of recipients) {
      await sendEmail({
        to: email,
        subject,
        html,
      });
    }
  } catch (error) {
    console.error("[Email] Failed to send comment email:", error);
  }
}
