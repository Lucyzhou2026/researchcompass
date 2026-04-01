import React, { useState } from 'react';
import { BarChart, MessageSquare, Layers, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';

interface ParadigmSelectProps {
  onSelect: (paradigm: 'quantitative' | 'qualitative' | 'mixed', initialIdea: string) => void;
}

export const ParadigmSelect: React.FC<ParadigmSelectProps> = ({ onSelect }) => {
  const { t } = useTranslation();
  const [selectedParadigm, setSelectedParadigm] = useState<'quantitative' | 'qualitative' | 'mixed' | null>(null);
  const [idea, setIdea] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  const paradigms = [
    {
      id: 'quantitative',
      title: t('planning.paradigm.quantitative.title'),
      icon: BarChart,
      description: t('planning.paradigm.quantitative.desc'),
      features: [
          t('planning.paradigm.quantitative.f1'), 
          t('planning.paradigm.quantitative.f2'), 
          t('planning.paradigm.quantitative.f3'), 
          t('planning.paradigm.quantitative.f4')
      ]
    },
    {
      id: 'qualitative',
      title: t('planning.paradigm.qualitative.title'),
      icon: MessageSquare,
      description: t('planning.paradigm.qualitative.desc'),
      features: [
          t('planning.paradigm.qualitative.f1'), 
          t('planning.paradigm.qualitative.f2'), 
          t('planning.paradigm.qualitative.f3'), 
          t('planning.paradigm.qualitative.f4')
      ]
    },
    {
      id: 'mixed',
      title: t('planning.paradigm.mixed.title'),
      icon: Layers,
      description: t('planning.paradigm.mixed.desc'),
      features: [
          t('planning.paradigm.mixed.f1'), 
          t('planning.paradigm.mixed.f2'), 
          t('planning.paradigm.mixed.f3'), 
          t('planning.paradigm.mixed.f4')
      ]
    }
  ] as const;

  const handleStart = () => {
      if (!selectedParadigm) return
      const trimmed = idea.trim()
      if (!trimmed) return
      if (isStarting) return
      setIsStarting(true)
      onSelect(selectedParadigm, trimmed);
  };

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-500">
      <h2 className="text-xl font-semibold text-slate-900 text-center mb-8">{t('planning.paradigm.title')}</h2>
      
      {/* Paradigm Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {paradigms.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              className={`p-6 rounded-xl shadow-sm border cursor-pointer transition-all group relative ${
                  selectedParadigm === p.id 
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' 
                  : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-md'
              }`}
              onClick={() => setSelectedParadigm(p.id)}
            >
              <div className="flex justify-center mb-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
                    selectedParadigm === p.id ? 'bg-blue-100' : 'bg-slate-100 group-hover:bg-blue-50'
                }`}>
                  <Icon className={`w-8 h-8 ${
                      selectedParadigm === p.id ? 'text-blue-600' : 'text-slate-600 group-hover:text-blue-600'
                  }`} />
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-900 text-center mb-2">{p.title}</h3>
              <p className="text-slate-600 text-sm text-center mb-4 min-h-[40px]">{p.description}</p>
              <div className={`p-3 rounded-lg ${selectedParadigm === p.id ? 'bg-blue-100/50' : 'bg-slate-50'}`}>
                <ul className="text-xs text-slate-500 space-y-1">
                  {p.features.map((f, idx) => (
                    <li key={idx} className="flex items-center">
                      <span className={`w-1.5 h-1.5 rounded-full mr-2 ${selectedParadigm === p.id ? 'bg-blue-500' : 'bg-blue-400'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Idea Input Area */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-start space-x-3 mb-4">
              <Sparkles className="w-5 h-5 text-amber-500 mt-1" />
              <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1">
                      {t('planning.paradigm.ideaLabel')}
                  </label>
                  <p className="text-xs text-slate-500">
                      {t('planning.paradigm.ideaHelp')}
                  </p>
              </div>
          </div>
          <textarea 
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder={t('planning.paradigm.ideaPlaceholder')}
              className="w-full h-32 p-4 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
          />
          <div className="flex justify-end mt-4">
              <Button 
                onClick={handleStart} 
                isLoading={isStarting}
                disabled={!selectedParadigm || idea.trim().length === 0}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-full shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  {t('planning.paradigm.start')}
              </Button>
          </div>
      </div>
    </div>
  );
};
