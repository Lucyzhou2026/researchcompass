## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[React前端应用]
  B --> C[浏览器本地存储]
  B --> D[引用格式引擎]
  
  subgraph "前端层"
    B
    D
  end
  
  subgraph "数据存储层"
    C
  end
```

## 2. 技术描述

* **前端框架**: React\@18 + TypeScript + Vite

* **初始化工具**: vite-init

* **样式方案**: TailwindCSS\@3 + 自定义组件库

* **状态管理**: React Context + useReducer

* **本地存储**: 浏览器localStorage + IndexedDB

* **引用格式**: 自定义格式化引擎

* **后端服务**: 无（纯前端应用）

## 3. 路由定义

| 路由        | 用途          |
| --------- | ----------- |
| /         | 主页面，文献列表展示  |
| /edit/:id | 编辑页面，修改指定文献 |
| /edit/new | 新建文献页面      |
| /settings | 设置页面，应用配置   |

## 4. 数据模型

### 4.1 文献数据模型

```typescript
interface LiteratureItem {
  id: string;              // 唯一标识符
  title: string;           // 文献标题
  authors: string[];       // 作者列表
  year: number;            // 出版年份
  type: LiteratureType;    // 文献类型
  journal?: string;        // 期刊名称
  volume?: string;          // 卷号
  issue?: string;           // 期号
  pages?: string;           // 页码
  doi?: string;             // DOI标识
  isbn?: string;            // ISBN号
  publisher?: string;       // 出版社
  abstract?: string;        // 摘要
  tags: string[];           // 自定义标签
  notes?: string;           // 个人笔记
  createdAt: Date;          // 创建时间
  updatedAt: Date;          // 更新时间
}

enum LiteratureType {
  JOURNAL = 'journal',
  CONFERENCE = 'conference',
  BOOK = 'book',
  THESIS = 'thesis',
  REPORT = 'report',
  WEB = 'web'
}
```

### 4.2 应用配置模型

```typescript
interface AppSettings {
  defaultCitationStyle: CitationStyle;  // 默认引用格式
  itemsPerPage: number;                 // 每页显示数量
  enableAutoSave: boolean;              // 自动保存开关
  theme: 'light' | 'dark';              // 主题设置
}

enum CitationStyle {
  APA = 'apa',
  MLA = 'mla',
  BIBTEX = 'bibtex'
}
```

## 5. 核心组件架构

### 5.1 组件层次结构

```mermaid
graph TD
  A[App] --> B[Router]
  B --> C[HomePage]
  B --> D[EditPage]
  B --> E[SettingsPage]
  
  C --> F[SearchBar]
  C --> G[FilterPanel]
  C --> H[LiteratureList]
  C --> I[AddButton]
  
  H --> J[LiteratureCard]
  J --> K[ActionMenu]
  
  D --> L[LiteratureForm]
  D --> M[CitationPreview]
  L --> N[AuthorInput]
  L --> O[TagInput]
  
  E --> P[SettingsForm]
  E --> Q[DataManager]
```

### 5.2 状态管理结构

```typescript
interface AppState {
  literatures: LiteratureItem[];    // 文献数据
  filteredItems: LiteratureItem[];  // 筛选后的文献
  searchQuery: string;               // 搜索关键词
  activeFilters: FilterOptions;      // 活跃筛选条件
  settings: AppSettings;              // 应用设置
  loading: boolean;                   // 加载状态
  error: string | null;               // 错误信息
}

interface FilterOptions {
  types: LiteratureType[];           // 文献类型筛选
  yearRange: [number, number];        // 年份范围
  tags: string[];                     // 标签筛选
}
```

## 6. 本地存储策略

### 6.1 存储结构

```javascript
// localStorage键值结构
{
  "literature_manager_data": {
    "literatures": [...],      // 文献数据数组
    "settings": {...},        // 应用设置
    "lastSync": "timestamp"   // 最后同步时间
  }
}
```

### 6.2 数据操作API

```typescript
class LocalStorageService {
  // 获取所有文献
  static getLiteratures(): LiteratureItem[]
  
  // 保存文献
  static saveLiterature(item: LiteratureItem): void
  
  // 删除文献
  static deleteLiterature(id: string): void
  
  // 批量导入
  static importLiteratures(items: LiteratureItem[]): void
  
  // 导出数据
  static exportData(): string
  
  // 清空数据
  static clearAll(): void
  
  // 获取设置
  static getSettings(): AppSettings
  
  // 保存设置
  static saveSettings(settings: AppSettings): void
}
```

## 7. 引用格式引擎

### 7.1 格式化器接口

```typescript
interface CitationFormatter {
  format(item: LiteratureItem): string;
  validate(item: LiteratureItem): boolean;
}

class APAFormatter implements CitationFormatter {
  format(item: LiteratureItem): string {
    // APA格式实现
  }
}

class MLAFormatter implements CitationFormatter {
  format(item: LiteratureItem): string {
    // MLA格式实现
  }
}

class BibTeXFormatter implements CitationFormatter {
  format(item: LiteratureItem): string {
    // BibTeX格式实现
  }
}
```

### 7.2 格式化器工厂

```typescript
class CitationFormatterFactory {
  static create(style: CitationStyle): CitationFormatter {
    switch (style) {
      case CitationStyle.APA:
        return new APAFormatter();
      case CitationStyle.MLA:
        return new MLAFormatter();
      case CitationStyle.BIBTEX:
        return new BibTeXFormatter();
      default:
        throw new Error(`Unsupported citation style: ${style}`);
    }
  }
}
```

## 8. 搜索和筛选算法

### 8.1 搜索实现

```typescript
class SearchEngine {
  static search(items: LiteratureItem[], query: string): LiteratureItem[] {
    const lowercaseQuery = query.toLowerCase();
    return items.filter(item => 
      item.title.toLowerCase().includes(lowercaseQuery) ||
      item.authors.some(author => author.toLowerCase().includes(lowercaseQuery)) ||
      item.abstract?.toLowerCase().includes(lowercaseQuery) ||
      item.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }
}
```

### 8.2 筛选实现

```typescript
class FilterEngine {
  static filter(items: LiteratureItem[], filters: FilterOptions): LiteratureItem[] {
    return items.filter(item => {
      // 类型筛选
      if (filters.types.length > 0 && !filters.types.includes(item.type)) {
        return false;
      }
      
      // 年份筛选
      if (item.year < filters.yearRange[0] || item.year > filters.yearRange[1]) {
        return false;
      }
      
      // 标签筛选
      if (filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => item.tags.includes(tag));
        if (!hasMatchingTag) return false;
      }
      
      return true;
    });
  }
}
```

## 9. 性能优化策略

### 9.1 虚拟滚动

对于大量文献数据，使用虚拟滚动技术只渲染可视区域内的文献卡片。

### 9.2 防抖处理

搜索输入使用防抖技术，减少不必要的筛选计算。

### 9.3 数据缓存

频繁访问的数据在内存中缓存，避免重复的localStorage读取。

### 9.4 懒加载

引用格式预览采用懒加载，只在用户需要时生成格式化文本
