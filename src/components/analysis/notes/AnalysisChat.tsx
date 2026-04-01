import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Bot, User, Sparkles, HelpCircle, BookOpen, GraduationCap } from 'lucide-react';
import { chatWithAssistant } from '@/services/aiService';
import { researchHistory } from '@/services/ResearchHistoryService';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface AnalysisChatProps {
  activeMemo: { id: string, content: string } | null;
  activeFileContent: string;
  codes: any[];
  userRole: 'researcher' | 'teacher' | 'student';
  onInsertContent: (text: string) => void;
}

type ChatMode = 'guide' | 'suggest' | 'free' | 'teach';

export const AnalysisChat: React.FC<AnalysisChatProps> = ({
  activeMemo,
  activeFileContent,
  codes,
  userRole,
  onInsertContent
}) => {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', content: t('analysis.chatWelcome', '你好！我是您的研究助手。您可以问我关于代码、备忘录或研究方法的问题。') }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<ChatMode>(userRole === 'teacher' ? 'teach' : 'suggest');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Update mode when userRole changes
  useEffect(() => {
      if (userRole === 'teacher') setMode('teach');
      else if (userRole === 'student') setMode('suggest');
  }, [userRole]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content: input
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Record event
    researchHistory.addEvent('ai_chat', `AI 对话 (${mode}): ${input.substring(0, 30)}...`, { mode, question: input }, userRole);

    // Prepare Context Data
    const analysisContext = {
      role: userRole,
      mode: mode,
      currentMemo: activeMemo ? activeMemo.content : "No active memo",
      codes: codes.map(c => c.name).join(', '),
      fileExcerpt: activeFileContent.slice(0, 500) // First 500 chars for context
    };

    // Construct System Prompt
    const systemInstruction = `
      You are an intelligent qualitative research assistant.
      
      Current Mode: ${mode.toUpperCase()}
      User Role: ${userRole}
      Language: ${i18n.language === 'zh-CN' ? 'Chinese' : 'English'}
      
      Research Context:
      - Active Memo Content: "${analysisContext.currentMemo.slice(0, 200)}..."
      - Existing Codes: ${analysisContext.codes || 'None'}
      - File Excerpt (Context): "${analysisContext.fileExcerpt}..."
      
      Mode Instructions:
      - GUIDE: Ask Socratic questions to help the user think deeper. Do NOT give direct answers. Guide them to find patterns.
      - SUGGEST: Give direct, actionable research suggestions based on the data. Propose specific codes or themes.
      - TEACH: Explain the "Why" and "How" of qualitative methods. Act as a mentor/teacher. Explain concepts like "Open Coding", "Axial Coding".
      - FREE: Chat freely about the research.
      
      ${userRole === 'student' && mode === 'suggest' ? 'Since the user is a STUDENT, provide a "Why this suggestion?" explanation at the end of your response.' : ''}
      
      IMPORTANT:
      - Always reply in ${i18n.language === 'zh-CN' ? 'Chinese' : 'English'}.
      - Be concise and helpful.
    `;

    // History for AI (excluding system prompt as we pass it via override)
    const historyForAI = [
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content: input }
    ];

    const contextForService = {
        systemPromptOverride: systemInstruction
    };

    const responseText = await chatWithAssistant(historyForAI, contextForService, i18n.language);

    const aiMsg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'assistant',
      content: responseText || t('analysis.aiError', '抱歉，我暂时无法回答。')
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Mode Selector */}
      <div className="px-3 py-2 border-b border-slate-200 bg-white flex gap-2 overflow-x-auto">
        <button 
          onClick={() => setMode('guide')}
          className={`flex items-center px-2 py-1 rounded text-xs whitespace-nowrap border transition-colors ${mode === 'guide' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
        >
          <HelpCircle className="w-3 h-3 mr-1" />
          {t('analysis.modeGuide', '引导模式')}
        </button>
        <button 
          onClick={() => setMode('suggest')}
          className={`flex items-center px-2 py-1 rounded text-xs whitespace-nowrap border transition-colors ${mode === 'suggest' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
        >
          <Sparkles className="w-3 h-3 mr-1" />
          {t('analysis.modeSuggest', '建议模式')}
        </button>
        <button 
          onClick={() => setMode('free')}
          className={`flex items-center px-2 py-1 rounded text-xs whitespace-nowrap border transition-colors ${mode === 'free' ? 'bg-slate-100 text-slate-700 border-slate-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
        >
          <Bot className="w-3 h-3 mr-1" />
          {t('analysis.modeFree', '自由对话')}
        </button>
        {userRole === 'teacher' && (
             <button 
             onClick={() => setMode('teach')}
             className={`flex items-center px-2 py-1 rounded text-xs whitespace-nowrap border transition-colors ${mode === 'teach' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
           >
             <GraduationCap className="w-3 h-3 mr-1" />
             {t('analysis.modeTeach', '教学模式')}
           </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white border border-slate-200 text-slate-700 shadow-sm'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
              {msg.role === 'assistant' && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex gap-2">
                      <button 
                        onClick={() => onInsertContent(msg.content)}
                        className="text-[10px] flex items-center text-slate-400 hover:text-purple-600 transition-colors"
                      >
                          <BookOpen className="w-3 h-3 mr-1" />
                          {t('analysis.insertToMemo', '插入备忘录')}
                      </button>
                  </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-purple-600" />
                </div>
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm">
                    <span className="text-xs text-slate-400 animate-pulse">Thinking...</span>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-2 border-t border-slate-200 bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={t('analysis.chatPlaceholder', '输入问题...')}
            className="flex-1 text-xs border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:border-purple-500"
            disabled={isLoading}
          />
          <button 
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-xs disabled:opacity-50 transition-colors"
          >
            <Send className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
