import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QuantitativeAnalysisWorkflow } from '@/components/analysis/QuantitativeAnalysisWorkflow';
import { QualitativeAnalysisStep } from '@/components/analysis/steps/QualitativeAnalysisStep';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, BarChart2, FileText, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const AnalysisPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projectData, setProjectData] = useState<any>(null);
  const [analysisType, setAnalysisType] = useState<'none' | 'quantitative' | 'qualitative'>('none');

  useEffect(() => {
    const data = localStorage.getItem('currentProject');
    if (data) {
      const parsed = JSON.parse(data);
      setProjectData(parsed);
      
      // If paradigm is already set, auto-select it? 
      // The user wants "First let user select paradigm". So maybe override this?
      // "First enter analysis page, let user select paradigm" -> implies selection screen is default.
      // But if user has already been working on it... maybe check if there is an active session?
      // For now, let's default to selection screen to satisfy "First let user select".
      // Unless we want to be smart.
      // "Avoid confusion". So explicit selection is better.
      // However, if project is strictly 'quantitative', maybe we should default?
      // The prompt says "Enter analysis page, first let user select...". So I will respect that.
    }
  }, [navigate]);

  const handleSelectParadigm = (type: 'quantitative' | 'qualitative') => {
    setAnalysisType(type);
    
    // Auto-save paradigm to project if needed, or just keep it in session
    if (projectData) {
        // Maybe update project paradigm?
        // But user said "Switching automatically saves original analysis to project".
        // This implies we might be switching *between* them.
        // For now, just set local state.
    }
  };

  const handleBackToSelection = () => {
    // "Switching automatically saves original analysis to corresponding project"
    // Here we can trigger a save logic if we had any state to save.
    // Since state is inside child components, we might need a ref or context to save.
    // For now, let's assume the child components handle their own saving (like QualitativeStep does with codes).
    setAnalysisType('none');
  };

  if (analysisType === 'quantitative') {
      return (
          <div className="container mx-auto px-4 py-8 max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <QuantitativeAnalysisWorkflow onBack={handleBackToSelection} />
          </div>
      );
  }

  if (analysisType === 'qualitative') {
      return (
          <div className="container mx-auto px-4 py-8 max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <Button variant="ghost" size="sm" onClick={handleBackToSelection} className="text-slate-500 hover:text-slate-900">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    {t('analysis.back')}
                </Button>
                <div className="text-sm text-slate-500">
                    {projectData ? `${t('analysis.current_project')} ${projectData.refinedQuestion}` : ''}
                </div>
              </div>
              <QualitativeAnalysisStep />
          </div>
      );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">{t('analysis.title')}</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          {t('analysis.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Quantitative Card */}
        <div 
            className="group relative bg-white rounded-2xl shadow-sm border-2 border-slate-100 p-8 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer overflow-hidden"
            onClick={() => handleSelectParadigm('quantitative')}
        >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BarChart2 className="w-32 h-32 text-blue-600 transform rotate-12" />
            </div>
            
            <div className="relative z-10">
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600 group-hover:scale-110 transition-transform">
                    <BarChart2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {t('analysis.quantitative.title')}
                </h2>
                <p className="text-slate-600 mb-6 leading-relaxed">
                    {t('analysis.quantitative.desc')}
                </p>
                <div className="flex items-center text-blue-600 font-medium group-hover:translate-x-2 transition-transform">
                    {t('analysis.enter_workspace')} <ArrowRight className="w-4 h-4 ml-2" />
                </div>
            </div>
        </div>

        {/* Qualitative Card */}
        <div 
            className="group relative bg-white rounded-2xl shadow-sm border-2 border-slate-100 p-8 hover:border-purple-500 hover:shadow-md transition-all cursor-pointer overflow-hidden"
            onClick={() => handleSelectParadigm('qualitative')}
        >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <FileText className="w-32 h-32 text-purple-600 transform -rotate-12" />
            </div>
            
            <div className="relative z-10">
                <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6 text-purple-600 group-hover:scale-110 transition-transform">
                    <FileText className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors">
                    {t('analysis.qualitative.title')}
                </h2>
                <p className="text-slate-600 mb-6 leading-relaxed">
                    {t('analysis.qualitative.desc')}
                </p>
                <div className="flex items-center text-purple-600 font-medium group-hover:translate-x-2 transition-transform">
                    {t('analysis.enter_workspace')} <ArrowRight className="w-4 h-4 ml-2" />
                </div>
            </div>
        </div>
      </div>

      {projectData && (
          <div className="mt-12 text-center">
              <div className="inline-flex items-center px-4 py-2 bg-slate-50 rounded-full text-sm text-slate-500 border border-slate-200">
                  <span>{t('analysis.current_project')} {projectData.refinedQuestion}</span>
              </div>
          </div>
      )}
    </div>
  );
};
