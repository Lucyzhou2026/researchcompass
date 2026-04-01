import React, { useState, useEffect } from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { MemoList } from './MemoList';
import { MemoEditor } from './MemoEditor';
import { AnalysisChat } from './AnalysisChat';
import { useTranslation } from 'react-i18next';
import { BookOpen, History, GraduationCap } from 'lucide-react';
import { researchHistory } from '@/services/ResearchHistoryService';

export interface Memo {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  linkedCodes: string[]; // IDs of codes
}

interface ResearchNotesModuleProps {
  memos: Memo[];
  setMemos: (memos: Memo[]) => void;
  activeMemoId: string | null;
  setActiveMemoId: (id: string | null) => void;
  codes: any[];
  activeFileContent: string;
  userRole: 'researcher' | 'teacher' | 'student';
}

export const ResearchNotesModule: React.FC<ResearchNotesModuleProps> = ({
  memos,
  setMemos,
  activeMemoId,
  setActiveMemoId,
  codes,
  activeFileContent,
  userRole
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'memos' | 'timeline'>('memos');

  // Find active memo
  const activeMemo = memos.find(m => m.id === activeMemoId) || null;

  const handleCreateMemo = () => {
    const newMemo: Memo = {
      id: Math.random().toString(36).substr(2, 9),
      title: t('analysis.newMemo', '新备忘录'),
      content: '',
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      linkedCodes: []
    };
    setMemos([newMemo, ...memos]);
    setActiveMemoId(newMemo.id);
    
    researchHistory.addEvent('memo_created', '创建了新备忘录', { memoId: newMemo.id }, userRole);
  };

  const handleUpdateMemo = (id: string, updates: Partial<Memo>) => {
    // We update state immediately for UI responsiveness
    setMemos(memos.map(m => m.id === id ? { ...m, ...updates, updatedAt: new Date() } : m));
    
    // Note: We don't log every keystroke to history to avoid spam
  };

  const handleDeleteMemo = (id: string) => {
    if (confirm(t('common.confirmDelete', '确定删除吗？'))) {
      const memo = memos.find(m => m.id === id);
      setMemos(memos.filter(m => m.id !== id));
      if (activeMemoId === id) setActiveMemoId(null);
      
      researchHistory.addEvent('memo_updated', `删除了备忘录 "${memo?.title}"`, { memoId: id }, userRole);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white border-t border-slate-200 shadow-lg">
      {/* Header / Toolbar */}
      <div className="h-10 border-b border-slate-200 flex items-center px-4 bg-slate-50 justify-between shrink-0">
        <div className="flex items-center gap-2 font-semibold text-slate-700">
          <BookOpen className="w-4 h-4 text-purple-600" />
          {t('analysis.researchNotes', '研究笔记与AI协作')}
        </div>
        
        {/* Role Specific Indicators */}
        <div className="flex items-center gap-3">
            {userRole === 'teacher' && (
                <div className="flex items-center text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    <History className="w-3 h-3 mr-1" />
                    {t('analysis.teacherMode', '教学模式：过程回放开启')}
                </div>
            )}
            {userRole === 'student' && (
                <div className="flex items-center text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    <GraduationCap className="w-3 h-3 mr-1" />
                    {t('analysis.studentMode', '学习助手开启')}
                </div>
            )}
        </div>
      </div>

      {/* 3-Column Layout */}
      <div className="flex-1 overflow-hidden">
        <PanelGroup orientation="horizontal">
          
          {/* Left: List & Timeline */}
          <Panel defaultSize={20} minSize={15} maxSize={30} className="border-r border-slate-200">
            <MemoList 
              memos={memos}
              activeMemoId={activeMemoId}
              onSelect={setActiveMemoId}
              onCreate={handleCreateMemo}
              onDelete={handleDeleteMemo}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
          </Panel>
          
          <PanelResizeHandle className="w-1 bg-slate-100 hover:bg-purple-400 transition-colors cursor-col-resize" />

          {/* Middle: Editor */}
          <Panel defaultSize={50} minSize={30}>
            <MemoEditor 
              memo={activeMemo}
              onUpdate={handleUpdateMemo}
              codes={codes}
            />
          </Panel>

          <PanelResizeHandle className="w-1 bg-slate-100 hover:bg-purple-400 transition-colors cursor-col-resize" />

          {/* Right: AI Chat */}
          <Panel defaultSize={30} minSize={20} className="border-l border-slate-200">
            <AnalysisChat 
              activeMemo={activeMemo}
              activeFileContent={activeFileContent}
              codes={codes}
              userRole={userRole}
              onInsertContent={(text) => {
                  if (activeMemo) {
                      handleUpdateMemo(activeMemo.id, { content: activeMemo.content + '\n' + text });
                      researchHistory.addEvent('memo_updated', `从AI对话插入内容到备忘录`, { memoId: activeMemo.id }, userRole);
                  }
              }}
            />
          </Panel>

        </PanelGroup>
      </div>
    </div>
  );
};
