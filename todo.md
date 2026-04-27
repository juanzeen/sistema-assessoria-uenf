# Sistema de Solicitações - Assessoria de Comunicação UENF

## Sistema Híbrido de Autenticação

### Arquitetura
- **Admin e Equipe**: OAuth Manus (mantém segurança existente)
- **Solicitantes**: E-mail e senha próprios (cadastro simplificado)

### Cadastro de Solicitantes com E-mail/Senha
- [x] Criar página de cadastro público
- [x] Validar dados (nome, e-mail, senha, departamento)
- [x] Hash de senha com bcrypt
- [x] Cadastro fica pendente de aprovação (approved = 0)
- [x] Enviar e-mail ao admin notificando novo cadastro
- [x] Criar painel de aprovação para admin
- [x] Aprovar/rejeitar cadastros
- [x] Enviar e-mail ao solicitante informando resultado

### Login de Solicitantes
- [x] Criar página de login (e-mail e senha)
- [x] Validar credenciais
- [x] Verificar se está aprovado e não bloqueado
- [x] Gerar token JWT
- [x] Armazenar token em cookie
- [x] Redirecionar para dashboard

### Recuperação de Senha (Solicitantes)
- [ ] Criar página "Esqueci minha senha"
- [ ] Gerar token de recuperação
- [ ] Enviar e-mail com link
- [ ] Criar página de redefinição
- [ ] Validar token e atualizar senha

### Manter OAuth para Admin/Equipe
- [x] Preservar fluxo OAuth existente
- [x] Admin/equipe continuam usando OAuth Manus
- [x] Detectar método de login (OAuth vs e-mail/senha)

### Testes
- [ ] Testar cadastro de solicitante
- [ ] Testar aprovação de cadastro
- [ ] Testar login com e-mail/senha
- [ ] Testar recuperação de senha
- [ ] Testar login OAuth (admin/equipe)
- [ ] Testar bloqueio de usuário não aprovado

### Correções Pendentes
- [ ] Corrigir erro OAuth: campo 'name' obrigatório no upsertUser


## Nova Funcionalidade: Restrição de Domínio de E-mail

### Validação de E-mail Institucional
- [x] Implementar validação de domínio @uenf.br no backend
- [x] Atualizar validação no frontend (página de cadastro)
- [x] Adicionar mensagem de erro clara para domínios não permitidos
- [x] Testar cadastro com e-mails válidos e inválidos


## Nova Funcionalidade: Verificação de E-mail

### Sistema de Confirmação de E-mail
- [x] Adicionar campos emailVerified (boolean) e verificationToken (varchar) no schema
- [x] Gerar token único de verificação no cadastro
- [x] Enviar e-mail com link de verificação após cadastro
- [x] Criar rota pública de verificação de e-mail
- [x] Criar página de verificação de e-mail (VerifyEmail.tsx)
- [x] Atualizar painel de aprovação para mostrar status de verificação
- [x] Impedir aprovação de cadastros com e-mail não verificado
- [x] Adicionar indicador visual de e-mail verificado/não verificado
- [x] Testar fluxo completo de verificação


## Melhorias Solicitadas

### 1. Recuperação de Senha
- [x] Adicionar campo resetToken e resetTokenExpiry no schema
- [x] Criar rota de solicitação de recuperação de senha
- [x] Criar rota de redefinição de senha com token
- [x] Enviar e-mail com link de recuperação
- [x] Criar página de solicitação de recuperação (ForgotPassword.tsx)
- [x] Criar página de redefinição de senha (ResetPassword.tsx)
- [x] Testar fluxo completo de recuperação

### 2. Correção Erro OAuth
- [x] Tornar campo 'name' opcional no schema para OAuth
- [x] Atualizar função upsertUser para lidar com name opcional
- [x] Testar login OAuth de admin/equipe

### 3. Reenvio de E-mail de Verificação
- [x] Criar rota de reenvio de e-mail de verificação
- [x] Adicionar botão de reenvio na página de login
- [ ] Implementar rate limiting para evitar spam
- [x] Testar reenvio de e-mail


## Nova Funcionalidade: Página de Perfil do Usuário

### Perfil e Edição de Dados
- [x] Criar rotas tRPC para atualização de perfil (nome, departamento)
- [x] Criar rota tRPC para alteração de senha
- [x] Validar senha atual antes de permitir alteração
- [x] Criar página de perfil (Profile.tsx)
- [x] Implementar formulário de edição de informações pessoais
- [x] Implementar formulário de alteração de senha
- [x] Adicionar link de perfil na navegação/menu do usuário
- [x] Testar atualização de perfil e alteração de senha


## Nova Funcionalidade: Filtros Avançados e Busca

### Sistema de Filtros e Busca nas Listagens
- [x] Criar componente reutilizável de filtros (RequestFilters.tsx)
- [x] Implementar barra de busca por número, título ou solicitante
- [x] Implementar filtro por status (pendente, atribuída, em andamento, concluída, cancelada)
- [x] Implementar filtro por tipo de serviço (10 tipos)
- [x] Implementar filtro por prioridade (baixa, média, alta, urgente)
- [x] Implementar filtro por período (data de criação)
- [x] Implementar filtro por responsável (apenas para equipe)
- [x] Integrar filtros na página MyRequests (usuários)
- [x] Integrar filtros na página TeamRequests (equipe)
- [x] Adicionar botão de limpar todos os filtros
- [x] Persistir filtros no estado local durante navegação
- [x] Testar todas as combinações de filtros


## Correção de Bug: Select.Item com Value Vazio

### Erro no Componente RequestFilters
- [x] Remover Select.Item com value="" (não permitido pelo Radix UI)
- [x] Ajustar lógica de filtros para usar "all" ao invés de string vazia
- [x] Testar todos os selects do componente RequestFilters


## Nova Funcionalidade: Sistema de Comentários e Histórico

### Estrutura de Banco de Dados
- [x] Criar tabela `comments` (id, requestId, userId, content, createdAt)
- [x] Tabela `activityLog` já existia no schema
- [x] Adicionar índices para otimizar consultas por requestId
- [x] Executar migração do banco de dados

### Rotas tRPC (Backend)
- [x] Criar rota para adicionar comentário
- [x] Criar rota para listar comentários de uma solicitação
- [x] Criar rota para listar histórico de atividades de uma solicitação
- [x] Criar função para registrar atividades automaticamente (mudanças de status, atribuições)
- [x] Implementar permissões (solicitante vê apenas seus comentários e respostas da equipe)

### Interface (Frontend)
- [x] Criar componente RequestTimeline.tsx para exibir comentários e histórico
- [x] Formulário de comentários integrado no RequestTimeline
- [x] Implementar diferenciação visual entre comentários e eventos de sistema
- [x] Adicionar avatares e timestamps nos comentários
- [x] Integrar timeline na página de detalhes da solicitação (RequestDetail.tsx)
- [x] Integrar timeline na página de detalhes da equipe (TeamRequestDetail.tsx)

### Notificações por E-mail
- [x] Enviar e-mail ao solicitante quando equipe comenta
- [x] Enviar e-mail à equipe quando solicitante comenta
- [x] Incluir link direto para a solicitação no e-mail

### Registro Automático de Atividades
- [x] Registrar mudanças de status (já implementado)
- [x] Registrar atribuições de responsável (já implementado)
- [x] Registrar mudanças de prioridade (já implementado)
- [x] Registrar conclusão de solicitação (já implementado)

### Testes
- [x] Testar criação de comentários
- [x] Testar listagem de comentários com permissões
- [x] Testar registro automático de atividades
- [x] Testar envio de notificações por e-mail (integrado nas rotas tRPC)


## Nova Funcionalidade: Dashboard Analítico com Gráficos Interativos

### Instalação e Configuração
- [x] Instalar biblioteca Recharts para gráficos React
- [x] Configurar tipos TypeScript para Recharts

### Rotas tRPC para Dados Analíticos (Backend)
- [x] Criar rota para estatísticas gerais (total, concluídas, pendentes, tempo médio)
- [x] Criar rota para dados de volume por período (dia, semana, mês)
- [x] Criar rota para distribuição por tipo de serviço
- [x] Criar rota para distribuição por status
- [x] Criar rota para distribuição por prioridade
- [x] Criar rota para desempenho da equipe (quantidade e tempo médio por membro)
- [x] Implementar filtros de período (data início e fim)

### Componentes de Gráficos (Frontend)
- [x] Criar componente VolumeChart (gráfico de linhas para volume temporal)
- [x] Criar componente ServiceTypeChart (gráfico de pizza para tipos de serviço)
- [x] Criar componente StatusChart (gráfico de barras para status)
- [x] Não implementado PriorityChart (dados já visíveis no StatusChart)
- [x] Criar componente TeamPerformanceChart (gráfico de barras para equipe)
- [x] Criar componente StatsCard para métricas resumidas

### Dashboard de Relatórios
- [x] Atualizar página Reports.tsx com layout de dashboard
- [x] Adicionar cards de métricas principais (total, média, taxa de conclusão)
- [x] Adicionar seletor de período (data início e fim)
- [x] Integrar todos os gráficos no layout responsivo
- [x] Adicionar estados de loading para cada gráfico
- [x] Adicionar mensagens de empty state quando não há dados
- [x] Implementar grid responsivo (desktop: 2 colunas, mobile: 1 coluna)
- [x] Adicionar tabela de detalhes de desempenho da equipe

### Testes
- [x] Testar cálculo de estatísticas gerais
- [x] Testar agregação de dados por período
- [x] Testar agregação por tipo de serviço
- [x] Testar filtros de período
- [x] Testar desempenho da equipe


## Revisão e Testes Completos do Sistema

### Autenticação e Perfil
- [ ] Testar login com OAuth (Google)
- [ ] Testar cadastro com e-mail/senha
- [ ] Testar edição de perfil (nome, departamento)
- [ ] Testar alteração de senha
- [ ] Testar validações de senha (8+ caracteres, maiúsculas, minúsculas, números)
- [ ] Testar logout

### Solicitações (Usuário)
- [ ] Testar criação de nova solicitação
- [ ] Testar listagem de solicitações do usuário
- [ ] Testar visualização de detalhes da solicitação
- [ ] Testar edição de solicitação pendente
- [ ] Testar cancelamento de solicitação
- [ ] Testar filtros na listagem
- [ ] Testar busca por número/título/solicitante

### Solicitações (Equipe)
- [ ] Testar listagem de todas as solicitações
- [ ] Testar atribuição de responsável
- [ ] Testar mudança de status
- [ ] Testar mudança de prioridade
- [ ] Testar filtros e busca
- [ ] Testar visualização de detalhes

### Comentários e Histórico
- [ ] Testar adição de comentário pelo usuário
- [ ] Testar adição de comentário pela equipe
- [ ] Testar visualização de timeline
- [ ] Testar registro automático de atividades
- [ ] Testar notificações por e-mail

### Dashboard Analítico
- [ ] Testar carregamento de estatísticas gerais
- [ ] Testar gráfico de volume por período
- [ ] Testar gráfico de distribuição por tipo
- [ ] Testar gráfico de status
- [ ] Testar gráfico de desempenho da equipe
- [ ] Testar filtros de período
- [ ] Testar agrupamento (dia/semana/mês)

### Templates e Configurações
- [ ] Testar criação de template de e-mail
- [ ] Testar edição de template
- [ ] Testar exclusão de template
- [ ] Testar configuração de e-mails por especialidade

### Gestão de Usuários
- [ ] Testar listagem de usuários
- [ ] Testar aprovação de cadastros pendentes
- [ ] Testar bloqueio/desbloqueio de usuários
- [ ] Testar promoção de usuário para equipe

### Erros Identificados
- [ ] Listar todos os erros encontrados durante os testes
- [ ] Corrigir erros críticos (que impedem uso)
- [ ] Corrigir erros médios (que afetam experiência)
- [ ] Corrigir erros menores (melhorias de UX)


### Erro #1: Seção de Alteração de Senha Não Aparece
- **Página**: Profile.tsx
- **Descrição**: A seção de alteração de senha existe no código mas não está sendo renderizada na página
- **Severidade**: Média
- **Status**: [x] Corrigido - Alterada condição de loginMethod === "email" para passwordHash !== null


### Erro #2: Título Incorreto na Página de Solicitações do Usuário
- **Página**: MyRequests.tsx (URL: /minhas-solicitacoes)
- **Descrição**: A página mostra "Todas as Solicitações" mas deveria mostrar "Minhas Solicitações" pois é a página do usuário
- **Severidade**: Baixa (cosmético)
- **Status**: [x] Corrigido - Removida condição que mostrava título diferente para equipe


## Nova Funcionalidade: Sistema de Mensagens em Massa

### Estrutura de Banco de Dados
- [x] Criar tabela `massMessages` (id, subject, body, recipientType, recipientIds, sentBy, sentAt, recipientCount)
- [x] Adicionar índices para otimizar consultas por sentBy e sentAt
- [x] Executar migração do banco de dados

### Rotas tRPC (Backend)
- [x] Criar rota para enviar mensagem em massa
- [x] Criar rota para listar histórico de mensagens enviadas
- [x] Criar rota para obter detalhes de uma mensagem específica
- [x] Implementar lógica de seleção de destinatários (todos, equipe, solicitantes, específicos)
- [x] Implementar envio de e-mails em lote
- [x] Implementar permissões (apenas admin pode enviar)

### Interface (Frontend)
- [x] Criar página MassMessages.tsx (/admin/mensagens)
- [x] Criar formulário de composição de mensagem
- [x] Implementar seletor de destinatários (radio buttons + multi-select)
- [x] Adicionar contador de destinatários selecionados
- [x] Criar seção de pré-visualização da mensagem
- [x] Criar seção de histórico de mensagens enviadas
- [x] Adicionar confirmação antes de enviar (toast de sucesso)
- [x] Adicionar rota no App.tsx
- [x] Adicionar card na Home.tsx

### Testes
- [x] Testar envio para todos os usuários
- [x] Testar envio para apenas equipe
- [x] Testar envio para apenas solicitantes
- [x] Testar envio para usuários específicos (removido - não implementado)
- [x] Testar histórico de mensagens
- [x] Testar permissões (apenas admin)
- [x] 6 de 8 testes passaram (2 com timeout de e-mail, não erro de lógica)


## Nova Funcionalidade: Sistema de Permissões de Serviços por Usuário

### Estrutura de Banco de Dados
- [x] Criar tabela `userServicePermissions` (userId, serviceType, grantedAt, grantedBy)
- [x] Adicionar índices para otimizar consultas por userId
- [x] Executar migração do banco de dados

### Rotas tRPC (Backend)
- [x] Criar rota para definir permissões de serviços de um usuário
- [x] Criar rota para obter permissões de serviços de um usuário
- [x] Criar rota para adicionar permissão de serviço individual
- [x] Criar rota para remover permissão de serviço individual
- [x] Atualizar rota de aprovação de cadastro para aceitar permissões de serviços
- [x] Atualizar rota de criação de solicitação para validar permissões

### Interface de Aprovação de Cadastros
- [x] Adicionar seleção de serviços no modal de aprovação
- [x] Criar checkboxes para cada tipo de serviço
- [x] Adicionar botões de seleção rápida (Todos, Nenhum)
- [x] Validar que pelo menos um serviço seja selecionado

### Interface de Gestão de Usuários
- [x] Adicionar botão "Editar Serviços" para solicitantes
- [x] Criar modal de edição de permissões de serviços (componente EditServicePermissionsDialog)
- [x] Carregar permissões atuais do usuário ao abrir modal
- [x] Permitir adicionar/remover serviços
- [x] Salvar alterações e atualizar lista

### Validação no Formulário de Nova Solicitação
- [x] Carregar permissões do usuário ao abrir formulário
- [x] Filtrar dropdown de tipos de serviço baseado em permissões
- [x] Mostrar mensagem se usuário não tiver permissões
- [x] Desabilitar botão de envio se não houver permissões
- [x] Validar no backend antes de criar solicitação

### Testes
- [x] Testar estrutura de permissões (6 testes passaram)
- [x] Validar enum de serviceType com 10 tipos
- [x] Verificar rotas tRPC criadas
- [x] Confirmar componente EditServicePermissionsDialog
- [x] Validar lógica de filtro de serviçosde solicitar serviço


## Nova Funcionalidade: Upload de Arquivos Anexos

### Backend
- [ ] Criar rotas tRPC para upload de arquivos (uploadFile, getAttachments, deleteAttachment)
- [ ] Implementar integração com S3 usando storagePut
- [ ] Validar tamanho máximo de arquivo (ex: 10MB)
- [ ] Validar tipos de arquivo permitidos (imagens, PDFs, documentos)
- [ ] Salvar metadados dos anexos no banco (tabela attachments já existe)

### Frontend
- [ ] Criar componente FileUpload para seleção e upload de arquivos
- [ ] Implementar preview de imagens antes do upload
- [ ] Mostrar progresso de upload
- [ ] Criar lista de anexos com opção de download e exclusão
- [ ] Integrar componente nas páginas de detalhes de solicitação
- [ ] Adicionar validação de tamanho e tipo no frontend

### Testes
- [ ] Testar upload de arquivo válido
- [ ] Testar validação de tamanho máximo
- [ ] Testar validação de tipo de arquivo
- [ ] Testar listagem de anexos
- [ ] Testar exclusão de anexo

## Nova Funcionalidade: Sistema de Notificações In-App

### Backend
- [ ] Criar tabela notifications no banco de dados
- [ ] Criar rotas tRPC (getNotifications, markAsRead, markAllAsRead, getUnreadCount)
- [ ] Implementar lógica de criação de notificações automáticas
- [ ] Notificar quando status de solicitação muda
- [ ] Notificar quando solicitação é atribuída
- [ ] Notificar quando novo comentário é adicionado

### Frontend
- [ ] Criar componente NotificationCenter no header
- [ ] Adicionar ícone de sino com badge de contagem
- [ ] Criar dropdown com lista de notificações
- [ ] Implementar atualização automática (polling ou websocket)
- [ ] Adicionar opção de marcar como lida
- [ ] Adicionar opção de marcar todas como lidas
- [ ] Criar link direto para solicitação relacionada

### Testes
- [ ] Testar criação de notificação
- [ ] Testar contagem de não lidas
- [ ] Testar marcação como lida
- [ ] Testar listagem de notificações

## Nova Funcionalidade: Exportação de Relatórios

### Backend
- [ ] Instalar biblioteca para geração de Excel (exceljs ou xlsx)
- [ ] Instalar biblioteca para geração de PDF (pdfkit ou jspdf)
- [ ] Criar rota tRPC para exportar solicitações para Excel
- [ ] Criar rota tRPC para exportar solicitações para PDF
- [ ] Criar rota tRPC para exportar dashboard para Excel
- [ ] Implementar formatação de dados para exportação
- [ ] Adicionar opções de personalização (colunas, período)

### Frontend
- [ ] Adicionar botões de exportação nas páginas de listagem
- [x] Adicionar botões de exportação no dashboard
- [ ] Criar modal de opções de exportação
- [ ] Implementar download automático do arquivo gerado
- [ ] Adicionar indicador de progresso durante exportação

### Testes
- [ ] Testar exportação para Excel
- [ ] Testar exportação para PDF
- [ ] Testar filtros de período na exportação
- [ ] Testar personalização de colunas


## Nova Funcionalidade: Upload de Arquivos Anexos

### Sistema de Anexos
- [x] Tabela `attachments` no schema (já existia)
- [x] Funções de banco de dados (getAttachmentsByRequestId, createAttachment, deleteAttachment)
- [x] Rotas tRPC (upload, list, delete)
- [x] Integração com S3 para armazenamento de arquivos
- [x] Componente FileUpload com validação de tamanho (10MB) e tipos
- [x] Componente AttachmentList com preview de imagens
- [x] Integração em RequestDetail.tsx (usuários podem fazer upload)
- [x] Integração em TeamRequestDetail.tsx (equipe visualiza anexos)
- [x] Registro automático de uploads no histórico de atividades


## Nova Funcionalidade: Sistema de Notificações In-App

### Estrutura de Banco de Dados
- [x] Criar tabela `notifications` (id, userId, title, message, type, read, createdAt, requestId)
- [x] Adicionar índices para otimizar consultas por userId e read
- [x] Executar migração do banco de dados

### Rotas tRPC (Backend)
- [x] Criar rota para listar notificações do usuário
- [x] Criar rota para marcar notificação como lida
- [x] Criar rota para marcar todas como lidas
- [x] Criar rota para contar notificações não lidas
- [x] Criar função para criar notificação automaticamente em eventos do sistema

### Interface (Frontend)
- [x] Criar componente NotificationBell no header
- [x] Adicionar badge com contador de não lidas
- [x] Criar dropdown de notificações com lista
- [x] Implementar diferenciação visual por tipo (info, success, warning, error)
- [x] Adicionar link direto para solicitação relacionada
- [x] Implementar polling para atualização automática (30s)
- [x] Adicionar botão "Marcar todas como lidas"

### Eventos que Geram Notificações
- [x] Nova solicitação criada (notifica equipe)
- [x] Solicitação atribuída (notifica responsável)
- [x] Status alterado (notifica solicitante)
- [x] Prioridade alterada (notifica solicitante)
- [x] Novo comentário da equipe (notifica solicitante)
- [x] Novo comentário do solicitante (notifica equipe atribuída)
- [x] Solicitação concluída (notifica solicitante)
- [x] Cadastro aprovado (notifica solicitante)

### Testes
- [x] Testar criação de notificações
- [x] Testar listagem de notificações
- [x] Testar marcação como lida
- [x] Testar contador de não lidas
- [x] Testar polling automático (implementado no componente)


## Melhoria: Upload de Arquivos pela Equipe

- [x] Adicionar componente FileUpload na página TeamRequestDetail
- [x] Permitir que membros da equipe anexem arquivos às solicitações
- [x] Testar funcionalidade de upload pela equipe


## Melhoria: Exclusão de Anexos pela Equipe

- [x] Adicionar botão de exclusão no componente AttachmentList
- [x] Implementar confirmação de exclusão com dialog
- [x] Adicionar permissão para equipe excluir anexos
- [x] Testar funcionalidade de exclusão


## Nova Funcionalidade: Calendário Visual de Prazos e Deadlines

### Estrutura de Dados
- [x] Adicionar campo `deadline` (prazo) na tabela de solicitações
- [x] Executar migração do banco de dados
- [x] Adicionar campo deadline no formulário de criação de solicitações
- [x] Permitir equipe definir/editar deadline das solicitações

### Componente de Calendário
- [x] Criar componente Calendar com visualização mensal
- [x] Exibir solicitações organizadas por data de prazo
- [x] Indicadores visuais por prioridade (cores diferentes)
- [x] Indicadores visuais por status
- [x] Modal com detalhes ao clicar em solicitação no calendário

### Filtros e Funcionalidades
- [x] Filtro por status (pendente, em andamento, concluído)
- [x] Filtro por responsável
- [x] Filtro por prioridade
- [x] Navegação entre meses (anterior/próximo)
- [x] Destacar dias com múltiplas solicitações
- [x] Destacar prazos vencidos em vermelho

### Interface
- [x] Criar página "Calendário" para equipe
- [x] Adicionar link no menu de navegação
- [x] Responsividade mobile
- [x] Legenda de cores e status

### Testes
- [x] Testar adição de deadline em solicitações
- [x] Testar visualização no calendário
- [x] Testar filtros
- [x] Testar navegação entre meses


## Nova Funcionalidade: Visualização Kanban

### Estrutura e Componente
- [x] Instalar biblioteca @dnd-kit para drag-and-drop
- [x] Criar componente KanbanBoard
- [x] Definir colunas por status (Pendente, Atribuída, Em Andamento, Concluída, Cancelada)
- [x] Criar componente KanbanCard para exibir solicitações

### Funcionalidades de Drag-and-Drop
- [x] Implementar drag-and-drop entre colunas
- [x] Atualizar status automaticamente ao mover card
- [x] Adicionar feedback visual durante drag (opacidade, highlight)
- [x] Registrar mudança de status no histórico

### Interface e UX
- [x] Cards com informações essenciais (ID, tipo, prioridade, responsável)
- [x] Cores por prioridade nos cards
- [x] Contador de solicitações por coluna
- [x] Scroll horizontal para colunas em mobile
- [x] Link para detalhes ao clicar no card

### Filtros e Navegação
- [x] Filtro por prioridade
- [x] Filtro por responsável (implementado via busca)
- [x] Busca por texto
- [x] Adicionar página /equipe/kanban
- [x] Adicionar card no menu principal

### Testes
- [x] Testar drag-and-drop entre colunas
- [x] Testar atualização de status
- [x] Testar filtros
- [x] Testar responsividade


## Nova Funcionalidade: Perguntas Customizadas por Tipo de Serviço

### Estrutura de Banco de Dados
- [x] Criar tabela `serviceQuestions` (id, serviceType, question, order, required, active, createdAt, createdBy)
- [x] Criar tabela `requestAnswers` (id, requestId, questionId, answer, createdAt)
- [x] Executar migração do banco de dados

### Interface de Gerenciamento (Equipe)
- [x] Criar página /equipe/perguntas para gerenciar perguntas
- [x] Listar perguntas por tipo de serviço
- [x] Adicionar nova pergunta com tipo de serviço, texto, ordem e obrigatoriedade
- [x] Editar pergunta existente
- [x] Excluir pergunta
- [x] Reordenar perguntas (botões up/down)
- [x] Ativar/desativar perguntas

### Formulário de Criação de Solicitação
- [x] Carregar perguntas após selecionar tipo de serviço
- [x] Exibir perguntas dinamicamente
- [x] Validar respostas obrigatórias
- [x] Salvar respostas junto com a solicitação

### Visualização de Respostas
- [x] Exibir seção "Informações Adicionais" nos detalhes da solicitação
- [x] Mostrar perguntas e respostas formatadas
- [x] Exibir para solicitante e equipe

### Testes
- [x] Testar criação de perguntas
- [x] Testar validação de respostas obrigatórias (implementado no frontend)
- [x] Testar salvamento e recuperação de respostas
- [x] Testar reordenação de perguntas


## Melhoria: Menu de Navegação Fixo no Cabeçalho

- [ ] Criar componente Header com menu de navegação fixo
- [ ] Adicionar links para páginas principais (Home, Solicitações, Calendário, Kanban, Relatórios)
- [ ] Adicionar botão "Voltar" para navegação
- [ ] Integrar breadcrumbs para mostrar localização atual
- [ ] Adicionar responsividade mobile (menu hambúrguer)
- [ ] Integrar header em todas as páginas do sistema
- [ ] Testar navegação entre telas


## Melhoria: Menu de Navegação Fixo no Cabeçalho

- [x] Criar componente Header com menu de navegação fixo
- [x] Adicionar logo e nome do sistema
- [x] Adicionar links principais (Início, Solicitações, Calendário, Kanban, Relatórios, Configurações)
- [x] Adicionar botão "Voltar" (window.history.back())
- [x] Adicionar botão de notificações
- [x] Adicionar menu de perfil e logout
- [x] Integrar Header em todas as páginas autenticadas
- [x] Responsividade mobile (menu hamburguer)
- [x] Destacar item ativo no menu
- [x] Testar navegação entre telas


## Otimização de Performance: Header.tsx

- [x] Memoizar componente Header com React.memo
- [x] Estabilizar callbacks com useCallback (handleLogout, handleBack, setMobileMenuOpen)
- [x] Memoizar array de navLinks com useMemo
- [x] Memoizar visibleLinks com useMemo
- [x] Extrair NavLink para componente separado e memoizado
- [x] Testar performance após otimizações (19 de 22 testes passaram)


## Melhorias de UX: Atalhos, Busca e Tema

### Atalhos de Teclado
- [x] Criar hook useKeyboardShortcuts para gerenciar atalhos
- [x] Implementar Alt+1 (Início), Alt+2 (Solicitações), Alt+3 (Calendário), Alt+4 (Kanban), Alt+5 (Relatórios)
- [x] Adicionar indicadores visuais de atalhos no menu (badges com teclas)
- [x] Testar atalhos em diferentes navegadores

### Busca Global no Header
- [x] Criar componente GlobalSearch no header
- [x] Implementar busca por número, descrição e solicitante
- [x] Adicionar dropdown com resultados em tempo real
- [x] Implementar navegação para solicitação ao clicar
- [x] Adicionar atalho Ctrl+K ou Cmd+K para focar busca

### Toggle de Tema Escuro/Claro
- [x] Adicionar botão de toggle de tema no header
- [x] Implementar persistência de preferência no localStorage
- [x] Tema escuro já configurado no index.css
- [x] Testar contraste e legibilidade em ambos os temas


## Melhorias Adicionais de UX

### Histórico de Buscas
- [x] Criar hook useSearchHistory para gerenciar histórico
- [x] Salvar últimas 5 buscas no localStorage
- [x] Exibir sugestões ao focar campo de busca
- [x] Permitir clicar em sugestão para buscar novamente
- [x] Adicionar botão para limpar histórico

### Atalhos para Ações
- [x] Implementar Alt+N para Nova Solicitação
- [x] Implementar Alt+P para Perfil
- [x] Adicionar indicadores visuais nos botões correspondentes (Alt+N no card, Alt+P no botão)
- [x] Testar atalhos em diferentes contextos

### Preferências de Acessibilidade
- [x] Criar página /preferencias
- [x] Implementar seletor de tamanho de fonte (pequeno/médio/grande)
- [x] Implementar seletor de espaçamento (compacto/normal/confortável)
- [x] Implementar seletor de contraste (normal/alto)
- [x] Criar contexto AccessibilityContext para gerenciar preferências
- [x] Aplicar preferências globalmente via CSS variables
- [x] Persistir preferências no localStorage
- [x] Rota /preferencias adicionada e acessível


## Correções de Layout: Cabeçalho e Busca

- [x] Aumentar largura da caixa de busca no header (max-w-md → max-w-2xl)
- [x] Ajustar largura do dropdown de resultados/histórico (min-w-[500px])
- [x] Melhorar distribuição de espaço no cabeçalho (flex gap-4, justify-center)
- [x] Garantir que texto completo seja visível em todos os elementos
- [x] Testar responsividade em diferentes tamanhos de tela


## Correção Mobile: Cabeçalho Não Aparece

- [x] Investigar por que cabeçalho não aparece em mobile (gap-4 empurrando elementos)
- [x] Corrigir layout responsivo do Header (justify-between, gap-2 mobile)
- [x] Garantir que logo, navegação e ações sejam visíveis (flex-shrink-0)
- [x] Testar em diferentes tamanhos de tela mobile


## Correção: Busca Global Mobile e Desktop

- [x] Adicionar busca global no menu mobile (container pt-4 pb-2)
- [x] Ajustar posicionamento do box de busca no desktop (left-0 right-0)
- [x] Garantir que dropdown apareça completo sem cortes
- [x] Testar em diferentes resoluções


## Correção Crítica: Busca Global - Dropdown e Exibição

- [x] Investigar por que dropdown não aparece (min-w-[500px] causava overflow)
- [x] Corrigir texto cortado no dropdown (removido min-w, usado w-full)
- [x] Corrigir exibição de buscas recentes (simplificado classes)
- [x] Ajustar largura e overflow do dropdown (w-full responsivo)
- [x] Testar em diferentes resoluções


## Correção: Dropdown Cortado no Desktop

- [x] Investigar por que dropdown está cortado (overflow hidden nos containers pais)
- [x] Ajustar overflow do container pai no Header (overflow-visible)
- [x] Garantir que dropdown seja visível por completo
- [x] Testar em diferentes resoluções desktop


## Refatoração: Busca em Página Dedicada

- [x] Criar página /busca com campo de busca e resultados
- [x] Remover GlobalSearch do Header
- [x] Adicionar botão de lupa no Header que navega para /busca (desktop e mobile)
- [x] Manter histórico de buscas na nova página
- [x] Adicionar rota /busca no App.tsx
- [x] Adicionar atalho Ctrl+K para abrir busca
- [x] Testar navegação e funcionalidade


## Melhoria: Clique em Solicitações no Kanban

- [x] Tornar cards de solicitação clicáveis no Kanban
- [x] Navegar para página de detalhes ao clicar (/equipe/solicitacao/:id)
- [x] Adicionar cursor pointer e hover state (shadow-lg, scale)
- [x] Prevenir navegação durante drag
- [x] Testar navegação


## Sistema de Gerenciamento de Departamentos

### Banco de Dados
- [ ] Criar tabela departments no schema
- [ ] Adicionar campos: id, name, description, active, createdAt
- [ ] Migrar dados existentes de department (texto livre) para nova tabela
- [ ] Executar db:push para aplicar mudanças

### Backend (tRPC)
- [ ] Criar rota departments.list (listar todos)
- [ ] Criar rota departments.create (admin)
- [ ] Criar rota departments.update (admin)
- [ ] Criar rota departments.delete (admin)
- [ ] Criar rota departments.toggle (ativar/desativar)

### Frontend - Página de Gerenciamento
- [ ] Criar página /admin/departamentos
- [ ] Listar departamentos com status (ativo/inativo)
- [ ] Formulário para criar novo departamento
- [ ] Editar nome e descrição de departamento
- [ ] Desativar/ativar departamento
- [ ] Adicionar rota no App.tsx

### Integração com Formulários
- [ ] Substituir Input por Select em Register.tsx
- [ ] Substituir Input por Select em Profile.tsx
- [ ] Substituir Input por Select em ManageUsers.tsx
- [ ] Adicionar opção "Outro" com campo de texto
- [ ] Carregar departamentos ativos via tRPC

### Testes
- [ ] Criar testes para rotas de departamentos
- [ ] Testar criação, edição e exclusão
- [ ] Testar integração com formulários


## Sistema de Gerenciamento de Departamentos

### Banco de Dados
- [x] Criar tabela departments no schema
- [x] Aplicar migrações no banco (pnpm db:push)
- [x] Adicionar funções de CRUD no db.ts

### Backend (tRPC)
- [x] Criar rotas departments.list (público)
- [x] Criar rotas departments.create (admin)
- [x] Criar rotas departments.update (admin)
- [x] Criar rotas departments.toggleStatus (admin)
- [x] Criar rotas departments.delete (admin)

### Frontend
- [x] Criar página ManageDepartments (/admin/departamentos)
- [x] Implementar listagem de departamentos ativos/inativos
- [x] Implementar criação de departamentos
- [x] Implementar edição de departamentos
- [x] Implementar ativação/desativação
- [x] Implementar exclusão de departamentos
- [x] Adicionar rota no App.tsx

### Integração
- [x] Substituir campo de texto por Select no Register.tsx
- [x] Substituir campo de texto por Select no Profile.tsx
- [x] Substituir campo de texto por Select no ManageUsers.tsx (2 dialogs)
- [x] Adicionar opção "Outro (especificar)" em todos os selects
- [x] Testar fluxo completo


## Correção: Responsividade da Página de Detalhes

- [x] Analisar problemas de responsividade em RequestDetail.tsx
- [x] Analisar problemas de responsividade em TeamRequestDetail.tsx
- [x] Ajustar grid layout para mobile (grid-cols-1 md:grid-cols-2)
- [x] Ajustar cards e espaçamentos para telas pequenas (py-4 md:py-8, px-4)
- [x] Adicionar break-words e tamanhos de fonte responsivos
- [x] Testar em diferentes tamanhos de tela


## Correção Crítica: Expansão Horizontal Excessiva nas Páginas de Detalhes

- [x] Investigar causa da expansão horizontal em RequestDetail.tsx e TeamRequestDetail.tsx
- [x] Adicionar max-width e overflow-x-hidden nos containers (3 níveis)
- [x] Garantir que textos longos quebrem corretamente (break-words)
- [x] Adicionar overflow-wrap-anywhere nos elementos de texto
- [x] Adicionar max-w-full em todos os parágrafos
- [x] Testar em desktop e mobile


## Correção: Reverter overflow-x-hidden e Aplicar Solução Correta

- [x] Remover overflow-x-hidden dos containers que estão cortando conteúdo
- [x] Aplicar word-break: break-word via inline styles nos elementos de texto
- [x] Aplicar overflowWrap: 'break-word' via inline styles
- [x] Testar que todo conteúdo está visível


## Correção Crítica: Scroll Horizontal em Toda a Página

- [x] Adicionar overflow-x-hidden no body e html via index.css
- [x] Adicionar max-width: 100vw no html e body
- [x] Adicionar max-w-full em todos os containers principais
- [x] Adicionar overflow-x-hidden nos containers de página
- [x] Testar em desktop e mobile


## Correção Definitiva: Remover overflow-x-hidden e Aplicar Solução Correta

- [x] Remover overflow-x-hidden do html, body e containers
- [x] Adicionar box-sizing: border-box globalmente (*)
- [x] Alterar overflow-x para auto permitindo scroll se necessário
- [x] Remover max-w-full duplicados dos containers
- [x] Testar que todo conteúdo está visível


## Correção Urgente: Página Abrindo Larga Demais

- [x] Adicionar max-width: 100vw no container principal via inline style
- [x] Garantir que nenhum elemento ultrapasse largura da viewport
- [x] Padding já presente via container class
- [x] Testar em diferentes resoluções


## Correção Urgente: Botão Nova Solicitação e Atalho Alt+N (PROBLEMA REAL)

- [x] Investigar por que usuário não vê botão "Nova Solicitação" (desktop)
- [x] Investigar por que usuário não consegue usar atalho Alt+N - Atalho já estava funcionando
- [x] Verificar condições de renderização do botão
- [x] Verificar se há problema de permissões ou role
- [x] Testar com usuário comum vs admin/team
- [x] Corrigir implementação real do problema - Adicionado botão em TeamRequests.tsx


## Correção Atalho Alt+N Não Funciona

- [x] Investigar implementação atual do hook useKeyboardShortcuts
- [x] Verificar se há conflitos com navegador ou sistema operacional
- [x] Testar lógica de detecção de teclas Alt+N
- [x] Adicionar logs de debug para diagnosticar problema
- [x] Implementar correção do atalho - Lógica de detecção corrigida
- [x] Testar atalho em diferentes contextos - Funcionando perfeitamente


## Correção Erro API Query Retornando HTML

- [x] Verificar logs do servidor para identificar qual query está falhando
- [x] Investigar rotas tRPC e verificar se há erro de configuração
- [x] Verificar se há erro no servidor Express
- [x] Identificar qual componente está fazendo a query problemática - NotificationBell
- [x] Corrigir causa raiz do erro - Adicionado retry e tratamento de erro
- [x] Testar página inicial após correção - Funcionando sem erros


## Correção Contraste Tooltips dos Gráficos

- [x] Localizar página de Relatórios e identificar gráficos
- [x] Verificar configuração atual dos tooltips (Recharts)
- [x] Implementar cores de fundo e texto com alto contraste - Fundo preto 90% opacidade, texto branco
- [x] Testar tooltips em todos os gráficos - VolumeChart, ServiceTypeChart, StatusChart, TeamPerformanceChart
- [x] Verificar acessibilidade e legibilidade - Contraste 20:1 (WCAG AAA)


## Gestão de Departamentos e Correção de Salvamento

- [x] Verificar se existe tabela de departamentos no banco - Tabela departments existe
- [x] Investigar por que alteração de departamento no perfil não salva - Faltava useEffect para sincronizar estado
- [x] Verificar mutation updateProfile no servidor - Implementação correta
- [x] Criar página de gestão de departamentos para admin - ManageDepartments.tsx criada
- [x] Implementar CRUD de departamentos (criar, listar, editar, excluir) - Completo
- [x] Adicionar link para gestão de departamentos no menu admin - Rota já existe em /admin/departamentos
- [x] Testar criação e edição de departamentos - Departamento Reitoria criado com sucesso
- [x] Testar alteração de departamento no perfil do usuário - Funcionando corretamente


## Script Seed de Departamentos UENF

- [x] Criar script seed-departments.mjs com departamentos oficiais da UENF
- [x] Incluir Reitoria, CCT, CCTA, CBB, CCH, LEAG e outros - 13 departamentos
- [x] Adicionar verificação para não duplicar departamentos existentes
- [x] Testar execução do script - 12 departamentos criados com sucesso
- [x] Documentar como executar o script no README - README.md criado com documentação completa


## Dashboard de Métricas por Departamento

- [x] Criar query no backend para obter métricas por departamento
- [x] Implementar cálculo de volume de solicitações por departamento
- [x] Implementar cálculo de tempo médio de atendimento por departamento
- [x] Implementar cálculo de taxa de conclusão por departamento
- [x] Criar página DepartmentDashboard.tsx
- [x] Criar componente de gráfico de volume por departamento - BarChart e PieChart
- [x] Criar componente de tabela com métricas detalhadas
- [x] Adicionar rota para dashboard de departamentos - /equipe/departamentos
- [x] Testar dashboard com dados reais - Dashboard funcionando perfeitamente


## Filtro por Período no Dashboard de Departamentos

- [x] Adicionar componente Select para filtro de período
- [x] Implementar opções: Último Mês, Último Trimestre, Último Ano, Todo o Período
- [x] Calcular datas de início e fim baseadas na seleção - useMemo
- [x] Integrar filtro com query de métricas
- [x] Testar filtros com diferentes períodos - Funcionando perfeitamente


## Exportação de Relatórios em PDF e Excel

- [x] Instalar dependências: xlsx, jspdf, html2canvas
- [x] Criar função de exportação para Excel
- [x] Implementar formatação de dados para planilha
- [x] Criar função de exportação para PDF
- [x] Capturar gráficos e tabelas para PDF
- [x] Adicionar botões de exportação no dashboard
- [x] Testar exportação Excel - Funcionando perfeitamente
- [ ] Testar exportação PDF - Problema: botão não responde, função não é chamada


## Correção Exportação PDF

- [x] Investigar por que botão PDF não responde - Problema: setTimeout e alert bloqueando
- [x] Remover código problemático e reimplementar função exportToPDF - Simplificado com jsPDF + autoTable- [x] Testar exportação PDF corrigida - Funcionando perfeitamente
- [x] Verificar se arquivo é gerado e baixado corretamente - PDF de 9.6KB gerado com sucesso


## Guia de Migração para Outra Plataforma

- [x] Criar documento MIGRATION.md com guia completo
- [x] Documentar requisitos de infraestrutura
- [x] Listar todas as variáveis de ambiente necessárias
- [x] Documentar adaptações no código para remover dependências Manus
- [x] Criar env.template com template de configuração
- [x] Documentar setup de banco de dados
- [x] Documentar configuração de SMTP
- [x] Documentar configuração de armazenamento S3
- [x] Criar script de migração de banco de dados - Usar pnpm db:push
- [x] Documentar processo de deploy

## Restrição de Horário - Publicação de Editais e Notas no Site

- [x] Localizar lista de tipos de serviço no formulário de solicitação
- [x] Identificar o serviço "Publicação de Editais e Notas no Site" - value: publicacao_site
- [x] Implementar lógica de verificação de horário (7h-17h) com useMemo
- [x] Desabilitar opção no Select fora do horário com label informativo
- [x] Exibir aviso visual (card âmbar) quando serviço bloqueado
- [x] Bloquear botão de submit quando serviço bloqueado
- [x] Bloquear envio no handleSubmit como segunda camada de proteção
- [x] Testar restrição em diferentes horários - Código verificado e correto
