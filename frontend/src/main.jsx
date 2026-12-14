import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import '@fontsource-variable/inter';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/manrope';
import '@fontsource-variable/sora';
import '@fontsource-variable/instrument-sans';
import './styles.css';
import './site.css';
import Layout from './site/Layout.jsx';
import { HomePage, AboutPage, ServicesPage, SkillsPage, WorkPage, ContactPage, NotFoundPage } from './site/pages.jsx';
import { AwardsPage, WritingPage, PostPage, ThanksPage } from './site/more-pages.jsx';

// Admin pages load only when opened, so visitors get a smaller, faster site
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<div className="page-loader"><span /></div>}>
        <Routes>
          <Route path="/auth/login" element={<Login />} />
          <Route path="/admin/login" element={<Navigate to="/auth/login" replace />} />
          <Route path="/auth/me" element={<Navigate to="/auth/login" replace />} />
          <Route path="/admin/*" element={<Dashboard />} />
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="work" element={<WorkPage />} />
            <Route path="awards" element={<AwardsPage />} />
            <Route path="writing" element={<WritingPage />} />
            <Route path="writing/:slug" element={<PostPage />} />
            <Route path="acknowledgements" element={<ThanksPage />} />
            <Route path="work-with-me" element={<ContactPage />} />
            <Route path="contact" element={<Navigate to="/work-with-me" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
