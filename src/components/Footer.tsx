import { Mail, Phone, MapPin, ArrowUpRight, Download, Lock } from 'lucide-react';
import { usePortfolioContent } from '../context/ContentContext';
import { sanitizeHref } from '../lib/security';
import { DownloadPortfolioButton } from './DownloadPortfolioButton';

interface FooterProps {
  onNavigate?: (path: string, section?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { content } = usePortfolioContent();
  const { profile, documents } = content;
  const primaryCv = documents.find((d) => d.docKey === 'cv-scrum-master');
  const itPmCv = documents.find((d) => d.docKey === 'cv-it-pm');

  return (
    <footer id="contact" className="bg-navy text-white scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight text-balance">
              Get in touch
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed max-w-[46ch]">
              Available for Project Manager, IT Project Manager, Technical Project Manager, Digital Project Manager, and Scrum Master opportunities, as well as consulting inquiries.
            </p>
            <div className="mt-6 flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-teal-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>{profile.contactLocation}</span>
            </div>

            <div className="mt-8 flex flex-wrap items-start gap-3">
              <DownloadPortfolioButton variant="footer" />
              {primaryCv && (
                <a
                  href={sanitizeHref(primaryCv.fileUrl)}
                  download={primaryCv.downloadFilename}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] border border-white/25 text-white text-sm font-semibold hover:border-teal-accent hover:text-teal-accent whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Download CV</span>
                </a>
              )}
              {itPmCv && (
                <a
                  href={sanitizeHref(itPmCv.fileUrl)}
                  download={itPmCv.downloadFilename}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] border border-white/25 text-white text-sm font-semibold hover:border-teal-accent hover:text-teal-accent whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>IT PM &amp; PMO CV</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href={sanitizeHref(`mailto:${profile.contactEmail}`)}
              className="group bg-navy-card border border-white/10 rounded-xl p-5 hover:border-teal-accent/60 flex flex-col justify-between min-h-[112px]"
            >
              <div className="flex items-center justify-between">
                <Mail className="w-5 h-5 text-teal-accent shrink-0" aria-hidden="true" />
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-accent shrink-0" aria-hidden="true" />
              </div>
              <div className="mt-4">
                <div className="text-xs text-slate-400">Email</div>
                <div className="text-sm font-medium text-white break-all mt-0.5">
                  {profile.contactEmail}
                </div>
              </div>
            </a>

            <a
              href={sanitizeHref(profile.contactLinkedin)}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-navy-card border border-white/10 rounded-xl p-5 hover:border-teal-accent/60 flex flex-col justify-between min-h-[112px]"
            >
              <div className="flex items-center justify-between">
                <span className="w-5 h-5 inline-flex items-center justify-center text-sm font-bold text-teal-accent tracking-tight shrink-0" aria-hidden="true">
                  in
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-accent shrink-0" aria-hidden="true" />
              </div>
              <div className="mt-4">
                <div className="text-xs text-slate-400">LinkedIn</div>
                <div className="text-sm font-medium text-white mt-0.5">
                  {profile.contactLinkedin.replace(/^https?:\/\/(www\.)?/, '')}
                </div>
              </div>
            </a>

            {profile.contactPhones.map((phone, idx) => (
              <a
                key={phone.href}
                href={sanitizeHref(phone.href)}
                className="group bg-navy-card border border-white/10 rounded-xl p-5 hover:border-teal-accent/60 flex flex-col justify-between min-h-[112px]"
              >
                <div className="flex items-center justify-between">
                  <Phone className="w-5 h-5 text-teal-accent shrink-0" aria-hidden="true" />
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-accent shrink-0" aria-hidden="true" />
                </div>
                <div className="mt-4">
                  <div className="text-xs text-slate-400">
                    {idx === 0 ? 'Phone (Primary)' : 'Phone (Alternative)'}
                  </div>
                  <div className="text-sm font-medium text-white tabular-nums mt-0.5">
                    {phone.display}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {profile.fullName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>Portfolio site · Published projects &amp; verified credentials.</p>
            <a
              href="/admin"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/admin');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded-md border border-white/15 bg-navy-card text-slate-200 hover:border-teal-accent hover:text-teal-accent font-medium whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
