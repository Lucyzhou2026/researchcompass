import React, { useState, useEffect, useRef } from 'react';
import { ChatWindow, Message } from './ChatWindow';
import { ResearchAssistantService, ResearchContext } from '@/services/researchAssistant';
import { Direction } from '@/components/planning/DirectionList';
import { Button } from '@/components/ui/Button';
import { Check, ArrowRight, BookOpen, ThumbsDown, AlertCircle, HelpCircle, RotateCcw, Star } from 'lucide-react';
import { TermTooltip } from '@/components/ui/TermTooltip';
import { useTranslation } from 'react-i18next';

interface DirectionSelectionChatProps {
  initialContext: ResearchContext;
  onSelect: (direction: Direction, context: ResearchContext) => void;
  savedSelectedDirectionId?: string; // Support persistence
}

export const DirectionSelectionChat: React.FC<DirectionSelectionChatProps> = ({ 
  initialContext, 
  onSelect,
  savedSelectedDirectionId
}) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [directions, setDirections] = useState<Direction[]>([]);
  const [selectedDirectionId, setSelectedDirectionId] = useState<string | null>(savedSelectedDirectionId || null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('favorite_directions')
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return []
    }
  });
  
  const assistantRef = useRef<ResearchAssistantService>(new ResearchAssistantService(initialContext));

  useEffect(() => {
    assistantRef.current.setStep('direction');
    
    // Initial prompt to generate directions
    const initChat = async () => {
      setIsLoading(true);
      const response = await assistantRef.current.processMessage("好的，请根据之前的讨论为我生成研究方向。", []);
      
      const aiMsg: Message = {
        id: response.id,
        role: 'assistant',
        content: response.content,
        timestamp: response.timestamp
      };
      setMessages([aiMsg]);

      if (response.data && response.data.type === 'directions') {
          setDirections(response.data.payload);
      }
      
      setIsLoading(false);
    };
    
    // Only init if no messages or restoring
    if (messages.length === 0) {
        initChat();
    }
  }, []);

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
      
      // If AI regenerates directions
      if (response.data && response.data.type === 'directions') {
          setDirections(response.data.payload);
          setSelectedDirectionId(null); // Reset selection on new directions
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = (type: 'variable' | 'method' | 'interest') => {
      let text = '';
      switch(type) {
          case 'variable': text = t('planning.direction.feedback_var'); break;
          case 'method': text = t('planning.direction.feedback_method'); break;
          case 'interest': text = t('planning.direction.feedback_interest'); break;
      }
      handleSendMessage(text);
  };

  const handleRegenerate = () => {
    if (isLoading) return
    handleSendMessage(t('planning.direction.regenerate_prompt'))
  }

  const toggleFavorite = (id: string) => {
    setFavoriteIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      localStorage.setItem('favorite_directions', JSON.stringify(next))
      return next
    })
  }

  const handleSelect = (direction: Direction) => {
      setSelectedDirectionId(direction.id);
      const confirmMsg: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `您选择了方向：“${direction.title}”。\n这个方向非常有潜力！接下来我们将进入“问题细化”阶段，一起打磨具体的研究问题。`,
          timestamp: Date.now()
      };
      setMessages(prev => [...prev, confirmMsg]);
  };

  const handleProceed = () => {
      if (selectedDirectionId) {
          const selected = directions.find(d => d.id === selectedDirectionId);
          if (selected) {
              onSelect(selected, assistantRef.current.getContext());
          }
      }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
        <div className="bg-purple-50 border border-purple-100 rounded-lg p-4 mb-2 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-purple-800 mb-1">{t('planning.direction.title')}</h3>
              <p className="text-sm text-purple-600">
              {t('planning.direction.desc')}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleRegenerate} isLoading={isLoading} className="shrink-0">
              <RotateCcw className="w-4 h-4 mr-2" />
              {t('planning.direction.regenerate')}
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[600px]">
            {/* Chat Area */}
            <div className="lg:col-span-1 h-full flex flex-col">
                <ChatWindow
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    isLoading={isLoading}
                    className="flex-1 min-h-0"
                    placeholder={t('planning.direction.placeholder')}
                />
                
                {/* Structured Feedback Buttons */}
                <div className="mt-2 grid grid-cols-3 gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleFeedback('variable')} className="text-xs px-1 h-auto py-2 flex flex-col gap-1 hover:bg-red-50 hover:text-red-600 border-slate-200">
                        <AlertCircle className="w-4 h-4" />
                        {t('planning.direction.feedback_var')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleFeedback('method')} className="text-xs px-1 h-auto py-2 flex flex-col gap-1 hover:bg-orange-50 hover:text-orange-600 border-slate-200">
                        <HelpCircle className="w-4 h-4" />
                        {t('planning.direction.feedback_method')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleFeedback('interest')} className="text-xs px-1 h-auto py-2 flex flex-col gap-1 hover:bg-slate-100 border-slate-200">
                        <ThumbsDown className="w-4 h-4" />
                        {t('planning.direction.feedback_interest')}
                    </Button>
                </div>
            </div>

            {/* Directions Display Area */}
            <div className="lg:col-span-2 overflow-y-auto p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                {directions.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <BookOpen className="w-12 h-12 mb-4 opacity-50" />
                        <p>{t('planning.direction.loading')}</p>
                    </div>
                ) : (
                    directions.map((dir) => (
                        <div 
                            key={dir.id}
                            onClick={() => handleSelect(dir)}
                            className={`relative p-5 rounded-xl border-2 transition-all cursor-pointer hover:shadow-md ${
                                selectedDirectionId === dir.id 
                                ? 'border-blue-500 bg-white ring-2 ring-blue-100' 
                                : 'border-slate-200 bg-white hover:border-blue-300'
                            }`}
                        >
                            {selectedDirectionId === dir.id && (
                                <div className="absolute top-4 left-4 bg-blue-600 text-white p-1 rounded-full">
                                    <Check className="w-4 h-4" />
                                </div>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleFavorite(dir.id)
                              }}
                              className="absolute top-4 right-4 p-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50"
                              aria-label={favoriteIds.includes(dir.id) ? t('planning.direction.unfavorite') : t('planning.direction.favorite')}
                            >
                              <Star className={`w-4 h-4 ${favoriteIds.includes(dir.id) ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
                            </button>
                            <h4 className="font-bold text-slate-900 mb-2 pr-12 pl-10">{dir.title}</h4>
                            <p className="text-sm text-slate-600 mb-4 leading-relaxed">{dir.description}</p>
                            
                            <div className="space-y-2">
                                <div className="flex items-start text-xs">
                                    <span className="font-semibold text-slate-500 w-16 shrink-0">{t('planning.direction.core_vars')}</span>
                                    <span className="text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{dir.coreVariables}</span>
                                </div>
                                <div className="flex items-start text-xs">
                                    <span className="font-semibold text-slate-500 w-16 shrink-0">{t('planning.direction.methods')}</span>
                                    <div className="flex flex-wrap gap-1">
                                        {dir.methods.map(m => (
                                            <TermTooltip key={m} term={m}>
                                                <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 hover:bg-blue-100 transition-colors cursor-help">{m}</span>
                                            </TermTooltip>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

        {selectedDirectionId && (
            <div className="flex justify-end animate-in fade-in slide-in-from-bottom-4 pt-4 border-t border-slate-100">
                <Button 
                    onClick={handleProceed}
                    className="bg-green-600 hover:bg-green-700 text-white shadow-lg px-8 py-3 rounded-full flex items-center gap-2"
                >
                    <span>{t('planning.direction.confirm')}</span>
                    <ArrowRight className="w-4 h-4" />
                </Button>
            </div>
        )}
    </div>
  );
};
