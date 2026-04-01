import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Compass, BookOpen, PenTool, BarChart, Layout as LayoutIcon, User, Globe } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';

export const Layout: React.FC = () => {
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'zh-CN' ? 'en-US' : 'zh-CN';
    i18n.changeLanguage(newLang);
  };

  const navItems = [
    { name: t('nav.planning'), path: '/planning', icon: Compass },
    { name: t('nav.analysis'), path: '/analysis', icon: BarChart },
    { name: t('nav.learning'), path: '/learning', icon: BookOpen },
    { name: t('nav.projects'), path: '/projects', icon: LayoutIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 text-blue-900 font-bold text-xl">
            <Compass className="w-8 h-8" />
            <span>ResearchCompass</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-1 text-sm font-medium transition-colors ${
                    isActive ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={toggleLanguage} className="text-slate-600">
              <Globe className="w-4 h-4 mr-1" />
              {i18n.language === 'zh-CN' ? '中/En' : 'EN/中'}
            </Button>
            <Link to="/auth/login">
              <Button variant="ghost" size="sm">{t('nav.login')}</Button>
            </Link>
            <Link to="/auth/register">
              <Button size="sm">{t('nav.register')}</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  );
};
