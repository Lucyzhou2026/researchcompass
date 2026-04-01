export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  type: 'system' | 'custom';
}

export interface AnalysisHistory {
  id: string;
  projectId: string;
  analysisName: string;
  method: string;
  methodTitle: string;
  variables: {
    ivs: string[];
    dv: string;
  };
  resultSummary: string;
  resultStats: Record<string, any>;
  effectSize: {
    value: string;
    level: string;
  };
  timestamp: number;
  resultDetails: any;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  abstract?: string;
  researchQuestions?: string[];
  refinedQuestion?: string; // Legacy/Planning
  idea?: string; // Legacy/Planning
  createdAt: number;
  updatedAt: number;
  status: 'planning' | 'designing' | 'data_collection' | 'analyzing' | 'writing' | 'completed';
  paradigm?: 'quantitative' | 'qualitative' | 'mixed' | string;
  analysisHistory: AnalysisHistory[];
  todos?: TodoItem[];
  progress?: number;
}

class ProjectService {
  private STORAGE_KEY = 'research_projects';
  private CURRENT_PROJECT_KEY = 'current_project';

  // 获取所有项目
  getAllProjects(): Project[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load projects:', error);
      return [];
    }
  }

  // 获取单个项目
  getProjectById(id: string): Project | undefined {
    return this.getAllProjects().find(p => p.id === id);
  }

  // 获取当前项目
  getCurrentProject(): Project | null {
    try {
      const stored = localStorage.getItem(this.CURRENT_PROJECT_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to load current project:', error);
      return null;
    }
  }

  // 设置当前项目
  setCurrentProject(project: Project): void {
    try {
      localStorage.setItem(this.CURRENT_PROJECT_KEY, JSON.stringify(project));
    } catch (error) {
      console.error('Failed to save current project:', error);
    }
  }

  // 创建新项目
  createProject(data: Partial<Project>): Project {
    const newProject: Project = {
      id: Date.now().toString(),
      name: data.name || '未命名项目',
      description: data.description || '',
      abstract: data.abstract || '',
      researchQuestions: data.researchQuestions || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: data.status || 'planning',
      paradigm: data.paradigm,
      analysisHistory: [],
      todos: data.todos || this.generateTodos(data.paradigm as any, data.status as any),
      progress: 0
    };

    const projects = this.getAllProjects();
    projects.push(newProject);
    this.saveProjects(projects);
    this.setCurrentProject(newProject);
    
    return newProject;
  }

  // 更新项目信息
  updateProject(projectId: string, updates: Partial<Project>): Project {
    const projects = this.getAllProjects();
    const index = projects.findIndex(p => p.id === projectId);
    
    if (index === -1) throw new Error('Project not found');

    projects[index] = { ...projects[index], ...updates, updatedAt: Date.now() };
    
    // 如果更新了状态或范式，且没有todos，尝试生成todos
    if ((updates.status || updates.paradigm) && (!projects[index].todos || projects[index].todos!.length === 0)) {
       projects[index].todos = this.generateTodos(projects[index].paradigm, projects[index].status);
    }

    // 更新进度
    if (projects[index].todos && projects[index].todos!.length > 0) {
        const completed = projects[index].todos!.filter(t => t.completed).length;
        projects[index].progress = Math.round((completed / projects[index].todos!.length) * 100);
    }

    this.saveProjects(projects);
    
    const current = this.getCurrentProject();
    if (current && current.id === projectId) {
        this.setCurrentProject(projects[index]);
    }
    
    return projects[index];
  }

  // 生成待办清单
  generateTodos(paradigm: string | undefined, status: string | undefined): TodoItem[] {
    const todos: TodoItem[] = [];
    const createTodo = (text: string) => ({
        id: Math.random().toString(36).substr(2, 9),
        text,
        completed: false,
        type: 'system' as const
    });

    if (!paradigm) return [];

    // 通用任务
    if (status === 'planning') {
        todos.push(createTodo('确定研究兴趣与大致方向'));
        todos.push(createTodo('进行初步文献调研'));
        todos.push(createTodo('明确研究问题'));
    }

    if (paradigm === 'quantitative') {
        if (status === 'planning' || status === 'designing') {
            todos.push(createTodo('提出研究假设'));
            todos.push(createTodo('定义变量及其操作化定义'));
            todos.push(createTodo('选择合适的测量工具/量表'));
        }
        if (status === 'data_collection') {
            todos.push(createTodo('申请伦理审查 (IRB)'));
            todos.push(createTodo('进行预调查 (Pilot Study)'));
            todos.push(createTodo('正式发放问卷/收集数据'));
            todos.push(createTodo('数据录入与清洗'));
        }
        if (status === 'analyzing') {
            todos.push(createTodo('进行描述性统计分析'));
            todos.push(createTodo('进行信效度检验'));
            todos.push(createTodo('进行假设检验 (相关/回归/差异检验)'));
        }
    } else if (paradigm === 'qualitative') {
        if (status === 'planning' || status === 'designing') {
             todos.push(createTodo('确定理论视角/方法论 (如扎根理论、现象学)'));
             todos.push(createTodo('设计访谈提纲或观察记录表'));
             todos.push(createTodo('确定抽样策略与样本标准'));
        }
        if (status === 'data_collection') {
            todos.push(createTodo('联系受访者并签署知情同意书'));
            todos.push(createTodo('进行深度访谈/焦点小组/观察'));
            todos.push(createTodo('撰写田野笔记或访谈备忘录'));
            todos.push(createTodo('访谈录音转录逐字稿'));
        }
        if (status === 'analyzing') {
            todos.push(createTodo('熟悉数据，反复阅读资料'));
            todos.push(createTodo('进行开放式编码 (Open Coding)'));
            todos.push(createTodo('形成主轴编码与核心范畴'));
            todos.push(createTodo('构建理论模型或叙事框架'));
        }
    }

    if (status === 'writing') {
        todos.push(createTodo('撰写引言与文献综述'));
        todos.push(createTodo('撰写方法部分'));
        todos.push(createTodo('撰写结果与发现'));
        todos.push(createTodo('撰写讨论与结论'));
        todos.push(createTodo('参考文献格式校对'));
    }

    return todos;
  }

  // 保存分析结果到项目
  saveAnalysisToProject(
    projectId: string, 
    analysisData: {
      analysisName: string;
      method: string;
      methodTitle: string;
      variables: { ivs: string[]; dv: string };
      resultSummary: string;
      resultStats: Record<string, any>;
      effectSize: { value: string; level: string };
      resultDetails: any;
    }
  ): AnalysisHistory {
    const projects = this.getAllProjects();
    const projectIndex = projects.findIndex(p => p.id === projectId);
    
    if (projectIndex === -1) {
      throw new Error('Project not found');
    }

    const analysisHistory: AnalysisHistory = {
      id: Date.now().toString(),
      projectId,
      ...analysisData,
      timestamp: Date.now()
    };

    // 添加到项目历史
    projects[projectIndex].analysisHistory.push(analysisHistory);
    projects[projectIndex].updatedAt = Date.now();
    // 自动更新状态为分析中
    if (projects[projectIndex].status !== 'analyzing' && projects[projectIndex].status !== 'completed') {
        projects[projectIndex].status = 'analyzing';
    }
    
    // 自动勾选相关Todo
    if (projects[projectIndex].todos) {
        projects[projectIndex].todos = projects[projectIndex].todos!.map(t => {
            if (t.text.includes('分析') || t.text.includes('统计') || t.text.includes('检验')) {
                return { ...t, completed: true };
            }
            return t;
        });
        // 更新进度
        const completed = projects[projectIndex].todos!.filter(t => t.completed).length;
        projects[projectIndex].progress = Math.round((completed / projects[projectIndex].todos!.length) * 100);
    }

    this.saveProjects(projects);
    
    // 如果这是当前项目，更新当前项目
    const currentProject = this.getCurrentProject();
    if (currentProject && currentProject.id === projectId) {
      this.setCurrentProject(projects[projectIndex]);
    }

    return analysisHistory;
  }


  // 获取项目的分析历史
  getProjectAnalysisHistory(projectId: string): AnalysisHistory[] {
    const project = this.getAllProjects().find(p => p.id === projectId);
    return project?.analysisHistory || [];
  }

  // 删除分析记录
  deleteAnalysisFromProject(projectId: string, analysisId: string): void {
    const projects = this.getAllProjects();
    const projectIndex = projects.findIndex(p => p.id === projectId);
    
    if (projectIndex !== -1) {
      projects[projectIndex].analysisHistory = projects[projectIndex].analysisHistory
        .filter(analysis => analysis.id !== analysisId);
      projects[projectIndex].updatedAt = Date.now();
      this.saveProjects(projects);
      
      // 更新当前项目
      const currentProject = this.getCurrentProject();
      if (currentProject && currentProject.id === projectId) {
        this.setCurrentProject(projects[projectIndex]);
      }
    }
  }

  // 更新项目状态
  updateProjectStatus(projectId: string, status: Project['status']): void {
    const projects = this.getAllProjects();
    const projectIndex = projects.findIndex(p => p.id === projectId);
    
    if (projectIndex !== -1) {
      projects[projectIndex].status = status;
      projects[projectIndex].updatedAt = Date.now();
      this.saveProjects(projects);
      
      // 更新当前项目
      const currentProject = this.getCurrentProject();
      if (currentProject && currentProject.id === projectId) {
        this.setCurrentProject(projects[projectIndex]);
      }
    }
  }

  // 私有方法：保存项目到本地存储
  private saveProjects(projects: Project[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
      console.error('Failed to save projects:', error);
      throw new Error('保存项目失败，可能是存储空间不足');
    }
  }

  // 删除项目
  deleteProject(projectId: string): void {
    const projects = this.getAllProjects();
    const filteredProjects = projects.filter(p => p.id !== projectId);
    this.saveProjects(filteredProjects);
    
    // 如果删除的是当前项目，清空当前项目
    const currentProject = this.getCurrentProject();
    if (currentProject && currentProject.id === projectId) {
      localStorage.removeItem(this.CURRENT_PROJECT_KEY);
    }
  }
}

export const projectService = new ProjectService();
export default projectService;