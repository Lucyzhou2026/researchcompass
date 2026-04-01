## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Supabase客户端SDK]
    C --> D[Supabase服务]
    B --> E[LLM API服务]
    
    subgraph "前端层"
        B
    end
    
    subgraph "服务层"
        D
        E
    end
    
    D --> F[(PostgreSQL数据库)]
    D --> G[对象存储]
    D --> H[身份验证服务]
```

## 2. 技术栈描述

- **前端**：React@18 + TypeScript@5 + TailwindCSS@3 + Vite
- **初始化工具**：vite-init
- **后端**：Supabase（BaaS平台，无需自建后端）
- **AI服务**：OpenAI GPT-4 API（用于研究想法生成和方法推荐）
- **数据分析**：Chart.js@4（可视化）、simple-statistics@7（统计分析）
- **状态管理**：React Context + useReducer
- **路由**：React Router@6

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，产品简介和功能导航 |
| /planning | 研究规划页，想法输入和方向生成 |
| /design | 研究设计页，范式选择和方法推荐 |
| /analysis | 数据分析页，数据上传和分析引导 |
| /learning | 学习中心页，方法库和案例库 |
| /projects | 项目管理页，项目列表和进度追踪 |
| /auth/login | 登录页面 |
| /auth/register | 注册页面 |
| /auth/forgot-password | 密码重置页面 |

## 4. API定义

### 4.1 研究规划API

```
POST /api/research/generate-directions
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| idea | string | true | 用户输入的研究想法 |
| field | string | false | 研究领域（如教育、心理等） |
| level | string | true | 用户水平（本科/硕士/博士） |

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| directions | array | 生成的研究方向列表 |
| questions | array | 每个方向对应的研究问题 |

示例：
```json
{
  "idea": "我想研究大学生的学习方法",
  "field": "教育学",
  "level": "本科"
}
```

### 4.2 方法推荐API

```
POST /api/research/recommend-methods
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| paradigm | string | true | 研究范式（quantitative/qualitative/mixed） |
| question | string | true | 研究问题 |
| data_type | string | false | 预期数据类型 |

响应参数：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| methods | array | 推荐的研究方法列表 |
| descriptions | object | 每种方法的详细说明 |

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ PROJECT : creates
    PROJECT ||--o{ ANALYSIS : contains
    PROJECT ||--o{ DATA_FILE : has
    ANALYSIS ||--o{ RESULT : produces
    
    USER {
        uuid id PK
        string email
        string name
        string institution
        string level
        timestamp created_at
    }
    
    PROJECT {
        uuid id PK
        uuid user_id FK
        string title
        text idea
        text refined_question
        string paradigm
        json methods
        string status
        timestamp created_at
        timestamp updated_at
    }
    
    DATA_FILE {
        uuid id PK
        uuid project_id FK
        string filename
        string file_type
        integer file_size
        string storage_path
        json metadata
        timestamp uploaded_at
    }
    
    ANALYSIS {
        uuid id PK
        uuid project_id FK
        string analysis_type
        json parameters
        json results
        text interpretation
        timestamp created_at
    }
    
    RESULT {
        uuid id PK
        uuid analysis_id FK
        string result_type
        json data
        string chart_type
        string storage_path
        timestamp created_at
    }
```

### 5.2 数据定义语言

用户表（users）
```sql
-- 创建表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    institution VARCHAR(200),
    level VARCHAR(20) CHECK (level IN ('本科', '硕士', '博士', '教师')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_level ON users(level);
```

项目表（projects）
```sql
-- 创建表
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    idea TEXT NOT NULL,
    refined_question TEXT,
    paradigm VARCHAR(20) CHECK (paradigm IN ('quantitative', 'qualitative', 'mixed')),
    methods JSONB,
    status VARCHAR(20) DEFAULT 'planning' CHECK (status IN ('planning', 'designing', 'analyzing', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
```

数据文件表（data_files）
```sql
-- 创建表
CREATE TABLE data_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size INTEGER NOT NULL,
    storage_path TEXT NOT NULL,
    metadata JSONB,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_data_files_project_id ON data_files(project_id);
```

分析记录表（analyses）
```sql
-- 创建表
CREATE TABLE analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) NOT NULL,
    parameters JSONB,
    results JSONB,
    interpretation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_analyses_project_id ON analyses(project_id);
CREATE INDEX idx_analyses_type ON analyses(analysis_type);
```

### 5.3 权限设置

```sql
-- 匿名用户权限（仅读取公开资源）
GRANT SELECT ON methods TO anon;
GRANT SELECT ON cases TO anon;

-- 认证用户权限（完整访问）
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON projects TO authenticated;
GRANT ALL PRIVILEGES ON data_files TO authenticated;
GRANT ALL PRIVILEGES ON analyses TO authenticated;
GRANT ALL PRIVILEGES ON results TO authenticated;
```

## 6. 性能优化建议

- 使用React.lazy和Suspense实现代码分割
- 对大型数据文件采用分片上传
- 分析结果使用缓存策略，避免重复计算
- 图片和图表使用CDN加速
- 数据库查询添加适当索引，优化查询性能