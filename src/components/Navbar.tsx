import { useState, useEffect } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { Menu, X, Download } from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { CV_ASSET_PATH, CV_DOWNLOAD_FILENAME } from '../data/portfolio';

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (path: RoutePath, section?: string) => void;
}

const NAV_LINKS = [
  { label: 'About', section: 'about' },
  { label: 'Experience', section: 'experience' },
  { label: 'Projects', section: 'projects' },
  { label: 'Tools', section: 'tools' },
  { label: 'Contact', section: 'contact' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [currentRoute]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track active section while on the landing page
  useEffect(() => {
    if (currentRoute !== '/') {
      setActiveSection('projects');
      return;
    }

    const sectionIds = ['projects', 'about', 'experience', 'tools', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -50% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentRoute]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    section: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveSection(section);
    onNavigate('/', section);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
        scrolled
          ? 'bg-navy border-white/10 shadow-[0_6px_20px_rgba(14,20,36,0.22)]'
          : 'bg-navy/90 backdrop-blur-sm border-white/5'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            setActiveSection('');
            onNavigate('/');
          }}
          className="text-base sm:text-[17px] font-semibold tracking-tight text-white hover:text-teal-accent transition-colors whitespace-nowrap shrink-0"
        >
          Gabriel Lamptey
        </a>

        {/* Zone 2: Clean single-line text links with active highlight */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.section;
            return (
              <a
                key={item.section}
                href={`#${item.section}`}
                onClick={(e) => handleLinkClick(e, item.section)}
                aria-current={isActive ? 'location' : undefined}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
                  isActive
                    ? 'text-teal-accent border-teal-accent'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-teal-accent/60'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA (plus CV button strictly only if CV file is attached) */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {CV_ASSET_PATH && (
            <a
              href={CV_ASSET_PATH}
              download={CV_DOWNLOAD_FILENAME}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-200 hover:text-teal-accent transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download CV</span>
            </a>
          )}
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-[10px] bg-teal-accent text-navy hover:bg-[#56cfd6] transition-colors whitespace-nowrap shrink-0"
          >
            Get in touch
          </a>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Thin teal scroll progress bar */}
      <motion.div
        className="h-[2px] bg-teal-accent origin-left"
        style={prefersReduced ? { scaleX: 0, opacity: 0 } : { scaleX: smoothProgress }}
        aria-hidden="true"
      />

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="md:hidden bg-navy border-t border-white/10 px-5 pt-3 pb-5"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.section;
              return (
                <li key={item.section}>
                  <a
                    href={`#${item.section}`}
                    onClick={(e) => handleLinkClick(e, item.section)}
                    className={`flex items-center min-h-[44px] px-3 text-base font-medium rounded-[10px] transition-colors ${
                      isActive
                        ? 'text-teal-accent bg-navy-card'
                        : 'text-slate-200 hover:text-white hover:bg-navy-card'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
            {CV_ASSET_PATH && (
              <a
                href={CV_ASSET_PATH}
                download={CV_DOWNLOAD_FILENAME}
                className="flex items-center justify-center gap-2 min-h-[44px] w-full px-4 text-sm font-semibold rounded-[10px] border border-white/20 text-white hover:border-teal-accent hover:text-teal-accent transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            )}
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="flex items-center justify-center min-h-[44px] w-full px-4 text-sm font-semibold rounded-[10px] bg-teal-accent text-navy hover:bg-[#56cfd6] transition-colors"
            >
              Get in touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
