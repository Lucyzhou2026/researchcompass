import React, { useState } from 'react';
import { ResearchQuestion } from '@/services/aiService';
import { Button } from '@/components/ui/Button';
import { Check, Info, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { Tooltip } from '@/components/ui/Tooltip';

interface ResearchQuestionSelectorProps {
  questions: ResearchQuestion[];
  onConfirm: (selectedQuestions: ResearchQuestion[]) => void;
}

export const ResearchQuestionSelector: React.FC<ResearchQuestionSelectorProps> = ({ questions, onConfirm }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(qId => qId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const getSelectedQuestions = () => {
    return questions.filter(q => selectedIds.includes(q.id));
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6">
        <h3 className="text-blue-800 font-medium flex items-center mb-2">
          <Info className="w-4 h-4 mr-2" />
          智能生成的研究问题
        </h3>
        <p className="text-blue-600 text-sm">
          以下是基于您的研究方向生成的具体研究问题。请勾选您希望在研究中探讨的问题（可多选），系统将自动匹配相应的分析方法。
        </p>
      </div>

      <div className="space-y-4">
        {questions.map((q) => (
          <div 
            key={q.id}
            className={`bg-white rounded-xl border transition-all cursor-pointer ${
              selectedIds.includes(q.id) 
                ? 'border-blue-500 ring-1 ring-blue-500 shadow-md' 
                : 'border-slate-200 hover:border-blue-300 shadow-sm'
            }`}
            onClick={() => handleToggle(q.id)}
          >
            <div className="p-5">
              <div className="flex items-start">
                <div className={`mt-1 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors mr-4 ${
                  selectedIds.includes(q.id) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'
                }`}>
                  {selectedIds.includes(q.id) && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
                
                <div className="flex-grow">
                  <h4 className="text-lg font-medium text-slate-900 mb-2">{q.question}</h4>
                  
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      建议方法：{q.method}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      建议样本量：{q.sampleSize}
                    </span>
                    
                    <button 
                      className="text-slate-500 hover:text-blue-600 text-xs flex items-center ml-auto underline decoration-dotted"
                      onClick={(e) => toggleExpand(q.id, e)}
                    >
                      {expandedId === q.id ? '收起方法详解' : '查看方法详解'}
                      {expandedId === q.id ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                    </button>
                  </div>
                </div>
              </div>

              {expandedId === q.id && (
                <div className="mt-4 pt-4 border-t border-slate-100 pl-9 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="bg-slate-50 rounded-lg p-4 space-y-3 text-sm">
                    <h5 className="font-semibold text-slate-900 flex items-center">
                      <span className="w-1 h-4 bg-blue-600 rounded-full mr-2"></span>
                      {q.method} 详解
                    </h5>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">这是什么</span>
                        <p className="text-slate-700">{q.methodDetails.description}</p>
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">计算指标</span>
                        <p className="text-slate-700">{q.methodDetails.calculation}</p>
                      </div>
                      <div className="md:col-span-2">
                        <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">结果解读</span>
                        <p className="text-slate-700">{q.methodDetails.interpretation}</p>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <div className="flex items-start space-x-2 text-amber-700 bg-amber-50 p-2 rounded">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-semibold text-xs uppercase block mb-1">局限性</span>
                          {q.methodDetails.limitations}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mt-8">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="font-medium text-slate-900">已选择 {selectedIds.length} 个研究问题</h4>
            <p className="text-sm text-slate-500">系统将为您汇总相应的分析方法与数据收集计划</p>
          </div>
          <Button 
            onClick={() => onConfirm(getSelectedQuestions())}
            disabled={selectedIds.length === 0}
            className="px-6"
          >
            确认方法并规划数据收集
          </Button>
        </div>
      </div>
    </div>
  );
};
