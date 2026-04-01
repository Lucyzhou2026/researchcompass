import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUpload } from '@/components/analysis/FileUpload';
import { AnalysisGuide } from '@/components/analysis/AnalysisGuide';
import { parseFile } from '@/utils/fileParser';
import * as ss from 'simple-statistics';
import { FileSpreadsheet, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';

export const QuantitativeAnalysisWorkflow: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projectData, setProjectData] = useState<any>(null);
  const [csvData, setCsvData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [variableStats, setVariableStats] = useState<any>(null);
  const [isUploaded, setIsUploaded] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('currentProject');
    if (data) {
      setProjectData(JSON.parse(data));
    }
  }, []);

  const handleFileUpload = async (file: File) => {
    try {
      const { headers, data } = await parseFile(file);
      setHeaders(headers);
      setCsvData(data);
      setIsUploaded(true);
      
      if (headers.length > 0) {
         const numericVar = headers.find(h => data.some(row => typeof row[h] === 'number'));
         if (numericVar) {
            const values = data.map(row => row[numericVar]).filter(v => typeof v === 'number');
            if (values.length > 0) {
               setVariableStats({
                  count: values.length,
                  mean: ss.mean(values).toFixed(2),
                  stdDev: ss.standardDeviation(values).toFixed(2),
                  min: ss.min(values),
                  max: ss.max(values)
               });
            }
         }
      }
    } catch (error) {
      console.error("File parsing error:", error);
    }
  };

  const handleAnalysisComplete = () => {
    navigate('/projects');
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
            <Button variant="ghost" size="sm" onClick={onBack} className="mr-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('planning.analysis_workflow.back')}
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">{t('planning.analysis_workflow.title')}</h1>
        </div>
        <div className="text-sm text-slate-500">
            {projectData ? `${t('planning.analysis_workflow.current_project')} ${projectData.refinedQuestion}` : ''}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Data Source */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <FileSpreadsheet className="w-5 h-5 mr-2 text-blue-600" />
              {t('planning.analysis_workflow.data_source')}
            </h2>
            
            {!isUploaded ? (
              <FileUpload onUpload={handleFileUpload} />
            ) : (
              <div className="animate-in fade-in duration-300">
                <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm mb-4 flex items-center justify-between">
                   <div className="flex items-center">
                     <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                     <span>{t('planning.analysis_workflow.uploaded', { count: csvData.length })}</span>
                   </div>
                   <Button size="sm" variant="ghost" className="text-xs h-6 px-2" onClick={() => setIsUploaded(false)}>{t('planning.analysis_workflow.reupload')}</Button>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-slate-700">{t('planning.analysis_workflow.overview')}</h3>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex justify-between text-xs text-slate-500 mb-2">
                      <span>{t('planning.analysis_workflow.total_samples')}</span>
                      <span className="font-bold text-slate-700">{csvData.length}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>{t('planning.analysis_workflow.total_vars')}</span>
                      <span className="font-bold text-slate-700">{headers.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Analysis Wizard */}
        <div className="lg:col-span-2">
          {isUploaded ? (
            <AnalysisGuide 
              paradigm="quantitative"
              variableStats={variableStats}
              headers={headers}
              csvData={csvData}
              onComplete={handleAnalysisComplete}
            />
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400">
               <p className="mb-2 text-lg font-medium">{t('planning.analysis_workflow.waiting_upload')}</p>
               <p className="text-sm">{t('planning.analysis_workflow.upload_hint')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
