import { useEffect, useState, useCallback } from 'react';

export type RoutePath =
  | '/'
  | '/projects/client-operations-hub'
  | '/projects/nexustech'
  | '/projects/summitworks';

const VALID_ROUTES = new Set<RoutePath>([
  '/',
  '/projects/client-operations-hub',
  '/projects/nexustech',
  '/projects/summitworks',
]);

function parseHash(): { path: RoutePath; section?: string } {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/') {
    return { path: '/' };
  }

  if (VALID_ROUTES.has(raw as RoutePath)) {
    return { path: raw as RoutePath };
  }

  // Handle section links like #about, #projects, or #/about
  const normalized = raw.startsWith('/') ? raw.slice(1) : raw;
  const knownSections = ['about', 'experience', 'projects', 'tools', 'contact'];
  if (knownSections.includes(normalized)) {
    return { path: '/', section: normalized };
  }

  return { path: '/' };
}

export function useHashRoute() {
  const [route, setRoute] = useState<RoutePath>(() => parseHash().path);

  const navigate = useCallback((path: RoutePath, section?: string) => {
    const nextHash = section ? `#${section}` : `#${path}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(path);
      if (section) {
        const el = document.getElementById(section);
        el?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.path);
      if (parsed.section) {
        requestAnimationFrame(() => {
          const el = document.getElementById(parsed.section!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    // Normalize initial hash cleanly if a section anchor is already present
    const initial = parseHash();
    if (initial.section) {
      requestAnimationFrame(() => {
        document.getElementById(initial.section!)?.scrollIntoView({ behavior: 'auto' });
      });
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return { route, navigate };
}
