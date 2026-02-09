# Sistema de Solicitações - Assessoria de Comunicação UENF

Sistema web para gerenciamento de solicitações de serviços da Assessoria de Comunicação da Universidade Estadual do Norte Fluminense (UENF).

## Funcionalidades Principais

- **Gestão de Solicitações**: Criação, acompanhamento e gerenciamento de solicitações de serviços
- **Sistema de Notificações**: Notificações por e-mail e em tempo real
- **Quadro Kanban**: Visualização e organização de solicitações por status
- **Calendário**: Visualização de prazos e deadlines
- **Relatórios e Estatísticas**: Dashboards com métricas de desempenho
- **Gestão de Departamentos**: Organização de usuários por departamentos da UENF
- **Sistema de Comentários**: Comunicação entre solicitantes e equipe
- **Controle de Acesso**: Três níveis de usuário (Admin, Equipe, Solicitante)

## Tecnologias

- **Frontend**: React 19 + Tailwind CSS 4 + shadcn/ui
- **Backend**: Node.js + Express + tRPC
- **Banco de Dados**: MySQL/TiDB
- **Autenticação**: Manus OAuth
- **Gráficos**: Recharts
- **E-mail**: Nodemailer

## Instalação

```bash
# Instalar dependências
pnpm install

# Configurar banco de dados
pnpm db:push

# Popular departamentos da UENF (opcional)
node scripts/seed-departments.mjs

# Iniciar servidor de desenvolvimento
pnpm dev
```

## Scripts Disponíveis

### Popular Departamentos da UENF

O sistema inclui um script para popular automaticamente o banco de dados com os departamentos oficiais da UENF:

```bash
node scripts/seed-departments.mjs
```

Este script cria os seguintes departamentos:

- **Reitoria** - Gabinete do Reitor
- **CCT** - Centro de Ciência e Tecnologia
- **CCTA** - Centro de Ciências e Tecnologias Agropecuárias
- **CBB** - Centro de Biociências e Biotecnologia
- **CCH** - Centro de Ciências do Homem
- **LEAG** - Laboratório de Engenharia Agrícola
- **LAMAV** - Laboratório de Materiais Avançados
- **LENEP** - Laboratório de Engenharia e Exploração de Petróleo
- **Assessoria de Comunicação** - ASCOM
- **Pró-Reitoria de Graduação** - PROGRAD
- **Pró-Reitoria de Pesquisa** - PROPEP
- **Pró-Reitoria de Extensão** - PROEX
- **Biblioteca** - Sistema de Bibliotecas

O script verifica automaticamente se os departamentos já existem para evitar duplicação.

### Outros Scripts

```bash
# Executar testes
pnpm test

# Gerar migrations do banco de dados
pnpm db:generate

# Aplicar migrations
pnpm db:push

# Abrir Drizzle Studio (visualizador de banco)
pnpm db:studio
```

## Estrutura do Projeto

```
├── client/               # Frontend React
│   ├── src/
│   │   ├── pages/       # Páginas da aplicação
│   │   ├── components/  # Componentes reutilizáveis
│   │   └── lib/         # Configurações e utilitários
├── server/              # Backend tRPC
│   ├── routers.ts       # Rotas da API
│   ├── db.ts            # Funções de banco de dados
│   └── _core/           # Configurações do servidor
├── drizzle/             # Schema e migrations do banco
├── scripts/             # Scripts utilitários
│   └── seed-departments.mjs
└── shared/              # Tipos e constantes compartilhados
```

## Níveis de Acesso

1. **Administrador**: Acesso total ao sistema, gerenciamento de usuários e departamentos
2. **Membro de Equipe**: Gerenciamento de solicitações, atribuição de responsáveis
3. **Solicitante**: Criação e acompanhamento de solicitações próprias

## Tipos de Serviço

- Cobertura Jornalística
- Cobertura Fotográfica
- Cobertura Audiovisual
- Produção de Vídeo
- Produção de Arte Gráfica
- Gerenciamento de Redes Sociais
- Atualização de Site
- Assessoria de Imprensa
- Produção de Material Impresso
- Outros Serviços

## Atalhos de Teclado

- **Alt + 1**: Página Inicial
- **Alt + 2**: Solicitações
- **Alt + 3**: Calendário
- **Alt + 4**: Kanban
- **Alt + 5**: Relatórios
- **Alt + 6**: Configurações
- **Alt + N**: Nova Solicitação
- **Alt + P**: Perfil
- **Ctrl + K**: Buscar solicitações

## Licença

Desenvolvido para a Assessoria de Comunicação da UENF.
