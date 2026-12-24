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

const KNOWN_SECTIONS = [
  'about',
  'deliver',
  'experience',
  'projects',
  'tools',
  'contact',
];

function parseHash(): { path: RoutePath; section?: string } {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/') {
    return { path: '/' };
  }

  if (VALID_ROUTES.has(raw as RoutePath)) {
    return { path: raw as RoutePath };
  }

  const normalized = raw.startsWith('/') ? raw.slice(1) : raw;
  if (KNOWN_SECTIONS.includes(normalized)) {
    return { path: '/', section: normalized };
  }

  return { path: '/' };
}

function jumpToSection(section?: string) {
  if (section) {
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useHashRoute() {
  const [route, setRoute] = useState<RoutePath>(() => parseHash().path);

  const navigate = useCallback((path: RoutePath, section?: string) => {
    const nextHash = section ? `#${section}` : `#${path}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(path);
      jumpToSection(section);
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.path);
      requestAnimationFrame(() => jumpToSection(parsed.section));
    };

    const initial = parseHash();
    if (initial.section) {
      requestAnimationFrame(() => jumpToSection(initial.section));
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return { route, navigate };
}
