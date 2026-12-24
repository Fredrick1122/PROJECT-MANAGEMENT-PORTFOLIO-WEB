import { useState, useEffect } from 'react';
import { Menu, X, Download, Sun, Moon } from 'lucide-react';
import { usePortfolioContent } from '../context/ContentContext';
import { sanitizeHref } from '../lib/security';
import type { Theme } from '../hooks/useTheme';

interface NavbarProps {
  isLanding: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate: (path: string, section?: string) => void;
}

const NAV_LINKS = [
  { label: 'About', section: 'about' },
  { label: 'Experience', section: 'experience' },
  { label: 'Projects', section: 'projects' },
  { label: 'Tools', section: 'tools' },
  { label: 'Contact', section: 'contact' },
];

export function Navbar({ isLanding, theme, onToggleTheme, onNavigate }: NavbarProps) {
  const { content } = usePortfolioContent();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const primaryCv = content.documents.find((d) => d.docKey === 'cv-scrum-master');

  useEffect(() => {
    setMobileOpen(false);
  }, [isLanding]);

  useEffect(() => {
    if (!isLanding) {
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
  }, [isLanding]);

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
    <header className="sticky top-0 z-40 bg-navy border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            setActiveSection('');
            onNavigate('/');
          }}
          className="text-base sm:text-[17px] font-semibold tracking-tight text-white hover:text-teal-accent whitespace-nowrap shrink-0"
        >
          {content.profile.shortName}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 lg:gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.section;
            return (
              <a
                key={item.section}
                href={`/#${item.section}`}
                onClick={(e) => handleLinkClick(e, item.section)}
                aria-current={isActive ? 'location' : undefined}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b ${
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

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] border border-white/20 text-slate-200 hover:border-teal-accent hover:text-teal-accent cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {primaryCv && (
            <a
              href={sanitizeHref(primaryCv.fileUrl)}
              download={primaryCv.downloadFilename}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-teal-accent whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download CV</span>
            </a>
          )}

          <a
            href="/#contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-semibold rounded-[10px] bg-teal-accent text-navy hover:bg-[#56cfd6] whitespace-nowrap shrink-0"
          >
            Get in touch
          </a>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] border border-white/20 text-slate-200 hover:border-teal-accent hover:text-teal-accent cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-[10px] text-slate-200 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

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
                    href={`/#${item.section}`}
                    onClick={(e) => handleLinkClick(e, item.section)}
                    className={`flex items-center min-h-[44px] px-3 text-base font-medium rounded-[10px] ${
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
            {primaryCv && (
              <a
                href={sanitizeHref(primaryCv.fileUrl)}
                download={primaryCv.downloadFilename}
                className="flex items-center justify-center gap-2 min-h-[44px] w-full px-4 text-sm font-semibold rounded-[10px] border border-white/25 text-white hover:border-teal-accent hover:text-teal-accent"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            )}
            <a
              href="/#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="flex items-center justify-center min-h-[44px] w-full px-4 text-sm font-semibold rounded-[10px] bg-teal-accent text-navy hover:bg-[#56cfd6]"
            >
              Get in touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
