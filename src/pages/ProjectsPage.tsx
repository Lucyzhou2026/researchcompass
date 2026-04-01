import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Calendar, FileText, BarChart2, TrendingUp, Clock, Lightbulb, BookOpen, X, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { projectService, Project, AnalysisHistory } from '@/services/projectService';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';

export const ProjectsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<{[key: string]: AnalysisHistory[]}>({});
  const [showSelectionModal, setShowSelectionModal] = useState(false);
  const [showQuickEntryModal, setShowQuickEntryModal] = useState(false);
  const [newProjectData, setNewProjectData] = useState({
      name: '',
      paradigm: 'quantitative',
      questions: '',
      abstract: '',
      status: 'planning'
  });

  useEffect(() => {
    // 从项目服务加载所有项目
    const loadProjects = () => {
      const allProjects = projectService.getAllProjects();
      setProjects(allProjects);
      
      // 加载每个项目的分析历史
      const history: {[key: string]: AnalysisHistory[]} = {};
      allProjects.forEach(project => {
        history[project.id] = projectService.getProjectAnalysisHistory(project.id);
      });
      setAnalysisHistory(history);
    };
    
    loadProjects();
    
    // 监听存储变化，实时更新
    const handleStorageChange = () => {
      loadProjects();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleDeleteProject = (projectId: string) => {
    if (confirm(t('projects.delete_confirm'))) {
      projectService.deleteProject(projectId);
      setProjects(projectService.getAllProjects());
    }
  };

  const handleSmartExtraction = () => {
      const text = newProjectData.abstract;
      if (!text) return;

      let paradigm = newProjectData.paradigm;
      if (text.includes('问卷') || text.includes('统计') || text.includes('量表') || text.includes('实验')) paradigm = 'quantitative';
      if (text.includes('访谈') || text.includes('观察') || text.includes('叙事') || text.includes('扎根')) paradigm = 'qualitative';
      if (text.includes('混合') || (text.includes('问卷') && text.includes('访谈'))) paradigm = 'mixed';

      const questions = text.match(/[^。！？]*[？?]/g)?.map(q => q.trim()).join('\n') || '';
      
      let status = newProjectData.status;
      if (text.includes('已完成') || text.includes('结论')) status = 'writing';
      else if (text.includes('分析') || text.includes('数据处理')) status = 'analyzing';
      else if (text.includes('收集') || text.includes('调研')) status = 'data_collection';

      setNewProjectData(prev => ({
          ...prev,
          paradigm,
          questions: questions || prev.questions,
          status,
          name: prev.name || text.substring(0, 20) + (text.length > 20 ? '...' : '')
      }));
      
      alert(t('projects.quick_entry.alert_extract'));
  };

  const handleCreateProject = () => {
      if (!newProjectData.name) {
          alert(t('projects.quick_entry.alert_name'));
          return;
      }

      const newProject = projectService.createProject({
          name: newProjectData.name,
          paradigm: newProjectData.paradigm,
          researchQuestions: newProjectData.questions.split('\n').filter(q => q.trim()),
          abstract: newProjectData.abstract,
          status: newProjectData.status as any
      });

      setProjects(projectService.getAllProjects());
      setShowQuickEntryModal(false);
      setNewProjectData({ name: '', paradigm: 'quantitative', questions: '', abstract: '', status: 'planning' });

      // Navigate based on status
      switch (newProject.status) {
          case 'planning':
              navigate('/planning', { state: { projectId: newProject.id } });
              break;
          case 'data_collection':
              navigate('/data-collection', { state: { projectId: newProject.id } });
              break;
          case 'analyzing':
              navigate('/analysis', { state: { projectId: newProject.id } });
              break;
          case 'writing':
              // Assuming external writing tool
              window.open(`https://writing-tool.example.com?project=${newProject.id}`, '_blank');
              break;
          default:
              navigate(`/projects/${newProject.id}`);
      }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'analyzing': return 'bg-blue-100 text-blue-800';
      case 'data_collection': return 'bg-purple-100 text-purple-800';
      case 'designing': return 'bg-yellow-100 text-yellow-800';
      case 'writing': return 'bg-orange-100 text-orange-800';
      case 'planning': return 'bg-slate-100 text-slate-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return t('projects.status.completed');
      case 'analyzing': return t('projects.status.analyzing');
      case 'data_collection': return t('projects.status.data_collection');
      case 'designing': return t('projects.status.designing');
      case 'writing': return t('projects.status.writing');
      case 'planning': return t('projects.status.planning');
      default: return t('projects.status.progress');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('projects.title')}</h1>
          <p className="text-slate-600">{t('projects.subtitle')}</p>
        </div>
        <div className="flex gap-3">
            <button 
            onClick={() => setShowSelectionModal(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
            <Plus className="w-4 h-4" />
            <span>{t('projects.create')}</span>
            </button>
        </div>
      </div>

      {/* Selection Modal */}
      {showSelectionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl p-8 max-w-2xl w-full shadow-2xl relative">
                <button 
                    onClick={() => setShowSelectionModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                >
                    <X className="w-5 h-5" />
                </button>
                
                <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{t('projects.modal.title')}</h3>
                    <p className="text-slate-500">{t('projects.modal.subtitle')}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div 
                        onClick={() => navigate('/planning')}
                        className="group border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 rounded-xl p-6 cursor-pointer transition-all duration-200 flex flex-col items-center text-center"
                    >
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Lightbulb className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">{t('projects.modal.from_scratch.title')}</h4>
                        <p className="text-sm text-slate-600">
                            {t('projects.modal.from_scratch.desc')}
                        </p>
                    </div>

                    <div 
                        onClick={() => {
                            setShowSelectionModal(false);
                            setShowQuickEntryModal(true);
                        }}
                        className="group border-2 border-slate-200 hover:border-purple-500 hover:bg-purple-50 rounded-xl p-6 cursor-pointer transition-all duration-200 flex flex-col items-center text-center"
                    >
                        <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <BookOpen className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">{t('projects.modal.existing.title')}</h4>
                        <p className="text-sm text-slate-600">
                            {t('projects.modal.existing.desc')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Quick Entry Modal */}
      {showQuickEntryModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold">{t('projects.quick_entry.title')}</h3>
                      <button onClick={() => setShowQuickEntryModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium mb-1">{t('projects.quick_entry.abstract')}</label>
                          <div className="relative">
                            <textarea 
                                className="w-full border rounded-lg p-2 text-sm h-24" 
                                placeholder={t('projects.quick_entry.placeholder_abstract')}
                                value={newProjectData.abstract}
                                onChange={(e) => setNewProjectData({...newProjectData, abstract: e.target.value})}
                            />
                            <button 
                                onClick={handleSmartExtraction}
                                className="absolute bottom-2 right-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded flex items-center hover:bg-purple-200"
                            >
                                <Sparkles className="w-3 h-3 mr-1" /> {t('projects.quick_entry.smart_extract')}
                            </button>
                          </div>
                      </div>

                      <div>
                          <label className="block text-sm font-medium mb-1">{t('projects.quick_entry.name')} <span className="text-red-500">*</span></label>
                          <input 
                            type="text" 
                            className="w-full border rounded-lg p-2 text-sm" 
                            value={newProjectData.name}
                            onChange={(e) => setNewProjectData({...newProjectData, name: e.target.value})}
                          />
                      </div>

                      <div>
                          <label className="block text-sm font-medium mb-1">{t('projects.quick_entry.paradigm')}</label>
                          <select 
                            className="w-full border rounded-lg p-2 text-sm"
                            value={newProjectData.paradigm}
                            onChange={(e) => setNewProjectData({...newProjectData, paradigm: e.target.value})}
                          >
                              <option value="quantitative">{t('projects.quick_entry.options.quantitative')}</option>
                              <option value="qualitative">{t('projects.quick_entry.options.qualitative')}</option>
                              <option value="mixed">{t('projects.quick_entry.options.mixed')}</option>
                          </select>
                      </div>

                      <div>
                          <label className="block text-sm font-medium mb-1">{t('projects.quick_entry.questions')}</label>
                          <textarea 
                            className="w-full border rounded-lg p-2 text-sm h-20"
                            value={newProjectData.questions}
                            onChange={(e) => setNewProjectData({...newProjectData, questions: e.target.value})}
                          />
                      </div>

                      <div>
                          <label className="block text-sm font-medium mb-1">{t('projects.quick_entry.status')}</label>
                          <select 
                            className="w-full border rounded-lg p-2 text-sm"
                            value={newProjectData.status}
                            onChange={(e) => setNewProjectData({...newProjectData, status: e.target.value})}
                          >
                              <option value="planning">{t('projects.quick_entry.options.planning')}</option>
                              <option value="data_collection">{t('projects.quick_entry.options.data_collection')}</option>
                              <option value="analyzing">{t('projects.quick_entry.options.analyzing')}</option>
                              <option value="writing">{t('projects.quick_entry.options.writing')}</option>
                          </select>
                      </div>

                      <div className="pt-4 flex gap-3">
                          <Button variant="outline" className="flex-1" onClick={() => setShowQuickEntryModal(false)}>{t('projects.quick_entry.cancel')}</Button>
                          <Button className="flex-1 bg-blue-600 text-white" onClick={handleCreateProject}>{t('projects.quick_entry.create')}</Button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      <div className="grid gap-4">
        {projects.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900">{t('projects.empty.title')}</h3>
            <p className="text-slate-500">{t('projects.empty.desc')}</p>
          </div>
        ) : (
          projects.map((project, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/projects/${project.id}`)}>
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-900 truncate">
                      {project.name || project.refinedQuestion || '未命名项目'}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status || 'planning')}`}>
                      {getStatusLabel(project.status || 'planning')}
                    </span>
                  </div>
                  <div className="flex items-center text-slate-500 text-sm space-x-6">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{project.createdAt ? format(project.createdAt, 'yyyy-MM-dd') : '未知日期'}</span>
                    </span>
                    {project.progress !== undefined && (
                        <span className="flex items-center space-x-1">
                            <TrendingUp className="w-4 h-4" />
                            <span>进度: {project.progress}%</span>
                        </span>
                    )}
                    {project.paradigm && (
                      <span className="capitalize bg-slate-100 px-2 py-0.5 rounded text-xs">
                        {project.paradigm === 'quantitative' ? t('analysis.quantitative.title') : project.paradigm === 'qualitative' ? t('analysis.qualitative.title') : t('planning.paradigm.mixed.title')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                  <button 
                    onClick={() => handleDeleteProject(project.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="删除"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
