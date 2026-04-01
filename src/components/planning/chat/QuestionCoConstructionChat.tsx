import React, { useState, useEffect, useRef } from 'react';
import { ChatWindow, Message } from './ChatWindow';
import { ResearchAssistantService, ResearchContext } from '@/services/researchAssistant';
import { Direction } from '@/components/planning/DirectionList';
import { Button } from '@/components/ui/Button';
import { Save, RefreshCw, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { TermTooltip } from '@/components/ui/TermTooltip';
import { useTranslation } from 'react-i18next';

interface QuestionCoConstructionChatProps {
  initialContext: ResearchContext;
  selectedDirection: Direction;
  onConfirm: (questions: string[], context: ResearchContext) => void;
  savedQuestionDraft?: string; // Support persistence
}

export const QuestionCoConstructionChat: React.FC<QuestionCoConstructionChatProps> = ({ 
  initialContext, 
  selectedDirection,
  onConfirm,
  savedQuestionDraft
}) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // The current draft of the research question
  const [questionDraft, setQuestionDraft] = useState(savedQuestionDraft || '');
  // Additional questions (optional)
  const [subQuestions, setSubQuestions] = useState<string[]>([]);
  
  const assistantRef = useRef<ResearchAssistantService>(new ResearchAssistantService(initialContext));

  useEffect(() => {
    assistantRef.current.setStep('question');
    
    // Initialize draft with one of the questions from the direction or a template
    // Only if not already saved
    if (!questionDraft) {
        const initialDraft = selectedDirection.questions[0] || '';
        setQuestionDraft(initialDraft);
    }

    // Init chat if empty
    if (messages.length === 0) {
        const initChat = async () => {
            setIsLoading(true);
            const content = `我们已经确定了方向：“${selectedDirection.title}”。\n\n现在，让我们来打磨您的核心研究问题。我在右侧为您准备了一个初稿，基于我们之前的讨论。您觉得这个表述准确吗？`;
            
            const aiMsg: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: content,
                timestamp: Date.now()
            };
            setMessages([aiMsg]);
            setIsLoading(false);
        };
        initChat();
    }
  }, [selectedDirection]);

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
      const response = await assistantRef.current.processMessage(text, chatHistory);
      const aiMsg: Message = {
        id: response.id,
        role: 'assistant',
        content: response.content,
        timestamp: response.timestamp
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQualityCheck = async () => {
      // Simulate sending the draft to AI for review
      setIsLoading(true);
      const reviewMsg = `请帮我检查一下这个问题：“${questionDraft}”`;
      
      const userMsg: Message = {
          id: Date.now().toString(),
          role: 'user',
          content: "帮我检查一下这个问题质量。",
          timestamp: Date.now()
      };
      setMessages(prev => [...prev, userMsg]);

      const chatHistory = messages.map(m => ({
          id: m.id,
          role: m.role,
          content: typeof m.content === 'string' ? m.content : '',
          timestamp: m.timestamp
      }));
      const response = await assistantRef.current.processMessage(reviewMsg, chatHistory);
      const aiMsg: Message = {
          id: response.id,
          role: 'assistant',
          content: response.content,
          timestamp: response.timestamp
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);
  };

  const handleSave = () => {
      // Gather all questions
      const allQuestions = [questionDraft, ...subQuestions].filter(q => q.trim());
      onConfirm(allQuestions, assistantRef.current.getContext());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[650px]">
        {/* Left: Chat for Guidance */}
        <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-600 p-1 rounded">AI</span>
                    {t('planning.question.ai_title')}
                </h3>
            </div>
            <div className="flex-1 overflow-hidden">
                <ChatWindow
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    isLoading={isLoading}
                    className="h-full border-0 shadow-none rounded-none"
                    placeholder="例如：我想把研究对象限定在‘大四学生’..."
                />
            </div>
        </div>

        {/* Right: Question Editor */}
        <div className="flex flex-col h-full space-y-4">
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-amber-900 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        {t('planning.question.editor_title')}
                    </h3>
                    <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={handleQualityCheck}
                        className="bg-white hover:bg-amber-100 text-amber-700 border-amber-200 text-xs"
                    >
                        <Sparkles className="w-3 h-3 mr-1" />
                        {t('planning.question.check_quality')}
                    </Button>
                </div>
                
                <div className="flex-1 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-2">
                            {t('planning.question.main_question')}
                        </label>
                        <textarea
                            value={questionDraft}
                            onChange={(e) => setQuestionDraft(e.target.value)}
                            className="w-full h-48 p-4 rounded-lg border border-amber-200 bg-white focus:ring-2 focus:ring-amber-400 focus:border-transparent resize-none text-slate-800 leading-relaxed shadow-sm text-base"
                            placeholder={t('planning.question.placeholder')}
                        />
                        <div className="flex items-start gap-2 mt-3 text-xs text-amber-700 bg-amber-100/50 p-3 rounded-lg">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p>
                                {t('planning.question.tip')}
                                <span className="font-semibold mx-1">{t('planning.question.tip_subjects')}</span> ({initialContext.subjects || '如大学生'})、
                                <span className="font-semibold mx-1">{t('planning.question.tip_vars')}</span> ({initialContext.variables.join('、') || '如焦虑'}) 
                                {t('planning.question.tip_relation')}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-auto pt-6 flex items-center justify-between border-t border-amber-200/50">
                    <span className="text-xs text-amber-700">
                        您可以直接修改文本，或在左侧告诉AI您的想法
                    </span>
                    <Button 
                        onClick={handleSave}
                        disabled={!questionDraft.trim()}
                        className="bg-amber-600 hover:bg-amber-700 text-white shadow-md px-6"
                    >
                        <Save className="w-4 h-4 mr-2" />
                        {t('planning.question.save')}
                    </Button>
                </div>
            </div>

            {/* Context Summary Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600">
                <h4 className="font-semibold text-slate-800 mb-2">{t('planning.question.context_summary')}</h4>
                <ul className="space-y-1 list-disc list-inside">
                    <li><span className="font-medium">{t('planning.question.paradigm')}</span> <TermTooltip term={initialContext.paradigm === 'quantitative' ? '量化范式' : '质性范式'}>{initialContext.paradigm}</TermTooltip></li>
                    <li><span className="font-medium">{t('planning.question.direction')}</span> {selectedDirection.title}</li>
                    <li><span className="font-medium">{t('planning.question.subjects')}</span> {initialContext.subjects || '未定'}</li>
                </ul>
            </div>
        </div>
    </div>
  );
};
