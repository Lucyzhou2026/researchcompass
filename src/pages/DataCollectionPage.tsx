import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, CheckCircle, Circle, Download, Calculator, FileText, Database } from 'lucide-react';

export const DataCollectionPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const projectId = location.state?.projectId;
  const [activeTab, setActiveTab] = useState<'methods' | 'tools' | 'calculator' | 'checklist'>('methods');

  const checklistItems = [
    { id: 1, text: '明确数据收集的目标与范围', completed: true },
    { id: 2, text: '确定目标总体与样本特征', completed: false },
    { id: 3, text: '选择合适的抽样方法', completed: false },
    { id: 4, text: '设计数据收集工具 (问卷/访谈提纲)', completed: false },
    { id: 5, text: '进行预测试 (Pilot Test)', completed: false },
    { id: 6, text: '申请伦理审查 (IRB)', completed: false },
    { id: 7, text: '正式收集数据', completed: false },
    { id: 8, text: '数据录入与清洗', completed: false },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Button variant="ghost" onClick={() => navigate(-1)} className="pl-0 text-slate-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" /> 返回项目
      </Button>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">数据收集辅助</h1>
          <p className="text-slate-600">为您的研究提供全方位的数据收集支持工具</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium">
            当前项目 ID: {projectId || '未关联项目'}
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Navigation */}
        <div className="w-64 flex-shrink-0 space-y-2">
            {[
                { id: 'methods', label: '推荐方法', icon: Database },
                { id: 'tools', label: '常用量表模板', icon: FileText },
                { id: 'calculator', label: '样本量计算器', icon: Calculator },
                { id: 'checklist', label: '执行清单', icon: CheckCircle },
            ].map(item => (
                <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center p-3 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === item.id 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                >
                    <item.icon className="w-4 h-4 mr-3" />
                    {item.label}
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-8 min-h-[500px]">
            {activeTab === 'methods' && (
                <div>
                    <h2 className="text-xl font-bold mb-6">推荐数据收集方法</h2>
                    <div className="grid gap-6">
                        <div className="border border-slate-200 rounded-lg p-5 hover:border-blue-300 transition-colors cursor-pointer">
                            <h3 className="font-semibold text-lg mb-2 text-blue-800">问卷调查法 (Survey)</h3>
                            <p className="text-slate-600 text-sm mb-4">适用于量化研究，通过标准化问卷收集大量样本数据，适合描述现状或检验假设。</p>
                            <Button size="sm" variant="outline">查看详情指南</Button>
                        </div>
                        <div className="border border-slate-200 rounded-lg p-5 hover:border-purple-300 transition-colors cursor-pointer">
                            <h3 className="font-semibold text-lg mb-2 text-purple-800">深度访谈法 (In-depth Interview)</h3>
                            <p className="text-slate-600 text-sm mb-4">适用于质性研究，通过与受访者的一对一交流，深入了解其观点、经历和动机。</p>
                            <Button size="sm" variant="outline">查看详情指南</Button>
                        </div>
                         <div className="border border-slate-200 rounded-lg p-5 hover:border-green-300 transition-colors cursor-pointer">
                            <h3 className="font-semibold text-lg mb-2 text-green-800">实验法 (Experiment)</h3>
                            <p className="text-slate-600 text-sm mb-4">通过操纵自变量来观察因变量的变化，是确立因果关系最有力的工具。</p>
                            <Button size="sm" variant="outline">查看详情指南</Button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'tools' && (
                <div>
                    <h2 className="text-xl font-bold mb-6">常用量表与模板</h2>
                    <div className="space-y-4">
                        {[
                            { name: '大五人格量表 (Big Five Inventory)', type: '心理学', downloads: 1205 },
                            { name: '一般自我效能感量表 (GSES)', type: '心理学', downloads: 890 },
                            { name: '工作满意度量表 (JSS)', type: '管理学', downloads: 650 },
                            { name: '感知压力量表 (PSS-10)', type: '健康', downloads: 920 },
                        ].map((tool, i) => (
                            <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg border border-slate-100">
                                <div>
                                    <div className="font-medium text-slate-800">{tool.name}</div>
                                    <div className="text-xs text-slate-500 mt-1">{tool.type} · {tool.downloads} 次下载</div>
                                </div>
                                <Button size="sm" variant="ghost" className="text-blue-600 hover:bg-blue-100">
                                    <Download className="w-4 h-4 mr-2" /> 下载 Word
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'calculator' && (
                <div>
                    <h2 className="text-xl font-bold mb-6">样本量计算器</h2>
                    <div className="max-w-md bg-slate-50 p-6 rounded-xl border border-slate-200">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">置信水平 (Confidence Level)</label>
                                <select className="w-full border-slate-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                                    <option>95%</option>
                                    <option>99%</option>
                                    <option>90%</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">置信区间 (Margin of Error)</label>
                                <div className="relative">
                                    <input type="number" defaultValue={5} className="w-full border-slate-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm pr-8" />
                                    <span className="absolute right-3 top-2 text-slate-500 text-sm">%</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">总体规模 (Population Size)</label>
                                <input type="number" placeholder="如果不确定请留空" className="w-full border-slate-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" />
                            </div>
                            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                计算所需样本量
                            </Button>
                            <div className="mt-4 pt-4 border-t border-slate-200 text-center">
                                <span className="text-sm text-slate-500">建议最小样本量:</span>
                                <div className="text-3xl font-bold text-blue-600 mt-1">384</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'checklist' && (
                <div>
                    <h2 className="text-xl font-bold mb-6">数据收集执行清单</h2>
                    <div className="space-y-3">
                        {checklistItems.map(item => (
                            <div key={item.id} className="flex items-center p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 transition-colors ${item.completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 text-transparent'}`}>
                                    <CheckCircle className="w-3.5 h-3.5" />
                                </div>
                                <span className={`text-sm ${item.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
