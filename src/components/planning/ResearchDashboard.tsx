import React from 'react';
import { ResearchContext, getContextCompleteness } from '@/services/researchAssistant';
import { CheckCircle2, Circle, Edit2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ResearchDashboardProps {
  context: ResearchContext;
  onEdit: (field: keyof ResearchContext) => void;
}

export const ResearchDashboard: React.FC<ResearchDashboardProps> = ({ context, onEdit }) => {
  const { t } = useTranslation();
  const { score } = getContextCompleteness(context);

  const items = [
    { key: 'subjects', label: t('planning.dashboard.subjects'), value: context.subjects, placeholder: `${t('planning.dashboard.pending')}...` },
    { key: 'variables', label: t('planning.dashboard.variables'), value: context.variables.join('、'), placeholder: `${t('planning.dashboard.pending')}...` },
    { key: 'context', label: t('planning.dashboard.context'), value: context.context, placeholder: `${t('planning.dashboard.pending')}...` },
    { key: 'purpose', label: t('planning.dashboard.purpose'), value: context.purpose, placeholder: `${t('planning.dashboard.pending')}...` },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t('planning.dashboard.title')}</h3>
        <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2">
          <div 
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${score}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>{score}% {t('planning.dashboard.complete')}</span>
          <span>{score >= 80 ? t('planning.dashboard.ready') : t('planning.dashboard.continue')}</span>
        </div>
      </div>

      <div className="space-y-4 flex-1">
        {items.map((item) => (
          <div key={item.key} className="group">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-slate-700 flex items-center">
                {item.value ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-300 mr-2" />
                )}
                {item.label}
              </span>
              {item.value && (
                <button 
                  onClick={() => onEdit(item.key as keyof ResearchContext)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-blue-600"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className={`text-sm pl-6 ${item.value ? 'text-slate-900' : 'text-slate-400 italic'}`}>
              {item.value || item.placeholder}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400">
        <p>💡 提示：这些要素将直接决定后续的研究方向生成。您可以随时点击修改已确认的内容。</p>
      </div>
    </div>
  );
};
