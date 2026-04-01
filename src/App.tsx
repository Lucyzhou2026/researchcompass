import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useTranslation } from 'react-i18next';
import { AuthProvider } from '@/context/AuthContext'

// Layouts
import { Layout } from './components/layout/Layout';
import { RouteEffects } from '@/components/routing/RouteEffects'
import { RequireAuth } from '@/components/auth/RequireAuth'

const HomePage = React.lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const PlanningPage = React.lazy(() => import('./pages/PlanningPage').then(m => ({ default: m.PlanningPage })));
const DesignPage = React.lazy(() => import('./pages/DesignPage').then(m => ({ default: m.DesignPage })));
const DataCollectionPage = React.lazy(() => import('./pages/DataCollectionPage').then(m => ({ default: m.DataCollectionPage })));
const AnalysisPage = React.lazy(() => import('./pages/AnalysisPage').then(m => ({ default: m.AnalysisPage })));
const LearningPage = React.lazy(() => import('./pages/LearningPage').then(m => ({ default: m.LearningPage })));
const ProjectsPage = React.lazy(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailPage = React.lazy(() => import('./pages/ProjectDetailPage').then(m => ({ default: m.ProjectDetailPage })));
const EditPage = React.lazy(() => import('./pages/EditPage').then(m => ({ default: m.EditPage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const LoginPage = React.lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = React.lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const AuthPage = React.lazy(() => import('./pages/AuthPage').then(m => ({ default: m.AuthPage })));

import './i18n';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="bg-slate-900 text-slate-400 py-8 relative z-40 mt-auto">
      <div className="container mx-auto px-4 text-center">
        <p>{t('footer.copyright')}</p>
      </div>
    </footer>
  );
};

const AppRoutes = () => {
  const location = useLocation()
  return (
    <>
      <RouteEffects />
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="planning" element={<PlanningPage />} />
          <Route path="design" element={<DesignPage />} />
          <Route path="data-collection" element={<DataCollectionPage />} />
          <Route path="analysis" element={<AnalysisPage />} />
          <Route path="learning" element={<LearningPage />} />
          <Route path="dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="projects" element={<RequireAuth><ProjectsPage /></RequireAuth>} />
          <Route path="projects/:id" element={<RequireAuth><ProjectDetailPage /></RequireAuth>} />
          <Route path="edit/:id" element={<RequireAuth><EditPage /></RequireAuth>} />
          <Route path="settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
        </Route>
        <Route path="/auth/:type" element={<AuthPage />} />
        <Route path="/auth/*" element={<Navigate to="/auth/login" replace />} />
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />
        <Route path="/register" element={<Navigate to="/auth/register" replace />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <React.Suspense fallback={null}>
              <AppRoutes />
            </React.Suspense>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </AppProvider>
  );
}

export default App;
