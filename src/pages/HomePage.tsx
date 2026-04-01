import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Compass, BookOpen, BarChart, Layout } from 'lucide-react';

export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <main className="flex-grow">
        <div className="bg-blue-900 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-6">ResearchCompass</h1>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              您的全流程学术研究助手，从模糊想法到完整研究落地
            </p>
            <Link to="/planning">
              <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white border-none">
                开始研究
              </Button>
            </Link>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<Compass className="w-8 h-8 text-blue-600" />}
              title="研究规划"
              description="将初步想法转化为具体研究方向和问题"
              link="/planning"
            />
            <FeatureCard 
              icon={<BarChart className="w-8 h-8 text-blue-600" />}
              title="数据分析"
              description="引导式的量化与质性分析流程"
              link="/analysis"
            />
            <FeatureCard 
              icon={<BookOpen className="w-8 h-8 text-blue-600" />}
              title="学习中心"
              description="丰富的研究方法库和案例解析"
              link="/learning"
            />
            <FeatureCard 
              icon={<Layout className="w-8 h-8 text-blue-600" />}
              title="项目管理"
              description="管理研究项目、进度与任务分配"
              link="/projects"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, link }: { icon: React.ReactNode, title: string, description: string, link: string }) => (
  <Link to={link} className="block p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
    <div className="mb-4">{icon}</div>
    <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-600">{description}</p>
  </Link>
);
