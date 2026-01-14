# MindStream - Full Stack Application

Aplicação full-stack completa com React, Express, TypeScript e Supabase.

## 🚀 Tecnologias

- **Frontend:** React 18, TypeScript, Tailwind CSS, React Router DOM
- **Backend:** Express.js, TypeScript, JWT Authentication
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel (Frontend + Backend)

## 📋 Funcionalidades

### Autenticação
- ✅ Registro e login de usuários
- ✅ JWT Authentication
- ✅ Controle de sessões
- ✅ Registro de atividades

### Dashboard
- ✅ Estatísticas em tempo real
- ✅ Cards interativos com animações
- ✅ Visualização de dados recentes

### Gerenciamento de Dados
- ✅ CRUD completo de registros
- ✅ Busca, filtragem e paginação
- ✅ Interface responsiva
- ✅ Modal de confirmação

### Perfil do Usuário
- ✅ Gerenciamento de perfil
- ✅ Alteração de senha
- ✅ Histórico de atividades
- ✅ Interface com abas

### Painel Administrativo
- ✅ Gerenciamento de usuários
- ✅ Estatísticas do sistema
- ✅ Logs de atividade
- ✅ Controle de acesso baseado em roles

## 🛠️ Instalação Local

### Pré-requisitos
- Node.js (v18 ou superior)
- npm ou pnpm
- Conta no Supabase

### Passos

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd mind-stream-pro-main
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure o Supabase**
- Crie um projeto no [Supabase](https://supabase.com)
- Copie as credenciais (URL, ANON_KEY, SERVICE_KEY)
- Configure as políticas de segurança conforme o arquivo `supabase/migrations/001_create_tables.sql`

4. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
# Edite o arquivo .env com suas credenciais do Supabase
```

5. **Execute as migrações do banco de dados**
```bash
# Use o arquivo supabase/migrations/001_create_tables.sql no painel do Supabase
```

6. **Inicie o servidor de desenvolvimento**
```bash
npm run dev
```

A aplicação estará disponível em:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## 🚀 Deploy na Vercel

### 1. Configure as variáveis de ambiente no Vercel

Vá para o painel do Vercel e configure as seguintes variáveis de ambiente:

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_KEY=your-service-key-here
JWT_SECRET=your-super-secret-jwt-key-here
NODE_ENV=production
```

### 2. Deploy automático

O projeto está configurado para deploy automático na Vercel. Basta conectar seu repositório GitHub.

### 3. Configuração manual

Se preferir configurar manualmente, use o arquivo `vercel.json` incluído no projeto.

## 📁 Estrutura do Projeto

```
mind-stream-pro-main/
├── api/                    # Backend Express
│   ├── routes/            # Rotas da API
│   ├── middleware/        # Middlewares
│   └── server.ts          # Servidor principal
├── src/                   # Frontend React
│   ├── components/        # Componentes React
│   ├── pages/            # Páginas da aplicação
│   ├── contexts/         # Contextos React
│   └── hooks/            # Hooks customizados
├── supabase/             # Configuração Supabase
│   └── migrations/       # Migrações SQL
└── public/               # Arquivos estáticos
```

## 🔐 Segurança

- JWT para autenticação
- Rate limiting para prevenir ataques
- Helmet para headers de segurança
- CORS configurado
- Row Level Security (RLS) no Supabase
- Hash de senhas com bcrypt

## 🎨 Design

- Interface moderna e responsiva
- Animações suaves
- Tema com gradientes
- Componentes premium com Tailwind CSS
- Dark mode ready (fácil de implementar)

## 📱 Responsividade

- Mobile-first design
- Breakpoints: sm, md, lg, xl
- Menu hamburger para mobile
- Cards adaptativos
- Tabelas responsivas

## 🔧 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registro de usuário
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Dados
- `GET /api/data` - Listar registros
- `POST /api/data` - Criar registro
- `PUT /api/data/:id` - Atualizar registro
- `DELETE /api/data/:id` - Deletar registro

### Usuário
- `GET /api/users/profile` - Perfil do usuário
- `PUT /api/users/profile` - Atualizar perfil
- `PUT /api/users/password` - Alterar senha

### Admin
- `GET /api/admin/users` - Listar usuários (admin)
- `PUT /api/admin/users/:id` - Atualizar usuário (admin)
- `DELETE /api/admin/users/:id` - Deletar usuário (admin)
- `GET /api/admin/stats` - Estatísticas do sistema
- `GET /api/admin/activity-logs` - Logs de atividade

## 📝 Comandos Úteis

```bash
# Desenvolvimento
npm run dev          # Inicia frontend e backend
npm run client:dev   # Apenas frontend
npm run server:dev   # Apenas backend

# Build
npm run build        # Build do frontend
npm run check        # Verificação TypeScript

# Produção
npm start           # Inicia servidor de produção
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👥 Autor

**MindStream Team**

- LinkedIn: [Seu LinkedIn]
- GitHub: [Seu GitHub]

---

⭐ Se este projeto foi útil para você, considere dar uma estrela no GitHub!