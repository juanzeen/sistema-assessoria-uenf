# Sistema de Solicitações - Assessoria de Comunicação UENF

## Funcionalidades Principais

### Autenticação e Usuários
- [x] Sistema de cadastro e login para usuários internos
- [x] Controle de acesso por perfil (usuário comum e equipe)
- [x] Gestão de perfis de usuário

### Solicitações de Serviços
- [x] Formulário de criação de solicitações com 10 tipos de serviços:
  - [x] 1. Cobertura Jornalística
  - [x] 2. Cobertura Fotográfica
  - [x] 3. Gravação Audiovisual
  - [x] 4. Planejamento estratégico em comunicação e marketing
  - [x] 5. Criação de logotipos e identidade visual
  - [x] 6. Divulgação em redes sociais
  - [x] 7. Produção de vídeos institucionais
  - [x] 8. Publicação de Chamados, editais e notas no site
  - [x] 9. Divulgação de serviços prestados na UENF
  - [x] 10. Divulgação de eventos com apoio institucional
- [x] Campo de observações para cada solicitação
- [x] Registro de data e hora de criação
- [x] Visualização de histórico de solicitações do usuário

### Gestão de Solicitações pela Equipe
- [x] Painel de solicitações pendentes
- [x] Sistema de aceitação de solicitação por membro da equipe
- [x] Atribuição de responsável principal
- [x] Adição de co-responsáveis
- [x] Atualização de status (pendente, em andamento, concluída)
- [x] Registro de ações e comentários da equipe
- [x] Conclusão de solicitações

### Sistema de Notificações por E-mail
- [x] Envio de e-mail ao criar nova solicitação (para equipe especializada + assessoria)
- [x] Envio de e-mail ao aceitar solicitação (para solicitante)
- [x] Envio de e-mail ao adicionar co-responsável (para todos envolvidos)
- [x] Envio de e-mail ao atualizar status (para todos envolvidos)
- [x] Envio de e-mail ao adicionar comentário (para todos envolvidos)
- [x] Envio de e-mail ao concluir solicitação (para solicitante)

### Relatórios e Estatísticas
- [x] Painel de estatísticas gerais
- [x] Relatório por tipo de serviço
- [x] Relatório por solicitante
- [x] Relatório por responsável
- [x] Relatório de tempo médio de atendimento
- [ ] Filtros por período
- [ ] Exportação de dados

### Testes
- [x] Testes de autenticação
- [x] Testes de criação de solicitações
- [x] Testes de atribuição e gestão
- [x] Testes de notificações
- [x] Testes de relatórios

## Nova Funcionalidade: Sistema de Priorização

### Priorização de Solicitações
- [x] Adicionar campo de prioridade no schema do banco de dados
- [x] Atualizar formulário de criação com seleção de prioridade
- [x] Adicionar indicadores visuais de prioridade nas listagens
- [x] Implementar ordenação por prioridade nos painéis
- [ ] Adicionar filtros por nível de urgência
- [ ] Atualizar notificações por e-mail para incluir prioridade
- [ ] Incluir prioridade nos relatórios e estatísticas

## Nova Funcionalidade: Sistema de Anexos

### Anexo de Arquivos nas Solicitações
- [x] Adicionar tabela de attachments no banco de dados
- [x] Criar rotas tRPC para upload de arquivos
- [x] Implementar integração com S3 para armazenamento
- [x] Criar componente de upload de arquivos no frontend
- [x] Adicionar upload de arquivos no formulário de nova solicitação
- [x] Permitir adicionar anexos em solicitações existentes
- [x] Implementar visualização de anexos (imagens inline, documentos para download)
- [x] Adicionar suporte para múltiplos arquivos
- [x] Validar tipos e tamanhos de arquivo
- [ ] Incluir anexos nas notificações por e-mail

## Ajuste: Priorização Exclusiva da Equipe

### Controle de Prioridade pela Equipe
- [x] Remover campo de prioridade do formulário de criação de solicitação
- [x] Definir prioridade padrão "medium" para novas solicitações
- [x] Adicionar controle de prioridade no painel da equipe (TeamRequestDetail)
- [x] Permitir que equipe altere prioridade a qualquer momento
- [x] Atualizar testes para refletir nova lógica de priorização

## Nova Funcionalidade: Templates de E-mail Personalizáveis

### Sistema de Templates
- [x] Criar tabela de templates no banco de dados
- [x] Implementar rotas tRPC para CRUD de templates (criar, listar, editar, excluir)
- [x] Desenvolver página de gerenciamento de templates para equipe
- [x] Adicionar seletor de templates no formulário de comentários
- [x] Implementar variáveis dinâmicas nos templates ({{nome_solicitante}}, {{numero_solicitacao}}, etc)
- [ ] Criar templates padrão iniciais (confirmação, aguardando informações, em produção, concluída)
- [ ] Permitir preview do template antes de enviar
- [x] Testar sistema completo de templates

## Nova Funcionalidade: Sistema de Três Níveis de Usuário

### Níveis de Acesso (com OAuth)
- [x] Ajustar roles no schema: admin, team, user (solicitante)
- [x] Administrador: primeiro usuário (owner) + promovidos manualmente
- [x] Membro de Equipe (team): cadastrados pelo admin
- [x] Solicitante (user): qualquer usuário que fizer login via OAuth

### Painel Administrativo
- [x] Página de gestão de usuários (listar todos os usuários)
- [x] Promover usuário comum para membro de equipe
- [x] Rebaixar membro de equipe para usuário comum
- [x] Visualizar informações de todos os usuários
- [x] Notificação por e-mail ao promover/rebaixar usuários

### Controles de Acesso por Nível
- [x] Administrador: acesso total ao sistema
- [x] Membro de Equipe: acesso a todas funcionalidades exceto gestão de usuários
- [x] Solicitante: apenas criar e acompanhar próprias solicitações
- [x] Middleware de verificação de role em rotas sensíveis (adminProcedure, teamProcedure)
- [x] Solicitantes só veem suas próprias solicitações
- [x] Equipe e admin veem todas as solicitações

### Interface Atualizada
- [x] Atualizar Home para mostrar opções conforme nível de acesso
- [x] Adicionar painel de gestão de usuários para admin
- [x] Ocultar funcionalidades não permitidas por nível
- [x] Atualizar navegação conforme permissões
- [x] Adicionar indicadores visuais de nível de acesso (badges)

### Testes
- [x] Testar controles de acesso por nível
- [x] Testar promoção e rebaixamento de usuários
- [x] Testar isolamento de dados entre solicitantes
- [x] Testar notificações por e-mail

## Nova Funcionalidade: Exclusão e Bloqueio de Usuários pelo Admin

### Gerenciamento Avançado de Usuários
- [x] Adicionar campo "blocked" (booleano) no schema de usuários
- [x] Criar rota tRPC para excluir membro de equipe (apenas admin)
- [x] Criar rota tRPC para bloquear solicitante (apenas admin)
- [x] Criar rota tRPC para desbloquear solicitante (apenas admin)
- [x] Criar rota tRPC para excluir solicitante (apenas admin)
- [x] Implementar botões de exclusão e bloqueio no painel administrativo
- [x] Adicionar diálogos de confirmação para ações destrutivas
- [ ] Implementar verificação de bloqueio no middleware de autenticação
- [x] Enviar notificação por e-mail ao bloquear/excluir usuário
- [x] Adicionar indicador visual de usuários bloqueados
- [x] Testar todas as funcionalidades de exclusão e bloqueio
