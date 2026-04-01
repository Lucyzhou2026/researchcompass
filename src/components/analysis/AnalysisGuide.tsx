import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Check, FileText, BarChart2, Settings, BrainCircuit } from 'lucide-react';
import * as ss from 'simple-statistics';
import { DataConfigurationStep } from './steps/DataConfigurationStep';
import { DescriptiveStep } from './steps/DescriptiveStep';
import { MethodSelectionStep } from './steps/MethodSelectionStep';
import { AnalysisExecutionStep } from './steps/AnalysisExecutionStep';
import { QualitativeAnalysisStep } from './steps/QualitativeAnalysisStep';
import { VariableConfig } from './types';

interface AnalysisGuideProps {
  paradigm: 'quantitative' | 'qualitative' | 'mixed';
  variableStats: any; // Legacy, can be ignored or used for initial stats
  headers: string[];
  csvData: any[];
  onComplete: () => void;
}

export const AnalysisGuide: React.FC<AnalysisGuideProps> = ({ paradigm, headers, csvData, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [variableConfigs, setVariableConfigs] = useState<VariableConfig[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [activeParadigm, setActiveParadigm] = useState<'quantitative' | 'qualitative'>(
      paradigm === 'qualitative' ? 'qualitative' : 'quantitative'
  );

  // Initialize Configs
  useEffect(() => {
    if (!headers || headers.length === 0 || !csvData || csvData.length === 0) return;

    // Only initialize if empty (to preserve user edits if re-rendered, 
    // though in this architecture parent might re-mount. 
    // Ideally we should persist this state up or in local storage, but for now this is fine)
    if (variableConfigs.length === 0) {
        const configs: VariableConfig[] = headers.map(h => {
            const sampleValues = csvData.slice(0, 50).map(row => row[h]).filter(v => v !== undefined && v !== null);
            const sampleValue = sampleValues[0];
            
            let type: 'continuous' | 'categorical' | 'text' | 'ordinal' = 'continuous';
            
            if (typeof sampleValue === 'string') {
                const uniqueValues = new Set(sampleValues);
                if (['男', '女', 'Male', 'Female', '是', '否', 'Yes', 'No'].includes(sampleValue as string) || uniqueValues.size <= 10) {
                    type = 'categorical';
                } else if ((sampleValue as string).length > 50) {
                    type = 'text';
                } else {
                    type = 'categorical';
                }
            } else if (typeof sampleValue === 'number') {
                const numericValues = sampleValues.filter(v => typeof v === 'number');
                const min = Math.min(...numericValues as number[]);
                const max = Math.max(...numericValues as number[]);
                const uniqueValues = new Set(numericValues);
                
                if (uniqueValues.size <= 7 && min >= 0 && max <= 10) {
                    type = 'ordinal'; 
                } else {
                    type = 'continuous';
                }
            }
            return { name: h, type };
        });
        setVariableConfigs(configs);
    }
  }, [headers, csvData]);

  // Calculated Data (including composite variables)
  const processedData = useMemo(() => {
      if (!csvData) return [];
      
      // Deep copy to avoid mutating original
      const data = csvData.map(row => ({ ...row }));

      // Calculate composite variables
      variableConfigs.filter(c => c.dimension === 'composite' && c.sourceVars).forEach(c => {
          data.forEach(row => {
              const values = c.sourceVars!.map(v => {
                  const val = row[v];
                  // Handle potential non-numeric values gracefully
                  if (typeof val === 'number') return val;
                  if (typeof val === 'string' && val.trim() !== '') {
                      const parsed = parseFloat(val);
                      return isNaN(parsed) ? null : parsed;
                  }
                  return null;
              }).filter((v): v is number => v !== null && !isNaN(v));
              
              if (values.length > 0) {
                  row[c.name] = ss.mean(values); // Default to Mean
              } else {
                  row[c.name] = null;
              }
          });
      });

      return data;
  }, [csvData, variableConfigs]);

  // Save configs to localStorage
  const handleSaveConfigs = () => {
    if (variableConfigs.length > 0) {
      localStorage.setItem('research_compass_variable_configs', JSON.stringify(variableConfigs));
      // You might also want to save the current step or other state
      localStorage.setItem('research_compass_current_step', currentStep.toString());
    }
  };

  // Load configs from localStorage on mount
  useEffect(() => {
    const savedConfigs = localStorage.getItem('research_compass_variable_configs');
    if (savedConfigs) {
      try {
        const parsed = JSON.parse(savedConfigs);
        if (Array.isArray(parsed) && parsed.length > 0) {
           // Only restore if it matches current headers somewhat (simple check)
           // In a real app, we'd hash the file or something. 
           // Here we just check if names match headers roughly to avoid applying old configs to new file
           const configNames = parsed.map(c => c.name);
           const headerSet = new Set(headers);
           // If at least one config name exists in current headers, we assume it's relevant
           // (This is a loose check, but better than nothing)
           if (configNames.some(name => headerSet.has(name))) {
             setVariableConfigs(parsed);
           }
        }
      } catch (e) {
        console.error("Failed to load saved configs", e);
      }
    }
  }, [headers]); // Run when headers change (new file loaded)

  // Steps Configuration
  const steps = [
      { id: 1, title: '数据配置与描述统计', icon: <Settings className="w-5 h-5" /> },
      { id: 2, title: '方法选择', icon: <BrainCircuit className="w-5 h-5" /> },
      { id: 3, title: '数据分析', icon: <FileText className="w-5 h-5" /> },
  ];

  const handleNext = (targetStep?: number) => {
      if (targetStep) {
          setCurrentStep(targetStep);
      } else if (currentStep < steps.length) {
          setCurrentStep(currentStep + 1);
      } else {
          onComplete();
      }
  };

  const handleStepClick = (stepId: number) => {
      // Allow navigation to any step for testing/flexibility
      setCurrentStep(stepId);
  };

  const handleBack = () => {
      if (currentStep > 1) {
          setCurrentStep(currentStep - 1);
      }
  };

  const handleMethodSelect = (method: string) => {
      setSelectedMethod(method);
      handleNext();
  };

  if (!headers || headers.length === 0) {
      return <div className="p-8 text-center text-slate-500">正在初始化数据...</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[600px]">
      {/* Header */}
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                  <Settings className="w-5 h-5" />
              </div>
              <div>
                  <h2 className="text-xl font-bold text-slate-900">量化分析向导</h2>
                  <p className="text-xs text-slate-500">按照步骤完成您的统计分析流程</p>
              </div>
          </div>
          <div className="flex items-center bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
              <span className="text-sm font-medium text-slate-600">进度</span>
              <div className="w-24 h-2 bg-slate-100 rounded-full mx-3 overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${(currentStep / steps.length) * 100}%` }}
                  />
              </div>
              <span className="text-sm font-bold text-blue-600">{currentStep}/{steps.length}</span>
          </div>
        </div>
        
        {/* Step Indicators */}
        <div className="flex items-center justify-between max-w-3xl mx-auto px-4 relative">
          {/* Connecting Line */}
          <div className="absolute top-5 left-10 right-10 h-0.5 bg-slate-200 -z-0" />
          
          {steps.map((step, index) => (
            <div 
                key={step.id} 
                className={`relative z-10 flex flex-col items-center group cursor-pointer`}
                onClick={() => handleStepClick(step.id)}
            >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all duration-300 border-2 ${
                    step.id === currentStep 
                        ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110' : 
                    step.id < currentStep 
                        ? 'border-green-500 bg-green-500 text-white' : 
                        'border-slate-300 bg-white text-slate-400 group-hover:border-slate-400'
                }`}>
                    {step.id < currentStep ? <Check className="w-5 h-5" /> : <span className="text-sm font-bold">{step.id}</span>}
                </div>
                <span className={`text-xs font-medium transition-colors ${
                    step.id === currentStep ? 'text-blue-600' : 
                    step.id < currentStep ? 'text-green-600' : 
                    'text-slate-500'
                }`}>
                    {step.title}
                </span>
            </div>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
          {currentStep === 1 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                  <DataConfigurationStep 
                    data={processedData}
                    variableConfigs={variableConfigs}
                    onUpdateConfigs={setVariableConfigs}
                    onNext={handleNext}
                    onSave={handleSaveConfigs}
                  />
              </div>
          )}
          {currentStep === 2 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300 p-6">
                  <MethodSelectionStep 
                    variableConfigs={variableConfigs}
                    onNext={handleMethodSelect}
                    onBack={handleBack}
                  />
              </div>
          )}
          {currentStep === 3 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300 p-6">
                  <AnalysisExecutionStep 
                    data={processedData}
                    variableConfigs={variableConfigs}
                    selectedMethod={selectedMethod || 'correlation'}
                    onBack={handleBack}
                    onComplete={onComplete}
                  />
              </div>
          )}
      </div>
    </div>
  );
};
