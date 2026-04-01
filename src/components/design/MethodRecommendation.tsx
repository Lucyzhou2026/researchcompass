import React from 'react';
import { MethodRecommendation as MethodType } from '@/services/aiService';
import { Button } from '@/components/ui/Button';
import { ArrowRight, BookOpen } from 'lucide-react';

interface MethodRecommendationProps {
  methods: MethodType[];
  onConfirm: (method: MethodType) => void;
}

export const MethodRecommendation: React.FC<MethodRecommendationProps> = ({ methods, onConfirm }) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
      <h2 className="text-xl font-semibold text-slate-900">为您推荐的研究方法</h2>
      <div className="space-y-6">
        {methods.map((method) => (
          <div key={method.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center">
                  <BookOpen className="w-5 h-5 text-blue-500 mr-2" />
                  {method.name}
                </h3>
                <p className="text-slate-500 text-sm mt-1">{method.description}</p>
              </div>
              <Button onClick={() => onConfirm(method)} size="sm">
                采用此方法 <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                <h4 className="text-sm font-semibold text-orange-800 mb-2">推荐理由</h4>
                <p className="text-sm text-orange-700">{method.reason}</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">主要步骤</h4>
                <ol className="list-decimal list-inside text-sm text-blue-700 space-y-1">
                  {method.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
