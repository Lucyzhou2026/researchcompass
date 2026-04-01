import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectService, Project } from '@/services/projectService';
import { SmartTodoList } from '@/components/projects/SmartTodoList';
import { Button } from '@/components/ui/Button';
import { FileText, Calendar, Clock, BarChart2, TrendingUp, CheckSquare, ArrowRight, Layout, PenTool, ClipboardList, Database, BookOpen } from 'lucide-react';
import { format } from 'date-fns';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    if (id) {
      const p = projectService.getProjectById(id);
      if (p) setProject(p);
      else navigate('/projects'); // Redirect if not found
    }
  }, [id, navigate]);

  const handleUpdateProject = (updated: Project) => {
    setProject(updated);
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
      case 'completed': return '已完成';
      case 'analyzing': return '数据分析中';
      case 'data_collection': return '数据收集中';
      case 'designing': return '研究设计中';
      case 'writing': return '论文写作中';
      case 'planning': return '规划阶段';
      default: return '进行中';
    }
  };

  const getActionButton = () => {
    if (!project) return null;

    switch (project.status) {
        case 'planning':
            return (
                <Button onClick={() => navigate('/planning', { state: { projectId: project.id } })} className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                    <Layout className="w-4 h-4 mr-2" /> 继续研究规划
                </Button>
            );
        case 'data_collection':
            return (
                <Button onClick={() => navigate('/data-collection', { state: { projectId: project.id } })} className="bg-purple-600 hover:bg-purple-700 text-white w-full">
                    <Database className="w-4 h-4 mr-2" /> 进入数据收集辅助
                </Button>
            );
        case 'analyzing':
            return (
                <Button onClick={() => navigate('/analysis', { state: { projectId: project.id } })} className="bg-indigo-600 hover:bg-indigo-700 text-white w-full">
                    <BarChart2 className="w-4 h-4 mr-2" /> 进入数据分析
                </Button>
            );
        case 'writing':
            return (
                <Button 
                    onClick={() => {
                        // Assuming writing tool URL
                        window.open(`https://writing-tool.example.com?project=${project.id}&name=${encodeURIComponent(project.name)}`, '_blank');
                    }} 
                    className="bg-orange-600 hover:bg-orange-700 text-white w-full"
                >
                    <PenTool className="w-4 h-4 mr-2" /> 开始论文写作
                </Button>
            );
        default:
            return (
                <Button onClick={() => navigate('/planning')} className="bg-slate-600 hover:bg-slate-700 text-white w-full">
                    <ArrowRight className="w-4 h-4 mr-2" /> 继续研究
                </Button>
            );
    }
  };

  if (!project) return <div className="p-8 text-center">加载中...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/projects')} className="pl-0 text-slate-500 hover:text-blue-600 mb-4">
          ← 返回项目列表
        </Button>
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center">
                    {project.name}
                    <span className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
                        {getStatusLabel(project.status)}
                    </span>
                </h1>
                <p className="text-slate-500 flex items-center mt-2">
                    <Calendar className="w-4 h-4 mr-1" /> 创建于 {format(project.createdAt, 'yyyy-MM-dd')}
                    <span className="mx-2">|</span>
                    <Clock className="w-4 h-4 mr-1" /> 更新于 {format(project.updatedAt, 'yyyy-MM-dd HH:mm')}
                </p>
            </div>
            <div className="w-64">
                {getActionButton()}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Project Info & History */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* Project Overview */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-blue-600" />
                    项目概览
                </h3>
                <div className="space-y-4">
                    <div>
                        <span className="text-sm font-semibold text-slate-500 block mb-1">研究范式</span>
                        <span className="bg-slate-100 px-3 py-1 rounded text-slate-700 capitalize">
                            {project.paradigm ? (project.paradigm === 'quantitative' ? '量化研究' : project.paradigm === 'qualitative' ? '质性研究' : '混合研究') : '未设定'}
                        </span>
                    </div>
                    {project.abstract && (
                        <div>
                            <span className="text-sm font-semibold text-slate-500 block mb-1">研究摘要</span>
                            <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg text-sm">
                                {project.abstract}
                            </p>
                        </div>
                    )}
                    {project.researchQuestions && project.researchQuestions.length > 0 && (
                        <div>
                            <span className="text-sm font-semibold text-slate-500 block mb-1">研究问题</span>
                            <ul className="list-disc list-inside text-slate-700 text-sm space-y-1 bg-slate-50 p-3 rounded-lg">
                                {project.researchQuestions.map((q, i) => (
                                    <li key={i}>{q}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            {/* Analysis History */}
            {project.analysisHistory && project.analysisHistory.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                        分析历史 ({project.analysisHistory.length})
                    </h3>
                    <div className="space-y-3">
                        {project.analysisHistory.map((analysis) => (
                            <div key={analysis.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                                <div>
                                    <div className="font-medium text-slate-800">{analysis.analysisName}</div>
                                    <div className="text-xs text-slate-500 mt-1">
                                        {format(analysis.timestamp, 'yyyy-MM-dd HH:mm')} · {analysis.methodTitle}
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost" onClick={() => navigate('/analysis', { state: { projectId: project.id, analysisId: analysis.id } })}>
                                    查看详情
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

        {/* Right Column: Smart Todo List */}
        <div className="lg:col-span-1">
            <SmartTodoList project={project} onUpdate={handleUpdateProject} />
            
            {/* Quick Links */}
            <div className="mt-6 bg-blue-50 rounded-xl p-6 border border-blue-100">
                <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                    <BookOpen className="w-4 h-4 mr-2" />
                    推荐资源
                </h4>
                <ul className="space-y-2 text-sm text-blue-800">
                    <li><a href="https://writingcenter.unc.edu/tips-and-tools/" target="_blank" rel="noopener noreferrer" className="hover:underline">如何撰写高质量的研究假设？</a></li>
                    <li><a href="https://methods.sagepub.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">常见的量化分析误区解析</a></li>
                    <li><a href="https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/index.html" target="_blank" rel="noopener noreferrer" className="hover:underline">APA格式引用指南 (第7版)</a></li>
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};
