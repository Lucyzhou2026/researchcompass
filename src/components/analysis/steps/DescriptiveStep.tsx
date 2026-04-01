import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { BarChart2, Download, Search, Filter, Info, ChevronDown, ChevronRight, PieChart, Activity, Layers, Table, ArrowRight } from 'lucide-react';
import * as ss from 'simple-statistics';
import { VariableConfig } from '../types';

interface DescriptiveStepProps {
  data: any[];
  variableConfigs: VariableConfig[];
  onNext: () => void;
  onBack: () => void;
}

interface StatsResult {
    name: string;
    mean: number | string;
    stdDev: number | string;
    median: number | string;
    min: number | string;
    max: number | string;
    skewness: number | string;
    kurtosis: number | string;
    missingCount: number;
}

export const DescriptiveStep: React.FC<DescriptiveStepProps> = ({ 
  data, 
  variableConfigs, 
  onNext,
  onBack 
}) => {
  const [selectedVars, setSelectedVars] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<VariableConfig['type'] | 'all'>('all');

  // Filtered Variable List
  const filteredConfigs = useMemo(() => {
    return variableConfigs.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || c.type === filterType;
        return matchesSearch && matchesType;
    });
  }, [variableConfigs, searchTerm, filterType]);

  // Calculate Stats for Selected Variables
  const statsResults = useMemo(() => {
    return selectedVars.map(varName => {
        const values = data.map(row => {
            const val = row[varName];
            return typeof val === 'number' ? val : parseFloat(val);
        }).filter(v => !isNaN(v) && v !== null);

        const missingCount = data.length - values.length;

        if (values.length === 0) {
            return {
                name: varName,
                mean: '-', stdDev: '-', median: '-', min: '-', max: '-', 
                skewness: '-', kurtosis: '-', missingCount
            };
        }

        try {
            return {
                name: varName,
                mean: ss.mean(values).toFixed(3),
                stdDev: ss.standardDeviation(values).toFixed(3),
                median: ss.median(values).toFixed(3),
                min: ss.min(values),
                max: ss.max(values),
                skewness: values.length >= 3 ? ss.sampleSkewness(values).toFixed(3) : '-',
                kurtosis: values.length >= 4 ? ss.sampleKurtosis(values).toFixed(3) : '-',
                missingCount
            };
        } catch (e) {
            return {
                name: varName,
                mean: '-', stdDev: '-', median: '-', min: '-', max: '-', 
                skewness: '-', kurtosis: '-', missingCount
            };
        }
    });
  }, [selectedVars, data]);

  // Visualization Recommendations (Simplified for Demo)
  const recommendations = useMemo(() => {
      if (selectedVars.length === 0) return [];
      const recs = [];
      if (selectedVars.length === 1) {
          recs.push({ title: '直方图 (Histogram)', icon: <BarChart2 className="w-4 h-4" />, desc: '查看单变量分布情况，检验正态性。' });
          recs.push({ title: '箱线图 (Boxplot)', icon: <Activity className="w-4 h-4" />, desc: '识别异常值和分布的离散程度。' });
      } else if (selectedVars.length === 2) {
          recs.push({ title: '散点图 (Scatter)', icon: <Activity className="w-4 h-4" />, desc: '观察双变量间的相关关系。' });
          recs.push({ title: '分组箱线图', icon: <Layers className="w-4 h-4" />, desc: '比较不同类别间的分布差异。' });
      } else {
          recs.push({ title: '热力图 (Heatmap)', icon: <PieChart className="w-4 h-4" />, desc: '快速观察多变量间的相关矩阵。' });
          recs.push({ title: '散点图矩阵', icon: <Layers className="w-4 h-4" />, desc: '全方位观察多变量间的相互关系。' });
      }
      return recs;
  }, [selectedVars]);

  const toggleVar = (name: string) => {
    setSelectedVars(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const selectAllContinuous = () => {
    const contVars = variableConfigs.filter(c => c.type === 'continuous').map(c => c.name);
    setSelectedVars(contVars);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-green-50 p-4 rounded-lg border border-green-100 flex items-start space-x-3">
        <Activity className="w-5 h-5 text-green-600 mt-0.5" />
        <div>
            <h3 className="text-lg font-medium text-green-900 mb-1">步骤 2: 描述性统计与可视化预览</h3>
            <p className="text-sm text-green-700">
                在这里您可以多选任意变量来查看其基本统计指标和可视化图表。
                系统会根据您选择的变量数量和类型提供智能的可视化推荐。
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Variable Selection Panel */}
        <div className="lg:col-span-1 space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <h4 className="font-semibold text-slate-800 mb-4 flex items-center">
                    <Filter className="w-4 h-4 mr-2" />
                    变量选择面板
                </h4>

                {/* Search & Filter */}
                <div className="space-y-3 mb-4">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="搜索变量名称..." 
                            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as any)}
                        className="w-full p-2 border border-slate-200 rounded-md text-sm"
                    >
                        <option value="all">所有类型</option>
                        <option value="continuous">连续变量</option>
                        <option value="categorical">分类变量</option>
                        <option value="ordinal">有序变量</option>
                    </select>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 mb-4">
                    <Button size="sm" variant="outline" className="text-xs h-8" onClick={selectAllContinuous}>
                        全选连续变量
                    </Button>
                    <Button size="sm" variant="ghost" className="text-xs h-8" onClick={() => setSelectedVars([])}>
                        清空选择
                    </Button>
                </div>

                {/* Variable List */}
                <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {filteredConfigs.map(c => (
                        <label 
                            key={c.name} 
                            className={`flex items-center p-2 rounded-md cursor-pointer transition-colors ${selectedVars.includes(c.name) ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'}`}
                        >
                            <input 
                                type="checkbox" 
                                checked={selectedVars.includes(c.name)}
                                onChange={() => toggleVar(c.name)}
                                className="rounded text-blue-600 focus:ring-blue-500 mr-2"
                            />
                            <span className="text-sm truncate" title={c.name}>{c.name}</span>
                            <span className="ml-auto text-[10px] uppercase text-slate-400 font-bold">{c.type.substring(0, 3)}</span>
                        </label>
                    ))}
                    {filteredConfigs.length === 0 && (
                        <p className="text-center text-slate-400 py-4 text-xs">未找到匹配变量</p>
                    )}
                </div>
            </div>
        </div>

        {/* Stats Table & Visualizations */}
        <div className="lg:col-span-3 space-y-6">
            {/* Stats Table */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <h4 className="font-semibold text-slate-800 flex items-center">
                        <Table className="w-4 h-4 mr-2" />
                        描述性统计指标
                    </h4>
                    <Button size="sm" variant="ghost" className="h-8 text-slate-500 hover:text-blue-600">
                        <Download className="w-4 h-4 mr-2" />
                        导出表格
                    </Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-xs">
                        <thead className="bg-white">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">变量名称</th>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">均值 (M)</th>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">标准差 (SD)</th>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">中位数</th>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">范围 (Min-Max)</th>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">偏度/峰度</th>
                                <th className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">缺失值</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {statsResults.map(res => (
                                <tr key={res.name} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 font-medium text-slate-900">{res.name}</td>
                                    <td className="px-4 py-3 text-slate-600">{res.mean}</td>
                                    <td className="px-4 py-3 text-slate-600">{res.stdDev}</td>
                                    <td className="px-4 py-3 text-slate-600">{res.median}</td>
                                    <td className="px-4 py-3 text-slate-600">{res.min} - {res.max}</td>
                                    <td className="px-4 py-3 text-slate-600">{res.skewness} / {res.kurtosis}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${res.missingCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                                            {res.missingCount}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {selectedVars.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400 italic">
                                        请在左侧面板选择变量以开始计算统计指标
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Visual Recommendations */}
            <div className="space-y-3">
                <h4 className="font-semibold text-slate-800 flex items-center">
                    <BarChart2 className="w-4 h-4 mr-2 text-blue-600" />
                    智能可视化推荐
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommendations.map((rec, i) => (
                        <div key={i} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm hover:border-blue-400 transition-all cursor-pointer group">
                            <div className="flex items-center mb-2 text-blue-600">
                                {rec.icon}
                                <span className="ml-2 font-medium text-slate-900 group-hover:text-blue-600">{rec.title}</span>
                            </div>
                            <p className="text-xs text-slate-500 mb-4">{rec.desc}</p>
                            <div className="flex justify-between items-center">
                                <Button size="sm" variant="outline" className="text-[10px] h-7 px-2">生成预览</Button>
                                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-1 text-slate-400 hover:text-blue-500" title="下载为 PNG"><Download className="w-3.5 h-3.5" /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {selectedVars.length === 0 && (
                        <div className="col-span-full py-8 text-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl">
                            选择变量后，系统将在此为您生成可视化推荐卡片。
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      <div className="flex justify-between pt-6 border-t border-slate-100">
        <Button variant="ghost" onClick={onBack}>
            上一步
        </Button>
        <Button onClick={onNext}>
            确认并继续 <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
