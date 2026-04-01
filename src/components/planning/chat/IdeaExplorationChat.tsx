import React, { useState, useEffect, useRef } from 'react';
import { ChatWindow, Message } from './ChatWindow';
import { ResearchAssistantService, ResearchContext, getContextCompleteness } from '@/services/researchAssistant';
import { Button } from '@/components/ui/Button';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ResearchDashboard } from '../ResearchDashboard';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';

interface IdeaExplorationChatProps {
  onComplete: (context: ResearchContext) => void;
  initialIdea?: string;
  onContextUpdate?: (context: ResearchContext) => void;
  savedContext?: ResearchContext; // Support restoring state
}

export const IdeaExplorationChat: React.FC<IdeaExplorationChatProps> = ({ 
  onComplete, 
  initialIdea,
  onContextUpdate,
  savedContext
}) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [currentContext, setCurrentContext] = useState<ResearchContext>(savedContext || {
      paradigm: '',
      topic: initialIdea || '',
      subjects: '',
      variables: [],
      context: '',
      purpose: ''
  });
  
  const assistantRef = useRef<ResearchAssistantService>(new ResearchAssistantService(savedContext || { topic: initialIdea }));

  useEffect(() => {
    // If we have saved messages, load them (not implemented fully in this mock, but we can restore context)
    // For now, if no messages, trigger greeting.
    if (messages.length === 0) {
        initChat();
    }
    // Update dashboard on mount
    updateDashboard();
  }, [initialIdea]);

  const initChat = async () => {
      setIsLoading(true);
      const greeting = await assistantRef.current.processMessage(
          initialIdea ? `I want to research ${initialIdea}` : "Hello", 
          []
      );
      
      setMessages([{
        id: greeting.id,
        role: 'assistant',
        content: greeting.content,
        timestamp: greeting.timestamp
      }]);
      
      setIsLoading(false);
      updateDashboard();
  };

  const updateDashboard = () => {
      const ctx = assistantRef.current.getContext();
      setCurrentContext({ ...ctx });
      if (onContextUpdate) onContextUpdate(ctx);
      
      const { score } = getContextCompleteness(ctx);
      if (score >= 80) setIsReady(true);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        id: m.id,
        role: m.role,
        content: typeof m.content === 'string' ? m.content : '',
        timestamp: m.timestamp
      }));
      // Pass current language
      const response = await assistantRef.current.processMessage(text, chatHistory, i18n.language);
      
      const aiMsg: Message = {
        id: response.id,
        role: 'assistant',
        content: response.content,
        timestamp: response.timestamp
      };
      
      setMessages(prev => [...prev, aiMsg]);
      updateDashboard();

    } catch (error) {
      console.error("Chat Error", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditContext = (field: keyof ResearchContext) => {
      const promptMsg: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `您想修改**${field === 'subjects' ? '研究对象' : field === 'variables' ? '核心变量' : field}**吗？请直接告诉我新的内容。`,
          timestamp: Date.now()
      };
      setMessages(prev => [...prev, promptMsg]);
  };

  const handleProceed = () => {
    onComplete(assistantRef.current.getContext());
  };

  const handleSkip = () => {
      // Allow advanced users to skip
      onComplete(assistantRef.current.getContext());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Left: Chat Area */}
        <div className="lg:col-span-2 flex flex-col h-full space-y-4">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex justify-between items-start">
                <div>
                    <h3 className="font-semibold text-blue-800 mb-1 flex items-center gap-2">
                        {t('planning.exploration.title')}
                    </h3>
                    <p className="text-sm text-blue-600">
                    {t('planning.exploration.desc')}
                    </p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleSkip} className="text-blue-400 hover:text-blue-600 text-xs">
                    {t('planning.exploration.skip')}
                </Button>
            </div>

            <ChatWindow
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                placeholder={messages.length < 2 ? t('planning.exploration.placeholder_empty') : t('planning.exploration.placeholder_reply')}
                className="flex-1 min-h-0"
            />
            
            <div className="flex justify-between items-center pt-2">
                <Button variant="ghost" className="text-slate-400 hover:text-slate-600" onClick={() => window.location.reload()}>
                    <RotateCcw className="w-4 h-4 mr-2" /> {t('planning.exploration.reset')}
                </Button>

                <Button 
                    onClick={handleProceed}
                    className={`${isReady ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'} shadow-sm px-8 py-3 rounded-full flex items-center gap-2 transition-all`}
                >
                    <span>{isReady ? t('planning.exploration.proceed_ready') : t('planning.exploration.proceed_skip')}</span>
                    <ArrowRight className={`w-4 h-4 ${!isReady ? 'text-slate-400' : ''}`} />
                </Button>
            </div>
        </div>

        {/* Right: Dashboard */}
        <div className="lg:col-span-1 h-full">
            <ResearchDashboard context={currentContext} onEdit={handleEditContext} />
        </div>
    </div>
  );
};
