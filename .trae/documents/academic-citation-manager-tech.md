## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[React前端应用]
  B --> C[Supabase SDK]
  C --> D[Supabase服务]
  B --> E[OpenAlex API]
  B --> F[Crossref API]
  B --> G[文件解析库]

  subgraph "前端层"
    B
    G
  end

  subgraph "服务层"
    D
    E
    F
  end
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：vite-init
- **后端**：Supabase（认证+数据库+存储）
- **核心依赖**：
  - mammoth@1.6（.docx文件解析）
  - axios@1.6（API调用）
  - react-split-pane@2.0（分屏布局）
  - bibtex-parse-js@0.0.24（BibTeX格式处理）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主工作区，核心编辑和分析功能 |
| /settings | 设置面板，格式配置和导出选项 |

## 4. 核心数据类型定义

### 4.1 引用数据类型
```typescript
interface Citation {
  id: string;
  type: 'in-text' | 'reference';
  rawText: string;
  authors: string[];
  year: number;
  title?: string;
  journal?: string;
  doi?: string;
  matchStatus: 'matched' | 'missing' | 'unused';
  metadata?: LiteratureMetadata;
}

interface LiteratureMetadata {
  title: string;
  authors: string[];
  year: number;
  journal: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi: string;
  url: string;
  abstract?: string;
}
```

### 4.2 解析结果类型
```typescript
interface ParseResult {
  citations: Citation[];
  missingCitations: Citation[];
  unusedReferences: Citation[];
  totalInText: number;
  totalReferences: number;
}
```

## 5. 数据模型设计

### 5.1 实体关系图
```mermaid
erDiagram
  DOCUMENT ||--o{ CITATION : contains
  CITATION ||--o{ METADATA : has

  DOCUMENT {
    uuid id PK
    text content
    timestamp created_at
    timestamp updated_at
  }

  CITATION {
    uuid id PK
    uuid document_id FK
    string type
    string raw_text
    string authors
    integer year
    string match_status
  }

  METADATA {
    uuid id PK
    uuid citation_id FK
    string title
    string journal
    string doi
    string url
    text abstract
  }
```

### 5.2 数据库表定义

**文档表（documents）**
```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_documents_created_at ON documents(created_at DESC);
```

**引用表（citations）**
```sql
CREATE TABLE citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  type VARCHAR(20) CHECK (type IN ('in-text', 'reference')),
  raw_text VARCHAR(500) NOT NULL,
  authors TEXT[],
  year INTEGER,
  match_status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_citations_document_id ON citations(document_id);
CREATE INDEX idx_citations_match_status ON citations(match_status);
```

**元数据表（citation_metadata）**
```sql
CREATE TABLE citation_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citation_id UUID REFERENCES citations(id) ON DELETE CASCADE,
  title VARCHAR(500),
  authors TEXT[],
  journal VARCHAR(200),
  year INTEGER,
  doi VARCHAR(100),
  url VARCHAR(500),
  abstract TEXT,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_metadata_citation_id ON citation_metadata(citation_id);
CREATE INDEX idx_metadata_doi ON citation_metadata(doi);
```

### 5.3 Supabase访问权限
```sql
-- 匿名用户只读权限
GRANT SELECT ON documents TO anon;
GRANT SELECT ON citations TO anon;
GRANT SELECT ON citation_metadata TO anon;

-- 认证用户完全权限
GRANT ALL PRIVILEGES ON documents TO authenticated;
GRANT ALL PRIVILEGES ON citations TO authenticated;
GRANT ALL PRIVILEGES ON citation_metadata TO authenticated;
```

## 6. 关键算法实现

### 6.1 引用识别正则表达式
```typescript
const CITATION_PATTERNS = {
  // 匹配 (Author, Year) 格式
  parenthetical: /\(([A-Za-z\s,]+),\s*(\d{4})\)/g,
  // 匹配 [1] 格式  
  numeric: /\[(\d+)\]/g,
  // 匹配参考文献条目
  reference: /^([A-Za-z\s,]+)\.(\d{4})\.\s*([^\.]+)\.\s*([^,]+),\s*(\d+)(\((\d+)\))?,(\s*\d+–\d+)?/gm
};
```

### 6.2 外部API集成
```typescript
// OpenAlex API查询
async function fetchFromOpenAlex(query: string): Promise<LiteratureMetadata> {
  const response = await axios.get(`https://api.openalex.org/works`, {
    params: { search: query, per_page: 1 }
  });
  return mapOpenAlexToMetadata(response.data.results[0]);
}

// Crossref API查询
async function fetchFromCrossref(doi: string): Promise<LiteratureMetadata> {
  const response = await axios.get(`https://api.crossref.org/works/${doi}`);
  return mapCrossrefToMetadata(response.data.message);
}
```

## 7. 性能优化策略

- **防抖处理**：用户输入时300ms防抖，避免频繁解析
- **虚拟滚动**：大量引用列表使用虚拟滚动优化渲染性能
- **缓存机制**：已查询的文献元数据本地缓存，避免重复API调用
- **分批处理**：大量引用分批异步处理，防止UI阻塞
- **Web Worker**：复杂文本解析使用Web Worker，避免主线程卡顿