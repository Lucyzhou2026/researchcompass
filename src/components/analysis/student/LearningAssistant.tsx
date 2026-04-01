import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, X, ChevronRight, HelpCircle, Lightbulb, CheckCircle2 } from 'lucide-react';

interface LearningTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  explanation?: string;
}

export const LearningAssistant: React.FC = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);
  const [activeTask, setActiveTask] = useState<string | null>(null);

  const [tasks, setTasks] = useState<LearningTask[]>([
    {
      id: '1',
      title: '尝试开放式编码',
      description: '阅读文本并为至少3个段落添加描述性标签。',
      completed: false,
      explanation: '开放式编码是扎根理论的第一步，旨在打散数据，赋予其概念化标签。通过逐行阅读，你可以发现数据中的初步模式。'
    },
    {
      id: '2',
      title: '创建第一个备忘录',
      description: '记录你在编码过程中的初步想法或疑问。',
      completed: false,
      explanation: '备忘录（Memo）是理论构建的基石。它不仅仅是记录，更是你与数据对话的过程，帮助你从描述走向解释。'
    },
    {
      id: '3',
      title: '探索代码关系',
      description: '尝试将相似的代码归类，形成初步的主题。',
      completed: false,
      explanation: '寻找代码之间的联系（轴心编码）有助于提炼更高层级的概念，这是从碎片化数据中构建理论框架的关键步骤。'
    }
  ]);

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition-all z-50 group"
        title={t('analysis.learningAssistant', '学习助手')}
      >
        <BookOpen className="w-6 h-6" />
        <span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity pointer-events-none">
          {t('analysis.openAssistant', '打开学习助手')}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 bg-white rounded-xl shadow-2xl border border-purple-100 z-50 flex flex-col max-h-[500px] animate-in slide-in-from-bottom-4 fade-in duration-300">
      <div className="p-4 border-b border-purple-100 bg-purple-50 rounded-t-xl flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-purple-100 rounded-lg text-purple-600">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-purple-900">{t('analysis.learningAssistant', '学习助手')}</h3>
        </div>
        <button 
          onClick={() => setIsOpen(false)}
          className="text-slate-400 hover:text-slate-600 p-1 hover:bg-purple-100 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Lightbulb className="w-3 h-3" />
            {t('analysis.dailyTasks', '今日建议任务')}
          </h4>
          <div className="space-y-2">
            {tasks.map(task => (
              <div 
                key={task.id}
                className={`p-3 rounded-lg border transition-all ${
                  activeTask === task.id 
                    ? 'bg-purple-50 border-purple-200 shadow-sm' 
                    : 'bg-white border-slate-100 hover:border-purple-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button 
                    onClick={() => {
                      const newTasks = tasks.map(t => 
                        t.id === task.id ? { ...t, completed: !t.completed } : t
                      );
                      setTasks(newTasks);
                    }}
                    className={`mt-0.5 shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      task.completed 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : 'bg-white border-slate-300 hover:border-purple-400'
                    }`}
                  >
                    {task.completed && <CheckCircle2 className="w-3 h-3" />}
                  </button>
                  <div className="flex-1 cursor-pointer" onClick={() => setActiveTask(activeTask === task.id ? null : task.id)}>
                    <h5 className={`text-sm font-medium transition-colors ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                      {task.title}
                    </h5>
                    <p className={`text-xs text-slate-500 mt-1 ${task.completed ? 'opacity-50' : ''}`}>
                      {task.description}
                    </p>
                    
                    {activeTask === task.id && task.explanation && (
                      <div className="mt-3 pt-3 border-t border-purple-100/50 text-xs text-purple-700 bg-purple-50/50 p-2 rounded">
                        <div className="flex items-center gap-1.5 mb-1 font-semibold">
                          <HelpCircle className="w-3 h-3" />
                          {t('analysis.whyThis', '为什么这么建议？')}
                        </div>
                        {task.explanation}
                      </div>
                    )}
                  </div>
                  <ChevronRight className={`w-4 h-4 text-slate-300 transition-transform ${activeTask === task.id ? 'rotate-90' : ''}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
          <h4 className="text-xs font-semibold text-blue-800 mb-1 flex items-center gap-1.5">
            <HelpCircle className="w-3 h-3" />
            {t('analysis.conceptGuide', '概念指南')}
          </h4>
          <p className="text-xs text-blue-600 mb-2">
            遇到不懂的术语？鼠标悬停在代码库或分析面板的术语上，即可查看详细解释。
          </p>
        </div>
      </div>
    </div>
  );
};
