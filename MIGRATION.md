# Guia de Migração - Sistema de Solicitações UENF

Este guia fornece instruções completas para migrar o Sistema de Solicitações da Assessoria de Comunicação UENF da plataforma Manus para outra plataforma de hospedagem.

---

## 📋 Índice

1. [Requisitos de Infraestrutura](#requisitos-de-infraestrutura)
2. [Exportação do Código](#exportação-do-código)
3. [Configuração de Variáveis de Ambiente](#configuração-de-variáveis-de-ambiente)
4. [Adaptações Necessárias no Código](#adaptações-necessárias-no-código)
5. [Setup do Banco de Dados](#setup-do-banco-de-dados)
6. [Configuração de Serviços Externos](#configuração-de-serviços-externos)
7. [Deploy e Execução](#deploy-e-execução)
8. [Troubleshooting](#troubleshooting)

---

## 🏗️ Requisitos de Infraestrutura

### Servidor/Plataforma
- **Node.js**: v22.x ou superior
- **Gerenciador de pacotes**: pnpm (recomendado) ou npm
- **Memória RAM**: Mínimo 512MB, recomendado 1GB+
- **Armazenamento**: Mínimo 2GB para aplicação + logs

### Banco de Dados
- **MySQL**: v8.0+ ou **PostgreSQL**: v14+
- **Armazenamento**: Mínimo 1GB, crescimento estimado ~100MB/ano
- **Conexões simultâneas**: Mínimo 10

### Serviços Externos Necessários
- **SMTP** para envio de e-mails (Gmail, SendGrid, AWS SES, etc.)
- **S3-compatible storage** para upload de arquivos (AWS S3, DigitalOcean Spaces, MinIO)
- **OAuth Provider** (opcional, se quiser manter login OAuth)

### Plataformas Recomendadas
- **Railway** - Deploy automático, banco de dados incluído
- **Render** - Free tier disponível, fácil configuração
- **DigitalOcean App Platform** - Escalável, boa documentação
- **AWS Elastic Beanstalk** - Mais complexo, mas muito flexível
- **Vercel** (frontend) + **Railway** (backend) - Arquitetura separada

---

## 📦 Exportação do Código

### Opção 1: Via GitHub (Recomendado)

1. Acesse o Management UI do projeto na Manus
2. Vá em **Settings** → **GitHub**
3. Conecte sua conta GitHub
4. Escolha o nome do repositório
5. Clique em **Export to GitHub**

### Opção 2: Download Direto

1. Acesse o Management UI
2. Clique em **Code** no painel lateral
3. Clique em **Download All Files**
4. Extraia o ZIP em sua máquina local

### Opção 3: Git Clone (se já exportou)

```bash
git clone https://github.com/seu-usuario/sistema-assessoria-uenf.git
cd sistema-assessoria-uenf
```

---

## ⚙️ Configuração de Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```bash
# ======================
# BANCO DE DADOS
# ======================
# MySQL
DATABASE_URL=mysql://usuario:senha@host:3306/nome_banco

# PostgreSQL (alternativa)
# DATABASE_URL=postgresql://usuario:senha@host:5432/nome_banco

# ======================
# AUTENTICAÇÃO
# ======================
# Gere uma string aleatória de 32+ caracteres
# Exemplo: openssl rand -base64 32
JWT_SECRET=sua-chave-secreta-minimo-32-caracteres-aqui

# ======================
# OAUTH (OPCIONAL)
# ======================
# Se quiser manter login com Google/OAuth
OAUTH_SERVER_URL=https://seu-servidor-oauth.com
VITE_OAUTH_PORTAL_URL=https://seu-portal-login.com
VITE_APP_ID=seu-app-id-oauth
OWNER_OPEN_ID=id-do-proprietario
OWNER_NAME=Nome do Proprietário

# ======================
# E-MAIL (SMTP)
# ======================
# Gmail
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email@gmail.com
SMTP_PASSWORD=sua-senha-de-app-google
SMTP_FROM_EMAIL=seu-email@gmail.com
SMTP_FROM_NAME=Assessoria UENF

# SendGrid (alternativa)
# SMTP_HOST=smtp.sendgrid.net
# SMTP_PORT=587
# SMTP_USER=apikey
# SMTP_PASSWORD=sua-api-key-sendgrid

# AWS SES (alternativa)
# SMTP_HOST=email-smtp.us-east-1.amazonaws.com
# SMTP_PORT=587
# SMTP_USER=sua-access-key-id
# SMTP_PASSWORD=sua-secret-access-key

# ======================
# ARMAZENAMENTO S3
# ======================
# AWS S3
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_BUCKET=seu-bucket-name
S3_ACCESS_KEY_ID=sua-access-key
S3_SECRET_ACCESS_KEY=sua-secret-key

# DigitalOcean Spaces (alternativa)
# S3_ENDPOINT=https://nyc3.digitaloceanspaces.com
# S3_REGION=us-east-1
# S3_BUCKET=seu-space-name
# S3_ACCESS_KEY_ID=sua-access-key
# S3_SECRET_ACCESS_KEY=sua-secret-key

# ======================
# APLICAÇÃO
# ======================
NODE_ENV=production
PORT=3000
VITE_APP_TITLE=Sistema de Solicitações - UENF
VITE_APP_LOGO=/logo.png

# ======================
# ANALYTICS (OPCIONAL)
# ======================
# Se quiser adicionar analytics próprio
# VITE_ANALYTICS_WEBSITE_ID=seu-website-id
# VITE_ANALYTICS_ENDPOINT=https://seu-analytics.com

# ======================
# APIs MANUS (REMOVER)
# ======================
# Estas variáveis NÃO funcionarão fora da Manus
# Você precisará remover ou substituir funcionalidades que as usam
# BUILT_IN_FORGE_API_KEY=
# BUILT_IN_FORGE_API_URL=
# VITE_FRONTEND_FORGE_API_KEY=
# VITE_FRONTEND_FORGE_API_URL=
```

### Como Gerar JWT_SECRET

```bash
# Linux/Mac
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Online
# https://generate-secret.vercel.app/32
```

---

## 🔧 Adaptações Necessárias no Código

### 1. Remover Dependências de APIs Manus

As seguintes funcionalidades usam APIs internas da Manus e precisam ser adaptadas ou removidas:

#### A. LLM Integration (`server/_core/llm.ts`)

**Problema**: Usa `BUILT_IN_FORGE_API_KEY` da Manus

**Solução**: Substituir por OpenAI, Anthropic ou remover

```typescript
// ANTES (Manus)
import { invokeLLM } from "./server/_core/llm";

// DEPOIS (OpenAI direto)
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [{ role: "user", content: "Hello" }]
});
```

**Adicionar ao .env**:
```bash
OPENAI_API_KEY=sk-sua-chave-aqui
```

#### B. Voice Transcription (`server/_core/voiceTranscription.ts`)

**Problema**: Usa API de transcrição da Manus

**Solução**: Usar OpenAI Whisper API ou remover

```typescript
// Adicionar ao .env
OPENAI_API_KEY=sk-sua-chave-aqui

// Código de exemplo
import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function transcribeAudio(audioPath: string) {
  const transcription = await openai.audio.transcriptions.create({
    file: fs.createReadStream(audioPath),
    model: "whisper-1",
  });
  return transcription.text;
}
```

#### C. Image Generation (`server/_core/imageGeneration.ts`)

**Problema**: Usa serviço de geração de imagens da Manus

**Solução**: Usar DALL-E, Stability AI ou remover

```typescript
// Adicionar ao .env
OPENAI_API_KEY=sk-sua-chave-aqui

// Código de exemplo
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateImage(prompt: string) {
  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt: prompt,
    n: 1,
    size: "1024x1024",
  });
  return response.data[0].url;
}
```

#### D. Maps Integration (`server/_core/map.ts`)

**Problema**: Usa proxy de Google Maps da Manus

**Solução**: Usar Google Maps API diretamente

```typescript
// Adicionar ao .env
GOOGLE_MAPS_API_KEY=sua-chave-aqui

// Frontend: Adicionar script no index.html
<script src="https://maps.googleapis.com/maps/api/js?key=SUA_CHAVE&libraries=places"></script>

// Backend: Usar @googlemaps/google-maps-services-js
import { Client } from "@googlemaps/google-maps-services-js";

const client = new Client({});
const response = await client.geocode({
  params: {
    address: "1600 Amphitheatre Parkway, Mountain View, CA",
    key: process.env.GOOGLE_MAPS_API_KEY!,
  },
});
```

#### E. Storage (S3) - `server/storage.ts`

**Problema**: Usa credenciais S3 da Manus

**Solução**: Configurar S3 próprio

```typescript
// Instalar AWS SDK
// pnpm add @aws-sdk/client-s3

// server/storage.ts - Atualizar configuração
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.S3_REGION!,
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
});

export async function storagePut(
  key: string,
  data: Buffer | Uint8Array | string,
  contentType?: string
) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
    Body: data,
    ContentType: contentType,
  });

  await s3Client.send(command);

  // URL pública (se bucket for público)
  const url = `${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET}/${key}`;

  return { key, url };
}

export async function storageGet(key: string, expiresIn: number = 3600) {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn });

  return { key, url };
}
```

### 2. Atualizar Arquivo de Variáveis de Ambiente

Edite `server/_core/env.ts` para incluir novas variáveis:

```typescript
// Adicionar ao schema
export const envSchema = z.object({
  // ... variáveis existentes ...
  
  // S3
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default('us-east-1'),
  S3_BUCKET: z.string(),
  S3_ACCESS_KEY_ID: z.string(),
  S3_SECRET_ACCESS_KEY: z.string(),
  
  // OpenAI (se usar)
  OPENAI_API_KEY: z.string().optional(),
  
  // Google Maps (se usar)
  GOOGLE_MAPS_API_KEY: z.string().optional(),
});
```

### 3. Remover Código Não Utilizado (Opcional)

Se não for usar as funcionalidades acima, remova os arquivos:

```bash
rm server/_core/llm.ts
rm server/_core/voiceTranscription.ts
rm server/_core/imageGeneration.ts
rm server/_core/map.ts
```

E remova as importações desses arquivos em outros lugares do código.

---

## 🗄️ Setup do Banco de Dados

### 1. Criar Banco de Dados

#### MySQL
```sql
CREATE DATABASE assessoria_uenf CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'assessoria_user'@'%' IDENTIFIED BY 'senha-segura-aqui';
GRANT ALL PRIVILEGES ON assessoria_uenf.* TO 'assessoria_user'@'%';
FLUSH PRIVILEGES;
```

#### PostgreSQL
```sql
CREATE DATABASE assessoria_uenf;
CREATE USER assessoria_user WITH PASSWORD 'senha-segura-aqui';
GRANT ALL PRIVILEGES ON DATABASE assessoria_uenf TO assessoria_user;
```

### 2. Executar Migrações

```bash
# Instalar dependências
pnpm install

# Gerar migrações do Drizzle
pnpm db:generate

# Aplicar migrações
pnpm db:push
```

### 3. Popular Departamentos (Opcional)

```bash
node scripts/seed-departments.mjs
```

---

## 🔌 Configuração de Serviços Externos

### SMTP - Gmail

1. Ative a verificação em 2 etapas na sua conta Google
2. Gere uma "Senha de app":
   - Acesse: https://myaccount.google.com/apppasswords
   - Selecione "E-mail" e "Outro (nome personalizado)"
   - Copie a senha gerada (16 caracteres)
3. Use no `.env`:
   ```bash
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=seu-email@gmail.com
   SMTP_PASSWORD=senha-de-app-16-caracteres
   ```

### S3 - AWS

1. Crie uma conta AWS
2. Acesse o console S3 e crie um bucket
3. Em IAM, crie um usuário com permissões S3
4. Gere Access Key e Secret Key
5. Configure no `.env`

### S3 - DigitalOcean Spaces

1. Crie uma conta DigitalOcean
2. Crie um Space (equivalente ao bucket S3)
3. Gere API Keys em Settings → API
4. Configure no `.env` com endpoint do Spaces

---

## 🚀 Deploy e Execução

### Desenvolvimento Local

```bash
# Instalar dependências
pnpm install

# Configurar .env
cp .env.example .env
# Edite .env com suas credenciais

# Executar migrações
pnpm db:push

# Iniciar servidor de desenvolvimento
pnpm dev
```

Acesse: http://localhost:3000

### Deploy - Railway

1. Crie conta no Railway (https://railway.app)
2. Conecte seu repositório GitHub
3. Railway detectará automaticamente o projeto Node.js
4. Adicione um serviço MySQL no Railway
5. Configure as variáveis de ambiente no painel
6. Deploy automático acontecerá

### Deploy - Render

1. Crie conta no Render (https://render.com)
2. Crie um novo Web Service
3. Conecte seu repositório GitHub
4. Configure:
   - **Build Command**: `pnpm install && pnpm db:push`
   - **Start Command**: `pnpm start`
5. Adicione PostgreSQL database (gratuito)
6. Configure variáveis de ambiente
7. Deploy

### Deploy - DigitalOcean App Platform

1. Crie conta no DigitalOcean
2. Acesse App Platform
3. Conecte seu repositório GitHub
4. Configure:
   - **Build Command**: `pnpm install`
   - **Run Command**: `pnpm start`
5. Adicione Managed Database (MySQL ou PostgreSQL)
6. Configure variáveis de ambiente
7. Deploy

### Deploy - Vercel (Frontend) + Railway (Backend)

**Backend (Railway)**:
1. Siga instruções de Railway acima
2. Anote a URL do backend

**Frontend (Vercel)**:
1. Separe o código frontend em repositório próprio
2. Configure Vercel para apontar para backend Railway
3. Adicione variáveis de ambiente do frontend

---

## 🐛 Troubleshooting

### Erro: "Cannot connect to database"

**Solução**:
- Verifique `DATABASE_URL` no `.env`
- Confirme que o banco está rodando
- Verifique firewall/security groups
- Teste conexão: `mysql -h host -u user -p`

### Erro: "JWT malformed" ou "Invalid token"

**Solução**:
- Gere novo `JWT_SECRET` com 32+ caracteres
- Limpe cookies do navegador
- Faça logout e login novamente

### E-mails não estão sendo enviados

**Solução**:
- Verifique credenciais SMTP no `.env`
- Para Gmail, use "Senha de app", não senha normal
- Verifique logs do servidor para erros SMTP
- Teste com ferramenta: https://www.smtper.net/

### Uploads de arquivo não funcionam

**Solução**:
- Verifique credenciais S3 no `.env`
- Confirme que bucket existe e tem permissões corretas
- Verifique política de CORS do bucket S3
- Teste credenciais com AWS CLI

### Erro: "Module not found"

**Solução**:
```bash
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### Performance lenta

**Solução**:
- Adicione índices no banco de dados
- Configure cache (Redis)
- Otimize queries lentas
- Aumente recursos do servidor

---

## 📞 Suporte

Para dúvidas sobre o código ou arquitetura do projeto:
- Consulte o README.md do projeto
- Revise a documentação inline no código
- Verifique os testes em `server/*.test.ts`

Para dúvidas sobre plataformas de hospedagem:
- Railway: https://docs.railway.app
- Render: https://render.com/docs
- DigitalOcean: https://docs.digitalocean.com
- AWS: https://docs.aws.amazon.com

---

## ✅ Checklist de Migração

- [ ] Código exportado do Manus
- [ ] Repositório Git configurado
- [ ] Arquivo `.env` criado com todas as variáveis
- [ ] Banco de dados criado e configurado
- [ ] Migrações executadas (`pnpm db:push`)
- [ ] Departamentos populados (script seed)
- [ ] SMTP configurado e testado
- [ ] S3 configurado e testado
- [ ] Dependências de APIs Manus removidas/substituídas
- [ ] Testes locais realizados (`pnpm dev`)
- [ ] Deploy realizado na plataforma escolhida
- [ ] Variáveis de ambiente configuradas na plataforma
- [ ] Aplicação acessível via URL pública
- [ ] Teste de login e criação de solicitação
- [ ] Teste de envio de e-mails
- [ ] Teste de upload de arquivos (se implementado)
- [ ] Monitoramento configurado (logs, uptime)
- [ ] Backup de banco de dados configurado

---

**Boa sorte com a migração! 🚀**
