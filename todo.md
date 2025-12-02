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
