import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResearchQuestionSelector } from '@/components/design/ResearchQuestionSelector';
import { generateResearchQuestions, ResearchQuestion } from '@/services/aiService';

export const DesignPage: React.FC = () => {
  const navigate = useNavigate();
  const [projectData, setProjectData] = useState<any>(null);
  const [questions, setQuestions] = useState<ResearchQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('currentProject');
    if (data) {
      const parsedData = JSON.parse(data);
      setProjectData(parsedData);
      
      // Auto-fetch questions based on selected direction
      if (parsedData.direction) {
        fetchQuestions(parsedData.direction);
      }
    } else {
      navigate('/planning');
    }
  }, [navigate]);

  const fetchQuestions = async (direction: any) => {
    setIsLoading(true);
    try {
      const generated = await generateResearchQuestions(direction);
      setQuestions(generated);
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmQuestions = (selectedQuestions: ResearchQuestion[]) => {
    const updatedProject = {
      ...projectData,
      selectedQuestions,
      status: 'designing'
    };
    localStorage.setItem('currentProject', JSON.stringify(updatedProject));
    // Navigate to Data Collection Planning
    // For now we can navigate to a placeholder or stay here until next step is implemented
    navigate('/data-collection'); 
  };

  if (!projectData) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">研究设计</h1>
        <p className="text-slate-600">
          基于方向 <span className="font-semibold text-blue-700">"{projectData.direction?.title}"</span>，我们为您规划了具体的研究问题与方法。
        </p>
      </div>

      <div className="mb-8 flex items-center justify-between overflow-x-auto">
         <div className="flex items-center space-x-2 min-w-max">
          <StepIndicator number={1} active={false} completed={true} label="研究规划" />
          <div className="w-8 h-px bg-slate-300 mx-2" />
          <StepIndicator number={2} active={true} completed={false} label="问题与方法匹配" />
          <div className="w-8 h-px bg-slate-300 mx-2" />
          <StepIndicator number={3} active={false} completed={false} label="数据收集规划" />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-4 text-slate-600">正在智能生成研究问题与方法方案...</span>
        </div>
      ) : (
        <ResearchQuestionSelector questions={questions} onConfirm={handleConfirmQuestions} />
      )}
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
