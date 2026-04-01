import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Sparkles } from 'lucide-react';

interface IdeaInputProps {
  onGenerate: (idea: string) => void;
  isLoading: boolean;
}

export const IdeaInput: React.FC<IdeaInputProps> = ({ onGenerate, isLoading }) => {
  const [idea, setIdea] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (idea.trim()) {
      onGenerate(idea);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
      <h2 className="text-xl font-semibold mb-4 text-slate-900">输入您的研究想法</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full h-32 p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-4 outline-none transition-all"
          placeholder="例如：我想研究大学生在网络环境下的学习焦虑，特别是社交媒体使用对学习注意力的影响..."
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          disabled={isLoading}
        />
        <div className="flex justify-end">
          <Button 
            type="submit" 
            disabled={!idea.trim() || isLoading} 
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? '正在生成研究方向...' : '生成研究方向'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
