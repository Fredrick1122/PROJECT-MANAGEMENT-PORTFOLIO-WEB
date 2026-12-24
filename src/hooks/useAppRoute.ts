import { useEffect, useState, useCallback } from 'react';

export interface ParsedRoute {
  view: 'landing' | 'project' | 'admin' | 'admin-reset';
  slug?: string;
  section?: string;
}

const KNOWN_SECTIONS = [
  'about',
  'deliver',
  'experience',
  'projects',
  'tools',
  'contact',
];

function parseLocation(): ParsedRoute {
  // Gracefully support legacy hash links like #/projects/nexustech
  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash.startsWith('/projects/')) {
    const slug = rawHash.slice('/projects/'.length).replace(/\/+$/, '');
    if (slug && /^[a-z0-9-]+$/.test(slug)) {
      window.history.replaceState(null, '', `/projects/${slug}`);
      return { view: 'project', slug };
    }
  }

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';

  if (pathname === '/admin/reset-password') {
    return { view: 'admin-reset' };
  }

  if (pathname === '/admin') {
    return { view: 'admin' };
  }

  if (pathname.startsWith('/projects/')) {
    const slug = pathname.slice('/projects/'.length);
    if (slug && /^[a-z0-9-]+$/.test(slug)) {
      return { view: 'project', slug };
    }
  }

  const section = rawHash && KNOWN_SECTIONS.includes(rawHash) ? rawHash : undefined;
  return { view: 'landing', section };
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

function syncRobotsMeta(isAdmin: boolean) {
  let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
  if (isAdmin) {
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow, noarchive';
  } else if (meta) {
    meta.remove();
  }
}

export function useAppRoute() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseLocation());

  const navigate = useCallback((path: string, section?: string) => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const targetUrl = section ? `${cleanPath}#${section}` : cleanPath;

    if (
      window.location.pathname + window.location.hash !== targetUrl
    ) {
      window.history.pushState(null, '', targetUrl);
    }

    const next = parseLocation();
    setRoute(next);
    syncRobotsMeta(next.view === 'admin' || next.view === 'admin-reset');
    requestAnimationFrame(() => jumpToSection(section ?? next.section));
  }, []);

  useEffect(() => {
    const handlePop = () => {
      const next = parseLocation();
      setRoute(next);
      syncRobotsMeta(next.view === 'admin' || next.view === 'admin-reset');
      requestAnimationFrame(() => jumpToSection(next.section));
    };

    const initial = parseLocation();
    syncRobotsMeta(initial.view === 'admin' || initial.view === 'admin-reset');
    if (initial.section) {
      requestAnimationFrame(() => jumpToSection(initial.section));
    }

    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  return { route, navigate };
}
