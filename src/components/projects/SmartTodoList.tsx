import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, Download, FileText } from 'lucide-react';
import { Project, TodoItem, projectService } from '@/services/projectService';
import { Button } from '@/components/ui/Button';

interface SmartTodoListProps {
  project: Project;
  onUpdate: (updatedProject: Project) => void;
}

export const SmartTodoList: React.FC<SmartTodoListProps> = ({ project, onUpdate }) => {
  const [newTodoText, setNewTodoText] = useState('');

  const handleToggleTodo = (todoId: string) => {
    if (!project.todos) return;
    
    const updatedTodos = project.todos.map(todo => 
      todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
    );
    
    const updatedProject = projectService.updateProject(project.id, { todos: updatedTodos });
    onUpdate(updatedProject);
  };

  const handleAddTodo = () => {
    if (!newTodoText.trim()) return;
    
    const newTodo: TodoItem = {
      id: Math.random().toString(36).substr(2, 9),
      text: newTodoText,
      completed: false,
      type: 'custom'
    };
    
    const updatedTodos = [...(project.todos || []), newTodo];
    const updatedProject = projectService.updateProject(project.id, { todos: updatedTodos });
    onUpdate(updatedProject);
    setNewTodoText('');
  };

  const handleDeleteTodo = (todoId: string) => {
    if (!project.todos) return;
    const updatedTodos = project.todos.filter(todo => todo.id !== todoId);
    const updatedProject = projectService.updateProject(project.id, { todos: updatedTodos });
    onUpdate(updatedProject);
  };

  const handleExport = () => {
    if (!project.todos) return;
    
    const content = `# ${project.name} - 研究待办清单\n\n` + 
      project.todos.map(t => `- [${t.completed ? 'x' : ' '}] ${t.text}`).join('\n');
      
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}_todos.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const progress = project.progress || 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center">
            <CheckSquare className="w-5 h-5 mr-2 text-blue-600" />
            智能研究待办清单
          </h3>
          <div className="flex items-center mt-2 space-x-2">
            <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-slate-500">{progress}% 完成</span>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          导出清单
        </Button>
      </div>

      <div className="space-y-3 mb-6">
        {project.todos?.map(todo => (
          <div key={todo.id} className="flex items-start group">
            <button 
              onClick={() => handleToggleTodo(todo.id)}
              className={`mt-1 mr-3 flex-shrink-0 transition-colors ${todo.completed ? 'text-blue-600' : 'text-slate-300 hover:text-blue-500'}`}
            >
              {todo.completed ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
            </button>
            <span className={`flex-1 text-sm ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
              {todo.text}
            </span>
            <button 
              onClick={() => handleDeleteTodo(todo.id)}
              className="ml-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {(!project.todos || project.todos.length === 0) && (
            <div className="text-center py-8 text-slate-400 text-sm italic">
                暂无待办任务，请完善项目信息以自动生成
            </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          placeholder="添加自定义任务..."
          className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
        />
        <Button size="sm" onClick={handleAddTodo} disabled={!newTodoText.trim()}>
          <Plus className="w-4 h-4 mr-1" />
          添加
        </Button>
      </div>
    </div>
  );
};
