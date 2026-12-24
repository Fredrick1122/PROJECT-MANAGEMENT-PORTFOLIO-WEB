import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePortfolioContent } from '../context/ContentContext';

interface DownloadPortfolioButtonProps {
  variant?: 'hero' | 'footer';
  className?: string;
}

export function DownloadPortfolioButton({
  variant = 'hero',
  className = '',
}: DownloadPortfolioButtonProps) {
  const { content } = usePortfolioContent();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const { downloadPortfolioPdf } = await import('../pdf/downloadPortfolioPdf');
      await downloadPortfolioPdf(content);
    } catch (err) {
      console.error('Failed to generate portfolio PDF:', err);
      setError('Could not generate the PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const buttonStyles =
    variant === 'hero'
      ? 'inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-transparent text-white text-sm font-semibold border border-white/25 hover:border-teal-accent hover:text-teal-accent disabled:opacity-70 disabled:cursor-wait whitespace-nowrap cursor-pointer'
      : 'inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] disabled:opacity-70 disabled:cursor-wait whitespace-nowrap cursor-pointer';

  return (
    <div className={`inline-flex flex-col items-start gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        aria-busy={loading}
        className={buttonStyles}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{loading ? 'Preparing PDF…' : 'Download portfolio (PDF)'}</span>
      </button>
      {error && (
        <p role="alert" className="text-xs text-amber-accent">
          {error}
        </p>
      )}
    </div>
  );
}
