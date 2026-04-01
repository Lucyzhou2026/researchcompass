import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Clock, Calendar, Activity, MessageSquare, Tag, FileText, GitMerge } from 'lucide-react';
import { format } from 'date-fns';
import { researchHistory, AnalysisEvent } from '../../../services/ResearchHistoryService';

export interface Memo {
  id: string;
  title: string;
  content: string;
  updatedAt: Date;
}

interface MemoListProps {
  memos: Memo[];
  activeMemoId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  activeTab: 'memos' | 'timeline';
  setActiveTab: (tab: 'memos' | 'timeline') => void;
}

export const MemoList: React.FC<MemoListProps> = ({
  memos,
  activeMemoId,
  onSelect,
  onCreate,
  onDelete,
  activeTab,
  setActiveTab
}) => {
  const { t } = useTranslation();
  const [events, setEvents] = useState<AnalysisEvent[]>([]);

  useEffect(() => {
    // Initial load
    setEvents(researchHistory.getEvents());

    // Subscribe to changes
    const unsubscribe = researchHistory.subscribe((updatedEvents) => {
      setEvents(updatedEvents);
    });

    return unsubscribe;
  }, []);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'code_created': return <Tag className="w-3 h-3 text-blue-500" />;
      case 'code_merged': return <GitMerge className="w-3 h-3 text-purple-500" />;
      case 'theme_created': return <Activity className="w-3 h-3 text-green-500" />;
      case 'memo_created': return <FileText className="w-3 h-3 text-yellow-500" />;
      case 'ai_chat': return <MessageSquare className="w-3 h-3 text-indigo-500" />;
      default: return <Clock className="w-3 h-3 text-slate-400" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <div className="p-2 border-b border-slate-200 flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex bg-slate-100 rounded p-1 text-xs gap-1">
          <button 
            onClick={() => setActiveTab('memos')}
            className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 ${
              activeTab === 'memos' 
                ? 'bg-white shadow-sm font-medium text-slate-800' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            <FileText className="w-3 h-3" />
            {t('analysis.memos', '备忘录')}
          </button>
          <button 
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 ${
              activeTab === 'timeline' 
                ? 'bg-white shadow-sm font-medium text-slate-800' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            <Activity className="w-3 h-3" />
            {t('analysis.timeline', '过程回放')}
          </button>
        </div>
        {activeTab === 'memos' && (
          <button 
            onClick={onCreate}
            className="p-1.5 hover:bg-slate-200 rounded text-slate-600 transition-colors"
            title={t('analysis.newMemo', '新建备忘录')}
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {activeTab === 'memos' ? (
          memos.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
              <FileText className="w-8 h-8 mb-2 opacity-20" />
              <p>{t('analysis.noMemos', '暂无备忘录')}</p>
              <button onClick={onCreate} className="text-purple-600 hover:underline mt-2">
                {t('analysis.createFirst', '创建第一条')}
              </button>
            </div>
          ) : (
            memos.map(memo => (
              <div 
                key={memo.id}
                onClick={() => onSelect(memo.id)}
                className={`group p-3 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                  activeMemoId === memo.id 
                    ? 'bg-white border-purple-400 shadow-sm ring-1 ring-purple-100' 
                    : 'bg-white border-slate-200 hover:border-purple-200'
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <h4 className={`font-medium text-sm line-clamp-1 ${activeMemoId === memo.id ? 'text-purple-900' : 'text-slate-700'}`}>
                    {memo.title || t('analysis.untitled', '无标题')}
                  </h4>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(memo.id); }}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all p-0.5 rounded hover:bg-red-50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 mb-2 h-8 leading-relaxed">
                  {memo.content || t('analysis.emptyContent', '点击此处开始记录您的想法...')}
                </p>
                <div className="flex items-center text-[10px] text-slate-400 bg-slate-50 inline-block px-1.5 py-0.5 rounded">
                  <Clock className="w-3 h-3 mr-1 inline-block" />
                  {memo.updatedAt.toLocaleDateString()} {memo.updatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))
          )
        ) : (
          <div className="space-y-4 p-2">
            {events.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>{t('analysis.timelineEmpty', '暂无分析记录')}</p>
                <p className="text-xs mt-1 text-slate-300">您的编码、备忘录和AI对话记录将显示在这里</p>
              </div>
            ) : (
              <div className="relative border-l border-slate-200 ml-3 space-y-6">
                {events.map((event, index) => (
                  <div key={event.id} className="relative pl-6">
                    <span className="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-white border border-slate-200 flex items-center justify-center ring-4 ring-slate-50">
                      {getEventIcon(event.type)}
                    </span>
                    <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-medium text-slate-700 capitalize">
                          {event.type.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {format(event.timestamp, 'HH:mm')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {event.description}
                      </p>
                      {event.userRole && event.userRole !== 'researcher' && (
                         <div className="mt-2 text-[10px] inline-block px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded border border-purple-100">
                           {event.userRole}
                         </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
