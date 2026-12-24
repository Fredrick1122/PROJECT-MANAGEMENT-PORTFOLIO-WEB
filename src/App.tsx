import { useState, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ContentProvider, usePortfolioContent } from './context/ContentContext';
import { useTheme } from './hooks/useTheme';
import { useAppRoute } from './hooks/useAppRoute';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { ClientOperationsHubPage } from './components/projects/ClientOperationsHubPage';
import { NexusTechPage } from './components/projects/NexusTechPage';
import { SummitWorksPage } from './components/projects/SummitWorksPage';
import { SignsAndWondersPage } from './components/projects/SignsAndWondersPage';
import { DynamicProjectPage } from './components/DynamicProjectPage';
import { AdminAuthGate } from './components/admin/AdminAuthGate';
import { AdminDashboard } from './components/admin/AdminDashboard';

function AppShell() {
  const { content, refreshPublishedContent } = usePortfolioContent();
  const { theme, toggleTheme } = useTheme();
  const { route, navigate } = useAppRoute();
  const [adminVerified, setAdminVerified] = useState(false);

  const handleNavigateHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleGoToAdmin = useCallback(() => {
    navigate('/admin');
  }, [navigate]);

  // Isolated admin views: no public navbar or footer, no public link points here.
  if (route.view === 'admin' || route.view === 'admin-reset') {
    if (route.view === 'admin-reset' || !adminVerified) {
      return (
        <AdminAuthGate
          isResetView={route.view === 'admin-reset'}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigateHome={handleNavigateHome}
          onGoToAdmin={handleGoToAdmin}
          onVerifiedAdmin={() => setAdminVerified(true)}
        />
      );
    }

    return (
      <AdminDashboard
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigateHome={handleNavigateHome}
        onContentPublished={refreshPublishedContent}
        onSignedOut={() => {
          setAdminVerified(false);
          navigate('/admin');
        }}
      />
    );
  }

  const renderPublicPage = () => {
    if (route.view === 'project' && route.slug) {
      const idx = content.projects.findIndex((p) => p.slug === route.slug);

      // Never expose unpublished/draft or missing projects
      if (idx === -1) {
        return (
          <main className="bg-white dark:bg-[#0b101d] flex-1 flex items-center">
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 text-center">
              <h1 className="text-2xl sm:text-3xl font-bold text-navy dark:text-white">
                Project not found
              </h1>
              <p className="mt-3 text-base text-slate-secondary dark:text-slate-300 max-w-md mx-auto">
                The project page you requested is unavailable or has been removed.
              </p>
              <a
                href="/#projects"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/', 'projects');
                }}
                className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to projects</span>
              </a>
            </div>
          </main>
        );
      }

      // Built-in rich walkthroughs render when using fallback content and matching slug
      if (content.source === 'fallback') {
        if (route.slug === 'client-operations-hub') {
          return <ClientOperationsHubPage onNavigate={navigate} />;
        }
        if (route.slug === 'nexustech') {
          return <NexusTechPage onNavigate={navigate} />;
        }
        if (route.slug === 'summitworks') {
          return <SummitWorksPage onNavigate={navigate} />;
        }
        if (route.slug === 'signs-and-wonders-crusade-2026') {
          return <SignsAndWondersPage onNavigate={navigate} />;
        }
      }

      const current = content.projects[idx];
      const total = content.projects.length;
      const prevProject = content.projects[(idx - 1 + total) % total];
      const nextProject = content.projects[(idx + 1) % total];

      return (
        <DynamicProjectPage
          project={current}
          prevProject={prevProject}
          nextProject={nextProject}
          onNavigate={navigate}
        />
      );
    }

    return <LandingPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0b101d] text-navy dark:text-slate-100 overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-teal-accent focus:text-navy focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar
        isLanding={route.view === 'landing'}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
      <div id="main-content" className="flex-1 flex flex-col">
        {renderPublicPage()}
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <AppShell />
    </ContentProvider>
  );
}
