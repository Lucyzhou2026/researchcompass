import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ParadigmSelect } from '@/components/design/ParadigmSelect';
import { projectService } from '@/services/projectService';
import { Button } from '@/components/ui/Button';
import { ChevronLeft } from 'lucide-react';
import { IdeaExplorationChat } from '@/components/planning/chat/IdeaExplorationChat';
import { DirectionSelectionChat } from '@/components/planning/chat/DirectionSelectionChat';
import { QuestionCoConstructionChat } from '@/components/planning/chat/QuestionCoConstructionChat';
import { ResearchContext } from '@/services/researchAssistant';
import { Direction } from '@/components/planning/DirectionList';
import { useTranslation } from 'react-i18next';

const STORAGE_KEY = 'planning_progress';

interface PlanningState {
  step: 'paradigm' | 'input' | 'selection' | 'refinement';
  researchContext: ResearchContext;
  selectedDirection: Direction | null;
}

export const PlanningPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState<'paradigm' | 'input' | 'selection' | 'refinement'>('paradigm');
  
  // Centralized State
  const [researchContext, setResearchContext] = useState<ResearchContext>({
    paradigm: '',
    topic: '',
    subjects: '',
    variables: [],
    context: '',
    purpose: ''
  });
  
  const [selectedDirection, setSelectedDirection] = useState<Direction | null>(null);

  // Load from local storage on mount
  useEffect(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
          try {
              const parsed: PlanningState = JSON.parse(saved);
              setStep(parsed.step);
              setResearchContext(parsed.researchContext);
              setSelectedDirection(parsed.selectedDirection);
          } catch (e) {
              console.error("Failed to restore planning state", e);
          }
      }
  }, []);

  // Save to local storage on change
  useEffect(() => {
      const state: PlanningState = {
          step,
          researchContext,
          selectedDirection
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [step, researchContext, selectedDirection]);

  const handleSelectParadigm = (selectedParadigm: 'quantitative' | 'qualitative' | 'mixed', initialIdea: string) => {
    setResearchContext(prev => ({ ...prev, paradigm: selectedParadigm, topic: initialIdea }));
    setStep('input');
  };

  const handleIdeaExplorationComplete = (context: ResearchContext) => {
    setResearchContext(context);
    setStep('selection');
  };

  const handleContextUpdate = (context: ResearchContext) => {
      setResearchContext(context);
  };

  const handleDirectionSelect = (direction: Direction, context: ResearchContext) => {
    setSelectedDirection(direction);
    setResearchContext(context);
    setStep('refinement');
  };

  const handleQuestionConfirm = (questions: string[], context: ResearchContext) => {
    // Merge final context
    const finalContext = { ...researchContext, ...context };
    
    // Create Project
    const newProject = projectService.createProject({
      name: selectedDirection ? selectedDirection.title : '未命名研究项目',
      description: `
        研究范式: ${finalContext.paradigm}
        研究方向: ${selectedDirection?.title}
        核心变量: ${finalContext.variables.join(', ')}
        研究对象: ${finalContext.subjects}
        研究情境: ${finalContext.context}
      `.trim(),
      paradigm: (finalContext.paradigm as 'quantitative' | 'qualitative' | 'mixed') || undefined,
      refinedQuestion: questions[0],
      researchQuestions: questions,
      status: 'planning'
    });
    
    // Clear storage
    localStorage.removeItem(STORAGE_KEY);
    
    navigate(`/projects/${newProject.id}`);
  };

  const handleBack = () => {
    switch (step) {
      case 'input':
        setStep('paradigm');
        break;
      case 'selection':
        setStep('input');
        break;
      case 'refinement':
        setStep('selection');
        break;
      default:
        break;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('planning.title')}</h1>
        <p className="text-slate-600">
            {step === 'paradigm' && t('planning.paradigm.title')}
            {step === 'input' && t('planning.exploration.desc')}
            {step === 'selection' && t('planning.direction.desc')}
            {step === 'refinement' && t('planning.question.editor_title')}
        </p>
      </div>

      <div className="mb-8 flex items-center justify-between overflow-x-auto">
        <div className="flex items-center space-x-2 min-w-max">
          <StepIndicator number={1} active={step === 'paradigm'} completed={step !== 'paradigm'} label={t('planning.step1')} />
          <div className="w-8 h-px bg-slate-300 mx-2" />
          <StepIndicator number={2} active={step === 'input'} completed={step !== 'input' && step !== 'paradigm'} label={t('planning.step2')} />
          <div className="w-8 h-px bg-slate-300 mx-2" />
          <StepIndicator number={3} active={step === 'selection'} completed={step === 'refinement'} label={t('planning.step3')} />
          <div className="w-8 h-px bg-slate-300 mx-2" />
          <StepIndicator number={4} active={step === 'refinement'} completed={false} label={t('planning.step4')} />
        </div>
      </div>

      {step !== 'paradigm' && (
        <div className="mb-4">
          <Button variant="ghost" onClick={handleBack} className="pl-0 hover:bg-transparent text-slate-500 hover:text-blue-600">
            <ChevronLeft className="w-4 h-4 mr-1" />
            {t('planning.back')}
          </Button>
        </div>
      )}

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {step === 'paradigm' && (
            <ParadigmSelect onSelect={handleSelectParadigm} />
        )}

        {step === 'input' && (
            <IdeaExplorationChat 
                onComplete={handleIdeaExplorationComplete} 
                initialIdea={researchContext.topic}
                onContextUpdate={handleContextUpdate}
                savedContext={researchContext}
            />
        )}

        {step === 'selection' && (
            <DirectionSelectionChat 
                initialContext={researchContext} 
                onSelect={handleDirectionSelect} 
                savedSelectedDirectionId={selectedDirection?.id}
            />
        )}

        {step === 'refinement' && selectedDirection && (
            <QuestionCoConstructionChat 
                initialContext={researchContext} 
                selectedDirection={selectedDirection} 
                onConfirm={handleQuestionConfirm} 
            />
        )}
      </div>
    </div>
  );
};

const StepIndicator = ({ number, active, completed, label }: { number: number, active: boolean, completed: boolean, label: string }) => (
  <div className="flex items-center space-x-2">
    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold transition-colors ${
      completed ? 'bg-green-500 text-white' : active ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
    }`}>
      {completed ? '✓' : number}
    </div>
    <span className={`text-sm font-medium ${active || completed ? 'text-slate-900' : 'text-slate-500'}`}>
      {label}
    </span>
  </div>
);
