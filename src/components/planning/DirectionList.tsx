import React from 'react';
import { ArrowRight, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

export interface Direction {
  id: string;
  title: string;
  description: string;
  coreVariables: string;
  methods: string[];
  questions: string[];
}

interface DirectionListProps {
  directions: Direction[];
  onSelect: (direction: Direction) => void;
}

export const DirectionList: React.FC<DirectionListProps> = ({ directions, onSelect }) => {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  if (directions.length === 0) return null;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-semibold text-slate-900">为您生成的具体研究方向</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {directions.map((direction) => (
          <div key={direction.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all hover:shadow-md flex flex-col h-full">
            <h3 className="text-lg font-bold text-slate-900 mb-2">{direction.title}</h3>
            <p className="text-slate-600 mb-4 text-sm flex-grow">{direction.description}</p>
            
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 flex items-center">
                核心变量/探索焦点
                <Tooltip content="这是研究中需要重点关注和测量的关键要素">
                  <Info className="w-3 h-3 ml-1 text-slate-400 cursor-help" />
                </Tooltip>
              </h4>
              <p className="text-sm text-slate-700 font-medium bg-blue-50 p-2 rounded">{direction.coreVariables}</p>
            </div>

            <div className="mb-4">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">适合方法</h4>
              <div className="flex flex-wrap gap-2">
                {direction.methods.map((method, idx) => (
                  <span key={idx} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full border border-slate-200">
                    {method}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <button 
                onClick={() => setExpandedId(expandedId === direction.id ? null : direction.id)}
                className="flex items-center text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors"
              >
                {expandedId === direction.id ? (
                  <>收起具体研究问题 <ChevronUp className="w-4 h-4 ml-1" /></>
                ) : (
                  <>查看具体研究问题 <ChevronDown className="w-4 h-4 ml-1" /></>
                )}
              </button>
              
              {expandedId === direction.id && (
                <div className="mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
                  <ul className="space-y-2">
                    {direction.questions.map((q, idx) => (
                      <li key={idx} className="text-sm text-slate-700 flex items-start">
                        <span className="mr-2 text-blue-500 mt-1">•</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <Button 
              variant="outline" 
              className="w-full group hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 mt-auto" 
              onClick={() => onSelect(direction)}
            >
              <span>选择此方向</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};
