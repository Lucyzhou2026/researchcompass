import React from 'react';
import { BookOpen, Video, FileText, Link as LinkIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const LearningPage: React.FC = () => {
  const { t } = useTranslation();

  const resources = [
    {
      categoryKey: 'learning.categories.methods',
      icon: <BookOpen className="w-5 h-5 text-blue-600" />,
      items: [
        { titleKey: 'learning.resources.methods.quant_intro', url: 'https://methods.sagepub.com/', type: 'guide' },
        { titleKey: 'learning.resources.methods.qual_interview', url: 'https://methods.sagepub.com/methods-map/interview', type: 'guide' },
        { titleKey: 'learning.resources.methods.mixed_strategy', url: 'https://methods.sagepub.com/methods-map/mixed-methods-research', type: 'article' },
      ]
    },
    {
      categoryKey: 'learning.categories.videos',
      icon: <Video className="w-5 h-5 text-red-600" />,
      items: [
        { titleKey: 'learning.resources.videos.spss_intro', url: 'https://statistics.laerd.com/', type: 'video' },
        { titleKey: 'learning.resources.videos.paper_structure', url: 'https://www.youtube.com/results?search_query=academic+writing+structure', type: 'video' },
        { titleKey: 'learning.resources.videos.lit_review', url: 'https://writingcenter.unc.edu/tips-and-tools/literature-reviews/', type: 'video' },
      ]
    },
    {
      categoryKey: 'learning.categories.writing',
      icon: <FileText className="w-5 h-5 text-green-600" />,
      items: [
        { titleKey: 'learning.resources.writing.apa_7', url: 'https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/index.html', type: 'template' },
        { titleKey: 'learning.resources.writing.structure', url: 'https://writingcenter.unc.edu/tips-and-tools/', type: 'article' },
        { titleKey: 'learning.resources.writing.common_mistakes', url: 'https://owl.purdue.edu/owl/general_writing/common_writing_assignments/index.html', type: 'guide' },
      ]
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('learning.title')}</h1>
        <p className="text-slate-600">{t('learning.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {resources.map((section) => (
          <div key={section.categoryKey} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center space-x-3">
              {section.icon}
              <h2 className="text-lg font-semibold text-slate-800">{t(section.categoryKey)}</h2>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                {section.items.map((item) => (
                  <li key={item.titleKey}>
                    <a 
                      href={item.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-start space-x-2 hover:bg-slate-50 p-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="mt-1 flex-shrink-0">
                        <ResourceTypeIcon type={item.type} />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                          {t(item.titleKey)}
                        </h3>
                        <span className="text-xs text-slate-500">{t(`learning.resourceTypes.${item.type}`)}</span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-blue-50 rounded-xl p-8 text-center border border-blue-100">
        <h3 className="text-xl font-semibold text-blue-900 mb-2">{t('learning.community.title')}</h3>
        <p className="text-blue-700 mb-6">{t('learning.community.desc')}</p>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
          {t('learning.community.join')}
        </button>
      </div>
    </div>
  );
};

const ResourceTypeIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'video': return <Video className="w-4 h-4 text-red-400" />;
    case 'guide': return <BookOpen className="w-4 h-4 text-blue-400" />;
    case 'article': return <FileText className="w-4 h-4 text-slate-400" />;
    case 'template': return <LinkIcon className="w-4 h-4 text-green-400" />;
    default: return <LinkIcon className="w-4 h-4 text-slate-400" />;
  }
};
