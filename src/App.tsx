import { useHashRoute } from './hooks/useHashRoute';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { ClientOperationsHubPage } from './components/projects/ClientOperationsHubPage';
import { NexusTechPage } from './components/projects/NexusTechPage';
import { SummitWorksPage } from './components/projects/SummitWorksPage';

export default function App() {
  const { route, navigate } = useHashRoute();

  const renderPage = () => {
    switch (route) {
      case '/projects/client-operations-hub':
        return <ClientOperationsHubPage onNavigate={navigate} />;
      case '/projects/nexustech':
        return <NexusTechPage onNavigate={navigate} />;
      case '/projects/summitworks':
        return <SummitWorksPage onNavigate={navigate} />;
      case '/':
      default:
        return <LandingPage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-navy overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-teal-accent focus:text-navy focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar currentRoute={route} onNavigate={navigate} />
      <div id="main-content" className="flex-1 flex flex-col">
        {renderPage()}
      </div>
      <Footer />
    </div>
  );
}
