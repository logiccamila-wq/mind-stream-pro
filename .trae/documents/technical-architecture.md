## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Express Backend API]
    C --> D[Supabase Service]
    C --> E[Authentication Service]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "Backend Layer"
        C
        E
    end
    
    subgraph "Service Layer (Supabase)"
        D
        F[(PostgreSQL Database)]
        G[Object Storage]
        H[Authentication]
    end
    
    D --> F
    D --> G
    D --> H
```

## 2. Technology Description
- **Frontend**: React@18 + tailwindcss@3 + vite + shadcn/ui
- **Initialization Tool**: vite-init
- **Backend**: Express@4 + Node.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: React Context API + useReducer
- **HTTP Client**: Axios
- **Form Validation**: React Hook Form + Zod

## 3. Route definitions
| Route | Purpose |
|-------|---------|
| / | Landing page com hero section e call-to-action |
| /login | Página de autenticação com formulário de login |
| /register | Página de registro para novos usuários |
| /dashboard | Dashboard principal com estatísticas e visão geral |
| /data | Gerenciamento de dados com operações CRUD |
| /profile | Perfil do usuário com informações pessoais |
| /admin | Painel administrativo para gerenciamento do sistema |
| /forgot-password | Recuperação de senha via email |
| /settings | Configurações gerais do sistema |

## 4. API definitions

### 4.1 Authentication APIs

**Login**
```
POST /api/auth/login
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | Email do usuário |
| password | string | true | Senha do usuário |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| token | string | JWT token para autenticação |
| user | object | Dados do usuário autenticado |
| status | string | Status da autenticação |

**Register**
```
POST /api/auth/register
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | Email do novo usuário |
| password | string | true | Senha do novo usuário |
| name | string | true | Nome completo do usuário |

### 4.2 Data Management APIs

**Get All Records**
```
GET /api/data
```

Query Parameters:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| page | number | Número da página |
| limit | number | Limite de registros por página |
| search | string | Termo de busca |
| sort | string | Campo de ordenação |

**Create Record**
```
POST /api/data
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| title | string | true | Título do registro |
| description | string | false | Descrição do registro |
| category | string | true | Categoria do registro |

**Update Record**
```
PUT /api/data/:id
```

**Delete Record**
```
DELETE /api/data/:id
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client / Frontend] --> B[API Gateway]
    B --> C[Auth Controller]
    B --> D[Data Controller]
    B --> E[User Controller]
    
    C --> F[Auth Service]
    D --> G[Data Service]
    E --> H[User Service]
    
    F --> I[Supabase Auth]
    G --> J[Supabase Database]
    H --> K[Supabase Database]
    
    subgraph "Controllers Layer"
        C
        D
        E
    end
    
    subgraph "Services Layer"
        F
        G
        H
    end
    
    subgraph "Data Layer"
        I
        J
        K
    end
```

## 6. Data model

### 6.1 Data model definition
```mermaid
erDiagram
    USER ||--o{ DATA_RECORD : creates
    USER ||--o{ USER_SESSION : has
    USER ||--o{ USER_ACTIVITY : generates
    
    USER {
        uuid id PK
        string email UK
        string password_hash
        string name
        string role
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    DATA_RECORD {
        uuid id PK
        uuid user_id FK
        string title
        text description
        string category
        json metadata
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }
    
    USER_SESSION {
        uuid id PK
        uuid user_id FK
        string token
        string ip_address
        timestamp expires_at
        timestamp created_at
    }
    
    USER_ACTIVITY {
        uuid id PK
        uuid user_id FK
        string action
        string resource_type
        uuid resource_id
        json metadata
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
-- create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- grant permissions
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
```

**Data Records Table**
```sql
-- create data_records table
CREATE TABLE data_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    metadata JSONB DEFAULT '{}',
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_data_records_user_id ON data_records(user_id);
CREATE INDEX idx_data_records_category ON data_records(category);
CREATE INDEX idx_data_records_created_at ON data_records(created_at DESC);
CREATE INDEX idx_data_records_title ON data_records(title);

-- grant permissions
GRANT SELECT ON data_records TO anon;
GRANT ALL PRIVILEGES ON data_records TO authenticated;
```

**Row Level Security (RLS) Policies**
```sql
-- Enable RLS
ALTER TABLE data_records ENABLE ROW LEVEL SECURITY;

-- Users can only see their own records (or public ones)
CREATE POLICY "Users can view own records" ON data_records
    FOR SELECT USING (
        auth.uid() = user_id OR is_public = true
    );

-- Users can only insert their own records
CREATE POLICY "Users can insert own records" ON data_records
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only update their own records
CREATE POLICY "Users can update own records" ON data_records
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can only delete their own records
CREATE POLICY "Users can delete own records" ON data_records
    FOR DELETE USING (auth.uid() = user_id);

-- Admins can manage all records
CREATE POLICY "Admins can manage all records" ON data_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );
```

## 7. Environment Variables

**Frontend (.env)**
```
VITE_API_URL=http://localhost:3000/api
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Backend (.env)**
```
PORT=3000
NODE_ENV=development
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
JWT_SECRET=your_jwt_secret_key
DATABASE_URL=your_supabase_connection_string
```

## 8. Deployment Configuration

**Supabase Configuration**
- Habilitar Row Level Security (RLS) nas tabelas
- Configurar