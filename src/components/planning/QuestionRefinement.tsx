import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Direction } from './DirectionList';
import { Check, Square, CheckSquare } from 'lucide-react';

interface QuestionRefinementProps {
  direction: Direction;
  paradigm: string | null;
  onConfirm: (questions: string[]) => void;
}

export const QuestionRefinement: React.FC<QuestionRefinementProps> = ({ direction, paradigm, onConfirm }) => {
  // Default select the first question
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([direction.questions[0]]);
  const [customQuestions, setCustomQuestions] = useState<string[]>([]);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [newCustomQuestion, setNewCustomQuestion] = useState('');

  const toggleQuestion = (q: string) => {
      setSelectedQuestions(prev => 
          prev.includes(q) ? prev.filter(item => item !== q) : [...prev, q]
      );
  };

  const handleAddCustomQuestion = () => {
      if (newCustomQuestion.trim()) {
          setCustomQuestions([...customQuestions, newCustomQuestion.trim()]);
          setNewCustomQuestion('');
          // Keep custom mode open for adding more
      }
  };

  const removeCustomQuestion = (index: number) => {
      setCustomQuestions(customQuestions.filter((_, i) => i !== index));
  };

  const handleConfirm = () => {
      const allQuestions = [...selectedQuestions, ...customQuestions];
      onConfirm(allQuestions);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-semibold text-slate-900 mb-4">确定您的研究问题</h2>
      <p className="text-slate-600 mb-6">
          基于您选择的方向 <strong>{direction.title}</strong>，请勾选或添加您想要探索的研究问题（支持多选）。
          <br/>
          <span className="text-xs text-slate-400">建议选择 1-3 个核心问题以保持研究聚焦。</span>
      </p>

      <div className="space-y-4 mb-8">
        {/* AI Generated Questions */}
        {direction.questions.map((q, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-lg border cursor-pointer transition-all flex items-start ${
              selectedQuestions.includes(q)
                ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
            }`}
            onClick={() => toggleQuestion(q)}
          >
            <div className={`mt-0.5 mr-3 flex-shrink-0 transition-colors ${
                 selectedQuestions.includes(q) ? 'text-blue-600' : 'text-slate-300'
            }`}>
                {selectedQuestions.includes(q) ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
            </div>
            <span className={`text-sm leading-relaxed ${selectedQuestions.includes(q) ? 'text-slate-900 font-medium' : 'text-slate-600'}`}>
                {q}
            </span>
          </div>
        ))}
        
        {/* Custom Questions List */}
        {customQuestions.map((q, idx) => (
             <div key={`custom-${idx}`} className="p-4 rounded-lg border border-blue-500 bg-blue-50 ring-1 ring-blue-500 relative group flex items-start">
                 <div className="mt-0.5 mr-3 flex-shrink-0 text-blue-600">
                    <CheckSquare className="w-5 h-5" />
                 </div>
                 <span className="text-sm leading-relaxed text-slate-900 font-medium flex-1">{q}</span>
                 <button 
                    onClick={(e) => { e.stopPropagation(); removeCustomQuestion(idx); }}
                    className="ml-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs underline"
                 >
                     删除
                 </button>
             </div>
        ))}

        {/* Add Custom Question Input */}
        <div
          className={`p-4 rounded-lg border cursor-pointer transition-all ${
            isCustomMode
              ? 'border-blue-500 bg-white ring-1 ring-blue-500 shadow-md'
              : 'border-dashed border-slate-300 hover:border-blue-400 hover:bg-slate-50'
          }`}
          onClick={() => !isCustomMode && setIsCustomMode(true)}
        >
          {!isCustomMode ? (
              <div className="flex items-center justify-center text-slate-500 py-2">
                  <span className="font-medium">+ 添加自定义研究问题</span>
              </div>
          ) : (
            <div className="w-full">
                <label className="text-xs font-semibold text-blue-600 mb-1.5 block">自定义研究问题</label>
                <textarea
                    className="w-full p-3 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm min-h-[80px]"
                    value={newCustomQuestion}
                    onChange={(e) => setNewCustomQuestion(e.target.value)}
                    placeholder="请输入您的具体研究问题..."
                    autoFocus
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleAddCustomQuestion();
                        }
                    }}
                />
                <div className="flex justify-end mt-3 gap-2">
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setIsCustomMode(false); }}>取消</Button>
                    <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700" onClick={(e) => { e.stopPropagation(); handleAddCustomQuestion(); }} disabled={!newCustomQuestion.trim()}>确认添加</Button>
                </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <div className="text-xs text-slate-400 mr-auto self-center">
            已选择 {selectedQuestions.length + customQuestions.length} 个问题
        </div>
        <Button 
            onClick={handleConfirm} 
            disabled={selectedQuestions.length === 0 && customQuestions.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all px-6"
        >
          保存到项目
        </Button>
      </div>
    </div>
  );
};
