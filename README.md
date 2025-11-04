# SceneBase API Backend

> Plataforma colaborativa para criação de animações e filmes 2D/3D

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Banco de Dados](#banco-de-dados)
- [Autenticação](#autenticação)
- [Endpoints da API](#endpoints-da-api)
- [Desenvolvimento](#desenvolvimento)
- [Testes](#testes)
- [Deploy](#deploy)
- [Contribuindo](#contribuindo)

## 🎯 Sobre o Projeto

SceneBase é uma API RESTful desenvolvida em NestJS que fornece uma plataforma completa para colaboração na criação de animações e filmes. O sistema permite que diretores criem projetos, organizem cenas e tarefas, enquanto artistas podem contribuir e ganhar pontos através de um sistema de gamificação.

### Funcionalidades Principais

- **Sistema de Autenticação**: JWT com refresh tokens, recuperação de senha
- **Gestão de Usuários**: CRUD completo com controle de roles (ADMIN, DIRECTOR, ARTIST, USER)
- **Gestão de Projetos**: Criação e organização de projetos de animação
- **Gestão de Cenas e Tarefas**: Organização hierárquica de trabalho
- **Sistema de Pontos**: Gamificação baseada em participação e conclusão de tarefas
- **Banners e Notificações**: Sistema de comunicação com usuários
- **Campanhas de Email**: Sistema de marketing e comunicação em massa

## 🛠 Tecnologias

### Core
- **Node.js** (LTS)
- **NestJS** ^10.0.0 - Framework TypeScript
- **TypeScript** ^5.1.3
- **Prisma** ^5.7.1 - ORM para PostgreSQL

### Banco de Dados
- **PostgreSQL** 14+

### Autenticação e Segurança
- **JWT** (@nestjs/jwt) - Tokens de acesso e refresh
- **Passport** - Estratégias de autenticação
- **bcrypt** - Hash de senhas
- **Helmet** - Segurança HTTP
- **@nestjs/throttler** - Rate limiting

### Validação e Transformação
- **class-validator** - Validação de DTOs
- **class-transformer** - Transformação de objetos

### Outras
- **cookie-parser** - Parsing de cookies
- **compression** - Compressão de respostas

## 🏗 Arquitetura

O projeto segue os princípios de **Arquitetura Modular** do NestJS, organizando funcionalidades em módulos independentes:

```
SceneBase API
├── Auth Module (Sistema A - Identidade)
├── Users Module (Sistema A - Identidade)
├── Projects Module (Sistema B - Produção)
├── Scenes Module (Sistema B - Produção)
├── Tasks Module (Sistema B - Produção)
├── Participation Module (Sistema B - Produção)
├── Points Module (Sistema B - Produção)
├── Banners Module (Sistema C - Comunicação)
├── Email Templates Module (Sistema C - Comunicação)
├── Campaigns Module (Sistema C - Comunicação)
└── Notifications Module (Sistema C - Comunicação)
```

### Padrões de Design

- **MVC Pattern**: Separação de Controller, Service e Model
- **DTO Pattern**: Data Transfer Objects para validação
- **Repository Pattern**: Abstração de acesso a dados via Prisma
- **Guard Pattern**: Proteção de rotas com guards
- **Interceptor Pattern**: Transformação de respostas e tratamento de erros

## 📁 Estrutura do Projeto

```
backend/
├── prisma/
│   ├── schema.prisma          # Schema do banco de dados
│   └── migrations/            # Migrações do Prisma
├── src/
│   ├── auth/                  # Módulo de autenticação
│   │   ├── dto/              # DTOs de autenticação
│   │   ├── guards/           # Guards JWT
│   │   ├── strategies/       # Estratégias Passport
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/                # Módulo de usuários
│   ├── projects/             # Módulo de projetos
│   ├── scenes/               # Módulo de cenas
│   ├── tasks/                # Módulo de tarefas
│   ├── participation/        # Módulo de participações
│   ├── points/               # Módulo de pontos
│   ├── banners/              # Módulo de banners
│   ├── email-templates/      # Módulo de templates de email
│   ├── campaigns/            # Módulo de campanhas
│   ├── notifications/        # Módulo de notificações
│   ├── common/               # Recursos compartilhados
│   │   ├── decorators/       # Decorators customizados
│   │   ├── filters/          # Exception filters
│   │   ├── guards/           # Guards compartilhados
│   │   ├── interceptors/     # Interceptors
│   │   └── pipes/            # Pipes customizados
│   ├── prisma/               # Cliente Prisma
│   │   └── prisma.service.ts
│   ├── app.module.ts         # Módulo raiz
│   └── main.ts               # Entry point
├── scripts/
│   └── setup-database.ts     # Script de setup do banco
├── test/                     # Testes E2E
├── .env.example              # Exemplo de variáveis de ambiente
├── .gitignore
├── nest-cli.json             # Configuração do NestJS CLI
├── package.json
├── tsconfig.json             # Configuração TypeScript
└── README.md
```

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18.x ou superior)
- **npm** ou **yarn**
- **PostgreSQL** (versão 14 ou superior)
- **Git**

## 🚀 Instalação

1. **Clone o repositório**
   ```bash
   git clone <repository-url>
   cd SCENEBASE/backend
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Edite o arquivo `.env` com suas configurações (veja [Configuração](#configuração))

4. **Configure o banco de dados**
   O script de setup do banco será executado automaticamente na primeira execução de `npm run start:dev`. 
   
   Ou execute manualmente:
   ```bash
   npm run setup:db
   ```

5. **Gere o cliente Prisma**
   ```bash
   npm run prisma:generate
   ```

6. **Execute as migrações**
   ```bash
   npm run prisma:migrate
   ```

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Database
DATABASE_URL="postgresql://scenebase_user:R123456r@localhost:5432/scenebase?schema=public"
POSTGRES_ADMIN_PASSWORD="postgres"

# JWT
JWT_ACCESS_SECRET="your-access-token-secret-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-token-secret-key-min-32-chars"
JWT_ACCESS_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"

# Application
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN="http://localhost:5173"

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=10

# Email (opcional - para funcionalidades futuras)
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASS=""
```

### Segurança

⚠️ **IMPORTANTE**: 
- Nunca commite o arquivo `.env` no Git
- Use senhas fortes e únicas para `JWT_ACCESS_SECRET` e `JWT_REFRESH_SECRET`
- Em produção, use variáveis de ambiente do sistema ou um gerenciador de secrets

## 📜 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run build` | Compila o projeto TypeScript |
| `npm run format` | Formata o código com Prettier |
| `npm run start` | Inicia o servidor em modo produção |
| `npm run start:dev` | Inicia o servidor em modo desenvolvimento com hot-reload |
| `npm run start:debug` | Inicia o servidor em modo debug |
| `npm run start:prod` | Executa a versão compilada em produção |
| `npm run lint` | Executa o linter e corrige problemas |
| `npm run test` | Executa testes unitários |
| `npm run test:watch` | Executa testes em modo watch |
| `npm run test:cov` | Executa testes com coverage |
| `npm run test:e2e` | Executa testes end-to-end |
| `npm run setup:db` | Executa setup automático do banco de dados |
| `npm run prisma:generate` | Gera o cliente Prisma |
| `npm run prisma:migrate` | Executa migrações do banco |
| `npm run prisma:studio` | Abre o Prisma Studio (interface gráfica) |

## 🗄 Banco de Dados

### Setup Automático

O projeto inclui um script automatizado que:
1. Verifica se o banco de dados existe
2. Cria o banco e usuário se não existirem
3. Executa as migrações do Prisma

Execute com:
```bash
npm run setup:db
```

Ou deixe o script executar automaticamente ao iniciar o servidor em desenvolvimento:
```bash
npm run start:dev
```

### Schema do Banco

O schema do banco é gerenciado pelo Prisma. Veja `prisma/schema.prisma` para a estrutura completa.

Principais entidades:
- **User**: Usuários do sistema
- **Project**: Projetos de animação
- **Scene**: Cenas dentro de projetos
- **Task**: Tarefas dentro de cenas
- **Participation**: Registro de participações
- **Banner**: Banners informativos
- **EmailTemplate**: Templates de email
- **EmailCampaign**: Campanhas de email
- **Notification**: Notificações in-app

### Migrações

Para criar uma nova migração:
```bash
npm run prisma:migrate
```

Para visualizar o banco no Prisma Studio:
```bash
npm run prisma:studio
```

## 🔐 Autenticação

### Fluxo de Autenticação

1. **Registro**: `POST /auth/register`
   - Cria um novo usuário
   - Retorna tokens de acesso e refresh

2. **Login**: `POST /auth/login`
   - Autentica o usuário
   - Retorna tokens de acesso e refresh

3. **Refresh Token**: `POST /auth/refresh`
   - Renova o par de tokens

4. **Logout**: `POST /auth/logout`
   - Invalida o refresh token

5. **Recuperação de Senha**: 
   - `POST /auth/forgot-password` - Solicita reset
   - `POST /auth/reset-password` - Redefine a senha

### Uso de Tokens

Inclua o token de acesso no header:
```
Authorization: Bearer <access-token>
```

### Roles e Permissões

- **ADMIN**: Acesso total ao sistema
- **DIRECTOR**: Pode criar e gerenciar projetos
- **ARTIST**: Pode participar de projetos e tarefas
- **USER**: Acesso básico, visualização de projetos públicos

## 📡 Endpoints da API

### Autenticação
- `POST /auth/register` - Registrar novo usuário
- `POST /auth/login` - Login
- `POST /auth/refresh` - Refresh token
- `POST /auth/logout` - Logout
- `POST /auth/forgot-password` - Solicitar reset de senha
- `POST /auth/reset-password` - Resetar senha
- `GET /auth/me` - Obter usuário atual

### Usuários
- `GET /users/me` - Perfil do usuário logado
- `PATCH /users/me` - Atualizar perfil
- `GET /users` - Listar usuários (Admin)
- `PATCH /users/:id` - Atualizar usuário (Admin)
- `DELETE /users/:id` - Deletar usuário (Admin)

### Projetos
- `GET /projects` - Listar projetos
- `POST /projects` - Criar projeto (Director/Admin)
- `GET /projects/:id` - Detalhes do projeto
- `PATCH /projects/:id` - Atualizar projeto (Director/Admin)
- `DELETE /projects/:id` - Deletar projeto (Admin)

### Cenas
- `GET /projects/:projectId/scenes` - Listar cenas
- `POST /projects/:projectId/scenes` - Criar cena
- `GET /scenes/:id` - Detalhes da cena
- `PATCH /scenes/:id` - Atualizar cena
- `DELETE /scenes/:id` - Deletar cena

### Tarefas
- `GET /scenes/:sceneId/tasks` - Listar tarefas
- `POST /scenes/:sceneId/tasks` - Criar tarefa
- `GET /tasks/:id` - Detalhes da tarefa
- `PATCH /tasks/:id` - Atualizar tarefa
- `POST /tasks/:id/assign` - Atribuir tarefa
- `POST /tasks/:id/submit` - Submeter tarefa
- `POST /tasks/:id/approve` - Aprovar tarefa (Director)
- `POST /tasks/:id/reject` - Rejeitar tarefa (Director)

### Pontos
- `GET /users/me/points` - Pontos do usuário
- `GET /leaderboard` - Ranking global

### Banners
- `GET /banners/active?route=/app/dashboard` - Banners ativos
- `POST /banners` - Criar banner (Admin)
- `PATCH /banners/:id` - Atualizar banner (Admin)
- `DELETE /banners/:id` - Deletar banner (Admin)

Para documentação completa da API, execute o servidor e acesse `/api/docs` (se configurado) ou consulte o código dos controllers.

## 💻 Desenvolvimento

### Estrutura de um Módulo

Cada módulo segue a estrutura:

```
module-name/
├── dto/
│   ├── create-module.dto.ts
│   └── update-module.dto.ts
├── module.controller.ts
├── module.service.ts
└── module.module.ts
```

### Criando um Novo Módulo

1. **Gere o módulo com NestJS CLI**
   ```bash
   nest generate module nome-do-modulo
   nest generate controller nome-do-modulo
   nest generate service nome-do-modulo
   ```

2. **Crie os DTOs** com validações usando `class-validator`

3. **Implemente o serviço** usando Prisma Service

4. **Implemente o controller** usando Guards para proteção

5. **Registre o módulo** no `app.module.ts`

### Boas Práticas

- Use **DTOs** para todas as requisições
- Valide inputs com **class-validator**
- Use **Guards** para proteger rotas
- Trate erros com **Exception Filters**
- Use **Interceptors** para transformar respostas
- Documente código complexo
- Escreva testes para lógica crítica

## 🧪 Testes

### Testes Unitários
```bash
npm run test
```

### Testes E2E
```bash
npm run test:e2e
```

### Coverage
```bash
npm run test:cov
```

## 🚢 Deploy

### Build para Produção

1. **Compile o projeto**
   ```bash
   npm run build
   ```

2. **Configure variáveis de ambiente** no servidor

3. **Execute migrações**
   ```bash
   npm run prisma:migrate deploy
   ```

4. **Inicie o servidor**
   ```bash
   npm run start:prod
   ```

### Recomendações de Produção

- Use um process manager (PM2, systemd)
- Configure SSL/TLS (HTTPS)
- Use variáveis de ambiente seguras
- Configure logs estruturados
- Configure monitoramento e alertas
- Use CDN para assets estáticos
- Configure backup automático do banco

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Padrões de Código

- Siga o estilo de código existente
- Use ESLint e Prettier
- Escreva testes para novas features
- Documente funções complexas
- Mantenha commits descritivos

## 📝 Licença

Este projeto é proprietário e privado.

## 👥 Autores

- **SceneBase Team**

## 📞 Suporte

Para suporte, abra uma issue no repositório ou entre em contato com a equipe.

---

**Desenvolvido com ❤️ usando NestJS**
