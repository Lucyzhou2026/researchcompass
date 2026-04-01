import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bold, Italic, List, Link, Save, Quote } from 'lucide-react';

interface Memo {
  id: string;
  title: string;
  content: string;
  updatedAt: Date;
}

interface MemoEditorProps {
  memo: Memo | null;
  onUpdate: (id: string, updates: Partial<Memo>) => void;
  codes: any[];
}

export const MemoEditor: React.FC<MemoEditorProps> = ({
  memo,
  onUpdate,
  codes
}) => {
  const { t } = useTranslation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  if (!memo) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 bg-slate-50">
        <div className="text-center">
          <p>{t('analysis.selectMemo', '请选择或创建一条备忘录')}</p>
        </div>
      </div>
    );
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const text = e.dataTransfer.getData("text/plain");
    if (text) {
        const cursorPosition = textareaRef.current?.selectionStart || memo.content.length;
        const newContent = 
            memo.content.slice(0, cursorPosition) + 
            `\n> "${text}"\n` + 
            memo.content.slice(cursorPosition);
        
        onUpdate(memo.id, { content: newContent });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Title Input */}
      <div className="p-4 border-b border-slate-100">
        <input 
          type="text" 
          value={memo.title}
          onChange={(e) => onUpdate(memo.id, { title: e.target.value })}
          placeholder={t('analysis.memoTitlePlaceholder', '备忘录标题...')}
          className="w-full text-lg font-bold border-none focus:ring-0 placeholder:text-slate-300 outline-none"
        />
        <div className="text-xs text-slate-400 mt-1 flex items-center">
            <span className="bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded mr-2">Markdown Supported</span>
            {t('analysis.lastSaved', '上次保存')}: {memo.updatedAt.toLocaleTimeString()}
        </div>
      </div>

      {/* Toolbar (Visual Only for now, or insert markdown) */}
      <div className="px-4 py-2 border-b border-slate-100 flex gap-2 text-slate-500">
          <button className="p-1 hover:bg-slate-100 rounded" title="Bold"><Bold className="w-4 h-4" /></button>
          <button className="p-1 hover:bg-slate-100 rounded" title="Italic"><Italic className="w-4 h-4" /></button>
          <div className="w-px h-4 bg-slate-200 mx-1 self-center"></div>
          <button className="p-1 hover:bg-slate-100 rounded" title="Quote"><Quote className="w-4 h-4" /></button>
          <button className="p-1 hover:bg-slate-100 rounded" title="List"><List className="w-4 h-4" /></button>
          <button className="p-1 hover:bg-slate-100 rounded" title="Link"><Link className="w-4 h-4" /></button>
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative">
        <textarea
            ref={textareaRef}
            className="w-full h-full p-4 resize-none outline-none text-slate-700 leading-relaxed font-mono text-sm"
            value={memo.content}
            onChange={(e) => onUpdate(memo.id, { content: e.target.value })}
            placeholder={t('analysis.memoContentPlaceholder', '在此输入您的想法，或从左侧编码区拖拽文本到此处...')}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
        />
        
        {/* Helper Hint */}
        {memo.content.length === 0 && (
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 text-center text-slate-300 pointer-events-none">
                <Quote className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p>{t('analysis.dragDropHint', '拖拽文本到此处引用')}</p>
            </div>
        )}
      </div>
    </div>
  );
};
