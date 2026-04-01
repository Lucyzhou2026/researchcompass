import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Trash2, ArrowRight, Merge, Save, Database } from 'lucide-react';
import * as ss from 'simple-statistics';
import { VariableConfig } from '../types';

interface DataConfigurationStepProps {
  data: any[];
  variableConfigs: VariableConfig[];
  onUpdateConfigs: (newConfigs: VariableConfig[]) => void;
  onNext: (step?: number) => void;
  onSave?: () => void;
}

export const DataConfigurationStep: React.FC<DataConfigurationStepProps> = ({ 
  data, 
  variableConfigs, 
  onUpdateConfigs,
  onNext,
  onSave
}) => {
  const [selectedVars, setSelectedVars] = useState<string[]>([]);
  const [newDimensionName, setNewDimensionName] = useState('');
  const [showDimensionInput, setShowDimensionInput] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleTypeChange = (name: string, newType: VariableConfig['type']) => {
    const newConfigs = variableConfigs.map(c => 
      c.name === name ? { ...c, type: newType } : c
    );
    onUpdateConfigs(newConfigs);
    setIsSaved(false);
  };

  const toggleSelection = (name: string) => {
    setSelectedVars(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleCreateDimension = () => {
    if (!newDimensionName || selectedVars.length < 2) return;

    const newConfig: VariableConfig = {
      name: newDimensionName,
      type: 'continuous',
      dimension: 'composite',
      sourceVars: selectedVars 
    };

    onUpdateConfigs([...variableConfigs, newConfig]);
    setSelectedVars([]);
    setNewDimensionName('');
    setShowDimensionInput(false);
    setIsSaved(false);
  };

  const handleDeleteVariable = (name: string) => {
      onUpdateConfigs(variableConfigs.filter(c => c.name !== name));
      setSelectedVars(prev => prev.filter(n => n !== name));
      setIsSaved(false);
  };

  const handleSave = () => {
      if (onSave) {
          onSave();
          setIsSaved(true);
          // Reset saved state after 3 seconds
          setTimeout(() => setIsSaved(false), 3000);
      }
  };

  // Calculate Stats for ALL variables
  const statsResults = useMemo(() => {
    return variableConfigs.map(config => {
        const values = data.map(row => {
            const val = row[config.name];
            return typeof val === 'number' ? val : parseFloat(val);
        }).filter(v => !isNaN(v) && v !== null);

        const missingCount = data.length - values.length;

        if (values.length === 0) {
            return {
                ...config,
                mean: '-', stdDev: '-', median: '-', min: '-', max: '-', 
                skewness: '-', kurtosis: '-', missingCount
            };
        }

        try {
            return {
                ...config,
                mean: ss.mean(values).toFixed(2),
                stdDev: ss.standardDeviation(values).toFixed(2),
                median: ss.median(values).toFixed(2),
                min: ss.min(values),
                max: ss.max(values),
                skewness: values.length >= 3 ? ss.sampleSkewness(values).toFixed(2) : '-',
                kurtosis: values.length >= 4 ? ss.sampleKurtosis(values).toFixed(2) : '-',
                missingCount
            };
        } catch (e) {
            return {
                ...config,
                mean: '-', stdDev: '-', median: '-', min: '-', max: '-', 
                skewness: '-', kurtosis: '-', missingCount
            };
        }
    });
  }, [variableConfigs, data]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Main Data Configuration & Stats Panel */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        {/* Header with Data Overview and Actions */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <h4 className="font-semibold text-slate-800 flex items-center text-base">
                    <Database className="w-5 h-5 mr-2 text-blue-600" />
                    数据管理与描述统计
                </h4>
                <div className="flex items-center space-x-4 mt-1 text-xs text-slate-500">
                    <span>总样本量 (N): <strong className="text-slate-700">{data.length}</strong></span>
                    <span>变量总数: <strong className="text-slate-700">{variableConfigs.length}</strong></span>
                    <span>已选择: <strong className="text-blue-600">{selectedVars.length}</strong></span>
                </div>
            </div>
            
            <div className="flex items-center space-x-3">
                 {/* Synthesis Toolbar (Inline if space permits, or separate row) */}
                 {selectedVars.length >= 2 && !showDimensionInput && (
                    <Button size="sm" onClick={() => setShowDimensionInput(true)} variant="outline" className="h-8 text-xs bg-white">
                        <Merge className="w-3 h-3 mr-1.5" />
                        合成新维度
                    </Button>
                )}
                
                {onSave && (
                    <Button 
                        size="sm" 
                        variant={isSaved ? "outline" : "secondary"} 
                        className={`h-8 text-xs ${isSaved ? 'text-green-600 border-green-200 bg-green-50' : ''}`}
                        onClick={handleSave}
                    >
                        <Save className="w-3 h-3 mr-1.5" />
                        {isSaved ? '已保存配置' : '保存配置'}
                    </Button>
                )}
            </div>
        </div>

        {/* Inline Dimension Input */}
        {showDimensionInput && (
            <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex items-center space-x-2 animate-in slide-in-from-top-2">
                <Merge className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-medium text-blue-800">合成新维度:</span>
                <input 
                    type="text" 
                    value={newDimensionName}
                    onChange={(e) => setNewDimensionName(e.target.value)}
                    placeholder="输入维度名称 (如: 学习焦虑)"
                    className="text-xs border border-blue-200 rounded px-2 py-1 w-48 focus:ring-2 focus:ring-blue-500 outline-none"
                    autoFocus
                />
                <Button 
                    size="sm" 
                    onClick={handleCreateDimension} 
                    disabled={!newDimensionName || selectedVars.length < 2}
                    className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                >
                    确认
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowDimensionInput(false)} className="h-7 text-xs">
                    取消
                </Button>
            </div>
        )}
        
        {/* Combined Table */}
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-4 py-3 text-center w-10">
                            <input 
                                type="checkbox" 
                                checked={selectedVars.length === variableConfigs.length && variableConfigs.length > 0}
                                onChange={() => {
                                    if (selectedVars.length === variableConfigs.length) setSelectedVars([]);
                                    else setSelectedVars(variableConfigs.map(c => c.name));
                                }}
                                className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider min-w-[120px]">变量名称</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider min-w-[100px]">类型</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">均值 (M)</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">标准差 (SD)</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">中位数</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Min-Max</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">偏/峰</th>
                        <th className="px-4 py-3 text-center font-semibold text-slate-700 uppercase tracking-wider">操作</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                    {statsResults.map(res => (
                        <tr key={res.name} className={`hover:bg-slate-50 transition-colors ${selectedVars.includes(res.name) ? 'bg-blue-50/50' : ''}`}>
                            <td className="px-4 py-2 text-center">
                                <input 
                                    type="checkbox" 
                                    checked={selectedVars.includes(res.name)}
                                    onChange={() => toggleSelection(res.name)}
                                    className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                            </td>
                            <td className="px-4 py-2 font-medium text-slate-900 max-w-[150px] relative">
                                <div className="group relative">
                                    <span className="truncate block" title={res.name}>{res.name}</span>
                                    {res.dimension === 'composite' && (
                                        <span className="ml-1 inline-block w-2 h-2 rounded-full bg-purple-500" title="合成维度"></span>
                                    )}
                                    {/* Custom Tooltip */}
                                    <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 w-80 p-3 bg-slate-800 text-white text-xs rounded-md shadow-xl break-words transition-all duration-200">
                                        <div className="absolute -top-1 left-4 w-2 h-2 bg-slate-800 transform rotate-45"></div>
                                        {res.name}
                                    </div>
                                </div>
                            </td>
                            <td className="px-4 py-2">
                                <select 
                                    value={res.type}
                                    onChange={(e) => handleTypeChange(res.name, e.target.value as any)}
                                    className="text-[10px] border-none bg-transparent hover:bg-slate-100 rounded px-1 py-0.5 focus:ring-0 cursor-pointer text-slate-600 font-medium w-full"
                                >
                                    <option value="continuous">连续</option>
                                    <option value="categorical">分类</option>
                                    <option value="ordinal">有序</option>
                                    <option value="text">文本</option>
                                </select>
                            </td>
                            <td className="px-4 py-2 text-slate-600">{res.mean}</td>
                            <td className="px-4 py-2 text-slate-600">{res.stdDev}</td>
                            <td className="px-4 py-2 text-slate-600">{res.median}</td>
                            <td className="px-4 py-2 text-slate-600 whitespace-nowrap">{res.min} - {res.max}</td>
                            <td className="px-4 py-2 text-slate-600">{res.skewness}/{res.kurtosis}</td>
                            <td className="px-4 py-2 text-center">
                                <button 
                                    onClick={() => handleDeleteVariable(res.name)}
                                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                                    title="删除变量"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      {/* Variable Types Guide */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-3 flex items-center">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          🔍 变量类型快速指南
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-white rounded-lg p-3 border border-blue-200">
            <div className="font-semibold text-blue-800 mb-1 flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              连续变量
            </div>
            <p className="text-blue-700 mb-1">可以测量、有大小之分的数字</p>
            <div className="text-blue-600 bg-blue-50 rounded px-2 py-1 text-[11px]">
              例如：年龄(18-65岁)、成绩(0-100分)、收入(3000-15000元)
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-3 border border-green-200">
            <div className="font-semibold text-green-800 mb-1 flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              分类变量
            </div>
            <p className="text-green-700 mb-1">只能分不同类别，不能比较大小</p>
            <div className="text-green-600 bg-green-50 rounded px-2 py-1 text-[11px]">
              例如：性别(男/女)、专业(文/理/工)、是否独生子女(是/否)
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-3 border border-purple-200">
            <div className="font-semibold text-purple-800 mb-1 flex items-center">
              <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
              有序变量
            </div>
            <p className="text-purple-700 mb-1">分等级，能比较顺序但不能计算</p>
            <div className="text-purple-600 bg-purple-50 rounded px-2 py-1 text-[11px]">
              例如：满意度(很不满意→非常满意)、年级(大一→大四)、学历(专科→博士)
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-3 border border-orange-200">
            <div className="font-semibold text-orange-800 mb-1 flex items-center">
              <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
              文本变量
            </div>
            <p className="text-orange-700 mb-1">开放式回答，需要另外分析</p>
            <div className="text-orange-600 bg-orange-50 rounded px-2 py-1 text-[11px]">
              例如："请描述您的感受"、"您还有什么建议"等开放题
            </div>
          </div>
        </div>
        <div className="mt-3 text-[11px] text-blue-600 bg-blue-100 rounded px-3 py-2">
          💡 <strong>选择建议：</strong> 如果不确定，连续变量最常见；李克特量表(1-5分)通常设为"有序变量"
        </div>
      </div>

      <div className="flex justify-end pt-4 space-x-3">
        <Button variant="ghost" onClick={() => onNext(3)} className="text-slate-500 text-xs">
            跳过方法选择，直接分析
        </Button>
        <Button onClick={() => onNext()} className="flex items-center">
            下一步：方法选择 <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
