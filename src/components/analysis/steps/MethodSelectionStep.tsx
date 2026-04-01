import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Search, BrainCircuit, List, ArrowRight, Info, CheckCircle2 } from 'lucide-react';
import { VariableConfig } from '../types';
import { generateMethodRecommendations } from '@/services/aiService';

interface MethodSelectionStepProps {
  variableConfigs: VariableConfig[];
  onNext: (method: string) => void;
  onBack: () => void;
}

const ALL_METHODS = [
    { 
        id: 'correlation', 
        name: '皮尔逊相关分析 (Pearson Correlation)', 
        type: 'relationship', 
        desc: '想知道两个变量是否一起变化？比如学习时间越长，成绩是否越高？这个方法帮你找到变量间的"共舞"关系。',
        details: { 
            conditions: ['两个都是数字变量（如年龄、分数）', '数据大致呈正态分布'], 
            example: '研究"每天学习时间"与"期末考试成绩"的关系：会发现学习时间越长，成绩通常越高',
            what_it_does: '计算相关系数r（-1到1之间），告诉你变量关系的强度和方向',
            interpretation: 'r>0：正相关（一个增加，另一个也增加）；r<0：负相关；|r|>0.5：较强关系；|r|<0.3：较弱关系',
            why_use_it: '这是最简单的关系分析方法，适合探索两个变量是否存在关联'
        } 
    },
    { 
        id: 'spearman', 
        name: '斯皮尔曼相关分析 (Spearman Correlation)', 
        type: 'relationship', 
        desc: '当数据不符合正态分布时，用这个"非参数"方法。它关注排名的关系，而不是具体数值。',
        details: { 
            conditions: ['变量可以是数字或等级（如满意度1-5分）', '不要求数据正态分布'], 
            example: '研究"班级排名"与"学习满意度"：第一名不一定最满意，但排名相近的学生满意度可能相似',
            what_it_does: '计算等级相关系数，衡量两个变量的排名关系',
            interpretation: '和皮尔逊相关类似，但对异常值不敏感，更适合等级数据',
            why_use_it: '当你的数据不是正态分布，或者包含等级、评分数据时，这个方法更稳健'
        } 
    },
    { 
        id: 'ttest_ind', 
        name: '独立样本T检验 (Independent T-Test)', 
        type: 'difference', 
        desc: '想比较两组人有没有差别？比如男生和女生的学习动机是否不同？这个方法告诉你差异是否"真实存在"。',
        details: { 
            conditions: ['只有两组（如男女、实验组对照组）', '比较的是平均分（如动机得分）', '数据大致正态分布'], 
            example: '比较"男生"和"女生"的学习焦虑得分：发现女生平均分85分，男生80分，这个5分差异是否显著？',
            what_it_does: '计算t值和p值，判断两组均值差异是否统计学显著',
            interpretation: 'p<0.05：差异显著（两组真的不同）；p>0.05：差异不显著（可能是随机波动）',
            why_use_it: '这是比较两组差异的基础方法，简单易懂，适合初学者'
        } 
    },
    { 
        id: 'ttest_paired', 
        name: '配对样本T检验 (Paired T-Test)', 
        type: 'difference', 
        desc: '同一批人前后对比！比如培训前后、实验前后，看看有没有真正改变。',
        details: { 
            conditions: ['同一组人测量两次', '比较的是变化量', '变化量大致正态分布'], 
            example: '20名学生培训前后的"批判思维得分"对比：培训前平均70分，培训后75分，这5分提升是否真实？',
            what_it_does: '计算每个人前后的差异，然后检验这些差异是否显著不为0',
            interpretation: 'p<0.05：真有变化；p>0.05：变化可能是偶然的',
            why_use_it: '当你有前后对比数据时，这个方法能控制个体差异，比独立T检验更有说服力'
        } 
    },
    { 
        id: 'anova', 
        name: '单因素方差分析 (One-way ANOVA)', 
        type: 'difference', 
        desc: '三组或以上比较！比如大一、大二、大三的学习投入有没有差异？避免多次T检验的麻烦。',
        details: { 
            conditions: ['三组或更多组', '比较的是平均分', '各组方差相似'], 
            example: '比较四个专业学生的"创新能力"：计算机、心理学、经济学、文学，哪个专业学生创新能力最强？',
            what_it_does: '检验多组均值是否存在显著差异，如果显著，还需后续检验找出具体哪两组不同',
            interpretation: 'p<0.05：至少有两组存在显著差异（需要进一步分析具体是哪两组）',
            why_use_it: '一次分析就能比较多个组别，比做多次T检验更准确、更方便'
        } 
    },
    { 
        id: 'regression_linear', 
        name: '简单线性回归 (Linear Regression)', 
        type: 'prediction', 
        desc: '不只是看关系，还要预测！知道学习时间，能预测考试成绩吗？告诉你预测的准确程度。',
        details: { 
            conditions: ['一个预测变量（如学习时间）', '一个结果变量（如考试成绩）', '线性关系'], 
            example: '用"每日学习时间"预测"期末考试成绩"：学习时间每增加1小时，成绩平均提高多少分？',
            what_it_does: '建立数学模型Y=a+bX，量化预测变量对结果的影响程度',
            interpretation: 'R²表示预测准确度（0-1），越接近1预测越准；b值表示每增加1单位X，Y变化多少',
            why_use_it: '想知道一个因素如何具体影响结果，以及预测的准确性'
        } 
    },
    { 
        id: 'regression_multi', 
        name: '多元线性回归 (Multiple Regression)', 
        type: 'prediction', 
        desc: '多个因素一起预测！学习成绩受学习时间、基础能力、家庭背景共同影响，哪个因素最重要？',
        details: { 
            conditions: ['多个预测变量', '一个结果变量', '变量间无严重相关'], 
            example: '用"学习时间"、"基础能力"、"学习动机"共同预测"学业成就"：哪个因素对成绩影响最大？',
            what_it_does: '同时考虑多个变量的影响，找出每个变量的独立贡献',
            interpretation: '每个变量的回归系数表示控制其他变量后，该变量的独立影响',
            why_use_it: '现实问题往往是多因素共同作用，这个方法能找出最重要的影响因素'
        } 
    },
    { 
        id: 'chi_square', 
        name: '卡方检验 (Chi-Square Test)', 
        type: 'relationship', 
        desc: '分类变量的关系！比如性别与专业选择有关吗？文科生和理科生的就业偏好不同吗？',
        details: { 
            conditions: ['两个都是分类变量（如性别、专业）', '每类期望人数>5'], 
            example: '研究"性别"与"是否选择STEM专业"：男生选STEM的比例是否显著高于女生？',
            what_it_does: '检验两个分类变量是否独立，还是存在关联',
            interpretation: 'p<0.05：两个变量有关联；p>0.05：两个变量独立',
            why_use_it: '当你的数据是"类别"而不是"数字"时，这是检验关系的标准方法'
        } 
    },
];

export const MethodSelectionStep: React.FC<MethodSelectionStepProps> = ({ 
  variableConfigs, 
  onNext,
  onBack 
}) => {
  const [researchQuestion, setResearchQuestion] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recommendedMethods, setRecommendedMethods] = useState<any[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [hoveredMethod, setHoveredMethod] = useState<string | null>(null);

  const handleAIAnalyze = async () => {
      if (!researchQuestion.trim()) return;
      setIsAnalyzing(true);
      
      try {
          const recommendations = await generateMethodRecommendations(researchQuestion, variableConfigs);
          // Map AI recommendations to our internal IDs if possible, or use AI provided structure
          // For now, we will use the AI structure but try to match IDs for execution
          const mappedRecs = recommendations.map(rec => {
              // Simple heuristic to map AI method name to internal ID
              const internalMatch = ALL_METHODS.find(m => 
                  rec.methodName.includes(m.name) || 
                  m.name.includes(rec.methodName) ||
                  (rec.methodName.includes('相关') && m.id === 'correlation') ||
                  (rec.methodName.includes('回归') && m.id === 'regression_linear') ||
                  (rec.methodName.includes('T检验') && m.id === 'ttest_ind') ||
                  (rec.methodName.includes('方差') && m.id === 'anova')
              );
              
              return {
                  ...rec,
                  id: internalMatch ? internalMatch.id : 'custom', // Use internal ID if matched
                  internalDesc: internalMatch?.desc
              };
          });
          
          setRecommendedMethods(mappedRecs);
      } catch (error) {
          console.error("AI Analysis Failed", error);
          // Fallback to simple logic
          const lowerQ = researchQuestion.toLowerCase();
          const recs = [];
          if (lowerQ.includes('相关') || lowerQ.includes('关系')) {
              recs.push({ ...ALL_METHODS[0], reason: '您的研究问题涉及探究变量间的相关性，且变量类型匹配。' });
          } else if (lowerQ.includes('差异') || lowerQ.includes('比较')) {
              recs.push({ ...ALL_METHODS[2], reason: '您的研究问题涉及组间差异比较。' });
          } else {
              recs.push({ ...ALL_METHODS[0], reason: '根据常规研究习惯推荐。' });
          }
          setRecommendedMethods(recs);
      } finally {
          setIsAnalyzing(false);
      }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-purple-50 p-6 rounded-lg border border-purple-100">
        <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                <BrainCircuit className="w-6 h-6" />
            </div>
            <div className="flex-1">
                <h3 className="text-lg font-semibold text-purple-900 mb-2">步骤 3: 智能分析推荐</h3>
                <p className="text-sm text-purple-700 mb-4">
                    亲爱的研究者，请用日常语言描述你想探究的问题。不需要担心术语，就像跟朋友聊天一样描述你的好奇心！
                </p>
                
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={researchQuestion}
                        onChange={(e) => setResearchQuestion(e.target.value)}
                        placeholder="比如：我想知道每天刷短视频的时间越长，大学生的注意力会不会越差？或者：男生和女生在选专业时考虑的因素有什么不同？" 
                        className="flex-1 border border-purple-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none shadow-sm"
                        onKeyDown={(e) => e.key === 'Enter' && handleAIAnalyze()}
                    />
                    <Button onClick={handleAIAnalyze} disabled={isAnalyzing || !researchQuestion.trim()} className="bg-purple-600 hover:bg-purple-700">
                        {isAnalyzing ? '分析中...' : '智能推荐'}
                    </Button>
                </div>
                <div className="text-xs text-slate-500 mt-2 space-y-1">
                    <p><strong>💡 可以这样问：</strong></p>
                    <ul className="list-disc list-inside ml-4 space-y-0.5">
                        <li>"我想看看A和B有没有关系"（探索关系）</li>
                        <li>"男生女生在XX方面有没有差别"（比较差异）</li>
                        <li>"能不能用XX来预测XX"（建立预测）</li>
                        <li>"不同年级/专业在XX上有什么不同"（多组比较）</li>
                    </ul>
                    <p className="mt-2"><strong>🎯 小贴士：</strong> 越具体越好！比如提到你关心的变量名称。</p>
                </div>
            </div>
        </div>
      </div>

      {/* Recommendations */}
      {recommendedMethods.length > 0 && (
          <div className="space-y-4 animate-in slide-in-from-bottom-4">
              <h4 className="font-semibold text-slate-800 flex items-center">
                  <CheckCircle2 className="w-5 h-5 mr-2 text-green-600" />
                  为您推荐的分析方法
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendedMethods.map((method, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setSelectedMethod(method.id)}
                        className={`p-5 rounded-lg border cursor-pointer transition-all hover:shadow-md relative group ${selectedMethod === method.id ? 'border-purple-500 bg-purple-50 ring-1 ring-purple-500' : 'border-slate-200 bg-white hover:border-purple-300'}`}
                      >
                          <div className="flex justify-between items-start mb-2">
                              <h5 className="font-bold text-slate-900">{method.methodName || method.name}</h5>
                              {selectedMethod === method.id && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                          </div>
                          <p className="text-sm text-slate-600 mb-3">{method.reason || method.desc}</p>
                          
                          {/* Beginner-Friendly Details */}
                          <div className="bg-blue-50 rounded-lg p-3 mb-3 border border-blue-100">
                              <div className="text-xs font-semibold text-blue-800 mb-2">🔍 这个方法能帮你回答什么问题？</div>
                              <p className="text-xs text-blue-700 mb-2">{(method as any).details?.what_it_does || '探索变量间的关系模式'}</p>
                              
                              <div className="text-xs font-semibold text-green-800 mb-1">📊 结果怎么看？</div>
                              <p className="text-xs text-green-700 mb-2">{(method as any).details?.interpretation || '关注p值和效应量'}</p>
                              
                              <div className="text-xs font-semibold text-purple-800 mb-1">💡 为什么选这个方法？</div>
                              <p className="text-xs text-purple-700">{(method as any).details?.why_use_it || '适合您的研究问题和数据类型'}</p>
                          </div>
                          
                          {/* Hover Details Popover */}
                          <div className="group relative">
                            <div className="flex items-center text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded w-fit cursor-help">
                                <Info className="w-3 h-3 mr-1" />
                                悬停查看技术细节与适用条件
                            </div>
                            <div className="absolute left-0 bottom-full mb-2 w-80 bg-slate-800 text-white text-xs rounded-lg p-4 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                <div className="font-bold mb-2 text-blue-200 flex items-center">
                                    <Info className="w-4 h-4 mr-2" />
                                    技术细节详解
                                </div>
                                
                                <div className="space-y-3">
                                    <div>
                                        <div className="font-bold mb-1 text-purple-200">📖 方法原理：</div>
                                        <p className="opacity-90">{method.methodDetails?.description || method.desc}</p>
                                    </div>
                                    
                                    <div>
                                        <div className="font-bold mb-1 text-yellow-200">✅ 适用条件：</div>
                                        <ul className="list-disc list-inside opacity-90 space-y-0.5">
                                            {(method.methodDetails?.conditions || (method as any).details?.conditions || []).map((c: string, i: number) => <li key={i}>{c}</li>)}
                                        </ul>
                                    </div>
                                    
                                    <div>
                                        <div className="font-bold mb-1 text-green-200">📝 实际案例：</div>
                                        <p className="opacity-90">{(method as any).details?.example || '适合您的研究情境'}</p>
                                    </div>
                                    
                                    <div>
                                        <div className="font-bold mb-1 text-red-200">⚠️ 局限性：</div>
                                        <p className="opacity-90">{method.methodDetails?.limitations || '无特殊说明'}</p>
                                    </div>
                                </div>
                            </div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Manual Selection Toggle */}
      <div className="pt-4 border-t border-slate-100">
          <button 
            onClick={() => setShowManual(!showManual)}
            className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
              <List className="w-4 h-4 mr-2" />
              {showManual ? '收起完整方法列表' : '手动选择其他分析方法'}
          </button>
      </div>

      {/* Manual Selection List */}
      {showManual && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 animate-in fade-in">
              {ALL_METHODS.map(method => (
                  <div 
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`p-3 rounded border cursor-pointer hover:bg-slate-50 text-sm group relative ${selectedMethod === method.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}
                  >
                      <div className="font-medium text-slate-900">{method.name}</div>
                      <div className="text-xs text-slate-500 mt-1 truncate">{method.type === 'difference' ? '差异比较' : method.type === 'relationship' ? '相关关系' : '预测模型'}</div>
                      
                      {/* Manual Hover Details */}
                      <div className="absolute left-0 bottom-full mb-2 w-64 bg-slate-800 text-white text-xs rounded-lg p-3 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 hidden md:block">
                            <p className="mb-2">{method.desc}</p>
                            <div className="font-bold mb-1 text-blue-200">适用条件：</div>
                            <ul className="list-disc list-inside">
                                {method.details.conditions.map((c, i) => <li key={i}>{c}</li>)}
                            </ul>
                            <div className="mt-2 text-blue-200">案例：{method.details.example}</div>
                      </div>
                  </div>
              ))}
          </div>
      )}

      <div className="flex justify-between pt-6 border-t border-slate-100">
        <Button variant="ghost" onClick={onBack}>
            上一步
        </Button>
        <Button onClick={() => onNext(selectedMethod || 'correlation')} className="bg-blue-600 hover:bg-blue-700 text-white">
            下一步：数据分析 <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
