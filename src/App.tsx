import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ContentProvider, usePortfolioContent } from './context/ContentContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAppRoute } from './hooks/useAppRoute';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { ClientOperationsHubPage } from './components/projects/ClientOperationsHubPage';
import { NexusTechPage } from './components/projects/NexusTechPage';
import { SummitWorksPage } from './components/projects/SummitWorksPage';
import { SignsAndWondersPage } from './components/projects/SignsAndWondersPage';
import { DynamicProjectPage } from './components/DynamicProjectPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminAuthGate, type AdminAuthSource } from './components/admin/AdminAuthGate';

function AppShell() {
  const { content, refreshPublishedContent } = usePortfolioContent();
  const { route, navigate } = useAppRoute();
  // Session token held strictly in memory (never localStorage or sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminAuthSource, setAdminAuthSource] = useState<AdminAuthSource>('setup');

  const handleNavigateHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleAdminUnlocked = useCallback((token: string, source: AdminAuthSource) => {
    setAdminToken(token);
    setAdminAuthSource(source);
  }, []);

  const handleAdminLock = useCallback(async () => {
    const token = adminToken;
    setAdminToken(null);
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors while locking locally
      }
    }
  }, [adminToken]);

  useEffect(() => {
    if ((route.view !== 'admin' && route.view !== 'admin-reset') || !adminToken) return;
    let cancelled = false;
    fetch('/api/admin/verify', {
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
      cache: 'no-store',
    })
      .then((res) => {
        if (!cancelled && !res.ok) {
          setAdminToken(null);
        }
      })
      .catch(() => {
        // Keep current session on transient network failure
      });
    return () => {
      cancelled = true;
    };
  }, [route.view, adminToken]);

  // Password-protected Admin Dashboard view
  if (route.view === 'admin' || route.view === 'admin-reset') {
    if (!adminToken) {
      return (
        <AdminAuthGate
          onNavigateHome={handleNavigateHome}
          onUnlocked={handleAdminUnlocked}
        />
      );
    }
    return (
      <AdminDashboard
        onNavigateHome={handleNavigateHome}
        onContentPublished={refreshPublishedContent}
        sessionToken={adminToken}
        authSource={adminAuthSource}
        onSessionTokenChange={setAdminToken}
        onLock={handleAdminLock}
      />
    );
  }

  const renderPublicPage = () => {
    if (route.view === 'project' && route.slug) {
      const idx = content.projects.findIndex((p) => p.slug === route.slug);

      // Never expose unpublished/draft or missing projects
      if (idx === -1) {
        return (
          <main className="flex-1 flex items-center">
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 text-center">
              <h1 className="text-2xl sm:text-3xl font-bold text-ink">
                Project not found
              </h1>
              <p className="mt-3 text-base text-ink-muted max-w-md mx-auto">
                The project page you requested is unavailable or has been removed.
              </p>
              <a
                href="/#projects"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/', 'projects');
                }}
                className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to projects</span>
              </a>
            </div>
          </main>
        );
      }

      const current = content.projects[idx];

      // Built-in rich walkthroughs render for unmodified built-in case studies
      if (content.source !== 'supabase' && !current.isCustomized) {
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
    <div className="min-h-screen flex flex-col text-ink overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[8px] focus:bg-gradient-to-r focus:from-[#5B7CFA] focus:to-[#3DD9EB] focus:text-[#0E1230] focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar
        isLanding={route.view === 'landing'}
        onNavigate={navigate}
      />
      <div id="main-content" className="flex-1 flex flex-col">
        {renderPublicPage()}
      </div>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ContentProvider>
        <AppShell />
      </ContentProvider>
    </ThemeProvider>
  );
}
